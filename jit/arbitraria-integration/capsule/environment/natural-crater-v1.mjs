// Fictional regional geological landform proxy, not impact dynamics.
// Excavate existing model columns, distribute exactly the same signed height
// quanta over interior nodes. No projectile, shock, yield, or material chemistry.
const M=1000000,check=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite;
const id=v=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(v);
const bump=(x,a,b)=>x>a&&x<b?16*((x-a)/(b-a)*(1-(x-a)/(b-a)))**2:0;
function distribute(total,weights){
 const sum=weights.reduce((s,w)=>s+BigInt(w.weight),0n);check(sum>0n,'empty crater deposition collar');
 let used=0;const plan=weights.map(({index,weight})=>{const p=BigInt(total)*BigInt(weight),units=Number(p/sum);used+=units;return {index,units,rem:p%sum};});
 const order=plan.slice().sort((a,b)=>a.rem===b.rem?a.index-b.index:a.rem>b.rem?-1:1);
 check(total-used>=0&&total-used<=order.length,'deposition allocation');
 for(let j=0;j<total-used;j++)order[j].units++;
 return plan.filter(x=>x.units>0).map(({index,units})=>[index,units]);
}
export function proposeNaturalCrater(region,history,input){
 const d=region.data,n=d.size,s=d.spacing,half=(n-1)*s/2;
 check(d.identity?.schema===1&&input&&input.region===region.id&&input.body===d.identity.body.id,'crater identity');
 check(id(input.id)&&input.origin==='natural-planetary-history'&&Number.isSafeInteger(input.seed),'natural event identity');
 check(Number.isSafeInteger(input.tick)&&input.tick>d.epoch&&input.expectedEpoch===d.epoch,'crater chronology');
 check(!history.some(f=>f.id==='crater:'+input.id||f.data.naturalImpact?.sourceId===input.id),'duplicate natural event');
 const {x,z,radiusM,depthM}=input,support=radiusM*1.65;
 check([x,z,radiusM,depthM].every(finite)&&radiusM>=s*3&&depthM>0&&depthM<=Math.min(100,radiusM),'declared crater shape bounds');
 check(Math.abs(x)+support<=half-s&&Math.abs(z)+support<=half-s,'crater support must be interior');
 check(input.externalMaterial===undefined||input.externalMaterial==='unmodeled','external material inventory unsupported');
 const cuts=[],rim=[],apron=[];let excavated=0;
 const phase=((input.seed%101)+101)%101,twist=(phase-50)/50;
 for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
  const X=i*s-half-x,Z=j*s-half-z,q=(X*X+Z*Z)/(radiusM*radiusM),index=j*n+i;
  if(q>=1.65**2)continue;
  if(q<1){const units=Math.round(depthM*(1-q)**2*M);if(units>0){cuts.push([index,-units]);excavated+=units;}continue;}
  // Smooth, mildly asymmetric rim and outer apron. Shape parameters are explicit
  // authored regional proxy inputs; nothing inferred about a real collision.
  const factor=1+.10*twist*(X*X-Z*Z)/(radiusM*radiusM)+.08*(X*Z)/(radiusM*radiusM);
  const a=Math.round(M*bump(q,1,1.30**2)*factor),b=Math.round(M*bump(q,1.30**2,1.65**2)*factor);
  if(a>0)rim.push({index,weight:a});if(b>0)apron.push({index,weight:b});
 }
 check(Number.isSafeInteger(excavated)&&excavated>0,'empty excavation');
 const rimBudget=Math.floor(excavated*76/100),apronBudget=excavated-rimBudget;
 const rimNodes=distribute(rimBudget,rim),apronNodes=distribute(apronBudget,apron);
 const nodes=[...cuts,...rimNodes,...apronNodes].sort((a,b)=>a[0]-b[0]),heights=d.heights.slice();
 let sum=0,cut=0,fill=0,min=0,max=0;
 for(const [i,u] of nodes){
  const old=Math.round(heights[i]*M);check(Math.abs(old/M-heights[i])<1e-9,'source height must be on the micrometre lattice');
  heights[i]=(old+u)/M;check(finite(heights[i])&&Math.abs(heights[i])<=20000,'crater elevation');
  sum+=u;if(u<0)cut-=u;else fill+=u;min=Math.min(min,u/M);max=Math.max(max,u/M);
 }
 check(sum===0&&cut===excavated&&fill===excavated&&new Set(nodes.map(a=>a[0])).size===nodes.length,'crater balance');
 const featureId='crater:'+input.id,prior=history.slice().sort((a,b)=>a.data.tick-b.data.tick).at(-1)?.id??null;
 const volumePerQuantum=s*s/M;
 return {heights,feature:{kind:'natural-crater',tick:input.tick,x,z,radius:radiusM,amplitude:depthM,provenance:'generated',model:'regional-natural-crater-volume-v1',naturalImpact:{schema:1,sourceId:input.id,origin:input.origin,body:input.body,region:input.region,seed:input.seed,featureId,eventId:'epoch:'+featureId,previousFeature:prior,epoch:input.tick,supportRadiusM:support,depthProxyM:depthM,externalMaterial:'unmodeled; no imported or exported modeled volume',materialIdentity:'unknown local substrate; no mixing or strata claims',heightQuantumM:1/M,nodeBasisAreaM2:s*s,volumePerQuantumM3:volumePerQuantum,cutQuanta:cut,fillQuanta:fill,rimQuanta:rimBudget,apronQuanta:apronBudget,netQuanta:sum,cutM3:cut*volumePerQuantum,fillM3:fill*volumePerQuantum,netM3:sum*volumePerQuantum,cutNodes:cuts.length,rimNodes:rimNodes.length,apronNodes:apronNodes.length,minimumDeltaM:min,maximumDeltaM:max,nodes,limitations:'fictional landform proxy; no collision mechanics, compression, density, external arrival mass, physical excavation scaling, strata or chemistry'}}};
}
