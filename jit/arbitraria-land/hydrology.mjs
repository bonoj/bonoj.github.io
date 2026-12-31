// LND04: finite-volume redistribution on the admitted native lattice.
// A node owns its full 4m x 4m control volume. The selected study rectangle's
// prior bilinear integral is separately reported; a one-cell influence collar
// accounts for every modified basis contribution to the actual rendered field.
import {recoverEarthStudy,compileEarthPlan,makeCommands,evaluateEarthwork,scenarioConfig,siteOutcome} from './earthwork.mjs';
export const WATER_POLICY=Object.freeze({dt:1,steps:120,rainDepth:0.12,roughness:0.045,maxDonorFraction:0.25,authority:'illustrative surface runoff; not calibrated storm duration, infiltration or watershed'});
const req=(x,m)=>{if(!x)throw Error(m)},sum=a=>a.reduce((s,x)=>s+x,0);
export function integral(f,b){let v=0;const n=f.size,a=f.spacing**2;for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++){const k=j*n+i;v+=a/4*(f.depth[k]+f.depth[k+1]+f.depth[k+n]+f.depth[k+n+1]);}return v;}
export function runoff(base,incoming,patch,{boundary='sealed',forcing='storm',steps=WATER_POLICY.steps}={}){
 const b=patch.sourceGrid,n=base.size,s=base.spacing,A=s*s,P=WATER_POLICY;
 req(['sealed','open'].includes(boundary)&&['dry','storm'].includes(forcing)&&Number.isInteger(steps)&&steps>=0&&steps<=P.steps,'water scenario');
 req(b.size===n&&b.spacing===s&&b.i0>0&&b.j0>0&&b.i1<n-1&&b.j1<n-1,'interior water study');
 req(incoming.size===n&&incoming.spacing===s&&incoming.depth===base.depth&&incoming.ocean===base.ocean&&incoming.cover===base.cover,'water source identity');
 const ids=[],map=new Map();for(let j=b.j0;j<=b.j1;j++)for(let i=b.i0;i<=b.i1;i++){const k=j*n+i;req(!base.ocean[k]&&Number.isFinite(base.depth[k])&&base.depth[k]>=0&&Number.isFinite(incoming.heights[k]),'finite non-ocean land');map.set(k,ids.length);ids.push(k);}
 const collar={i0:b.i0-1,i1:b.i1+1,j0:b.j0-1,j1:b.j1+1},edges=[],outside=[];
 for(const k of ids){const a=map.get(k);for(const d of [1,n,-1,-n]){const c=map.get(k+d);if(c!==undefined){if(a<c)edges.push([a,c]);}else{req(Number.isFinite(base.heights[k+d]+base.depth[k+d]),'boundary head');outside.push([a,k+d]);}}}
 let vol=ids.map(k=>base.depth[k]*A),initial=sum(vol),rain=0,exported=0,maxBalance=0,exportFaces=new Map(),snapshots=[];
 const h=ids.map(k=>incoming.heights[k]),rate=forcing==='storm'?P.rainDepth/P.steps:0;
 function receipt(t){
  const depth=base.depth.slice(),depthChanges={};for(let a=0;a<ids.length;a++){const k=ids[a];depth[k]=t===0?base.depth[k]:vol[a]/A;if(depth[k]!==base.depth[k])depthChanges[k]=depth[k]-base.depth[k];}
  const frame={...incoming,depth:t===0?base.depth:depth},stored=sum(vol),balance=initial+rain-exported-stored,patchStorage=integral(frame,b),collarStorage=integral(frame,collar),collarInitial=integral(base,collar);
  const r={schema:1,kind:'water',patch:patch.id,sourceGrid:b,boundary,forcing,step:t,rain,exported,initial,stored,balance,patchInitial:integral(base,b),patchStorage,collarInitial,collarStorage,collarBalance:collarInitial+rain-exported-collarStorage,activeNodes:ids.length,depthChanges,maximumDepth:Math.max(...ids.map(k=>depth[k])),minimumDepth:Math.min(...ids.map(k=>depth[k])),exportFaces:[...exportFaces].map(([key,volume])=>({key,volume})),canonicalChanges:false,commissioned:false,authority:P.authority};
  maxBalance=Math.max(maxBalance,Math.abs(balance),Math.abs(r.collarBalance));return {frame,receipt:r};
 }
 snapshots.push(receipt(0));
 for(let t=1;t<=steps;t++){
  const input=rate*A;for(let a=0;a<vol.length;a++)vol[a]+=input;rain+=input*vol.length;
  const depth=vol.map(x=>x/A),head=h.map((v,a)=>v+depth[a]),transfers=[],out=vol.map(()=>0),incomingVolume=vol.map(()=>0);
  function transfer(a,c,headTo,key){
   const delta=head[a]-headTo;if(delta<=0||depth[a]<=0)return;
   // Manning-like face flux with a donor limiter and pairwise equilibrium bound.
   const q=s*depth[a]**(5/3)*Math.sqrt(delta/s)/P.roughness*P.dt;
   const amount=Math.min(q,delta*A*(c<0?1:0.5));if(!(amount>0))return;
   transfers.push({a,c,amount,key});out[a]+=amount;
  }
  for(const [a,c] of edges){if(head[a]>head[c])transfer(a,c,head[c]);else transfer(c,a,head[a]);}
  if(boundary==='open')for(const [a,k]of outside)transfer(a,-1,base.heights[k]+base.depth[k],ids[a]+':'+k);
  const factor=out.map((v,a)=>v>0?Math.min(1,vol[a]*P.maxDonorFraction/v):0);
  for(const e of transfers){const v=e.amount*factor[e.a];incomingVolume[e.a]-=v;if(e.c>=0)incomingVolume[e.c]+=v;else{exported+=v;exportFaces.set(e.key,(exportFaces.get(e.key)??0)+v);}}
  vol=vol.map((v,a)=>v+incomingVolume[a]);req(vol.every(v=>Number.isFinite(v)&&v>=0),'negative/nonfinite water');
  snapshots.push(receipt(t));
 }
 return {snapshots,maxBalance};
}
export function recoverWaterStudy(world,frame,survey){
 const study=recoverEarthStudy(world,frame,survey,'dryer'),variants={original:{frame,receipt:{changes:{},revision:'original',changedNodes:0,canonicalChanges:false,commissioned:false}}};
 for(const [name,target]of [['balanced','balanced'],['route','route-datum']]){const plan=compileEarthPlan(frame,study.snapshot,study.candidate,study.profile,study.rect,study.patch,target);variants[name]=evaluateEarthwork(plan,frame,{config:scenarioConfig('permitted'),commands:makeCommands(plan)});}
 return {study,variants};
}
export function waterOutcome(study,derived,earthReceipt){
 const out=siteOutcome(study,derived,earthReceipt),water=derived.depth,n=derived.size,s=derived.spacing,half=(n-1)*s/2;
 function at(x,z){const u=(x+half)/s,v=(z+half)/s,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*n+i;return water[k]*(1-a)*(1-b)+water[k+1]*a*(1-b)+water[k+n]*(1-a)*b+water[k+n+1]*a*b;}
 let accessMax=0,wetSamples=0,samples=0;for(const path of study.candidate.access.paths)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5));for(let q=0;q<=m;q++){const d=at(a[0]+(b[0]-a[0])*q/m,a[1]+(b[1]-a[1])*q/m);accessMax=Math.max(accessMax,d);wetSamples+=d>.02?1:0;samples++;}}
 let footprintWater=0;const {pad}=study.candidate,r=study.rect,c=Math.cos(pad.angle),q=Math.sin(pad.angle),nx=Math.ceil((r.x1-r.x0)/.4),nz=Math.ceil((r.z1-r.z0)/.4);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const u=r.x0+(r.x1-r.x0)*i/nx,v=r.z0+(r.z1-r.z0)*j/nz;footprintWater=Math.max(footprintWater,at(pad.x+u*c+v*q,pad.z-u*q+v*c));}
 return {footprintWater,relief:out.after.relief,accessMax,wetSamples,samples,support:out.support,patchStorage:out.waterStorage.after,authority:'actual sampled depth; access wet threshold .02m; no canonical admission'};
}
