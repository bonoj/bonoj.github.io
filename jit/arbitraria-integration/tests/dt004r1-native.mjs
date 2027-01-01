import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createSignedSolid,topologyReport} from '../signed-solid-kernel-v1.mjs';
import {connectedAtlas} from '../connected-atlas-v1.mjs';
import {createSituatedSolidPatch} from '../situated-solid-patch-v1.mjs';
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex'),near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b} tol ${t}`);
const clean=x=>{const {boundaryEdges,...s}=x;return s;};
function closedControls(){
 const results={};for(const [name,f,V] of [['sphere',(x,y,z)=>1.7-Math.hypot(x,y,z),4*Math.PI*1.7**3/3],['box',(x,y,z)=>Math.min(x+1.15,1.35-x,y+.85,1.25-y,z+.95,1.45-z),2.5*2.1*2.4]]){
  for(const spacing of [.5,.25]){
   const s=createSignedSolid({min:[-3,-3,-3],max:[3,3,3],spacing,sampleField:f}),top=s.topology(),error=Math.abs(s.volume()-V)/V;assert.equal(top.internalBoundary,0);assert.equal(top.boundary,0);assert.equal(top.nonManifold,0);assert.equal(top.orientationMismatch,0);near(top.meshSignedVolume,s.volume(),1e-6);assert.ok(error<.12);
   assert.ok(s.sample(0,0,0)>0&&s.sample(2.9,0,0)<0);const c=s.vertical(0,0);assert.equal(c.intersectionsM.length,2);
   if(name==='box')assert.ok(top.verticalFaces>0&&top.undersideFaces>0);
   results[name+spacing]={volume:s.volume(),analytic:V,relativeError:error,topology:clean(top),column:c};
  }
  assert.ok(results[name+.25].relativeError<=results[name+.5].relativeError+1e-8);
 }
 const fn=(X,Z)=>{const cx=-10,cz=6,r=4.4,h=1.55,dx=X-cx,dz=Z-cz,a=Math.atan2(dz,dx),edge=r*(1+.08*Math.sin(5*a+cx)+.05*Math.sin(9*a+cz)),t=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-edge+.3)/1.05));return 1.15+h*(1-t*t*(3-2*t));};
 const mesa=createSignedSolid({min:[-16,-2,-16],max:[16,4,16],spacing:.5,sampleField:(x,y,z)=>Math.min(fn(x,z)-y,y+1.15)});const topBefore=mesa.vertical(-10,6);near(topBefore.highestSurfaceM,2.7,1e-8);assert.equal(topBefore.intersectionsM.length,2);const before=mesa.volume();
 const shape=(x,y,z)=>Math.min(1.1-Math.hypot(x+10,z-6),y+1.4,3.4-y),bounds={min:[-11.1,-1.4,4.9],max:[-8.9,3.4,7.1]};
 // Separate exact through-hole control on an existing modeled mesa slab.
 const b=mesa.applyVoid({id:'through-hole',expectedRevision:0,shape,bounds});assert.ok(b.removedModeledGeometryM3>0);assert.ok(mesa.sample(-10,0,6)<0);const after=mesa.vertical(-10,6);assert.equal(after.intersectionsM.length,0);const repeat=mesa.applyVoid({id:'through-hole-repeat',expectedRevision:1,shape,bounds});assert.equal(repeat.changedNodes,0);near(repeat.removedModeledGeometryM3,0);assert.throws(()=>mesa.applyVoid({id:'through-hole',expectedRevision:2,shape,bounds}),/duplicate/);
 results.strandMesa={summit:topBefore.highestSurfaceM,slabVolumeBefore:before,bore:b,after,repeat,topology:clean(mesa.topology()),qualification:'exact known Strand mesa and donor through-hole sign operation, bounded volume geometry only; not natural geological genesis'};
 console.log('DT004R1_CONTROL '+JSON.stringify(results));
}
function verticalMesh(pos,x,z){
 const ys=[];for(const c of pos){const a=c.positions;for(let i=0;i<a.length;i+=9){const [ax,ay,az,bx,by,bz,cx,cy,cz]=a.slice(i,i+9),det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(det)<1e-12)continue;const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det,w=1-u-v;if(Math.min(u,v,w)>=-1e-9)ys.push(u*ay+v*by+w*cy);}}
 return ys.sort((a,b)=>a-b).filter((v,i,a)=>i===0||v-a[i-1]>1e-7);
}
function nativeActual(){
 const old=JSON.parse(readFileSync(new URL('../evidence/DT004C-connected-atlas-and-scale-interface.json',import.meta.url))),atlas=connectedAtlas(),canonical=atlas.atlasCanonical(),anchor=atlas.anchorCanonical,parent=atlas.compile('centre',{revision:'final'}),before=sha(parent.frame.heights);
 assert.equal(sha(canonical),old.native.atlasCanonicalSHA);assert.equal(sha(anchor),old.native.anchorCanonicalSHA);assert.equal(before,old.native.modeProof.find(x=>x.mode==='atlas-centre-final').heightSHA);
 const p=createSituatedSolidPatch(atlas),site=p.site,{cx,cy,cz,r}=site,results={};
 const probePoint={x:cx+.17,z:cz-3.1};
 function capture(mode){const q=p.packet(),column=p.column(probePoint.x,probePoint.z),rays=verticalMesh(q.chunks,probePoint.x,probePoint.z);assert.equal(rays.length,column.intersectionsM.length);for(let k=0;k<rays.length;k++)near(rays[k],column.intersectionsM[k],1e-7);
  assert.equal(q.seam.orientationErrors,0);assert.equal(q.seam.topology.internalBoundary,0);assert.equal(q.seam.topology.nonManifold,0);assert.equal(q.seam.topology.orientationMismatch,0);assert.ok(q.seam.rawMicroParentHeightErrorM<1e-7);assert.equal(q.knownMaterialDebitedM3,0);
  return {mode,revision:q.revision,source:q.sourceFingerprint,fieldSHA:sha(Array.from(p.solid.field)),packetSHA:sha(q),geometrySHA:sha(q.chunks.map(x=>x.positions)),parentReplacementsSHA:sha(q.parentReplacements),seam:q.seam,core:q.core,fieldGrid:q.grid,site:q.site,initialVolumeM3:q.initialModeledVolumeM3,parentVolumeM3:q.parentVolumeM3,sourceToMicroVolumeResidualM3:q.sourceToMicroVolumeResidualM3,volumeM3:q.modeledVolumeM3,removedM3:q.removedModeledGeometryM3,history:q.history,probePoint,column,rays,sourceMaterial:'unknown; no authorization; original central owner unchanged'};
 }
 results['solid-collar']=capture('solid-collar');assert.equal(results['solid-collar'].column.intersectionsM.length,1);const beforeField=sha(Array.from(p.solid.field));assert.throws(()=>p.advance('scarp-notch',{expectedRevision:1,expectedSource:p.source}),/stale/);assert.equal(sha(Array.from(p.solid.field)),beforeField);
 const cliff=p.advance('scarp-notch',{expectedRevision:0,expectedSource:p.source});assert.ok(cliff.removedModeledGeometryM3>0&&cliff.dirtyChunks<cliff.totalChunks&&cliff.unaffectedChunksRetained>0);results['solid-cliff']=capture('solid-cliff');assert.ok(results['solid-cliff'].seam.topology.verticalFaces>results['solid-collar'].seam.topology.verticalFaces);
 const cave=p.advance('arched-undercut',{expectedRevision:1,expectedSource:p.source});assert.ok(cave.removedModeledGeometryM3>0&&cave.dirtyChunks<cave.totalChunks&&cave.unaffectedChunksRetained>0);results['solid-undercut']=capture('solid-undercut');
 const col=results['solid-undercut'].column;assert.ok(col.intersectionsM.length>=3&&col.legacyHeightQuery.supported===false&&results['solid-undercut'].seam.topology.undersideFaces>0);
 assert.equal(p.query(cx,cy,cz-3).occupancy,'modeled-void');assert.equal(p.query(cx,cy+r+0.7,cz-3).occupancy,'modeled-solid');assert.equal(p.query(cx,cy-r-.7,cz-3).occupancy,'modeled-solid');for(let z=cz-4;z<=cz+3;z+=.25)assert.equal(p.query(cx,cy,z).occupancy,'modeled-void','actual connected modeled entrance');
 assert.equal(p.query(cx,results['solid-undercut'].core.min[1]-1,cz).supported,false);const outside=p.column(cx+13,cz);assert.equal(outside.supported,false);near(outside.parentSurfaceM,parent.mesh.sample(cx+13,cz));assert.throws(()=>p.query(cx,cy,cz,{expectedRevision:0}),/stale/);
 assert.equal(sha(atlas.atlasCanonical()),sha(canonical));assert.equal(sha(atlas.anchorCanonical),sha(anchor));assert.equal(sha(atlas.compile('centre',{revision:'final'}).frame.heights),before);assert.equal(atlas.describe().materialOwnership.totals.reduce((a,x)=>a+x[1],0)*atlas.describe().materialOwnership.volumeQuantumM3,56000);
 const replay=createSituatedSolidPatch(atlas);replay.advance('scarp-notch',{expectedRevision:0,expectedSource:replay.source});replay.advance('arched-undercut',{expectedRevision:1,expectedSource:replay.source});assert.equal(sha(replay.packet()),results['solid-undercut'].packetSHA);
 const proof={atlasCanonicalSHA:sha(canonical),anchorCanonicalSHA:sha(anchor),heightSHA:before,collarSHA:sha(parent.collarFrame.heights),materialSHA:sha(parent.material.classes),results,occupancy:{void:p.query(cx,cy,cz-3),roof:p.query(cx,cy+r+.7,cz-3),floor:p.query(cx,cy-r-.7,cz-3),outside,entranceConnected:true,routeAuthorized:false},totalKnownParentMaterialM3:56000,replay:true,qualification:'actual atlas center physical terrain, occupancy-only bounded declared scarp and cave geometry; no geological material debited/real excavation; native parent mesh exact outside core'};
 console.log('DT004R1_NATIVE '+JSON.stringify(proof));
}
if(process.env.DT004R1_CASE==='control')closedControls();else nativeActual();
