// DT004R1 situated patch on the actual DT004C collared physical mesh. The
// signed field owns only the bounded core and qualified vertical sampling band;
// its parent remains the original atlas heightfield outside. Collar is read-only.
import {createSignedSolid,topologyReport} from './signed-solid-kernel-v1.mjs';
import {fingerprint} from './kernel/identity.mjs';
const check=(v,m)=>{if(!v)throw Error(m)},eps=1e-7,key=p=>p.map(v=>Math.round(v*1e8)).join(','),avg=t=>t[0].map((_,i)=>t.reduce((s,p)=>s+p[i],0)/t.length),sum=a=>a.reduce((s,v)=>s+v,0);
const triFrom=(a,i)=>Array.from({length:3},(_,k)=>a.slice(i+k*3,i+k*3+3));
const close=(a,b)=>Math.abs(a-b)<eps;
const sideDefs=b=>[{axis:0,fixed:b.min[0],p:2,lo:b.min[2],hi:b.max[2]},{axis:0,fixed:b.max[0],p:2,lo:b.min[2],hi:b.max[2]},{axis:2,fixed:b.min[2],p:0,lo:b.min[0],hi:b.max[0]},{axis:2,fixed:b.max[2],p:0,lo:b.min[0],hi:b.max[0]}];
const on=(p,s)=>close(p[s.axis],s.fixed)&&p[s.p]>=s.lo-eps&&p[s.p]<=s.hi+eps;
function seamJoin(parent,core,field){
 const sides=sideDefs(core),parentAt=(x,z)=>parent.mesh.sample(x,z),pool=sides.map(()=>new Map());let rawMicError=0,rawParError=0,parentEdgeCount=0,microEdgeCount=0;
 const canonical=(p,s)=>{const q=p.slice();q[s.axis]=s.fixed;q[s.p]=Math.round(q[s.p]*1e8)/1e8;q[1]=parentAt(q[0],q[2]);return q;};
 function snap(p){for(const s of sides)if(on(p,s))return canonical(p,s);return p.slice();}
 function side(a,b){return sides.findIndex(s=>on(a,s)&&on(b,s)&&Math.abs(a[s.p]-b[s.p])>eps);}
 function register(a,b,kind){const i=side(a,b);if(i<0)return;const s=sides[i];for(const p of [a,b]){const error=Math.abs(p[1]-parentAt(p[0],p[2]));if(kind==='micro')rawMicError=Math.max(rawMicError,error);else rawParError=Math.max(rawParError,error);const q=canonical(p,s);pool[i].set(Math.round(q[s.p]*1e8),q);}if(kind==='micro')microEdgeCount++;else parentEdgeCount++;}
 const skipped=[],candidates=[],mesh=parent.mesh,n=mesh.size-1;
 for(let i=0;i<mesh.cells.length;i++){const c=mesh.cells[i],xs=c.verts.map(v=>v.x),zs=c.verts.map(v=>v.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  if(x0>=core.min[0]-eps&&x1<=core.max[0]+eps&&z0>=core.min[2]-eps&&z1<=core.max[2]+eps){skipped.push(i);continue;}
  const touches=(close(x1,core.min[0])||close(x0,core.max[0]))&&z1>core.min[2]+eps&&z0<core.max[2]-eps||(close(z1,core.min[2])||close(z0,core.max[2]))&&x1>core.min[0]+eps&&x0<core.max[0]-eps;
  if(!touches)continue;const pos=[];for(let k=0;k<c.indices.length;k+=3){const t=c.indices.slice(k,k+3).map(j=>c.verts[j]).map(v=>[v.x,v.y,v.z]);pos.push(...t.flat());for(let j=0;j<3;j++)register(t[j],t[(j+1)%3],'parent');}candidates.push({index:i,positions:pos});
 }
 check(skipped.length>0&&candidates.length>0,'whole parent cell patch');
 // Real iso boundary edges only on the outer core. Non-conforming or unsupported
 // boundary fails before renderer sees it.
 const raw=field.topology();check(raw.internalBoundary===0&&raw.nonManifold===0&&raw.orientationMismatch===0,'native signed patch internal topology');
 for(const [a,b] of raw.boundaryEdges)register(a,b,'micro');
 check(rawMicError<1e-7&&rawParError<1e-7&&microEdgeCount>0&&parentEdgeCount>0,'micro-parent seam discrepancy');
 const ordered=pool.map((m,i)=>[...m.values()].sort((a,b)=>a[sides[i].p]-b[sides[i].p]));
 // Split only triangles whose boundary edges need extra collinear seam vertices.
 // Use an interior centroid fan when necessary, preserving the original plane
 // and its orientation, including corner triangles with two stitched edges.
 function stitch(pos){let out=[],split=0;
  for(let i=0;i<pos.length;i+=9){const orig=triFrom(pos,i),t=orig.map(snap),polygon=[];let added=false;
   for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3];polygon.push(a);const k=side(a,b);if(k<0)continue;const s=sides[k],A=a[s.p],B=b[s.p],lo=Math.min(A,B),hi=Math.max(A,B),between=ordered[k].filter(p=>p[s.p]>lo+eps&&p[s.p]<hi-eps);if(A>B)between.reverse();if(between.length){added=true;polygon.push(...between);}}
   if(!added)out.push(...t.flat());else{split++;const c=avg(t);for(let j=0;j<polygon.length;j++)out.push(...c,...polygon[j],...polygon[(j+1)%polygon.length]);}
  }
  return {positions:out,split};
 }
 const replacements=candidates.map(c=>({index:c.index,...stitch(c.positions)})),microChunks=[...field.chunks.values()].map(c=>({id:c.id,volume:c.volume,...stitch(c.positions)}));
 const micro=microChunks.flatMap(x=>x.positions),stitched=topologyReport(micro,core);check(stitched.boundary>0&&stitched.internalBoundary===0&&stitched.nonManifold===0&&stitched.orientationMismatch===0,'stitched signed patch topology');
 const edges=(pos)=>{const m=new Map();for(let i=0;i<pos.length;i+=9){const t=triFrom(pos,i);for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3];if(side(a,b)<0)continue;const ka=key(a),kb=key(b),k=[ka,kb].sort().join('|'),e=m.get(k)??{count:0,dir:0};e.count++;e.dir+=ka<kb?1:-1;m.set(k,e);}}return m;};
 const a=edges(replacements.flatMap(x=>x.positions)),b=edges(micro);check(a.size===b.size,'seam edge counts');let orientationErrors=0;
 for(const [k,v] of a){const q=b.get(k);check(q&&v.count===1&&q.count===1,'unmatched physical seam');if(v.dir+q.dir!==0)orientationErrors++;}
 check(orientationErrors===0,'seam orientation mismatch');
 return {skipped,replacements,microChunks,receipt:{rawMicroBoundaryEdges:raw.boundary,matchedSeamEdges:a.size,rawMicroParentHeightErrorM:rawMicError,rawParentHeightErrorM:rawParError,parentEdgeCount,microEdgeCount,parentSplitTriangles:sum(replacements.map(x=>x.split)),microSplitTriangles:sum(microChunks.map(x=>x.split)),parentCellsSkipped:skipped.length,parentCollarCellsRetriangulated:candidates.length,orientationErrors,topology:{...stitched,boundaryEdges:undefined},seamPoints:ordered.map(x=>x.length),qualification:'whole native parent cells replaced; exact shared polyline, seam vertices inserted on both meshes, no duplicate top geometry'}};
}
export function createSituatedSolidPatch(atlas,{sourceRevision='final'}={}){
 const parent=atlas.compile('centre',{revision:sourceRevision}),source=parent.meshFingerprint,spacing=.5,cx=76,cz=12,r=2,core={min:[cx-12,0,cz-12],max:[cx+12,0,cz+12]},hs=[];
 // Actual southern crater rim from inherited DT004B/DT004C center tile. Use
 // measured parent roof heights to site the declared cavity, not a new terrain.
 for(let z=core.min[2]-4;z<=core.max[2]+4;z+=spacing)for(let x=core.min[0]-4;x<=core.max[0]+4;x+=spacing)hs.push(parent.mesh.sample(x,z));
 const min=Math.min(...hs),max=Math.max(...hs),roof=[];
 for(let z=cz-7;z<=cz;z+=spacing)for(let x=cx-r;x<=cx+r;x+=spacing)roof.push(parent.mesh.sample(x,z));
 const cy=Math.floor((Math.min(...roof)-r-1.25)/spacing)*spacing;
 core.min[1]=Math.floor(Math.min(min-5,cy-r-3)/spacing)*spacing;core.max[1]=Math.ceil((max+4)/spacing)*spacing;
 const lower=[core.min[0]-4,core.min[1],core.min[2]-4],upper=[core.max[0]+4,core.max[1],core.max[2]+4],n=parent.frame.size,s=parent.frame.spacing,h=(n-1)*s/2;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*s-h,z=j*s-h;if(x>=lower[0]&&x<=upper[0]&&z>=lower[2]&&z<=upper[2])check(parent.material.classes[j*n+i]===0,'patch intersects qualified finite material; owner debit not available');}
 const sampled=new Map(),surface=(x,z)=>{const k=x+','+z;if(!sampled.has(k))sampled.set(k,parent.mesh.sample(x,z));return sampled.get(k);};
 const solid=createSignedSolid({min:lower,max:upper,spacing,core,sampleField:(x,y,z)=>surface(x,z)-y,chunkSize:10}); // bounded band, no artificial lower surface.
 const initialSeam=seamJoin(parent,core,solid);
 // Exact native parent triangular-cell integral gives corresponding model
 // solid volume in same vertical band; micro approximation explicitly measured.
 const parentVolume=initialSeam.skipped.reduce((a,i)=>a+parent.mesh.cells[i].integral-core.min[1]*s*s,0),initialVolume=solid.initial().volumeM3,initialResidual=initialVolume-parentVolume;
 check(Math.abs(initialResidual)<=Math.max(.005*parentVolume,.05*(core.max[0]-core.min[0])*(core.max[2]-core.min[2])),'source-to-micro geometric volume bound');
 let revision=0,mode='solid-collar',currentSeam=initialSeam;const history=[];
 const edits=[
  {id:'scarp-notch',bounds:{min:[cx-4.5,cy-r-.5,cz],max:[cx+4.5,core.max[1]-1,cz+6]},shape:(x,y,z)=>Math.min(x-(cx-4.5),(cx+4.5)-x,y-(cy-r-.5),(core.max[1]-1)-y,z-cz,cz+6-z),meaning:'declared local geometrical scarp cut, not natural erosion simulation or material extraction'},
  {id:'arched-undercut',bounds:{min:[cx-r,cy-r,cz-7],max:[cx+r,cy+r,cz+1]},shape:(x,y,z)=>Math.min(r-Math.hypot(x-cx,y-cy),z-(cz-7),cz+1-z),meaning:'connected horizontal void beneath parent terrain, actual modeled occupancy, no extraction/material authorization'}
 ];
 function advance(opId,{expectedRevision,expectedSource}){
  check(expectedRevision===revision&&expectedSource===source&&revision<edits.length&&edits[revision].id===opId,'stale/unordered signed patch edit');
  const edit=edits[revision],prior=new Map([...solid.chunks].map(([k,c])=>[k,c.positions])),v=solid.applyVoid({id:opId,expectedRevision:revision,shape:edit.shape,bounds:edit.bounds});revision++;mode=opId==='scarp-notch'?'solid-cliff':'solid-undercut';currentSeam=seamJoin(parent,core,solid);
  let identical=0;for(const [k,c] of solid.chunks)if(!v.dirtyIds.includes(k)){check(c.positions===prior.get(k),'unaffected chunk identity');identical++;}
  history.push({...v,meaning:edit.meaning,unaffectedChunksRetained:identical,sourceRevision,sourceFingerprint:source,seam:currentSeam.receipt});
  return history.at(-1);
 }
 function query(x,y,z,{expectedRevision=revision,expectedSource=source}={}){
  check(expectedRevision===revision&&expectedSource===source,'stale patch query');
  const f=solid.sample(x,y,z);
  if(f===null)return {supported:false,reason:'outside bounded qualified occupancy band/footprint; parent surface only if in source region',parentSurfaceM:parent.mesh.sample(x,z),material:null};
  return {supported:true,source,revision,field:f,occupancy:f>0?'modeled-solid':f<0?'modeled-void':'surface',material:'unknown',bearingStrength:null,extractionAuthorized:false,physicalDistance:false};
 }
 function column(x,z,{expectedRevision=revision}={}){
  check(expectedRevision===revision,'stale column query');const c=solid.vertical(x,z);
  if(!c.supported)return {...c,parentSurfaceM:parent.mesh.sample(x,z),authority:'native atlas meso outside patch'};return {...c,authority:'bounded signed tetra occupancy',legacyHeightQuery:c.surfaceOnlySupported?{supported:true,heightM:c.highestSurfaceM}:{supported:false,reason:'multi-valued or no surface; consumer must use occupancy/intersections'},material:'unknown',bearingStrength:null,extractionAuthorized:false};
 }
 function packet(){
  const classes=parent.material.classes,fieldFingerprint=fingerprint(Array.from(solid.field));
  return {schema:1,id:'patch:crater-south-rim',sourceRevision,sourceFingerprint:source,revision,mode,core,collar:{min:lower,max:upper,spacingM:4,ownership:'read-only outside replaced core'},grid:{spacingM:spacing,dims:solid.dims,origin:lower,sign:'positive modeled solid, nonpositive void; not exact SDF'},site:{cx,cy,cz,r,roofSampleMinM:Math.min(...roof)},fieldFingerprint,parentVolumeM3:parentVolume,initialModeledVolumeM3:initialVolume,sourceToMicroVolumeResidualM3:initialResidual,modeledVolumeM3:solid.volume(),removedModeledGeometryM3:initialVolume-solid.volume(),knownMaterialDebitedM3:0,material:'unknown; no excavation/extraction/load-bearing authorization',history:history.slice(),seam:currentSeam.receipt,skippedCells:currentSeam.skipped,parentReplacements:currentSeam.replacements.map(r=>({index:r.index,positions:r.positions})),chunks:currentSeam.microChunks.map(c=>({id:c.id,positions:c.positions,volume:c.volume})),qualification:'declared situated geometric controls, not natural cliff/cave history; no real material mass or water/route/support authorization'};
 }
 return {parent,solid,core,site:{cx,cy,cz,r},source,initialSeam,advance,query,column,packet};
}
