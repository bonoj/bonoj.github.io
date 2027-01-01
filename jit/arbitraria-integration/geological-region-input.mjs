// Another native region input to the existing integrated renderer. No duplicate terrain owner.
import {generateRegion} from './capsule/environment/region-genesis-site.mjs?v=ts03';
import {createGeology} from './capsule/environment/geology-site.mjs?v=ts04';
import {evolveResolvedRegion} from './meso-landscape-v1.mjs';
import {waterModel} from './capsule/environment/hydrology.mjs';
const region='world:basin',body='body:one',seed=73;
let cached;
export function sourcePrior(){
 if(!cached){const g=generateRegion(seed,{size:127,spacing:4}).frame.land.geology.entities.region.data;cached={size:g.size,spacing:g.spacing,heights:g.heights.map(v=>Math.round(v*1e6)/1e6)};}
 return structuredClone(cached);
}
export const CASES=['prior','convergence','divergence','transform','crosscut','stationary','impact-small','impact-large','impact-later','later-control','volcano-source','volcano-first','volcano-repeat','water-dry','water-rain','water-eroded'];
export function geologicalRegion(mode='crosscut'){
 if(!CASES.includes(mode))throw Error('unknown geological history');
 if(mode.startsWith('water-'))return evolveResolvedRegion(geologicalRegion('impact-large'),mode);
 const base=sourcePrior(),g=createGeology({...base,id:region,ancestry:'generated',identity:{mode:'historical',body:{id:body},source:'region-genesis-site analytic prior; micrometre canonical lattice',seed}});
 function event(tick,expectedEpoch,velocity,id='contact:one',normal=[1,0],x=0,z=0){
 return g.applyPlateBoundary({region,body,tick,expectedEpoch,durationYears:tick-expectedEpoch,maxAmplitudeM:65,responseModel:'distinct-v2',boundary:{id,left:{id:id+':left',velocity:[0,0]},right:{id:id+':right',velocity},normal,x,z,radius:140}});
 }
 const volcanic=mode.startsWith('volcano-');
 const crossed=mode==='crosscut'||mode.startsWith('impact-')||mode==='later-control'||volcanic;
 if(mode==='convergence'||crossed)event(10000,0,[-.006,0]);
 if(mode==='divergence')event(10000,0,[.006,0]);
 if(mode==='transform')event(10000,0,[0,.006]);
 if(mode==='stationary')event(10000,0,[0,0]);
 if(crossed){event(20000,10000,[.006,0],'contact:cross',[0,1],0,20);event(30000,20000,[.0,0]);}
 if(mode.startsWith('impact-')||volcanic){
  const large=mode!=='impact-small';
  g.applyNaturalImpact({id:large?'natural:basin-large':'natural:basin-small',origin:'natural-planetary-history',region,body,tick:40000,expectedEpoch:30000,x:76,z:64,radiusM:large?52:26,depthM:large?19:9,seed:73});
 }
 if(mode==='later-control')event(40000,30000,[0,0]);
 if(mode==='impact-later'||mode==='later-control')event(50000,40000,[-.002,0],'contact:later',[1,0],76,64);
 if(volcanic){
  g.admitVolcanicSource({id:'magma:west',ventId:'vent:west',kind:'magmatic',origin:'declared-subsurface-proxy',material:'modeled-igneous',region,body,tick:45000,expectedEpoch:40000,x:-84,z:64,radiusM:56,volumeQuanta:3500000000,heatUnits:3500});
  if(mode!=='volcano-source')g.applyVolcanicDeposit({id:'vent:west:first',sourceId:'magma:west',region,body,tick:50000,expectedEpoch:45000,expectedSourceRevision:0,volumeQuanta:2000000000,radiusM:56,seed:73});
  if(mode==='volcano-repeat')g.applyVolcanicDeposit({id:'vent:west:second',sourceId:'magma:west',region,body,tick:60000,expectedEpoch:50000,expectedSourceRevision:1,volumeQuanta:1500000000,radiusM:44,seed:91});
 }
 const state=g.snapshot(),data=state.entities[region].data;
 const w=waterModel(g,{region});let water=w.snapshot();for(let i=0;i<4;i++)water=w.step({rain:.012,evap:.004});
 // No living community, crop allocation, artificial building or civic population admitted in deep time.
 const frame={size:data.size,spacing:data.spacing,heights:data.heights,depth:water.depth,ocean:water.ocean,cover:Array.from({length:data.heights.length},()=>[0,0,0,0,0])};
 const features=Object.values(state.entities).filter(e=>e.type==='feature').map(e=>({id:e.id,kind:e.data.kind,tectonic:e.data.tectonic,response:e.data.response,...(e.data.naturalImpact?{naturalImpact:e.data.naturalImpact}:{}),...(e.data.volcanic?{volcanic:e.data.volcanic}:{})}));
 const sources=Object.values(state.entities).filter(e=>e.type==='volcanic-source').map(e=>({id:e.id,...e.data}));
 return {mode,region,body,epoch:data.epoch,frame,features,sources,geology:g,water,world:{frame,buildings:[],sites:[],history:[],infrastructure:[],population:0},limitations:'Geological regional heightfield proxy; ecology/civic admission deferred. Four matched water forcing steps, no biological history.'};
}
