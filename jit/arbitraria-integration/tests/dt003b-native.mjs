import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {geologicalRegion} from '../geological-region-input.mjs';
import {createGeology} from '../capsule/environment/geology-site.mjs';
const M=1e6,sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const prior=geologicalRegion('impact-large'),base=prior.frame.heights,proof={};
assert.equal(sha(base),'04efe080d4c5cdcbc6b9295c094b5238b88efea5ab71d2029dc19d2aa3fdfc85');
for(const mode of ['volcano-source','volcano-first','volcano-repeat']){
 const r=geologicalRegion(mode),again=geologicalRegion(mode),state=r.geology.snapshot(),s=r.sources[0],features=r.features.filter(f=>f.volcanic);
 assert.equal(r.geology.canonical(),again.geology.canonical());assert.ok(r.geology.verify());
 assert.equal(r.sources.length,1);assert.equal(s.region,r.region);assert.equal(s.initialQuanta,s.remainingQuanta+s.depositedQuanta);assert.equal(s.initialHeatUnits,s.remainingHeatUnits+s.spentHeatUnits);
 assert.equal(state.links['source:'+s.id].to,r.region);
 assert.deepEqual(r.features.find(f=>f.naturalImpact).naturalImpact,prior.features.find(f=>f.naturalImpact).naturalImpact);
 const actualDelta=r.frame.heights.map((h,i)=>Math.round(h*M)-Math.round(base[i]*M)),expected=new Map();
 for(const f of features){const q=f.volcanic;assert.equal(state.links['origin:'+f.id].to,s.id);assert.equal(state.links['feature:'+f.id].to,r.region);
  assert.equal(q.sourceBeforeQuanta-q.sourceAfterQuanta,q.depositQuanta);assert.equal(q.heatBefore-q.heatAfter,q.thermalDebit);
  assert.ok(q.nodes.every(([i,u])=>u>0));
  const radius=state.entities[f.id].data.radius;
  for(const [i,u] of q.nodes){assert.ok(Math.hypot(i%127*4-252-s.x,Math.floor(i/127)*4-252-s.z)<radius);expected.set(i,(expected.get(i)??0)+u);}
 }
 assert.ok(actualDelta.every((u,i)=>u===(expected.get(i)??0)));
 const deposited=actualDelta.reduce((a,b)=>a+b,0);assert.equal(deposited,s.depositedQuanta);
 let tri=0;for(let z=0;z<126;z++)for(let x=0;x<126;x++){const i=z*127+x;tri+=actualDelta[i]+actualDelta[i+127]+actualDelta[i+1]+actualDelta[i+127]+actualDelta[i+128]+actualDelta[i+1];}
 assert.equal(tri,6*deposited);
 const material=r.geology.volcanicMaterialAt(-84,64),off=r.geology.volcanicMaterialAt(200,200),nonnode=r.geology.volcanicMaterialAt(-83.5,64);
 assert.equal(material.layers.length,features.length);assert.equal(material.extractionAuthorized,false);assert.equal(off.layers.length,0);assert.equal(nonnode.supported,false);
 assert.equal(features.length,s.revision);if(features.length>0)assert.ok(features[0].volcanic.previousEruption===null);if(features.length===2){assert.equal(features[1].volcanic.previousEruption,features[0].id);assert.ok(state.events.at(-1).causes.includes(features[0].volcanic.eventId));}
 const residual=r.water.input-r.water.exported-r.water.evaporated-r.water.storage;assert.ok(Math.abs(residual)<1e-6);
 const centre=(64+252)/4*127+(-84+252)/4;
 proof[mode]={epoch:r.epoch,canonicalSHA:sha(r.geology.canonical()),heightSHA:sha(r.frame.heights),source:s.id,vent:s.ventId,initialQuanta:s.initialQuanta,remainingQuanta:s.remainingQuanta,depositedQuanta:s.depositedQuanta,initialHeat:s.initialHeatUnits,remainingHeat:s.remainingHeatUnits,spentHeat:s.spentHeatUnits,depositM3:s.depositedQuanta*s.volumePerQuantumM3,remainingM3:s.remainingQuanta*s.volumePerQuantumM3,changed:expected.size,peakDelta:Math.max(...actualDelta)/M,centreHeight:r.frame.heights[centre],centrePrior:base[centre],material,featureKinds:r.features.map(f=>f.kind),events:features.map(f=>({id:f.id,previous:f.volcanic.previousEruption,depositM3:f.volcanic.depositM3,sourceBefore:f.volcanic.sourceBeforeQuanta,sourceAfter:f.volcanic.sourceAfterQuanta,thermalDebit:f.volcanic.thermalDebit,maximumDeltaM:f.volcanic.maximumDeltaM,nodes:f.volcanic.nodes.length})),waterResidual:residual};
}
assert.equal(proof['volcano-source'].heightSHA,sha(base));assert.equal(proof['volcano-source'].depositM3,0);
assert.equal(proof['volcano-first'].depositM3,32000);assert.equal(proof['volcano-first'].remainingM3,24000);assert.equal(proof['volcano-repeat'].depositM3,56000);assert.equal(proof['volcano-repeat'].remainingQuanta,0);assert.equal(proof['volcano-repeat'].remainingHeat,0);assert.ok(proof['volcano-repeat'].peakDelta>proof['volcano-first'].peakDelta);
const neg=[];
function deny(g,label,fn){const old=g.canonical();assert.throws(fn);assert.equal(g.canonical(),old);neg.push(label);}
const e={id:'test:deposit',sourceId:'magma:west',region:prior.region,body:prior.body,tick:50000,expectedEpoch:45000,expectedSourceRevision:0,volumeQuanta:1e9,radiusM:40,seed:7};
deny(prior.geology,'no source',()=>prior.geology.applyVolcanicDeposit({...e,expectedEpoch:40000}));
const s=geologicalRegion('volcano-source').geology;
for(const [name,patch] of [['stale epoch',{expectedEpoch:40000}],['stale source revision',{expectedSourceRevision:1}],['unknown source',{sourceId:'absent'}],['overdraw',{volumeQuanta:3500000001}],['outside vent',{radiusM:80}],['negative material',{volumeQuanta:-1}],['foreign body',{body:'other'}],['foreign region',{region:'other'}]])deny(s,name,()=>s.applyVolcanicDeposit({...e,...patch}));
const exhausted=geologicalRegion('volcano-repeat').geology;deny(exhausted,'exhausted repeat',()=>exhausted.applyVolcanicDeposit({...e,tick:70000,expectedEpoch:60000,expectedSourceRevision:2,volumeQuanta:1}));
const first=geologicalRegion('volcano-first').geology;deny(first,'duplicate event',()=>first.applyVolcanicDeposit({...e,id:'vent:west:first',tick:60000,expectedEpoch:50000,expectedSourceRevision:1,volumeQuanta:1e6}));
const auth=(body)=>createGeology({id:'authored',size:63,spacing:4,heights:Array(3969).fill(15),ancestry:'unknown',identity:{mode:'authored',source:'flat volcanic control',body}});
const src={id:'small',ventId:'vent',region:'authored',body:'body:test',kind:'magmatic',origin:'declared-subsurface-proxy',material:'modeled-igneous',tick:10000,expectedEpoch:0,x:0,z:0,radiusM:40,volumeQuanta:1e9,heatUnits:1};
const thermal=auth({id:'body:test',heat:.1,volatiles:0});thermal.admitVolcanicSource(src);
deny(thermal,'adequate material but inadequate heat',()=>thermal.applyVolcanicDeposit({...e,sourceId:'small',region:'authored',body:'body:test',tick:20000,expectedEpoch:10000,volumeQuanta:2e6}));
thermal.applyVolcanicDeposit({...e,sourceId:'small',region:'authored',body:'body:test',tick:20000,expectedEpoch:10000,volumeQuanta:1e6});
deny(thermal,'heat exhausted with material remaining',()=>thermal.applyVolcanicDeposit({...e,sourceId:'small',region:'authored',body:'body:test',tick:30000,expectedEpoch:20000,expectedSourceRevision:1,volumeQuanta:1}));
const zero=auth({id:'body:test',heat:0,volatiles:0});deny(zero,'zero body heat',()=>zero.admitVolcanicSource(src));
const rich=auth({id:'body:test',heat:.1,volatiles:.9});deny(rich,'cryovolcanism unsupported even with volatile-rich body',()=>rich.admitVolcanicSource({...src,kind:'cryovolcanic'}));
deny(zero,'cryovolcanism unsupported dry body',()=>zero.admitVolcanicSource({...src,kind:'cryovolcanic'}));
console.log('DT003B_PROOF '+JSON.stringify({priorSHA:sha(base),proof,negative:neg,thermalControl:{remaining:thermal.snapshot().entities['volcanic-source:small'].data.remainingQuanta,remainingHeat:thermal.snapshot().entities['volcanic-source:small'].data.remainingHeatUnits},triangleLedger:'exact signed interior-node basis integral; source debit equals positive deposit'}));
