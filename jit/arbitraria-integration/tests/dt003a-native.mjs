import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {geologicalRegion} from '../geological-region-input.mjs';
import {createGeology} from '../capsule/environment/geology-site.mjs';
const M=1e6,sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const base=geologicalRegion('crosscut'),baseH=base.frame.heights,proof={};
assert.equal(sha(baseH),'3eb7bdf13f6ed207b7e005aacad808db9612661c5aa84d68967bac91aedef96f');
for(const mode of ['impact-small','impact-large','impact-later','later-control']){
 const r=geologicalRegion(mode),repeat=geologicalRegion(mode),state=r.geology.snapshot();
 assert.equal(r.geology.canonical(),repeat.geology.canonical());assert.ok(r.geology.verify());
 const features=r.features.filter(f=>f.naturalImpact),f=features[0],c=f?.naturalImpact;
 const residual=r.water.input-r.water.exported-r.water.evaporated-r.water.storage;assert.ok(Math.abs(residual)<1e-6);
 if(mode==='later-control')assert.equal(features.length,0);else{
  assert.equal(features.length,1);assert.equal(c.previousFeature,'plate:contact:one:30000');assert.equal(c.externalMaterial,'unmodeled; no imported or exported modeled volume');
  assert.equal(c.cutQuanta,c.fillQuanta);assert.equal(c.rimQuanta+c.apronQuanta,c.fillQuanta);assert.equal(c.netQuanta,0);
  const ev=state.events.find(e=>e.id===c.eventId);assert.ok(ev.causes.includes('epoch:plate:contact:one:30000'));assert.equal(state.links['feature:'+f.id].to,r.region);
  if(mode!=='impact-later'){
   const d=r.frame.heights.map((h,i)=>Math.round(M*h)-Math.round(M*baseH[i])),nodes=new Map(c.nodes);
   assert.ok(d.every((u,i)=>u===(nodes.get(i)??0)));
   assert.ok(c.nodes.every(([i])=>Math.hypot(i%127*4-252-76,Math.floor(i/127)*4-252-64)<c.supportRadiusM));
   // Integral of exact piecewise-linear node deltas on the native triangle grid:
   // cell triangle area/3 times sum of its three node deltas.
   let triSum=0;for(let z=0;z<126;z++)for(let x=0;x<126;x++){const i=z*127+x;triSum+=d[i]+d[i+127]+d[i+1]+d[i+127]+d[i+128]+d[i+1];}
   assert.equal(triSum,0);
   assert.equal(d.reduce((a,b)=>a+b,0),0);
  }else{
   const origin=geologicalRegion('impact-large').features.find(x=>x.naturalImpact).naturalImpact;
   assert.deepEqual(c,origin);assert.ok(state.events.at(-1).causes.includes(c.eventId));assert.equal(r.features.at(-1).kind,'uplift-fold');
  }
  const centre=(64+252)/4*127+(76+252)/4;
  const radius=c.supportRadiusM/1.65;
  const changed=r.frame.heights.filter((h,i)=>h!==baseH[i]).length;
  proof[mode]={epoch:r.epoch,canonicalSHA:sha(r.geology.canonical()),heightSHA:sha(r.frame.heights),feature:f.id,prior:c.previousFeature,radius,depth:c.depthProxyM,cutQuanta:c.cutQuanta,fillQuanta:c.fillQuanta,cutM3:c.cutM3,fillM3:c.fillM3,netQuanta:c.netQuanta,cutNodes:c.cutNodes,rimNodes:c.rimNodes,apronNodes:c.apronNodes,minDelta:c.minimumDeltaM,maxDelta:c.maximumDeltaM,centreHeight:r.frame.heights[centre],centrePrior:baseH[centre],centreWater:r.water.depth[centre],centreOcean:r.water.ocean[centre],centreCatchment:r.water.catchment[centre],waterResidual:residual,changed,featureKinds:r.features.map(f=>f.kind)};
 }else proof[mode]={epoch:r.epoch,canonicalSHA:sha(r.geology.canonical()),heightSHA:sha(r.frame.heights),waterResidual:residual,featureKinds:r.features.map(f=>f.kind)};
}
assert.ok(proof['impact-large'].cutM3>proof['impact-small'].cutM3);
assert.ok(proof['impact-large'].minDelta<proof['impact-small'].minDelta);
assert.ok(proof['impact-large'].maxDelta>0&&proof['impact-small'].maxDelta>0);
assert.notEqual(proof['impact-later'].heightSHA,proof['later-control'].heightSHA);
assert.notEqual(proof['impact-later'].heightSHA,proof['impact-large'].heightSHA);
const g=base.geology,request={id:'native:control',origin:'natural-planetary-history',region:base.region,body:base.body,tick:40000,expectedEpoch:30000,x:76,z:64,radiusM:26,depthM:9,seed:1};
let old=g.canonical(),negative=[];
function reject(name,patch){assert.throws(()=>g.applyNaturalImpact({...request,...patch}));assert.equal(g.canonical(),old);negative.push(name);}
reject('stale',{expectedEpoch:20000});reject('nonmonotonic',{tick:30000});reject('unsupported edge support',{x:240});reject('underresolved',{radiusM:4});reject('invalid depth',{depthM:-1});reject('foreign region',{region:'other:region'});reject('foreign body',{body:'other:body'});reject('unmodeled external material',{externalMaterial:'100 units'});reject('wrong declared origin',{origin:'unknown'});reject('invalid source seed',{seed:NaN});
g.applyNaturalImpact(request);old=g.canonical();reject('duplicate source at later epoch',{expectedEpoch:40000,tick:50000});
const flat=createGeology({id:'authored',size:63,spacing:4,heights:Array(3969).fill(15),ancestry:'unknown',identity:{mode:'authored',source:'declared flat prior'}});
flat.applyNaturalImpact({...request,id:'authored:crater',region:'authored',body:null,expectedEpoch:0,tick:10000,x:0,z:0});assert.ok(flat.surface(0,0)<15);assert.ok(flat.verify());
console.log('DT003A_PROOF '+JSON.stringify({priorSHA:sha(baseH),proof,negative,authoredFlatCentre:flat.surface(0,0),triangleLedger:'exact signed interior-node integral'}));
