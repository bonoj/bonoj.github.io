// Native geology extension for actual Arbitraria volcanic histories: no new region/terrain generator.
import {geologicalRegion} from './geological-region-input.mjs?v=ts04';
import {openStratigraphicGeology} from './capsule/environment/stratigraphic-material-v1.mjs';
import {createMesoSurface} from './meso-surface-v1.mjs';
import {mesoWaterModel} from './meso-water-v1.mjs';
import {createGeology} from './capsule/environment/geology-site.mjs?v=ts04';
const check=(v,m)=>{if(!v)throw Error(m)},M=1e6;
export const STRATA_CASES=['strata-initial','strata-weak','strata-resistant'];
export const STRATA_FORCING=Array.from({length:12},(_,i)=>({rain:i<5?.12:0,evap:i<7?.008:0}));
function evolve({base,region,policy,mode,forcing,control=null,closed=false}){
 const geology=openStratigraphicGeology(base,region),before=base.snapshot().entities[region].data,tick=before.epoch+1;
 const admission=geology.admit({id:'layer-inventory',tick,expectedEpoch:before.epoch,policy,control});
 function refresh(){const s=geology.snapshot(),d=s.entities[region].data,n=d.size;return {s,d,frame:{size:n,spacing:d.spacing,heights:d.heights,depth:Array(n*n).fill(0),ocean:Array(n*n).fill(false),cover:Array.from({length:n*n},()=>[0,0,0,0,0])}};}
 let c=refresh(),mesh=createMesoSurface(c.frame),model=mesoWaterModel(mesh,{region,epoch:c.d.epoch,closed}),water=model.snapshot(),steps=[],total=0,initialHeights=c.frame.heights.slice(),initialView=geology.materialView();
 for(const [k,f] of forcing.entries()){
  water=model.step(f);const before=water,proposal=geology.applyWaterSediment({id:'strata-step-'+(k+1),waterStepId:'strata-water-'+(k+1),tick:c.d.epoch+1,expectedEpoch:c.d.epoch,expectedRevision:c.d.stratigraphy.revision,water,erosion:.16,maxCellDepthM:.06});
  if(proposal.committed){c=refresh();mesh=createMesoSurface(c.frame,{previous:mesh});model=mesoWaterModel(mesh,{region,epoch:c.d.epoch,closed,previous:before});water=model.snapshot();check(Math.abs(before.storage-water.storage-(water.exported-before.exported))<1e-6,'strata water remap balance');}
  total+=proposal.grossMovedM3;
  steps.push({step:k+1,forcing:f,committed:proposal.committed,grossMovedM3:proposal.grossMovedM3,cutM3:proposal.cutM3??0,fillM3:proposal.fillM3??0,transferredByLot:proposal.stratigraphic?.transferredByLot??[],transferredByResistance:proposal.stratigraphic?.transferredByResistance??[],depletedTopLayers:proposal.stratigraphic?.depletedTopLayers??0,newKnownNodes:proposal.stratigraphic?.newKnownNodes??0,stats:proposal.stats,fluxCount:before.fluxes.length,waterBefore:before.storage,waterAfter:water.storage,waterExportedOnRemap:water.exported-before.exported,waterResidual:water.residual,dirtyChunks:proposal.committed?mesh.dirtyChunks.length:0});
 }
 c=refresh();const materialView=geology.materialView(),summary=materialView.summary,delta=c.frame.heights.map((v,i)=>Math.round(v*M)-Math.round(initialHeights[i]*M)),changed=delta.filter(x=>x!==0).length;
 const features=Object.values(c.s.entities).filter(e=>e.type==='feature').map(e=>({id:e.id,kind:e.data.kind,tectonic:e.data.tectonic,response:e.data.response,...(e.data.naturalImpact?{naturalImpact:e.data.naturalImpact}:{}),...(e.data.volcanic?{volcanic:e.data.volcanic}:{}),...(e.data.sediment?{sediment:{grossMovedM3:e.data.sediment.grossMovedM3,cutM3:e.data.sediment.cutM3,fillM3:e.data.sediment.fillM3}}:{}),...(e.data.strata?{strata:e.data.strata}:{}),...(e.data.stratigraphic?{stratigraphic:{policy:e.data.stratigraphic.policy,depletedTopLayers:e.data.stratigraphic.depletedTopLayers,exactLotBalance:e.data.stratigraphic.exactLotBalance}}:{})}));
 const sources=Object.values(c.s.entities).filter(e=>e.type==='volcanic-source').map(e=>({id:e.id,...e.data}));
 check(delta.reduce((a,b)=>a+b,0)===0,'native net geometry ledger');check(Math.abs(water.residual)<1e-5,'water ledger');
 const landscape={mode,policy,steps:forcing.length,forcing,water:{input:water.input,storage:water.storage,exported:water.exported,evaporated:water.evaporated,residual:water.residual,wetCells:water.volumes.filter(v=>v>1e-8).length,oceanCells:water.ocean.filter(Boolean).length},grossMovedM3:total,transfers:steps.reduce((a,x)=>a+x.stats.admitted,0),sedimentReceipts:steps,changedNodes:changed,maxChangeM:Math.max(...delta.map(Math.abs))/M,netHeightQuanta:0,material:{admission,final:summary,exposureChanges:materialView.classes.filter((x,i)=>x!==initialView.classes[i]).length,initialExposureNodes:admission.exposedNodes,finalExposureNodes:summary.exposedNodes},mesh:mesh.report,limitations:'actual finite node material and native adjacent water flux; declared bounded erosion-response classes, no material chemistry or real strength; no calibrated time; HYD water presentation remains separately rejected'};
 return {mode,region,body:before.identity?.body?.id??null,epoch:c.d.epoch,frame:c.frame,features,sources,geology,water,resolvedWater:water,landscape,materialView,initialHeights,initialView,world:{frame:c.frame,buildings:[],sites:[],history:[],infrastructure:[],population:0},limitations:landscape.limitations};
}
export function geologicalStrataRegion(mode='strata-initial'){
 check(STRATA_CASES.includes(mode),'unknown strata case');const r=geologicalRegion('volcano-repeat'),policy=mode==='strata-weak'?'weatherable-upper':'resistant-upper';
 return evolve({base:r.geology,region:r.region,policy,mode,forcing:mode==='strata-initial'?[]:STRATA_FORCING});
}
// Same Strand reference geometry, at 1m recorded source spacing (native
// mathematical control, not a new scene or invented regional mesa origin).
export function strandMesaControl(policy,{dry=false}={}){
 const fn=(X,Z)=>{const cx=-10,cz=6,r=4.4,h=1.55,dx=X-cx,dz=Z-cz,a=Math.atan2(dz,dx),edge=r*(1+.08*Math.sin(5*a+cx)+.05*Math.sin(9*a+cz)),t=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-edge+.3)/1.05));return 1.15+h*(1-t*t*(3-2*t));};
 const size=33,spacing=1,id='strand-mesa-control',heights=Array.from({length:size*size},(_,i)=>Math.round(fn(i%size-16,Math.floor(i/size)-16)*M)/M);
 const base=createGeology({id,size,spacing,heights,ancestry:'unknown'}),lower=[],upper=[];
 for(let i=0;i<heights.length;i++){if(i%size===0||i%size===size-1||i<size||i>=size*(size-1))continue;lower.push([i,500000]);if(heights[i]>=2.50)upper.push([i,50000]);}
 return evolve({base,region:id,policy,mode:'mesa:'+policy+(dry?':dry':''),forcing:dry?[]:Array.from({length:16},(_,i)=>({rain:i<4?.1:0,evap:0})),control:{kind:'declared-mesa-control',lower,upper},closed:true});
}
