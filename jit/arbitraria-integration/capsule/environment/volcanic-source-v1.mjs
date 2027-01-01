// Finite declared regional geological material/thermal proxy. This is an
// authored simulation budget, not a physical eruption/thermal or hazard model.
import {distribute} from './volume-distribution.mjs';
const M=1e6,finite=Number.isFinite,id=v=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(v),check=(v,m)=>{if(!v)throw Error(m)};
const uint=(v,max)=>Number.isSafeInteger(v)&&v>0&&v<=max;
function common(region,input){
 const d=region.data;check(d.identity?.schema===1&&input&&input.region===region.id&&input.body===d.identity.body.id,'volcanic region/body identity');
 check(Number.isSafeInteger(input.tick)&&input.tick>d.epoch&&input.expectedEpoch===d.epoch,'volcanic chronology');
 return d;
}
export function sourceAdmission(region,entities,input){
 const d=common(region,input),half=(d.size-1)*d.spacing/2;
 check(id(input.id)&&id(input.ventId)&&input.kind==='magmatic'&&input.origin==='declared-subsurface-proxy','unsupported volcanic source; cryovolcanic phase deferred');
 check(input.material==='modeled-igneous'&&uint(input.volumeQuanta,1e12)&&uint(input.heatUnits,1e9),'finite source inventory');
 check(d.identity.body.heat===null||d.identity.body.heat>0,'body heat unavailable');
 check([input.x,input.z,input.radiusM].every(finite)&&input.radiusM>=3*d.spacing&&Math.abs(input.x)+input.radiusM<=half-d.spacing&&Math.abs(input.z)+input.radiusM<=half-d.spacing,'vent bounds');
 check(!entities.some(e=>e.id==='volcanic-source:'+input.id||e.type==='volcanic-source'&&e.data.ventId===input.ventId),'duplicate source or vent');
 return {id:'volcanic-source:'+input.id,data:{schema:1,sourceId:input.id,ventId:input.ventId,region:input.region,body:input.body,kind:input.kind,origin:input.origin,material:input.material,x:input.x,z:input.z,radiusM:input.radiusM,declaredEpoch:input.tick,revision:0,initialQuanta:input.volumeQuanta,remainingQuanta:input.volumeQuanta,depositedQuanta:0,initialHeatUnits:input.heatUnits,remainingHeatUnits:input.heatUnits,spentHeatUnits:0,heatCostRule:'ceil(deposited height-volume quanta / 1000000); dimensionless policy',nodeBasisAreaM2:d.spacing*d.spacing,volumePerQuantumM3:d.spacing*d.spacing/M,externalSource:'explicit initial subsurface model stock; no inferred body mass/temperature',limitations:'regional volume proxy; no magma pressure, temperature, chemistry, physical eruption dynamics or inferred underground geometry'}};
}
export function eruptionProposal(region,entities,input){
 const d=common(region,input),n=d.size,s=d.spacing,half=(n-1)*s/2;
 check(id(input.id)&&id(input.sourceId)&&uint(input.volumeQuanta,1e12),'eruption identity/volume');
 const source=entities.find(e=>e.id==='volcanic-source:'+input.sourceId&&e.type==='volcanic-source');
 check(source&&source.data.region===region.id&&source.data.body===d.identity.body.id,'volcanic source unavailable');
 const a=source.data;
 check(input.expectedSourceRevision===a.revision,'stale volcanic source');
 check(!entities.some(e=>e.id==='volcanic:'+input.id||e.data.volcanic?.eventId==='epoch:volcanic:'+input.id),'duplicate eruption');
 const heat=Math.ceil(input.volumeQuanta/M);
 check(input.volumeQuanta<=a.remainingQuanta,'source material exhausted');check(heat<=a.remainingHeatUnits,'source thermal budget exhausted');
 check(finite(input.radiusM)&&input.radiusM>=3*s&&input.radiusM<=a.radiusM&&Number.isSafeInteger(input.seed),'deposition geometry bounds');
 const radius=input.radiusM,weights=[],phase=(((input.seed%101)+101)%101-50)/50;
 for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
  const x=i*s-half-a.x,z=j*s-half-a.z,q=(x*x+z*z)/(radius*radius);
  if(q>=1)continue;
  const rr=Math.sqrt(q);
  // Tapered mound with central vent left less deposited; asymmetric smooth skirt.
  // No excavation or physical lava-flow claim.
  const vent=.42+.58*Math.min(1,rr/.15),asym=1+.13*phase*x/radius-.08*z/radius;
  const w=Math.round(M*(1-rr)**1.5*vent*asym);
  if(w>0)weights.push({index:j*n+i,weight:w});
 }
 const nodes=distribute(input.volumeQuanta,weights),heights=d.heights.slice();
 let total=0,max=0;for(const [i,u] of nodes){const before=Math.round(heights[i]*M);check(Math.abs(before/M-heights[i])<1e-9,'source height must be on micrometre lattice');const v=(before+u)/M;check(finite(v)&&Math.abs(v)<=20000&&u/M<=100,'deposition bounds');heights[i]=v;total+=u;max=Math.max(max,u/M);}
 check(total===input.volumeQuanta&&new Set(nodes.map(a=>a[0])).size===nodes.length,'deposit volume balance');
 const next={...a,revision:a.revision+1,remainingQuanta:a.remainingQuanta-total,depositedQuanta:a.depositedQuanta+total,remainingHeatUnits:a.remainingHeatUnits-heat,spentHeatUnits:a.spentHeatUnits+heat};
 check(next.initialQuanta===next.remainingQuanta+next.depositedQuanta&&next.initialHeatUnits===next.remainingHeatUnits+next.spentHeatUnits,'source ledger');
 const prior=entities.filter(e=>e.type==='feature'&&e.data.volcanic?.sourceId===input.sourceId).sort((a,b)=>a.data.tick-b.data.tick).at(-1)?.id??null;
 const featureId='volcanic:'+input.id;
 return {sourceId:source.id,next,heights,feature:{kind:'volcanic-deposit',tick:input.tick,x:a.x,z:a.z,radius,amplitude:max,provenance:'generated',model:'regional-volcanic-volume-v1',volcanic:{schema:1,featureId,eventId:'epoch:'+featureId,sourceId:a.sourceId,ventId:a.ventId,previousEruption:prior,region:region.id,body:a.body,sourceRevisionBefore:a.revision,sourceRevisionAfter:next.revision,material:a.material,seed:input.seed,depositQuanta:total,depositM3:total*a.volumePerQuantumM3,thermalDebit:heat,sourceBeforeQuanta:a.remainingQuanta,sourceAfterQuanta:next.remainingQuanta,heatBefore:a.remainingHeatUnits,heatAfter:next.remainingHeatUnits,maximumDeltaM:max,nodeBasisAreaM2:a.nodeBasisAreaM2,nodes,limitations:'declared positive deposition from finite modeled subsurface stock; vent opening is reduced deposition, not caldera collapse; no physical magma flow, phase or risk model'}}};
}
export function depositedMaterialAt(region,entities,x,z){
 const d=region.data,s=d.spacing,n=d.size,h=(n-1)*s/2,u=(x+h)/s,v=(z+h)/s;
 if(![x,z].every(finite)||u<0||u>n-1||v<0||v>n-1)return null;
 if(Math.abs(u-Math.round(u))>1e-9||Math.abs(v-Math.round(v))>1e-9)return {supported:false,reason:'query exact modeled regional node; continuous strata unsupported'};
 const index=Math.round(v)*n+Math.round(u),layers=[];
 const features=entities.filter(e=>e.type==='feature').sort((a,b)=>a.data.tick-b.data.tick);
 for(const f of features){const q=f.data.volcanic;if(!q)continue;const node=q.nodes.find(a=>a[0]===index);if(!node)continue;const changedAfter=features.some(e=>e.data.tick>f.data.tick&&!['volcanic-deposit','observation'].includes(e.data.kind));
  layers.push({feature:f.id,source:q.sourceId,material:q.material,epoch:f.data.tick,modeledThicknessM:node[1]/M,volumeM3:node[1]*q.nodeBasisAreaM2/M,currentSurfaceQualification:changedAfter?'historical-only; subsequent geology may remap/expose':'deposited layer recorded at this node; not extractable stock authorization'});
 }
 return {supported:true,index,region:region.id,epoch:d.epoch,layers,underlyingMaterial:'unknown unless separately qualified',extractionAuthorized:false};
}
