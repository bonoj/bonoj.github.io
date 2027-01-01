// HYD02 experimental pairwise relaxation; diagnostic-only candidate. It owns no
// runtime state and is not a calibrated time solver. Same physical capacities,
// shared sills and one-way external ocean boundary as TS04A. No renderer.
import assert from 'node:assert/strict';
const sum=a=>a.reduce((x,y)=>x+y,0);
export function createPairRelaxation(model,initial,{reverseFirst=false}={}){
 const {cells,links}=model,N=initial.size-1,s=initial.spacing,count=N*N,A=s*s,ocean=initial.ocean,sea=initial.seaLevel;
 assert.equal(cells.length,count);assert.ok(initial.hydraulicOffsets.every(x=>x===0),'candidate only physical head; offset comparator remains original donor model');
 const edges=[];for(let a=0;a<count;a++)for(const {to:b,sill} of links[a])if(a<b)edges.push({a,b,sill});
 const volume=initial.volumes.slice(),levels=initial.levels.slice(),events=structuredClone(initial.events);
 let exported=initial.exported,evaporated=initial.evaporated,input=initial.input,steps=0,lastFlux=[],maxPairCrossing=0,maxPairSillViolation=0,maximumBudgetOverrun=0,guardedPairs=0,guardRejected=0,maximumProposedConstraintM=0,firstGuard=null;
 const setLevel=i=>levels[i]=ocean[i]?sea:cells[i].level(volume[i]);
 function snapshot(){
  const wetArea=levels.map((l,i)=>ocean[i]||volume[i]>0?cells[i].at(l).wetArea:0),storage=sum(volume),residual=input-exported-evaporated-storage;
  const maxCellCapacityResidualM3=levels.reduce((a,l,i)=>Math.max(a,ocean[i]?0:Math.abs(cells[i].at(l).volume-volume[i])),0);
  assert.ok(volume.every(x=>Number.isFinite(x)&&x>=0)&&Math.abs(residual)<1e-8*Math.max(1,input),'pair candidate ledger');
  return {...initial,volumes:volume.slice(),levels:levels.slice(),wetArea,storage,residual,input,exported,evaporated,fluxes:structuredClone(lastFlux),events:structuredClone(events),maxCellCapacityResidualM3,candidate:{steps,edgeOrder:reverseFirst?'reverse-first alternating':'forward-first alternating',maxPairCrossingM:maxPairCrossing,maxPairSillViolationM:maxPairSillViolation,maximumBudgetOverrunM3:maximumBudgetOverrun,guardedPairs,guardRejected,maximumProposedConstraintM,firstGuard},qualification:'HYD02 pairwise sequential bounded relaxation, alternating edge order; matching physical storage/sill and external boundary; no calibrated time or momentum'};
 }
 function step({evap=0}={}){
  assert.ok(Number.isFinite(evap)&&evap>=0);const start=volume.slice(),budget=volume.map(x=>x*.45),spent=new Float64Array(count),moves=[];let loss=0,out=0;
  const reverse=(steps%2===1)!==reverseFirst;
  for(let t=0;t<edges.length;t++){
   const {a,b,sill}=edges[reverse?edges.length-1-t:t],i=levels[a]>levels[b]?a:b,j=i===a?b:a,L=levels[i],R=levels[j],head=L-R;
   if(ocean[i]||head<=1e-10||L<=sill||budget[i]-spent[i]<=1e-12||volume[i]<=0)continue;
   // Same initial per-sweep donor cap and mobility coefficient as original; pair
   // cap also prevents a single update crossing local equal head or physical sill.
   const limit=Math.max(sill,ocean[j]?sea:-Infinity);
   let q=Math.min(budget[i]-spent[i],.18*s*head,Math.max(0,volume[i]-cells[i].at(limit).volume),volume[i]);
   if(q<=1e-12)continue;
   if(!ocean[j]&&cells[i].level(volume[i]-q)<cells[j].level(volume[j]+q)){
    // Pair common datum from sum of exact capacity curves (not averaging heads).
    // No stock redistribution outside this adjacent physical pair.
    const total=volume[i]+volume[j];let lo=R,hi=L;
    for(let k=0;k<40;k++){const m=(lo+hi)/2;if(cells[i].at(m).volume+cells[j].at(m).volume<total)lo=m;else hi=m;}
    // hi is the conservative side of the bracket, so do not overshoot equal head.
    q=Math.min(q,Math.max(0,volume[i]-cells[i].at(hi).volume));if(q<=1e-12)continue;
   }
   // Capacity inversion and very small shallow/saddle volumes can round such
   // that the proposal crosses a sill/equal head when converted back to heads.
   // Check the *actual representable* post-state first; conservatively reduce
   // the proposal, never clamp either receiver/donor level or delete mass.
   const violation=q=>{const a=cells[i].level(volume[i]-q),b=ocean[j]?sea:cells[j].level(volume[j]+q);return Math.max(b-a,limit-a,0);};
   const proposed=violation(q);
   if(proposed>1e-8){guardedPairs++;maximumProposedConstraintM=Math.max(maximumProposedConstraintM,proposed);if(!firstGuard)firstGuard={step:steps+1,from:i,to:j,head:L,receiverHead:R,sill,limit,proposed,volume:volume[i],q};
    let lo=0,hi=q;for(let k=0;k<45;k++){const mid=(lo+hi)/2;if(violation(mid)<=1e-8)lo=mid;else hi=mid;}q=lo;if(q<=1e-12){guardRejected++;continue;}
   }
   volume[i]-=q;spent[i]+=q;setLevel(i);
   if(ocean[j])out+=q;else{volume[j]+=q;setLevel(j);}
   const cross=Math.max(0,levels[j]-levels[i]),sillViolation=Math.max(0,limit-levels[i]);
   maxPairCrossing=Math.max(maxPairCrossing,cross);maxPairSillViolation=Math.max(maxPairSillViolation,sillViolation);maximumBudgetOverrun=Math.max(maximumBudgetOverrun,spent[i]-start[i]*.45);
   assert.ok(cross<1e-7&&sillViolation<1e-7&&spent[i]-start[i]*.45<1e-9,JSON.stringify({message:'pairwise constraint',steps,from:i,to:j,q,cross,sillViolation,budgetOverrun:spent[i]-start[i]*.45}));
   moves.push({from:i,to:j,volume:q,physicalSillM:sill,sourceMeanBedM:cells[i].meanBed,receiverMeanBedM:cells[j].meanBed,headDropM:head,destinationOcean:ocean[j]});
  }
  for(let i=0;i<count;i++)if(!ocean[i]&&volume[i]>0&&evap>0){const e=Math.min(volume[i],evap*cells[i].at(levels[i]).wetArea);volume[i]-=e;loss+=e;setLevel(i);}
  exported+=out;evaporated+=loss;steps++;lastFlux=moves;events.push({rain:0,evap,added:0,exported:out,evaporated:loss,candidate:'bounded-pairwise',steps});return snapshot();
 }
 return {step,snapshot};
}
