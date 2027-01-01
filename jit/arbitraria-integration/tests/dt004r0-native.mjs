import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {geologicalRegion} from '../geological-region-input.mjs';
import {createGeology} from '../capsule/environment/geology-site.mjs';
import {sampledTerrain} from '../capsule/environment/geological-feature-query.mjs';
const c=JSON.parse(readFileSync(new URL('../terrain-benchmark-contract-v1.json',import.meta.url))),sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const M=1e6,half=c.extentM/2;
function fixture(name){
 const f=c.fixtures[name];if(name==='flat')return ()=>f.heightM;
 if(name==='smooth')return (x,z)=>2+f.heightM*Math.exp(-((x-f.centre[0])**2+(z-f.centre[1])**2)/(f.widthM**2));
 if(name==='sharp')return (x,z)=>f.baseM+Math.max(0,f.reliefM-f.sideSlope*Math.abs(x-f.centreX+.35*z));
 return x=>x<.75?f.lowM:f.highM;
}
function grid(fn,spacing){const size=c.extentM/spacing+1,heights=Array.from({length:size*size},(_,i)=>fn(i%size*spacing-half,Math.floor(i/size)*spacing-half));return {size,spacing,heights};}
function evaluate(name,spacing){
 const fn=fixture(name),d=grid(fn,spacing),step=c.referenceEvaluationSpacingM;
 let max=0,sq=0,N=0,maxTriangleDifference=0;
 for(let z=-half;z<=half;z+=step)for(let x=-half;x<=half;x+=step){const p=sampledTerrain(d,x,z),e=Math.abs(p.projectedTriangleHeightM-fn(x,z));max=Math.max(max,e);sq+=e*e;N++;maxTriangleDifference=Math.max(maxTriangleDifference,Math.abs(p.projectedTriangleHeightM-p.heightM));}
 const section=[];for(let x=-half;x<=half;x+=step)section.push({x,y:sampledTerrain(d,x,0).projectedTriangleHeightM,ref:fn(x,0)});
 const crest=section.reduce((a,b)=>b.y>a.y?b:a),truth=section.reduce((a,b)=>b.ref>a.ref?b:a);
 let transition=null;if(name==='scarp'){const lo=c.fixtures.scarp.lowM,hi=c.fixtures.scarp.highM;const a=section.find(p=>p.y>=lo+.05*(hi-lo)),b=section.find(p=>p.y>=lo+.95*(hi-lo));transition=b.x-a.x;}
 return {spacing,vertices:d.heights.length,maxErrorM:max,rmsErrorM:Math.sqrt(sq/N),maxTriangleBilinearDifferenceM:maxTriangleDifference,crest:{x:crest.x,height:crest.y,referenceX:truth.x,referenceHeight:truth.ref,heightErrorM:Math.abs(truth.ref-crest.y),locationErrorM:Math.abs(truth.x-crest.x)},scarpTransitionM:transition};
}
const fixtures=Object.fromEntries(Object.keys(c.fixtures).map(name=>[name,[c.coarseSpacingM,...c.comparisonSpacingM].map(s=>evaluate(name,s))]));
assert.ok(fixtures.flat.every(x=>x.maxErrorM===0));assert.ok(fixtures.smooth[2].maxErrorM<=c.futureTS03Targets.smoothMaxErrorM);
assert.ok(fixtures.sharp[0].crest.heightErrorM>c.futureTS03Targets.sharpCrestHeightErrorM);
assert.ok(fixtures.sharp[2].crest.heightErrorM<=c.futureTS03Targets.sharpCrestHeightErrorM);
assert.ok(fixtures.scarp[0].scarpTransitionM>fixtures.scarp[1].scarpTransitionM);
// Actual source and previous scenarios: no mutation or refinement admitted.
const prior=geologicalRegion('prior'),ridge=geologicalRegion('convergence'),cross=geologicalRegion('crosscut'),small=geologicalRegion('impact-small'),large=geologicalRegion('impact-large'),volc=geologicalRegion('volcano-repeat');
const checks={prior:'5a2c3bef89cd4d761bcc150be744b2044688ddf39f0d04d7df009b1747584469',ridge:'8c8635cfb3ef5ca972cf5700c831c663c02e5ed7c2e73e560b6ba0dd2cc2007c',cross:'3eb7bdf13f6ed207b7e005aacad808db9612661c5aa84d68967bac91aedef96f',small:'308641c092fdaafe72a688155e47ad133ff86a4ea755ae330c5331b6526716c4',large:'04efe080d4c5cdcbc6b9295c094b5238b88efea5ab71d2029dc19d2aa3fdfc85',volc:'409140210c5eddd59e40480c6f8b77c13c5c78672af14c14883bb5b7e2179c6d'};
const regions={prior,ridge,cross,small,large,volc},receipts={};
for(const [name,r] of Object.entries(regions)){
 assert.equal(sha(r.frame.heights),checks[name]);const old=r.geology.canonical(),s=r.geology.featureSurvey(),d=s.describe(),key=d.key;
 assert.equal(d.initialPrior.representation,'verified-analytic-model');assert.equal(d.grid.spacingM,4);
 assert.deepEqual(d,r.geology.featureSurvey().describe());assert.equal(s.query({x:1.25,z:2,requestedSpacingM:.25,expectedRevision:key}).physicalResolution,'unsupported finer physical detail; sampled interpolation only');
 assert.equal(s.query({x:900,z:0}).supported,false);assert.throws(()=>r.geology.queryTerrain({x:0,z:0,expectedRevision:'stale'}));assert.throws(()=>s.query({x:0,z:0,requestedSpacingM:0}));
 assert.equal(r.geology.canonical(),old);assert.equal(r.geology.verify(),true);
 receipts[name]={sha:checks[name],canonicalSHA:sha(old),revision:d.revision,features:d.features.map(({id,kind,representation,sharpness,ledger})=>({id,kind,representation,sharpness,ledger}))};
}
const rs=ridge.geology.featureSurvey(),rf=rs.describe().features.find(f=>f.kind==='uplift-fold'),rk=rf.id;
let exact=0;
for(let z=-252;z<=252;z+=4)for(let x=-252;x<=252;x+=4){const p=rs.query({x,z}),v=rs.featureSample({id:rk,x,z}),expected=Math.round((Math.round(p.initialModelReferenceM*M)/M+v.deltaM)*M)/M;exact=Math.max(exact,Math.abs(expected-p.heightM));}
assert.ok(exact<1e-9);
let ridgeErrors=[],ridgeSection=[];
for(let x=-144;x<=144;x+=.25){const p=rs.query({x,z:0}),v=rs.featureSample({id:rk,x,z:0}),ref=p.initialModelReferenceM+v.deltaM;ridgeSection.push({x,source:p.heightM,triangle:p.projectedTriangleHeightM,ref});ridgeErrors.push(Math.abs(ref-p.projectedTriangleHeightM));}
const crest=key=>ridgeSection.reduce((a,b)=>b[key]>a[key]?b:a);
const actualRidge={feature:rk,gridNodeReferenceMaxErrorM:exact,reference:'verified analytic prior plus known historical fold delta, not admitted finer physical terrain',sectionMaxErrorM:Math.max(...ridgeErrors),sectionRMSErrorM:Math.sqrt(ridgeErrors.reduce((s,v)=>s+v*v,0)/ridgeErrors.length),sampledCrest:{x:crest('triangle').x,y:crest('triangle').triangle},knownModelCrest:{x:crest('ref').x,y:crest('ref').ref}};
const base=cross.geology.featureSurvey(),craterReports={};
for(const [name,r] of Object.entries({small,large})){
 const s=r.geology.featureSurvey(),feature=r.features.find(f=>f.naturalImpact),rec=feature.naturalImpact;
 const x=76,z=64,rad=rec.supportRadiusM/1.65,sections=[];assert.equal(s.featureSample({id:feature.id,x:x+.25,z}).supported,false);
 for(const [i,u] of rec.nodes){const X=i%127*4-252,Z=Math.floor(i/127)*4-252;assert.equal(s.featureSample({id:feature.id,x:X,z:Z}).deltaQuanta,u);}
 assert.equal(s.featureSample({id:feature.id,x:240,z:240}).deltaM,0);
 for(let k=0;k<16;k++){const a=k*Math.PI/8;let peak=-Infinity,rAt=0,maxTriDifference=0;for(let rr=rad;rr<rad*1.65;rr+=.25){const X=x+rr*Math.cos(a),Z=z+rr*Math.sin(a),after=s.query({x:X,z:Z}),before=base.query({x:X,z:Z}),h=after.projectedTriangleHeightM-before.projectedTriangleHeightM;if(h>peak){peak=h;rAt=rr;}maxTriDifference=Math.max(maxTriDifference,Math.abs(after.heightM-after.projectedTriangleHeightM));}sections.push({azimuth:k*Math.PI/8,peakDeltaM:peak,peakRadiusM:rAt,nativeVsMeshMaxM:maxTriDifference});}
 craterReports[name]={feature:feature.id,ledgerCutQuanta:rec.cutQuanta,ledgerFillQuanta:rec.fillQuanta,netQuanta:rec.netQuanta,reference:'no finer physical oracle for discrete rim ledger; measured cross-section of current recorded grid only',rimPeakRangeM:[Math.min(...sections.map(x=>x.peakDeltaM)),Math.max(...sections.map(x=>x.peakDeltaM))],rimRadiusRangeM:[Math.min(...sections.map(x=>x.peakRadiusM)),Math.max(...sections.map(x=>x.peakRadiusM))],maxNativeVsMeshDifferenceM:Math.max(...sections.map(x=>x.nativeVsMeshMaxM)),sections};
}
const vs=volc.geology.featureSurvey(),vf=volc.features.find(f=>f.volcanic),node=vf.volcanic.nodes[0],X=node[0]%127*4-252,Z=Math.floor(node[0]/127)*4-252;
assert.equal(vs.featureSample({id:vf.id,x:X,z:Z}).deltaQuanta,node[1]);assert.equal(vs.featureSample({id:vf.id,x:X+.25,z:Z}).supported,false);
const ss=cross.geology.featureSurvey(),sh=cross.features.find(f=>f.kind==='shear'),h=sh.response.horizontalDisplacement[0];assert.deepEqual(ss.featureSample({id:sh.id,x:h[0]%127*4-252,z:Math.floor(h[0]/127)*4-252}).horizontalM,h.slice(1));assert.equal(ss.featureSample({id:sh.id,x:h[0]%127*4-252+.25,z:Math.floor(h[0]/127)*4-252}).supported,false);
const authored=createGeology({id:'authored:sampled',size:9,spacing:4,heights:grid(fixture('sharp'),4).heights,identity:{mode:'authored',source:'supplied coarse sharp fixture'}});
assert.equal(authored.featureSurvey().describe().initialPrior.representation,'recorded-samples-only');
const stale=authored.featureSurvey().describe().key;authored.apply({id:'dated:fold',tick:1,kind:'fold',radius:12,amplitude:2});assert.throws(()=>authored.queryTerrain({x:0,z:0,expectedRevision:stale}));assert.equal(authored.featureSurvey().query({x:1.25,z:0,requestedSpacingM:.25}).initialModelReferenceM,null);
console.log('DT004R0_PROOF '+JSON.stringify({schema:1,benchmark:sha(c),fixtures,actualRidge,craterReports,receipts,negative:['stale revision','invalid requested spacing','out of region','discrete subgrid unsupported','authored unknown fine source','changed-owner stale query'],projectionNote:'native bilinear authoritative current query versus existing triangle interpolation diagnostic; do not replace either during TS01'}));
