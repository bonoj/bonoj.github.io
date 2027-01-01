// Another native region input to the existing integrated renderer. No duplicate terrain owner.
import {generateRegion} from './capsule/environment/region-genesis-site.mjs';
import {createGeology} from './capsule/environment/geology-site.mjs?v=dt002b';
import {waterModel} from './capsule/environment/hydrology.mjs';
const region='world:basin',body='body:one',seed=73;
let cached;
export function sourcePrior(){
 if(!cached){const g=generateRegion(seed,{size:127,spacing:4}).frame.land.geology.entities.region.data;cached={size:g.size,spacing:g.spacing,heights:g.heights.map(v=>Math.round(v*1e6)/1e6)};}
 return structuredClone(cached);
}
export const CASES=['prior','convergence','divergence','transform','crosscut','stationary'];
export function geologicalRegion(mode='crosscut'){
 if(!CASES.includes(mode))throw Error('unknown geological history');
 const base=sourcePrior(),g=createGeology({...base,id:region,ancestry:'generated',identity:{mode:'historical',body:{id:body},source:'region-genesis-site analytic prior; micrometre canonical lattice',seed}});
 function event(tick,expectedEpoch,velocity,id='contact:one',normal=[1,0],x=0,z=0){
 return g.applyPlateBoundary({region,body,tick,expectedEpoch,durationYears:tick-expectedEpoch,maxAmplitudeM:65,responseModel:'distinct-v2',boundary:{id,left:{id:id+':left',velocity:[0,0]},right:{id:id+':right',velocity},normal,x,z,radius:140}});
 }
 if(mode==='convergence'||mode==='crosscut')event(10000,0,[-.006,0]);
 if(mode==='divergence')event(10000,0,[.006,0]);
 if(mode==='transform')event(10000,0,[0,.006]);
 if(mode==='stationary')event(10000,0,[0,0]);
 if(mode==='crosscut'){event(20000,10000,[.006,0],'contact:cross',[0,1],0,20);event(30000,20000,[.0,0]);}
 const state=g.snapshot(),data=state.entities[region].data;
 const w=waterModel(g,{region});let water=w.snapshot();for(let i=0;i<4;i++)water=w.step({rain:.012,evap:.004});
 // No living community, crop allocation, artificial building or civic population admitted in deep time.
 const frame={size:data.size,spacing:data.spacing,heights:data.heights,depth:water.depth,ocean:water.ocean,cover:Array.from({length:data.heights.length},()=>[0,0,0,0,0])};
 const features=Object.values(state.entities).filter(e=>e.type==='feature').map(e=>({id:e.id,kind:e.data.kind,tectonic:e.data.tectonic,response:e.data.response}));
 return {mode,region,body,epoch:data.epoch,frame,features,geology:g,water,world:{frame,buildings:[],sites:[],history:[],infrastructure:[],population:0},limitations:'Geological regional heightfield proxy; ecology/civic admission deferred. Four matched water forcing steps, no biological history.'};
}
