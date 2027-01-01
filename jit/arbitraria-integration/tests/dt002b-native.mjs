import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {geologicalRegion,CASES,sourcePrior} from '../geological-region-input.mjs';
import {createGeology} from '../capsule/environment/geology-site.mjs';
const sha=v=>createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const source=sourcePrior(),base=source.heights,proof={};
for(const mode of ['prior','convergence','divergence','transform','crosscut','stationary']){
 const r=geologicalRegion(mode),repeat=geologicalRegion(mode),delta=r.frame.heights.map((v,i)=>v-base[i]),features=r.features.map(f=>({id:f.id,kind:f.kind,previous:f.tectonic.previousFeature,changed:f.response.changedNodes,min:f.response.minDeltaM,max:f.response.maxDeltaM,horizontal:f.response.horizontalDisplacement.length,maxSlip:f.response.horizontalDisplacement.reduce((a,[i,x,z])=>Math.max(a,Math.hypot(x,z)),0)}));
 assert.equal(r.geology.canonical(),repeat.geology.canonical());assert.ok(r.geology.verify());assert.deepEqual(r.frame.heights,repeat.frame.heights);assert.ok(r.frame.cover.every(x=>x.every(v=>v===0)));assert.equal(r.world.buildings.length,0);assert.equal(r.world.population,0);
 assert.ok(delta.every((v,i)=>v===0||Math.hypot(i%127*4-252,Math.floor(i/127)*4-252)<140||mode==='crosscut'&&Math.hypot(i%127*4-252,Math.floor(i/127)*4-272)<140));
 const residual=r.water.input-r.water.exported-r.water.evaporated-r.water.storage;assert.ok(Math.abs(residual)<1e-6);
 proof[mode]={epoch:r.epoch,heightSHA:sha(r.frame.heights),canonicalSHA:sha(r.geology.canonical()),min:Math.min(...delta),max:Math.max(...delta),mean:delta.reduce((a,b)=>a+b,0)/delta.length,changed:delta.filter(x=>x!==0).length,features,waterResidual:residual};
}
assert.equal(proof.prior.heightSHA,proof.stationary.heightSHA);assert.equal(proof.stationary.changed,0);
assert.ok(proof.convergence.max>30&&proof.convergence.mean>0);
assert.ok(proof.divergence.min< -30&&proof.divergence.mean<0);
assert.equal(proof.transform.features[0].kind,'shear');assert.ok(proof.transform.features[0].horizontal>0&&proof.transform.features[0].maxSlip>2);
assert.equal(new Set(['convergence','divergence','transform'].map(k=>proof[k].heightSHA)).size,3);
assert.deepEqual(proof.crosscut.features.map(x=>x.kind),['uplift-fold','shear','observation']);assert.equal(proof.crosscut.features.at(-1).previous,proof.crosscut.features[0].id);assert.equal(proof.crosscut.features.at(-1).changed,0);
const flat=createGeology({id:'region',size:33,spacing:4,heights:Array(1089).fill(5),ancestry:'unknown',identity:{mode:'authored',source:'flat control'}});
const q={region:'region',body:null,tick:10000,expectedEpoch:0,durationYears:10000,maxAmplitudeM:24,responseModel:'distinct-v2',boundary:{id:'contact',left:{id:'a',velocity:[0,0]},right:{id:'b',velocity:[0,.002]},normal:[1,0],x:0,z:0,radius:40}};
flat.applyPlateBoundary(q);const v=flat.snapshot().entities.region.data.heights;assert.ok(v.every(x=>Math.abs(x-5)<1e-12));assert.ok(flat.snapshot().entities['plate:contact:10000'].data.response.horizontalDisplacement.length>0);
const old=flat.canonical();
for(const bad of [{...q,tick:20000,expectedEpoch:10000,boundary:{...q.boundary,id:'edge',radius:80}},{...q,tick:20000,expectedEpoch:10000,responseModel:'unknown'},q]){assert.throws(()=>flat.applyPlateBoundary(bad));assert.equal(flat.canonical(),old);}
console.log('DT002B_PROOF '+JSON.stringify({proof,flatShearMaxError:Math.max(...v.map(x=>Math.abs(x-5))),negativeControls:3}));
