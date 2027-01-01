import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createMesoSurface,createGeologicalMeso} from '../meso-surface-v1.mjs';
import {mesoWaterModel,mapLegacyNodeStorage,triangleCapacity} from '../meso-water-v1.mjs';
import {clipFlatWaterTriangle} from '../meso-water-projection-v1.mjs';
import {sedimentTransfers} from '../meso-landscape-v1.mjs';
import {geologicalRegion} from '../geological-region-input.mjs';
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const clos=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
const flat=createMesoSurface({size:5,spacing:4,heights:Array(25).fill(2)}),opts={region:'flat',epoch:0,closed:true};
const w=mesoWaterModel(flat,opts).step({rain:.1,evap:0});clos(w.storage,25.6);assert.equal(w.fluxes.length,0);assert.ok(w.volumes.every(x=>x===w.volumes[0]));assert.ok(w.levels.every(x=>x===w.levels[0]));
const offsets=Array.from({length:16},(_,i)=>(i%4)*.001),offset=mesoWaterModel(flat,{...opts,hydraulicOffsets:offsets}).step({rain:.1,evap:0});assert.ok(offset.fluxes.length>0);clos(offset.storage,w.storage);assert.deepEqual(sedimentTransfers(flat,offset,{erosion:.16,maxCellDepthM:.06}),[]);
assert.ok(offset.fluxes.every(f=>f.sourceMeanBedM===f.receiverMeanBedM));
const tc=triangleCapacity(0,1,2,2,1),clip=clipFlatWaterTriangle({x:0,z:0,y:0},{x:2,z:0,y:1},{x:0,z:2,y:2},1);clos(tc.area,1);clos(tc.volume,1/3);clos(clip.volume,tc.volume);clos(clip.area,tc.area);assert.ok(clip.positions.filter((_,i)=>i%3===1).every(x=>x===1));
const mapped=mapLegacyNodeStorage([.2,.1,0,0,.3,0,.1,.05,.2],3,4);clos(mapped.total,mapped.input);assert.equal(mapped.legacyNominalAreaM2,144);assert.equal(mapped.resolvedAreaM2,64);
const mound=createMesoSurface({size:5,spacing:4,heights:Array.from({length:25},(_,i)=>i%5===0||i%5===4||i<5||i>=20?4:0)});
const basin=mesoWaterModel(mound,{region:'basin',epoch:0,seaLevel:1}).step({rain:.2});assert.equal(basin.ocean.filter(Boolean).length,0);assert.ok(basin.storage>0);
const open=createMesoSurface({size:5,spacing:4,heights:Array(25).fill(-1)}),ocean=mesoWaterModel(open,{region:'ocean',epoch:0}).step({rain:.2});assert.ok(ocean.ocean.every(Boolean));assert.equal(ocean.storage,0);assert.equal(ocean.input,0);
const initial=geologicalRegion('impact-large'),base=initial.frame.heights;assert.equal(sha(base),'04efe080d4c5cdcbc6b9295c094b5238b88efea5ab71d2029dc19d2aa3fdfc85');const proof={};let eroded;
for(const mode of ['water-dry','water-rain','water-eroded']){
 const r=geologicalRegion(mode),again=geologicalRegion(mode),mesh=createGeologicalMeso(r),v=r.resolvedWater;
 assert.equal(r.geology.canonical(),again.geology.canonical());assert.deepEqual(v,again.resolvedWater);assert.ok(r.geology.verify());clos(v.residual,0,1e-5);assert.ok(v.maxCellCapacityResidualM3<1e-7);
 let finiteVolume=0,area=0,maxCellVolumeError=0;
 for(let k=0;k<mesh.cells.length;k++){if(!v.ocean[k]&&v.volumes[k]===0)continue;const m=mesh.cells[k],datum=v.levels[k];let stock=0;
  for(let j=0;j<m.indices.length;j+=3){const p=clipFlatWaterTriangle(...m.indices.slice(j,j+3).map(i=>m.verts[i]),datum);stock+=p.volume;area+=p.area;}
  if(!v.ocean[k]){finiteVolume+=stock;maxCellVolumeError=Math.max(maxCellVolumeError,Math.abs(stock-v.volumes[k]));}
 }
 clos(finiteVolume,v.storage,1e-5);clos(area,v.wetArea.reduce((a,b)=>a+b,0),1e-5);
 assert.equal(r.features.find(f=>f.naturalImpact).naturalImpact.cutQuanta,3362608816);
 const changed=r.frame.heights.map((h,i)=>Math.round(h*1e6)-Math.round(base[i]*1e6));
 if(mode!=='water-eroded'){assert.equal(sha(r.frame.heights),sha(base));assert.equal(r.landscape.transfers,0);}else{
  assert.ok(r.landscape.transfers>0&&r.landscape.grossMovedM3>0);assert.equal(changed.reduce((a,b)=>a+b,0),0);
  assert.ok(r.landscape.sedimentReceipts.every(x=>x.netQuanta===0&&x.cutM3===x.fillM3));
  assert.ok(r.features.filter(f=>f.sediment).every(f=>f.sediment.transfers.every(x=>x.physicalDropM>0)));
  eroded=r;
 }
 const centre=Math.floor((64+252)/4)*126+Math.floor((76+252)/4);
 assert.equal(v.ocean[centre],false);
 proof[mode]={heightSHA:sha(r.frame.heights),canonicalSHA:sha(r.geology.canonical()),waterSHA:sha(v),landscape:r.landscape,renderedFiniteVolumeM3:finiteVolume,renderedWetAreaM2:area,maxCellGeometryVolumeErrorM3:maxCellVolumeError,centre:{index:centre,volumeM3:v.volumes[centre],levelM:v.levels[centre],wetAreaM2:v.wetArea[centre],ocean:v.ocean[centre]},changedNodes:changed.filter(x=>x!==0).length,maximumGeologicChangeM:Math.max(...changed.map(Math.abs))/1e6};
}
assert.equal(proof['water-dry'].landscape.water.storage,0);assert.ok(proof['water-rain'].landscape.water.storage>0&&proof['water-rain'].centre.volumeM3>0);assert.notEqual(proof['water-eroded'].heightSHA,proof['water-rain'].heightSHA);
const old=eroded.geology.canonical(),e=eroded.epoch,frame=eroded.frame;assert.throws(()=>eroded.geology.applyMesoSediment({id:'bad:sediment',region:eroded.region,tick:e+1,expectedEpoch:e-1,expectedHeights:frame.heights,waterStepId:'invalid',erosion:.1,maxCellDepthM:.06,transfers:[]}));assert.equal(eroded.geology.canonical(),old);
assert.throws(()=>mesoWaterModel(flat,{...opts,previous:w})); // same old epoch stale
console.log('TS04A_PROOF '+JSON.stringify({schema:1,flat:{uniform:w.volumes[0],fluxes:w.fluxes.length,offsetFluxes:offset.fluxes.length,offsetSediment:0},analyticTriangle:{...tc,clipVolume:clip.volume},legacyMap:{...mapped,volumes:undefined},basin:{storage:basin.storage,ocean:basin.ocean.filter(Boolean).length},openOcean:{storage:ocean.storage,ocean:ocean.ocean.filter(Boolean).length},proof,negative:['stale geology','stale water remap','physical flat hydraulic offset cannot erode','dry no-rain control']}));
