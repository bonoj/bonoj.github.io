import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {connectedAtlas,createConnectedAtlas} from '../connected-atlas-v1.mjs';
import {geologicalStrataRegion} from '../geological-strata-v1.mjs';
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex'),near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`),sum=a=>a.reduce((a,b)=>a+b,0);
const old=JSON.parse(readFileSync(new URL('../evidence/DT004B-material-stratigraphic-exposure.json',import.meta.url))),source=old.native.results.find(x=>x.mode==='strata-resistant');
const anchor=geologicalStrataRegion('strata-resistant');assert.equal(sha(anchor.geology.canonical()),source.canonicalSHA);assert.equal(sha(anchor.frame.heights),source.heightSHA);
const a=connectedAtlas(anchor),desc=a.describe();assert.ok(a.verify());assert.equal(desc.cache.geometryEntries,0);assert.equal(desc.tiles.length,4);assert.equal(desc.adjacency.length,4);assert.equal(desc.materialOwnership.totals.reduce((a,x)=>a+x[1],0)*desc.materialOwnership.volumeQuantumM3,56000);assert.equal(desc.anchor.checkedCollar,1000);
const distant=a.query({x:700,z:700});assert.equal(distant.region,'world:northeast');assert.equal(a.describe().cache.geometryEntries,0);assert.equal(distant.material.knownStockM3,0);assert.equal(distant.water.supported,false);
assert.equal(a.ownerAt(252,252),'world:basin');assert.equal(a.ownerAt(252,504),'world:north');assert.equal(a.query({x:999,z:0}).supported,false);assert.throws(()=>a.query({x:0,z:0,revision:'base',expectedRevision:'final'}),/stale/);
const [cross,local]=desc.features;assert.deepEqual(cross.affectedRegions,['world:basin','world:east']);assert.deepEqual(local.affectedRegions,['world:north']);assert.notEqual(cross.id,local.id);
const center0=a.compile('centre',{revision:'base'});assert.equal(sha(center0.frame.heights),source.heightSHA);assert.deepEqual(center0.frame.heights,anchor.frame.heights);assert.equal(center0.material.ownedKnownVolumeM3,56000);
const center1=a.compile('centre',{revision:'cross'}),east0=a.compile('east',{revision:'base'}),east1=a.compile('east',{revision:'cross'});
assert.notEqual(sha(center0.frame.heights),sha(center1.frame.heights));assert.notEqual(sha(east0.frame.heights),sha(east1.frame.heights));assert.ok(center1.mesh.report.dirtyChunks>0&&center1.mesh.report.dirtyChunks<center1.mesh.report.totalChunks);assert.ok(east1.mesh.report.dirtyChunks>0&&east1.mesh.report.dirtyChunks<east1.mesh.report.totalChunks);
const compareSeam=(left,right,axis)=>{const n=left.frame.size-1;let segments=0,max=0,pointCount=0;
 for(let i=0;i<n;i++){
  const L=axis==='x'?left.mesh.cells[i*n+n-1]:left.mesh.cells[(n-1)*n+i],R=axis==='x'?right.mesh.cells[i*n]:right.mesh.cells[i];
  const l=L.verts.filter(v=>axis==='x'?v.u===1:v.v===1).sort((a,b)=>axis==='x'?a.v-b.v:a.u-b.u),r=R.verts.filter(v=>axis==='x'?v.u===0:v.v===0).sort((a,b)=>axis==='x'?a.v-b.v:a.u-b.u);
  assert.equal(l.length,r.length);segments+=l.length-1;
  for(let k=0;k<l.length;k++){const A=[l[k].x+left.spec.origin[0],l[k].z+left.spec.origin[1],l[k].y],B=[r[k].x+right.spec.origin[0],r[k].z+right.spec.origin[1],r[k].y];near(A[0],B[0]);near(A[1],B[1]);near(A[2],B[2]);max=Math.max(max,Math.abs(A[2]-B[2]));pointCount++;}
 }
 for(let i=0;i<=n*8;i++){const q=-252+i/8*4,la=axis==='x'?left.mesh.sample(252,q):left.mesh.sample(q,252),ra=axis==='x'?right.mesh.sample(-252,q):right.mesh.sample(q,-252);near(la,ra,1e-8);max=Math.max(max,Math.abs(la-ra));}
 return {axis,segments,pointCount,denseSamples:n*8+1,maxDifferenceM:max};
};
const seamBase=compareSeam(center0,east0,'x'),seamCross=compareSeam(center1,east1,'x');
const atCross=a.query({x:252,z:0,revision:'cross'}),atBase=a.query({x:252,z:0,revision:'base'});assert.ok(atCross.heightM>atBase.heightM+.1);assert.ok(atCross.macroFeatures.includes(cross.id));
const eastSide=a.query({x:256,z:0,revision:'cross'});assert.ok(eastSide.macroFeatures.includes(cross.id)&&eastSide.region==='world:east');
const north0=a.compile('north',{revision:'base'}),north1=a.compile('north',{revision:'cross'}),north2=a.compile('north',{revision:'final'});assert.equal(north0.mesh,north1.mesh);assert.equal(north0.meshFingerprint,north1.meshFingerprint);assert.ok(north1.cacheReused);assert.notEqual(north1.meshFingerprint,north2.meshFingerprint);assert.ok(north2.mesh.report.dirtyChunks>0&&north2.mesh.report.dirtyChunks<north2.mesh.report.totalChunks);
const ne0=a.compile('northeast',{revision:'base'}),ne2=a.compile('northeast',{revision:'final'});assert.equal(ne0.mesh,ne2.mesh);assert.ok(ne2.cacheReused);assert.equal(ne0.meshFingerprint,ne2.meshFingerprint);
const center2=a.compile('centre',{revision:'final'}),east2=a.compile('east',{revision:'final'}),overlap=a.compile('seam',{revision:'final'});
const seamFinal=compareSeam(center2,east2,'x'),seamNorth=compareSeam(center2,north2,'z'),seamNE=compareSeam(north2,ne2,'x'),seamEastNE=compareSeam(east2,ne2,'z');
let overlapMax=0,overlapN=0,materialOverlap=0;for(let z=-248.75;z<=248;z+=7.5)for(let x=.125;x<=503.9;x+=7.25){const t=x<=252?center2:east2,local=t.mesh.sample(x-t.spec.origin[0],z-t.spec.origin[1]),v=overlap.mesh.sample(x-252,z);near(local,v,1e-8);overlapMax=Math.max(overlapMax,Math.abs(local-v));overlapN++;}
for(let z=0;z<127;z++)for(let x=0;x<127;x++){const X=x*4,Z=z*4-252,t=X<=252?center2:east2,idx=Math.round((Z-t.spec.origin[1]+252)/4)*127+Math.round((X-t.spec.origin[0]+252)/4);assert.equal(overlap.material.classes[z*127+x],t.material.classes[idx]);materialOverlap++;}
assert.equal(overlap.material.ownedKnownVolumeM3,null);assert.equal(east2.material.ownedKnownVolumeM3,0);assert.equal(north2.material.ownedKnownVolumeM3,0);assert.equal(ne2.material.ownedKnownVolumeM3,0);assert.equal(center2.material.ownedKnownVolumeM3,56000);
const overview=a.compile('overview',{revision:'final'});assert.equal(overview.spec.kind,'coarse-presentation-only');assert.equal(overview.material.ownedKnownVolumeM3,null);let macroSamples=0;
for(let z=0;z<127;z++)for(let x=0;x<127;x++){const X=-252+x*8,Z=-252+z*8,q=a.query({x:X,z:Z,revision:'final',requestedSpacingM:8});assert.equal(q.heightM,overview.frame.heights[z*127+x]);macroSamples++;}
assert.ok(a.describe().cache.geometryEntries<=4);const materialNode=anchor.materialView.classes.findIndex(x=>x>0),X=materialNode%127*4-252,Z=Math.floor(materialNode/127)*4-252,q=a.query({x:X,z:Z,revision:'final'}),q0=a.query({x:X,z:Z,revision:'base'});
assert.equal(q.material.stockOwner,'world:basin');assert.ok(q.material.knownStockM3>0&&q.material.bearingStrength===null&&!q.material.extractionAuthorized);assert.deepEqual(q.material,q0.material);assert.equal(q.heightM,q0.heightM);assert.equal(a.query({x:X+.5,z:Z,revision:'final'}).material.supported,false);assert.equal(a.query({x:252,z:0,revision:'final'}).material.knownStockM3,0);
const bad=createConnectedAtlas(anchor),badBefore=bad.atlasCanonical(),ep=bad.describe().epoch;
assert.throws(()=>bad.applyMacro({stage:'cross',expectedRevision:'base',tick:ep+10000,durationYears:10000,maxAmplitudeM:20,boundary:{id:'bad:material',left:{id:'plate:a',velocity:[0,0]},right:{id:'plate:b',velocity:[-.002,0]},normal:[1,0],x:-84,z:64,radius:30}}),/finite known material/);
assert.equal(badBefore,bad.atlasCanonical());assert.throws(()=>bad.applyMacro({stage:'cross',expectedRevision:'final',tick:ep+1,durationYears:1,maxAmplitudeM:1,boundary:{}}),/stale/);assert.equal(badBefore,bad.atlasCanonical());
assert.ok(a.verify());assert.equal(sha(anchor.geology.canonical()),source.canonicalSHA);
const modeProof=[];for(const [key,revision] of [['overview','base'],['overview','cross'],['overview','final'],['centre','base'],['centre','final'],['east','final'],['north','cross'],['north','final'],['northeast','final'],['seam','cross'],['seam','final']]){
 const r=a.compile(key,{revision});const w=[];for(let z=-240;z<=240;z+=16)for(let x=-240;x<=240;x+=16)w.push(Math.round(r.mesh.sample(x+.125,z+.125)*1e6));assert.ok(r.mesh.report.maxCellVolumeResidualM3<1e-7);modeProof.push({mode:'atlas-'+key+'-'+revision,region:r.spec.region,kind:r.spec.kind,origin:r.spec.origin,spacing:r.frame.spacing,epoch:r.epoch,heightSHA:sha(r.frame.heights),collarSHA:sha(r.collarFrame.heights),materialSHA:sha(r.material.classes),mesoSHA:sha(w),mesh:r.mesh.report,materialOwnedM3:r.material.ownedKnownVolumeM3,windowFeatures:r.windowFeatures,localRevision:r.localRevision});
}
console.log('DT004C_NATIVE '+JSON.stringify({atlasCanonicalSHA:sha(a.atlasCanonical()),anchorCanonicalSHA:sha(anchor.geology.canonical()),anchorHeightSHA:sha(anchor.frame.heights),descriptor:a.describe(),cross,local,dirty:{centreCross:center1.mesh.report.dirtyChunks,eastCross:east1.mesh.report.dirtyChunks,northLocal:north2.mesh.report.dirtyChunks,northCrossReused:north1.cacheReused,northeastReused:ne2.cacheReused},seams:{seamBase,seamCross,seamFinal,seamNorth,seamNE,seamEastNE},overlap:{samples:overlapN,maxM:overlapMax,materialNodes:materialOverlap},macroSamples,sourceMaterial:{node:q,atlasVolumeM3:56000,overlapOwned:null,overviewOwned:null},invalid:{stale:true,unknownRegion:true,finiteMaterialMacroDenied:true},modeProof,qualification:'same global prior + exact inherited finite native anchor, one macro event log, canonical 4m collar seam, 8m overview visual only, no cross-region water or stock transfer'}));
