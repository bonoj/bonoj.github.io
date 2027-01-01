// TS04 source-node sediment ledger from actual adjacent meso control-cell fluxes.
// A transfer shares integer height-volume quanta evenly across four interior nodes.
// This policy is a regional proxy, not calibrated erosion, lithology or sediment physics.
const M=1e6,finite=Number.isFinite,check=(v,m)=>{if(!v)throw Error(m)},id=v=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(v);
export function sedimentProposal(region,input){
 const d=region.data,n=d.size,N=n-1,s=d.spacing,A=s*s;
 check(id(input?.id)&&input.region===region.id&&input.expectedEpoch===d.epoch&&Number.isSafeInteger(input.tick)&&input.tick>d.epoch,'sediment identity/chronology');
 check(Array.isArray(input.expectedHeights)&&input.expectedHeights.length===d.heights.length&&input.expectedHeights.every((h,i)=>h===d.heights[i]),'stale sediment surface');
 check(id(input.waterStepId)&&finite(input.erosion)&&input.erosion>0&&input.erosion<=.25&&finite(input.maxCellDepthM)&&input.maxCellDepthM>0&&input.maxCellDepthM<=.1,'sediment policy');
 check(Array.isArray(input.transfers)&&input.transfers.length>0,'empty sediment transfer');
 const nodes=i=>{const x=i%N,z=Math.floor(i/N),k=z*n+x;return [k,k+1,k+n,k+n+1];};
 const valid=i=>Number.isSafeInteger(i)&&i>=0&&i<N*N&&i%N>0&&i%N<N-1&&Math.floor(i/N)>0&&Math.floor(i/N)<N-1;
 const mean=i=>{const [a,b,c,e]=nodes(i).map(j=>d.heights[j]);return(a+e+2*b+2*c)/6;};
 const changes=new Map(),seen=new Set(),donor=new Map(),receipt=[];let moved=0;
 for(const t of input.transfers){
  const {from,to,quanta,waterVolumeM3,sourceMeanBedM,receiverMeanBedM}=t;
  check(valid(from)&&valid(to)&&(Math.abs(from-to)===N||Math.floor(from/N)===Math.floor(to/N)&&Math.abs(from-to)===1),'sediment support/adjacency');
  check(!seen.has(from+':'+to),'duplicate sediment flux');seen.add(from+':'+to);
  check([waterVolumeM3,sourceMeanBedM,receiverMeanBedM].every(finite)&&waterVolumeM3>0&&sourceMeanBedM>receiverMeanBedM&&Math.abs(sourceMeanBedM-mean(from))<1e-8&&Math.abs(receiverMeanBedM-mean(to))<1e-8,'physical bed drop or stale bed evidence');
  check(Number.isSafeInteger(quanta)&&quanta>0&&quanta%4===0,'integer four-node sediment quanta');
  const allowed=Math.floor(Math.min(input.erosion*waterVolumeM3*(sourceMeanBedM-receiverMeanBedM)/s,input.maxCellDepthM*A)*M/A/4)*4;
  const used=(donor.get(from)??0)+quanta;check(quanta<=allowed&&used<=Math.floor(input.maxCellDepthM*M),'sediment transfer exceeds physical budget');donor.set(from,used);
  const each=quanta/4;for(const j of nodes(from))changes.set(j,(changes.get(j)??0)-each);for(const j of nodes(to))changes.set(j,(changes.get(j)??0)+each);
  moved+=quanta;receipt.push({from,to,quanta,waterVolumeM3,sourceMeanBedM,receiverMeanBedM,physicalDropM:sourceMeanBedM-receiverMeanBedM});
 }
 const delta=[...changes].filter(x=>x[1]!==0).sort((a,b)=>a[0]-b[0]),h=d.heights.slice();let cut=0,fill=0,net=0;
 for(const [i,u] of delta){check(Math.abs(u)<=.2*M,'bounded sediment node change');const old=Math.round(h[i]*M);check(Math.abs(old/M-h[i])<1e-9,'sediment source lattice');h[i]=(old+u)/M;check(finite(h[i])&&Math.abs(h[i])<=20000,'sediment elevation');net+=u;if(u<0)cut-=u;else fill+=u;}
 check(net===0&&cut===fill&&Number.isSafeInteger(moved),'sediment ledger');
 return {heights:h,feature:{kind:'meso-sediment',tick:input.tick,model:'resolved-compartment-sediment-v1',provenance:'actual native water flux, physical meso cell mean, uniform declared erosion proxy',sediment:{schema:1,region:region.id,waterStepId:input.waterStepId,transfers:receipt,nodes:delta,cutQuanta:cut,fillQuanta:fill,netQuanta:net,grossMovedQuanta:moved,volumeQuantumM3:A/M,cutM3:cut*A/M,fillM3:fill*A/M,grossMovedM3:moved*A/M,erosion:input.erosion,maxCellDepthM:input.maxCellDepthM,exportedM3:0,importedM3:0,limitations:'conservative discrete source geometry only; no ocean/outer edge sediment export, material resistance/chemistry or calibrated time; tick is landscape revision'}}};
}
