import {createGeologicalMeso} from './meso-surface-v1.mjs';
import {mesoWaterModel} from './meso-water-v1.mjs';
const check=(v,m)=>{if(!v)throw Error(m)},M=1e6;
// Actual source is native water flux and the resolved conservative triangle
// physical mean. Hydraulic offsets are never erodible geometry.
export function sedimentTransfers(mesh,water,{erosion=.16,maxCellDepthM=.06}={}){
 check(erosion>=0&&erosion<=.25&&maxCellDepthM>0&&maxCellDepthM<=.1,'erosion policy');
 if(erosion===0)return [];
 check(mesh.report.reference.startsWith('discrete conservative'),'sediment needs conservative physical representation');
 const N=mesh.size-1,s=mesh.spacing,A=s*s,cap=Math.floor(maxCellDepthM*M),used=new Map(),transfers=[];
 const valid=i=>i>=0&&i<N*N&&i%N>0&&i%N<N-1&&Math.floor(i/N)>0&&Math.floor(i/N)<N-1;
 for(const f of water.fluxes){
  const {from,to,volume}=f;if(!valid(from)||!valid(to)||f.destinationOcean)continue;
  const sourceMeanBedM=mesh.cells[from].integral/A,receiverMeanBedM=mesh.cells[to].integral/A,drop=sourceMeanBedM-receiverMeanBedM;if(drop<=1e-9)continue;
  const k=Math.floor(Math.min(erosion*volume*drop/s,maxCellDepthM*A)*M/A/4)*4,available=cap-(used.get(from)??0),quanta=Math.min(k,Math.floor(available/4)*4);
  if(quanta>0){transfers.push({from,to,quanta,waterVolumeM3:volume,sourceMeanBedM,receiverMeanBedM});used.set(from,(used.get(from)??0)+quanta);}
 }
 return transfers;
}
export const LANDSCAPE_FORCING=Array.from({length:7},(_,i)=>({rain:i<5?.12:0,evap:.008}));
export function evolveResolvedRegion(base,mode,{forcing=LANDSCAPE_FORCING,erosion=mode==='water-eroded'?.16:0,hydraulicOffsets=null,closed=false}={}){
 check(['water-dry','water-rain','water-eroded','control'].includes(mode),'resolved mode');
 const geology=base.geology,region=base.region;
 function refresh(){
  const st=geology.snapshot(),d=st.entities[region].data;
  const frame={...base.frame,heights:d.heights,depth:Array(d.heights.length).fill(0),ocean:Array(d.heights.length).fill(false)};
  const features=Object.values(st.entities).filter(e=>e.type==='feature').map(e=>({id:e.id,kind:e.data.kind,tectonic:e.data.tectonic,response:e.data.response,...(e.data.naturalImpact?{naturalImpact:e.data.naturalImpact}:{}),...(e.data.volcanic?{volcanic:e.data.volcanic}:{}),...(e.data.sediment?{sediment:e.data.sediment}:{})}));
  return {...base,mode,region,epoch:d.epoch,frame,features,world:{...base.world,frame}};
 }
 let current=refresh(),mesh=createGeologicalMeso(current),water=mesoWaterModel(mesh,{region,epoch:current.epoch,hydraulicOffsets,closed}),w=water.snapshot(),receipts=[];
 for(let i=0;i<forcing.length;i++){
  const rain=mode==='water-dry'?0:forcing[i].rain,evap=forcing[i].evap;
  w=water.step({rain,evap});const transfers=sedimentTransfers(mesh,w,{erosion,maxCellDepthM:.06});
  if(transfers.length){
   const tick=current.epoch+1,id='landscape:'+mode+':'+(i+1),before=w;
   geology.applyMesoSediment({id,region,tick,expectedEpoch:current.epoch,expectedHeights:current.frame.heights,waterStepId:'resolved-water:'+mode+':'+(i+1),transfers,erosion,maxCellDepthM:.06});
   current=refresh();const feature=current.features.at(-1).sediment;mesh=createGeologicalMeso(current,mesh);
   water=mesoWaterModel(mesh,{region,epoch:current.epoch,hydraulicOffsets,closed,previous:before});w=water.snapshot();
   check(Math.abs(before.storage-w.storage-(w.exported-before.exported))<1e-6,'water geometry remap ledger');
   receipts.push({step:i+1,feature:'sediment:'+id,transfers:feature.transfers.length,grossMovedM3:feature.grossMovedM3,netQuanta:feature.netQuanta,cutM3:feature.cutM3,fillM3:feature.fillM3,dirtyChunks:mesh.report.dirtyChunks,waterBefore:before.storage,waterAfter:w.storage,waterExportedOnRemap:w.exported-before.exported});
  }
 }
 const summary={mode,steps:forcing.length,forcing:forcing.map(v=>({...v,rain:mode==='water-dry'?0:v.rain})),erosion,sedimentReceipts:receipts,grossMovedM3:receipts.reduce((a,b)=>a+b.grossMovedM3,0),transfers:receipts.reduce((a,b)=>a+b.transfers,0),water:{input:w.input,storage:w.storage,exported:w.exported,evaporated:w.evaporated,residual:w.residual,maxCellCapacityResidualM3:w.maxCellCapacityResidualM3,wetCells:w.volumes.filter(v=>v>1e-8).length,oceanCells:w.ocean.filter(Boolean).length},mesh:mesh.report};
 return {...current,water:w,resolvedWater:w,landscape:summary,limitations:'actual finite water cell volumes/flat datum from resolved triangle geometry; erosion width is coarse source-node basis; no calibrated flow time, sediment/material chemistry or subgrid routing'};
}
