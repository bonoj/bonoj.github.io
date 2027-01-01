// HYD01 diagnostic; this is measurement only. No source mutation or new water owner.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createMesoSurface,createGeologicalMeso} from '../meso-surface-v1.mjs';
import {mesoWaterModel,cellCapacity,triangleCapacity} from '../meso-water-v1.mjs';
import {clipFlatWaterTriangle} from '../meso-water-projection-v1.mjs';
import {geologicalRegion} from '../geological-region-input.mjs';
import {readFileSync} from 'node:fs';
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b} (tol ${t})`);
const sum=a=>a.reduce((x,y)=>x+y,0);
const quant=(a,p)=>a.length?a[Math.floor((a.length-1)*p)]:0;
const stats=a=>{a=[...a].sort((x,y)=>x-y);return {count:a.length,min:a[0]??0,p50:quant(a,.5),p90:quant(a,.9),p95:quant(a,.95),p99:quant(a,.99),max:a.at(-1)??0,mean:a.length?sum(a)/a.length:0};};
const wetlen=(a,b,L,len)=>{if(L<=Math.min(a,b))return 0;if(L>=Math.max(a,b))return len;return len*(L-Math.min(a,b))/Math.abs(a-b);};
const point=p=>p.x+','+p.z,edgeKey=(a,b)=>[point(a),point(b)].sort().join('|');
const bounds=[.001,.01,.05,.1,.25,.5,1,2,5];
function weightedStats(a){a=[...a].sort((x,y)=>x.h-y.h);const length=sum(a.map(x=>x.len));function q(p){let k=0;for(const x of a){k+=x.len;if(k>=length*p)return x.h;}return 0;}return {segments:a.length,lengthM:length,p50:q(.5),p90:q(.9),p95:q(.95),p99:q(.99),max:a.at(-1)?.h??0,mean:length?sum(a.map(x=>x.h*x.len))/length:0,lengthAboveM:Object.fromEntries(bounds.map(t=>[t,sum(a.filter(x=>x.h>t).map(x=>x.len))]))};}
function diagnostic(mesh,w){
 const N=mesh.size-1,s=mesh.spacing,A=s*s,half=N*s/2,wet=k=>w.ocean[k]||w.volumes[k]>0;
 const parent=[],localParent=[],wetTri=[],triEdges=new Map(),perCell=Array.from({length:N*N},()=>[]),cellDepth=[],volumeDepth=[],cellVolumes=[],wetFractions=[];
 const root=(p,x)=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x];}return x;},find=x=>root(parent,x),join=(p,a,b)=>{a=root(p,a);b=root(p,b);if(a!==b)p[Math.max(a,b)]=Math.min(a,b);};
 let area=0,finiteArea=0,seaArea=0,finiteVolume=0,maxCellGeometryError=0,waterTriangles=0,nearBedArea=0,nearBedAreaCm=0,minClearance=Infinity,maxFloatBelow=0,floatBelowLarge=0,floatBelowAny=0,floatSamples=0,dryWaterTriangles=0,clipVolumeResidual=0;
 let nativeBelow=0,maxNativeBelow=0,shorelineNear=0,maximumMeshSeamError=0;
 // The same triangles and clip function that the live projection submits.
 for(let k=0;k<mesh.cells.length;k++){
  const m=mesh.cells[k],L=w.levels[k],allowed=wet(k);let cArea=0,cVol=0;
  if(allowed)for(let j=0;j<m.indices.length;j+=3){
   const vs=m.indices.slice(j,j+3).map(i=>m.verts[i]),p=clipFlatWaterTriangle(...vs,L);
   const a=Math.abs((vs[1].x-vs[0].x)*(vs[2].z-vs[0].z)-(vs[2].x-vs[0].x)*(vs[1].z-vs[0].z))/2;
   const exact=triangleCapacity(...vs.map(v=>v.y),a,L);clipVolumeResidual=Math.max(clipVolumeResidual,Math.abs(exact.volume-p.volume));near(exact.area,p.area,1e-8);near(exact.volume,p.volume,1e-8);
   if(p.area<=0)continue;const t=parent.length;parent.push(t);localParent.push(t);wetTri.push({k,area:p.area,volume:p.volume});perCell[k].push(t);
   cArea+=p.area;cVol+=p.volume;waterTriangles+=p.positions.length/9;
   if(!w.ocean[k]){nearBedArea+=p.area-triangleCapacity(...vs.map(v=>v.y),a,L-.0001).area;nearBedAreaCm+=p.area-triangleCapacity(...vs.map(v=>v.y),a,L-.01).area;}
   // Vertex and centroid geometric clearance (including rounding to rendered Float32).
   for(let q=0;q<p.positions.length;q+=9){const P=Array.from({length:3},(_,i)=>p.positions.slice(q+i*3,q+i*3+3));const C=P[0].map((v,i)=>(v+P[1][i]+P[2][i])/3);
    for(const pt of [...P,C]){let [x,y,z]=pt;let d=y-mesh.sample(x,z);minClearance=Math.min(minClearance,d);if(d<0){nativeBelow++;maxNativeBelow=Math.max(maxNativeBelow,-d);}const fx=Math.fround(x),fy=Math.fround(y),fz=Math.fround(z),e=fy-mesh.sample(fx,fz);floatSamples++;if(e<0){floatBelowAny++;maxFloatBelow=Math.max(maxFloatBelow,-e);if(e<-.0001)floatBelowLarge++;}if(d<.0001)shorelineNear++;}
   }
   for(let e=0;e<3;e++){const a=vs[e],b=vs[(e+1)%3],len=Math.hypot(a.x-b.x,a.z-b.z);if(wetlen(a.y,b.y,L,len)<=1e-10)continue;const key=edgeKey(a,b),prior=triEdges.get(key);if(prior){const same=point(a)===point(prior.a);maximumMeshSeamError=Math.max(maximumMeshSeamError,Math.abs(a.y-(same?prior.a.y:prior.b.y)),Math.abs(b.y-(same?prior.b.y:prior.a.y)));if(wetlen(a.y,b.y,Math.min(L,prior.L),len)>1e-10){join(parent,t,prior.t);if(wetTri[prior.t].k===k)join(localParent,t,prior.t);}}else triEdges.set(key,{t,L,a,b});}
  }
  if(!allowed){assert.equal(cArea,0);assert.equal(cVol,0);}
  area+=cArea;if(w.ocean[k])seaArea+=cArea;else{finiteArea+=cArea;finiteVolume+=cVol;maxCellGeometryError=Math.max(maxCellGeometryError,Math.abs(cVol-w.volumes[k]));if(w.volumes[k]>0){cellDepth.push(cArea?w.volumes[k]/cArea:0);volumeDepth.push(w.volumes[k]/A);cellVolumes.push(w.volumes[k]);wetFractions.push(cArea/A);}}
  near(cArea,w.wetArea[k],1e-7);
 }
 near(finiteVolume,w.storage,1e-5);near(area,sum(w.wetArea),1e-5);assert.ok(maxCellGeometryError<1e-7&&maxNativeBelow<1e-7&&floatBelowLarge===0&&maximumMeshSeamError<1e-7);
 // Native connected surface support, not merely adjacent positive stock. Triangle
 // components use positive-length shared wet edges; points alone are not a channel.
 const components=new Map();for(let t=0;t<wetTri.length;t++){const {k,area,volume}=wetTri[t],r=find(t),c=components.get(r)??{cells:new Set(),area:0,finiteVolume:0,ocean:false,landMin:Infinity,landMax:-Infinity};c.cells.add(k);c.area+=area;c.ocean||=w.ocean[k];if(!w.ocean[k]){c.finiteVolume+=volume;c.landMin=Math.min(c.landMin,w.levels[k]);c.landMax=Math.max(c.landMax,w.levels[k]);}components.set(r,c);}
 const comp=Array.from(components.values()).map(c=>({cells:c.cells.size,areaM2:c.area,finiteVolumeM3:c.finiteVolume,oceanContact:c.ocean,landDatumRangeM:Number.isFinite(c.landMin)?c.landMax-c.landMin:null})).sort((a,b)=>b.finiteVolumeM3-a.finiteVolumeM3);
 let multiplePockets=0,extraPockets=0,localSplitCells=0,localExtraPockets=0;for(const ts of perCell){const n=new Set(ts.map(find)).size,localN=new Set(ts.map(t=>root(localParent,t))).size;if(localN>1){localSplitCells++;localExtraPockets+=localN-1;}if(n>1){multiplePockets++;extraPockets+=n-1;}}
 // Internal coarse boundaries from actual conforming edge segments. Both-side wet
 // interval = lower datum intersecting same terrain; distinct elevations expose a
 // vertical discontinuity; one-sided wet is separately classified, not all fake.
 const jump=[],coastJump=[],seaJump=[],craterJump=[],rimJump=[],steepJump=[],strip=[],unilateral= {bothFiniteWetM:0,blockedOrDryM:0,coastM:0,externalSeaM:0};
 let compatibleEdges=0,wetStockPairEdges=0,blockedWetStockPairs=0,positiveWetSharedM=0,edgeCount=0,sillRange=[],maxSillMismatch=0,maxJumpAt=null;
 function side(k,i,dir){const m=mesh.cells[k];return m.verts.filter(p=>dir==='x'?p.u===i:p.v===i).sort((a,b)=>dir==='x'?a.v-b.v:a.u-b.u);}
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){const k=z*N+x;for(const [j,dir] of [[x<N-1?k+1:-1,'x'],[z<N-1?k+N:-1,'z']]){if(j<0)continue;edgeCount++;const a=side(k,1,dir),b=side(j,0,dir);assert.equal(a.length,b.length);const L=w.levels[k],R=w.levels[j],h=Math.abs(L-R),both=wet(k)&&wet(j),finitePair=both&&!w.ocean[k]&&!w.ocean[j],oceanPair=w.ocean[k]&&w.ocean[j],coast=w.ocean[k]!==w.ocean[j];let shared=0,one=0,min=Infinity;if(finitePair)wetStockPairEdges++;
  for(let e=1;e<a.length;e++){
   const p=a[e-1],q=a[e],r=b[e-1],t=b[e];assert.equal(point(p),point(r));assert.equal(point(q),point(t));maxSillMismatch=Math.max(maxSillMismatch,Math.abs(p.y-r.y),Math.abs(q.y-t.y));min=Math.min(min,p.y,q.y);
   const len=Math.hypot(p.x-q.x,p.z-q.z),l=wet(k)?wetlen(p.y,q.y,L,len):0,rr=wet(j)?wetlen(p.y,q.y,R,len):0,over=Math.min(l,rr),only=Math.abs(l-rr);shared+=over;one+=only;
   if(over>1e-10){const record={h,len:over};if(finitePair){jump.push(record);const X=(p.x+q.x)/2,Z=(p.z+q.z)/2,d=Math.hypot(X-76,Z-64);if(d<=52)craterJump.push(record);if(d>=40&&d<=68)rimJump.push(record);if(Math.abs(w.meanBed[k]-w.meanBed[j])/s>.25)steepJump.push(record);if(Math.abs(Z-64)<=s)strip.push(record);if(!maxJumpAt||h>maxJumpAt.jumpM)maxJumpAt={from:k,to:j,edge:dir,x:X,z:Z,jumpM:h,heads:[L,R],bed:[w.meanBed[k],w.meanBed[j]],sillM:Math.min(p.y,q.y),overlapM:over};}
    else if(oceanPair)seaJump.push(record);else if(coast)coastJump.push(record);
   }
  }
  if(finitePair){if(shared>1e-10){compatibleEdges++;positiveWetSharedM+=shared;sillRange.push(Math.min(L,R)-min);}else blockedWetStockPairs++;unilateral.bothFiniteWetM+=one;}
  else if(coast)unilateral.coastM+=one;else if(oceanPair)unilateral.externalSeaM+=one;else unilateral.blockedOrDryM+=one;
 }}
 assert.ok(maxSillMismatch<1e-7);
 const flux={lastSnapshotCount:w.fluxes.length,lastSnapshotGrossM3:sum(w.fluxes.map(f=>f.volume)),oceanGrossM3:sum(w.fluxes.filter(f=>f.destinationOcean).map(f=>f.volume)),headDrop:stats(w.fluxes.map(f=>f.headDropM)),events:w.events.filter(e=>'rain'in e)};
 return {stock:{storage:w.storage,input:w.input,exported:w.exported,evaporated:w.evaporated,residual:w.residual,wetLandCells:w.volumes.filter(v=>v>0).length,seaCells:w.ocean.filter(Boolean).length,landCells:w.ocean.filter(v=>!v).length,wetAreaM2:finiteArea,seaAreaM2:seaArea,wetLandAreaFraction:finiteArea/((N*N-w.ocean.filter(Boolean).length)*A||1),meanDepthOnWetAreaM:stats(cellDepth),meanDepthOverCellM:stats(volumeDepth),cellWetFraction:stats(wetFractions),cellVolumeM3:stats(cellVolumes)},internal:{edgeCount,wetStockPairEdges,compatibleEdges,blockedWetStockPairs,positiveWetSharedM,headJump:weightedStats(jump),coastHeadJump:weightedStats(coastJump),seaHeadJump:weightedStats(seaJump),craterHeadJump:weightedStats(craterJump),rimHeadJump:weightedStats(rimJump),steepHeadJump:weightedStats(steepJump),craterCrossStrip:weightedStats(strip),unilateral,maxJumpAt,sillClearanceM:stats(sillRange),maxSillMismatch},connectivity:{wetTriangles:wetTri.length,components:comp.length,finiteOnlyComponents:comp.filter(c=>!c.oceanContact).length,seaConnectedComponents:comp.filter(c=>c.oceanContact).length,topByFiniteVolume:comp.slice(0,8),localSplitCells,localExtraPockets,multipleDisconnectedGlobalSupportsInCell:multiplePockets,extraGlobalSupports:extraPockets,interpretation:'actual connected wet triangle supports at current distinct datums; connectivity does not assert common equilibrium or native subcell routing'},geometry:{waterTriangles,dryWaterTriangles,finiteVolume,area,maxCellGeometryError,clipVolumeResidual,minClearanceM:Number.isFinite(minClearance)?minClearance:0,maxNativeBelowM:maxNativeBelow,nativeBelowSamples:nativeBelow,maximumFloat32BelowM:maxFloatBelow,floatBelowLarge,floatBelowAny,floatSamples,shorelineNearSamples:shorelineNear,finiteWetAreaWithinPoint1mmM2:nearBedArea,finiteWetAreaWithin1cmM2:nearBedAreaCm},flux};
}
const mesh=(n,heights)=>createMesoSurface({size:n,spacing:4,heights}),flat=mesh(5,Array(25).fill(2));
const common=(m,L)=>mesoWaterModel(m,{region:'fixture',epoch:0,closed:true,initial:m.cells.map((_,i)=>cellCapacity(m,i).at(L).volume)}).snapshot();
const slope=mesh(5,Array.from({length:25},(_,i)=>i%5*.65));
const basin=mesh(5,Array.from({length:25},(_,i)=>(i%5-2)**2*.6+(Math.floor(i/5)-2)**2*.4));
const blocked=mesh(5,Array.from({length:25},(_,i)=>i%5===2?3:0));
const controls={flat:diagnostic(flat,common(flat,2.1)),commonDatumUneven:diagnostic(basin,common(basin,2.8)),slopeRain:diagnostic(slope,mesoWaterModel(slope,{region:'slope',epoch:0,closed:true}).step({rain:1})),blockedSill:diagnostic(blocked,common(blocked,1)),openOcean:diagnostic(mesh(5,Array(25).fill(-1)),mesoWaterModel(mesh(5,Array(25).fill(-1)),{region:'ocean',epoch:0}).snapshot())};
assert.ok(controls.flat.internal.headJump.max<1e-8&&controls.commonDatumUneven.internal.headJump.max<1e-8&&controls.slopeRain.internal.headJump.max>.1&&controls.blockedSill.connectivity.components===2&&controls.openOcean.internal.seaHeadJump.max===0&&controls.openOcean.stock.storage===0);
const old=JSON.parse(readFileSync(new URL('../evidence/TS04A-resolved-water-and-conserved-sediment.json',import.meta.url),'utf8')).proof.native.proof;
const results={};for(const mode of ['water-dry','water-rain','water-eroded']){const r=geologicalRegion(mode),m=createGeologicalMeso(r),w=r.resolvedWater;assert.ok(r.geology.verify());const receipt={heightSHA:sha(r.frame.heights),canonicalSHA:sha(r.geology.canonical()),waterSHA:sha(w),forcing:r.landscape.forcing,erosionGross:r.landscape.grossMovedM3,erosionTransfers:r.landscape.transfers,diagnostic:diagnostic(m,w)};
 assert.ok(Math.abs(w.residual)<1e-5);for(const k of ['heightSHA','canonicalSHA','waterSHA'])assert.equal(receipt[k],old[mode][k]);results[mode]=receipt;
}
assert.equal(results['water-dry'].heightSHA,results['water-rain'].heightSHA);
assert.equal(results['water-dry'].diagnostic.stock.storage,0);
for(const mode of ['water-rain','water-eroded']){assert.ok(results[mode].diagnostic.internal.headJump.lengthAboveM[.01]>0);assert.ok(results[mode].diagnostic.internal.headJump.max>0.1);assert.ok(results[mode].diagnostic.internal.seaHeadJump.max===0);}
const originalR=geologicalRegion('impact-large'),originalM=createGeologicalMeso(originalR),historyModel=mesoWaterModel(originalM,{region:originalR.region,epoch:originalR.epoch}),history=[];
for(const step of results['water-rain'].forcing){const w=historyModel.step(step);history.push({step:history.length+1,rain:step.rain,evap:step.evap,storage:w.storage,wetCells:w.volumes.filter(x=>x>0).length,grossFluxM3:sum(w.fluxes.map(f=>f.volume)),oceanExportM3:w.exported,evaporatedM3:w.evaporated,fluxCount:w.fluxes.length,normalizedGross:w.storage?sum(w.fluxes.map(f=>f.volume))/w.storage:0});}
assert.equal(sha(historyModel.snapshot()),results['water-rain'].waterSHA);
const trim=x=>{delete x.flux.events;return x};for(const k in controls)trim(controls[k]);
console.log('HYD01_NATIVE '+JSON.stringify({schema:1,thresholdsM:bounds,rainHistory:history,controls:Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,{stock:v.stock,internal:v.internal,connectivity:v.connectivity,geometry:v.geometry}])),results,qualification:'exact unchanged TS04A geometry and stock; diagnostic thresholds, not calibrated time or visual acceptance'}));
