import {clipFlatWaterTriangle} from './meso-water-projection-v1.mjs';
import {planTerrainLOD,chooseTerrainLOD} from './terrain-lod-v1.mjs';
import {createAtlasMicroSurface} from './atlas-soil-refinement-v1.mjs';
import {createAtlasMesoSurface} from './atlas-meso-surface-v1.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Same existing scene, terrain materials, source water and camera. Only ground
// and source water projection switch to the proven conforming physical surface.
export function createMesoProjection(T,{root,groundMaterial,waterMaterial,vertexStyle}){
 const parent=new T.Group();parent.name='native-meso-terrain-chunks';parent.userData.projectionRole='heightfield-receiver';root.add(parent);
 const chunks=new Map();let surface=null,baseSurface=null,soilState=null,lastRegion=null,lastSoilUpdate=null,frame=null,resolved=null,materialView=null,windowKey=null,previousPatch=null,previousParentReplacementSHA=null,sourceOrigin=[0,0],lod=null,geometryGeneration=0,lodSwitches=0;const localSolids=new Map();
 function field(a,x,z,f=frame){const n=f.size,s=f.spacing,h=(n-1)*s/2,u=clamp((x+h)/s,0,n-1),v=clamp((z+h)/s,0,n-1),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),p=u-i,q=v-j,k=j*n+i;return a[k]*(1-p)*(1-q)+a[k+1]*p*(1-q)+a[k+n]*(1-p)*q+a[k+n+1]*p*q;}
 function update(region,{soilOnly=false}={}){
  const key=region.atlasWindow.key,same=windowKey===key&&frame?.spacing===region.frame.spacing&&frame?.size===region.frame.size,priorSurface=surface,nextBase=soilOnly?baseSurface:createAtlasMesoSurface(region.frame,region.collarFrame,same?baseSurface:null),next=soilState?createAtlasMicroSurface(nextBase,soilState,same?priorSurface:null):nextBase,oldFrame=same?frame:null,f=region.frame,n=f.size,s=f.spacing,h=(n-1)*s/2,N=n-1,dirty=new Set([...next.dirtyChunks,...(soilOnly?[]:nextBase.dirtyChunks)]);baseSurface=nextBase;if(!soilOnly)lastRegion=region;windowKey=key;sourceOrigin=region.atlasWindow.origin.slice();
  const patch=region.signedPatch??null;if(patch&&patch.sourceFingerprint!==region.projectionSource.meshFingerprint)throw Error('situated patch source mismatch');
  const skipped=new Set(patch?.skippedCells??[]),replacementMap=new Map((patch?.parentReplacements??[]).map(x=>[x.index,x.positions]));
  const parentPatchSHA=patch?region.projectionSource.parentReplacementsSHA:null;
  if(parentPatchSHA!==previousParentReplacementSHA||!!patch!==!!previousPatch){
   for(const i of [...(previousPatch?.skippedCells??[]),...(previousPatch?.parentReplacements??[]).map(x=>x.index),...skipped,...replacementMap.keys()]){
    const x=i%N,z=Math.floor(i/N);dirty.add(Math.floor(z/next.chunkCells)*next.chunkN+Math.floor(x/next.chunkCells));
   }
  }
  previousPatch=patch;previousParentReplacementSHA=parentPatchSHA;
  const sourceDepth=f.depth.map((d,i)=>f.ocean[i]?Math.max(0,-f.heights[i]):d),datum=f.heights.map((y,i)=>y+sourceDepth[i]);
  if(oldFrame){const od=oldFrame.depth.map((d,i)=>oldFrame.ocean[i]?Math.max(0,-oldFrame.heights[i]):d);for(let i=0;i<sourceDepth.length;i++)if(sourceDepth[i]!==od[i]||f.ocean[i]!==oldFrame.ocean[i]||f.heights[i]!==oldFrame.heights[i]){
   const x=i%n,z=Math.floor(i/n);
   for(let j=Math.max(0,z-2);j<=Math.min(N-1,z+1);j++)for(let k=Math.max(0,x-2);k<=Math.min(N-1,x+1);k++)dirty.add(Math.floor(j/next.chunkCells)*next.chunkN+Math.floor(k/next.chunkCells));
  }}
  const nextMaterial=region.materialView??null;
  if(nextMaterial){if(nextMaterial.region!==region.region||nextMaterial.epoch!==region.epoch||nextMaterial.classes.length!==n*n||!nextMaterial.classes.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=3))throw Error('material projection source identity');}
  if(!!nextMaterial!==!!materialView){for(const k of next.chunks.keys())dirty.add(k);}
  else if(nextMaterial&&materialView){for(let i=0;i<n*n;i++)if(nextMaterial.classes[i]!==materialView.classes[i]){
   const x=i%n,z=Math.floor(i/n);for(let j=Math.max(0,z-2);j<=Math.min(N-1,z+1);j++)for(let k=Math.max(0,x-2);k<=Math.min(N-1,x+1);k++)dirty.add(Math.floor(j/next.chunkCells)*next.chunkN+Math.floor(k/next.chunkCells));
  }}materialView=nextMaterial;
  function materialWeights(x,z){const a=[0,0,0,0];if(!materialView){a[0]=1;return a;}const u=clamp((x+h)/s,0,n-1),v=clamp((z+h)/s,0,n-1),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),p=u-i,q=v-j,k=j*n+i;
   for(const [index,weight] of [[k,(1-p)*(1-q)],[k+1,p*(1-q)],[k+n,(1-p)*q],[k+n+1,p*q]])a[materialView.classes[index]]+=weight;return a;}
  const nextWater=region.resolvedWater??null;
  if(nextWater&&(!nextWater.levels||nextWater.levels.length!==N*N||nextWater.epoch!==region.epoch||nextWater.spacing!==s))throw Error('resolved water/meso source identity');
  if(!!nextWater!==!!resolved){for(const k of next.chunks.keys())dirty.add(k);}
  else if(nextWater&&resolved){for(let i=0;i<N*N;i++)if(nextWater.levels[i]!==resolved.levels[i]||nextWater.volumes[i]!==resolved.volumes[i]||nextWater.ocean[i]!==resolved.ocean[i]){
   const x=i%N,z=Math.floor(i/N);for(let j=Math.max(0,z-1);j<=Math.min(N-1,z+1);j++)for(let k=Math.max(0,x-1);k<=Math.min(N-1,x+1);k++)dirty.add(Math.floor(j/next.chunkCells)*next.chunkN+Math.floor(k/next.chunkCells));
  }}
  resolved=nextWater;
  const initial=surface===null;if(initial)for(const k of next.chunks.keys())dirty.add(k);
  surface=next;frame=f;if(!soilOnly||!lod)lod=planTerrainLOD(nextBase,f,region);const activeMicroChunks=new Set((next.micro?.active??[]).map(k=>Math.floor(Math.floor(k/N)/next.chunkCells)*next.chunkN+Math.floor(k%N/next.chunkCells))),beforeGeometryIds=new Map([...chunks].map(([k,e])=>[k,e.g.geometry.uuid])),coverField=soilOnly?f.cover.map(a=>a.reduce((x,y)=>x+y,0)):null;
  let replaced=0,retained=0,inPlace=0,changedVertices=0,vertexCount=0,triCount=0,maxError=0;
  const height=(x,z)=>surface.sample(clamp(x,-h,h),clamp(z,-h,h));const collarHeight=(x,z)=>surface.extended.sample(clamp(x,-h-s,h+s),clamp(z,-h-s,h+s));
  const cellAt=(x,z)=>Math.min(N-1,Math.max(0,Math.floor((z+h)/s)))*N+Math.min(N-1,Math.max(0,Math.floor((x+h)/s)));
  const wet=(x,z,y)=>{if(resolved){const k=cellAt(x,z),w=resolved.levels[k];return {depth:resolved.ocean[k]||resolved.volumes[k]>0?Math.max(0,w-y):0,datum:w};}const d=field(sourceDepth,x,z,f),w=field(datum,x,z,f);return {depth:d>0?Math.max(0,Math.min(d,w-y)):0,datum:w};};
  function waterTri(a,b,c,out){
   const poly=[a,b,c],p=[];
   for(let k=0;k<3;k++){const A=poly[k],B=poly[(k+1)%3],inside=A.w.depth>.12,next=B.w.depth>.12;
    if(inside)p.push([A.x,A.w.datum+.015,A.z]);
    if(inside!==next){const t=(.12-A.w.depth)/(B.w.depth-A.w.depth);p.push([A.x+t*(B.x-A.x),A.w.datum+t*(B.w.datum-A.w.datum)+.015,A.z+t*(B.z-A.z)]);}
   }
   for(let k=1;k<p.length-1;k++)out.push(...p[0],...p[k],...p[k+1]);
  }
  for(const [id,cellIds] of next.chunks){
   let entry=chunks.get(id);
   if(entry&&!dirty.has(id)){retained++;vertexCount+=entry.g.geometry.attributes.position.count;triCount+=entry.fineIndex.count/3;continue;}
   const pts=[],pos=[],norm=[],colors=[],palette=[],env=[],material=[],indices=[],water=[],lookup=new Map();let waterArea=0,finiteWaterVolume=0,maxDatumError=0;
   const vertex=p=>{const key=p.x+','+p.z;if(lookup.has(key))return lookup.get(key);const idx=pts.length;
    const y=p.y,x=p.x,z=p.z,w=wet(x,z,y),dx=collarHeight(x+.125,z)-collarHeight(x-.125,z),dz=collarHeight(x,z+.125)-collarHeight(x,z-.125),v=new T.Vector3(-dx,.25,-dz).normalize();
    const slope=Math.hypot(collarHeight(x+1,z)-collarHeight(x-1,z),collarHeight(x,z+1)-collarHeight(x,z-1))/2,mw=materialWeights(x,z),a=vertexStyle({x,y,z,wet:w.depth,slope,size:n,spacing:s,half:h,materialWeights:mw,...(coverField?{cover:field(coverField,x,z,f)}:{}),worldX:x+region.atlasWindow.origin[0],worldZ:z+region.atlasWindow.origin[1]});
    pts.push({x,y,z,w});pos.push(x,y,z);norm.push(v.x,v.y,v.z);colors.push(...a.color);palette.push(...a.palette);env.push(...a.env);material.push(...mw);lookup.set(key,idx);return idx;};
   for(const k of cellIds){if(skipped.has(k))continue;if(replacementMap.has(k)){const pp=replacementMap.get(k);for(let i=0;i<pp.length;i+=3)indices.push(vertex({x:pp[i],y:pp[i+1],z:pp[i+2]}));continue;}const m=next.cells[k],ids=m.verts.map(vertex);for(let i=0;i<m.indices.length;i+=3){const a=ids[m.indices[i]],b=ids[m.indices[i+1]],c=ids[m.indices[i+2]];indices.push(a,b,c);if(resolved){if(resolved.ocean[k]||resolved.volumes[k]>0){const L=resolved.levels[k],clip=clipFlatWaterTriangle(pts[a],pts[b],pts[c],L);for(const w of clip.positions)water.push(w);waterArea+=clip.area;if(!resolved.ocean[k])finiteWaterVolume+=clip.volume;maxDatumError=Math.max(maxDatumError,Math.abs(Math.fround(L)-L));}}else waterTri(pts[a],pts[b],pts[c],water);}}
   const g=new T.BufferGeometry();for(const [name,v] of [['position',pos],['normal',norm],['color',colors],['terrainPalette',palette],['terrainEnv',env]])g.setAttribute(name,new T.Float32BufferAttribute(v,3));g.setAttribute('materialExposure',new T.Float32BufferAttribute(material,4));g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere();
   let fineIndex=g.index,farIndex=fineIndex,chunkError=0;const plans=activeMicroChunks.has(id)?[]:lod.byChunk.get(id)??[];
   if(plans.length){const far=[];for(const k of cellIds){const block=lod.lookup.get(k);if(block){if(block.cells[0]===k){for(const tri of block.fan)for(const v of tri){const j=lookup.get(v.x+','+v.z);if(j===undefined)throw Error('LOD vertex not in native mesh');far.push(j);}chunkError=Math.max(chunkError,block.errorM);}continue;}const m=next.cells[k];for(const j of m.indices){const v=m.verts[j],index=lookup.get(v.x+','+v.z);if(index===undefined)throw Error('LOD untouched cell vertex');far.push(index);}}
    if(far.length>=indices.length)throw Error('LOD did not reduce triangles');farIndex=new (pts.length>65535?T.Uint32BufferAttribute:T.Uint16BufferAttribute)(far,1);
   }
   const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(water,3));wg.computeVertexNormals();if(water.length){wg.computeBoundingBox();wg.computeBoundingSphere();}
   if(!entry){const ground=new T.Mesh(g,groundMaterial()),w=new T.Mesh(wg,waterMaterial);ground.userData.projectionRole='heightfield-receiver';ground.name='meso-ground:'+id;w.name='meso-water:'+id;parent.add(ground,w);entry={g:ground,w};chunks.set(id,entry);geometryGeneration++;}
   else{const old=entry.g.geometry,oldPos=old.attributes.position,newPos=g.attributes.position,topologySame=soilOnly&&oldPos.count===newPos.count&&entry.fineIndex.count===fineIndex.count&&entry.fineIndex.array.every((v,i)=>v===fineIndex.array[i])&&Array.from({length:oldPos.count},(_,i)=>oldPos.getX(i)===newPos.getX(i)&&oldPos.getZ(i)===newPos.getZ(i)).every(Boolean);if(topologySame){for(let i=0;i<oldPos.count;i++)if(oldPos.getY(i)!==newPos.getY(i))changedVertices++;for(const [name,attr] of Object.entries(g.attributes)){const target=old.attributes[name];target.array.set(attr.array);target.needsUpdate=true;}fineIndex=entry.fineIndex;if(farIndex===g.index)farIndex=fineIndex;old.computeBoundingBox();old.computeBoundingSphere();g.dispose();inPlace++;}else{entry.g.geometry.dispose();entry.g.geometry=g;entry.g.material=groundMaterial();replaced++;geometryGeneration++;}const priorWater=entry.w.geometry.attributes.position.array,newWater=wg.attributes.position.array;if(priorWater.length===newWater.length&&priorWater.every((v,i)=>v===newWater[i]))wg.dispose();else{entry.w.geometry.dispose();entry.w.geometry=wg;}}
   entry.fineIndex=fineIndex;entry.farIndex=farIndex;entry.chunkError=chunkError;entry.lod='fine';entry.g.geometry.setIndex(fineIndex);entry.waterProof={area:waterArea,finiteVolume:finiteWaterVolume,maxDatumError};if(!soilOnly)entry.w.visible=water.length>0;vertexCount+=entry.g.geometry.attributes.position.count;triCount+=indices.length/3;
  }
  // Same parent group. Render exactly the native signed mesh for the admitted
  // footprint and retain unaffected local GPU chunk geometries.
  let microTriangles=0,microVertices=0,microChanged=0,microRetained=0,microRemoved=0;
  const active=new Set((patch?.chunks??[]).map(c=>c.id));for(const [id,entry] of localSolids)if(!active.has(id)){parent.remove(entry.mesh);entry.mesh.geometry.dispose();localSolids.delete(id);microRemoved++;}
  for(const c of patch?.chunks??[]){
   const digest=region.projectionSource.chunkSHAs[c.id];if(!digest)throw Error('missing native chunk identity');let entry=localSolids.get(c.id);
   if(!entry||entry.digest!==digest){
    const g=new T.BufferGeometry(),positions=new Float32Array(c.positions);g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();
    const normals=g.attributes.normal,colors=[],palette=[],env=[],material=[],core=patch.core;
    for(let i=0;i<positions.length/3;i++){const x=positions[i*3],y=positions[i*3+1],z=positions[i*3+2];
     // Only the boundary contour uses the same parent presentation normal;
     // actual interior hard faces retain their native flat outward normal.
     if([core.min[0],core.max[0]].some(v=>Math.abs(x-v)<1e-6)||[core.min[2],core.max[2]].some(v=>Math.abs(z-v)<1e-6)){
      const dx=collarHeight(x+.125,z)-collarHeight(x-.125,z),dz=collarHeight(x,z+.125)-collarHeight(x,z-.125),nrm=new T.Vector3(-dx,.25,-dz).normalize();normals.setXYZ(i,nrm.x,nrm.y,nrm.z);
     }
     const slope=Math.min(1.5,Math.hypot(normals.getX(i),normals.getZ(i))/Math.max(.12,Math.abs(normals.getY(i))));
     const a=vertexStyle({x,y,z,wet:0,slope,size:n,spacing:s,half:h,materialWeights:[1,0,0,0],worldX:x+region.atlasWindow.origin[0],worldZ:z+region.atlasWindow.origin[1]});colors.push(...a.color);palette.push(...a.palette);env.push(...a.env);material.push(1,0,0,0);
    }
    normals.needsUpdate=true;for(const [name,v] of [['color',colors],['terrainPalette',palette],['terrainEnv',env]])g.setAttribute(name,new T.Float32BufferAttribute(v,3));g.setAttribute('materialExposure',new T.Float32BufferAttribute(material,4));g.computeBoundingBox();g.computeBoundingSphere();
    if(!entry){const mesh=new T.Mesh(g,groundMaterial());mesh.name='situated-solid:'+c.id;mesh.userData.projectionRole='solid-patch-receiver';parent.add(mesh);entry={mesh,digest};localSolids.set(c.id,entry);}else{entry.mesh.geometry.dispose();entry.mesh.geometry=g;entry.mesh.material=groundMaterial();entry.digest=digest;}microChanged++;
   }else microRetained++;
   microVertices+=entry.mesh.geometry.attributes.position.count;microTriangles+=entry.mesh.geometry.attributes.position.count/3;
  }
  if(soilOnly){for(const id of dirty){const e=chunks.get(id),a=e?.g.geometry.attributes.position;if(!a)continue;for(let i=0;i<a.count;i++)maxError=Math.max(maxError,Math.abs(a.getY(i)-height(a.getX(i),a.getZ(i))));}const changedGeometryIds=[...chunks].filter(([id,e])=>beforeGeometryIds.get(id)!==e.g.geometry.uuid).map(([id])=>id),unrelatedPreserved=[...chunks].filter(([id])=>!dirty.has(id)).every(([id,e])=>beforeGeometryIds.get(id)===e.g.geometry.uuid);if(!unrelatedPreserved)throw Error('unrelated terrain chunk replaced');const report={...next.micro.report,dirtyProjectionChunks:dirty.size,dirtyChunkIds:[...dirty].sort((a,b)=>a-b),retainedChunks:retained,replacedChunks:replaced,inPlaceChunks:inPlace,changedVertices,changedGeometryIds,unrelatedPreserved,actualTriangles:triCount,actualVertices:vertexCount,maxVertexErrorM:maxError,geometryGeneration,rootPreserved:parent.parent===root,waterOwnerUnchanged:true};return {report,surface:next,elevation:height,waterDepth:(x,z)=>Math.abs(x)>h||Math.abs(z)>h?0:wet(x,z,height(x,z)).depth};}
  // Match actual projected Float32 parent buffer to the native piecewise-triangle query. to the native piecewise-triangle query.
  for(const entry of chunks.values()){const a=entry.g.geometry.attributes.position;for(let i=0;i<a.count;i++)maxError=Math.max(maxError,Math.abs(a.getY(i)-height(a.getX(i),a.getZ(i))));}
  const witnesses=[];for(let z=-240;z<=240;z+=16)for(let x=-240;x<=240;x+=16)if(Math.abs(x)<=h&&Math.abs(z)<=h)witnesses.push(Math.round(height(x+.125,z+.125)*1e6));
  const materialProjected=[0,0,0,0];let exposureResidual=0;for(const entry of chunks.values()){const a=entry.g.geometry.attributes.materialExposure;for(let i=0;i<a.count;i++){const v=[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)];exposureResidual=Math.max(exposureResidual,Math.abs(v.reduce((s,x)=>s+x,0)-1));materialProjected[v.indexOf(Math.max(...v))]++;}}
  const report={signedProjection:patch?{id:patch.id,revision:patch.revision,parentCellsSkipped:skipped.size,parentCollarCells:replacementMap.size,parentTriangles:triCount,microTriangles,microVertices,microChanged,microRetained,microRemoved,matchedSeamEdges:patch.seam.matchedSeamEdges,qualification:'native bounded occupancy mesh replaces parent cells; no second top surface'}:null,atlasWindow:region.atlasWindow,projectionWorldOrigin:region.atlasWindow.origin,waterAuthority:'no physical water in this atlas projection; terrain-only observation',materialProjection:materialView?{classes:materialProjected,maximumWeightResidual:exposureResidual,qualification:'actual recorded node exposure weights; bilinear presentation only; no subgrid material claim'}:null,...next.report,initial,actualVertices:vertexCount+microVertices,actualTriangles:triCount+microTriangles,dirtyProjectionChunks:dirty.size,retainedChunks:retained,replacedChunks:replaced,rootPreserved:parent.parent===root,maxVertexErrorM:maxError,witnesses,waterProjection:resolved?'native resolved compartment datum, flat clipped surface; coarse intra-cell connectivity approximation':'legacy coarse source datum projected over resolved land; no duplicate hydraulic stock',resolvedWater:resolved?{area:[...chunks.values()].reduce((a,c)=>a+c.waterProof.area,0),finiteVolume:[...chunks.values()].reduce((a,c)=>a+c.waterProof.finiteVolume,0),nativeArea:resolved.wetArea.reduce((a,b)=>a+b,0),nativeStorage:resolved.storage,maxDatumError:Math.max(...[...chunks.values()].map(c=>c.waterProof.maxDatumError))}:null};
  return {report,surface:next,elevation:height,waterDepth:(x,z)=>Math.abs(x)>h||Math.abs(z)>h?0:wet(x,z,height(x,z)).depth};
 }
 function applySoilMicro(state){if(!lastRegion||!baseSurface)throw Error('soil update before actual native terrain admission');if(soilState?.revision===state.revision)return lastSoilUpdate;soilState={revision:state.revision,nodes:{...state.nodes}};const result=update({...lastRegion,frame},{soilOnly:true});for(const e of chunks.values())e.w.visible=false;lastSoilUpdate=result;return result;}
 function soilProbe(x,z){if(!surface)return null;const n=frame.size,N=n-1,h=surface.half,s=frame.spacing,i=Math.max(0,Math.min(N-1,Math.floor((x+h)/s))),j=Math.max(0,Math.min(N-1,Math.floor((z+h)/s))),ids=new Set();for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(i+dx>=0&&i+dx<N&&j+dz>=0&&j+dz<N)ids.add(Math.floor((j+dz)/surface.chunkCells)*surface.chunkN+Math.floor((i+dx)/surface.chunkCells));const hits=[];for(const id of ids){const e=chunks.get(id);if(!e)continue;const g=e.g.geometry,a=g.attributes.position,ix=g.index;for(let k=0;k<ix.count;k+=3){const p=[0,1,2].map(l=>{const q=ix.getX(k+l);return [a.getX(q),a.getY(q),a.getZ(q)];}),[A,B,C]=p,den=(B[2]-C[2])*(A[0]-C[0])+(C[0]-B[0])*(A[2]-C[2]);if(Math.abs(den)<1e-12)continue;const u=((B[2]-C[2])*(x-C[0])+(C[0]-B[0])*(z-C[2]))/den,v=((C[2]-A[2])*(x-C[0])+(A[0]-C[0])*(z-C[2]))/den,w=1-u-v;if(Math.min(u,v,w)>=-1e-5)hits.push({y:A[1]*u+B[1]*v+C[1]*w,chunk:id,geometry:g.uuid});}}const y=surface.sample(x,z),baseY=baseSurface.sample(x,z);return {x,z,y,baseY,delta:y-baseY,rendered:hits,maximumErrorM:hits.length?Math.max(...hits.map(v=>Math.abs(v.y-y))):null,revision:soilState?.revision??0};}
 function soilGeometryIds(){return [...chunks].map(([id,e])=>({id,geometry:e.g.geometry.uuid,mesh:e.g.id,water:e.w.geometry.uuid}));}
 function selectLOD(camera,height,mode='auto'){
  let activeTriangles=0,nativeTriangles=0,farTriangles=0,farChunks=0,eligible=0,maxPixelBound=0,changed=0;const offset=parent.position;
  for(const e of chunks.values()){const g=e.g.geometry;nativeTriangles+=e.fineIndex.count/3;farTriangles+=e.farIndex.count/3;let next='fine',pixels=0;
   if(e.fineIndex!==e.farIndex){eligible++;const center=g.boundingSphere.center.clone().add(offset),radius=g.boundingSphere.radius,depth=center.distanceTo(camera.position)-radius;
    pixels=camera.isOrthographicCamera?e.chunkError*height*camera.zoom/(camera.top-camera.bottom):depth<=.1?Infinity:2*e.chunkError*height/(2*Math.tan(camera.fov*Math.PI/360)*depth);
    next=mode==='fine'?'fine':chooseTerrainLOD(e.lod,pixels);if(next==='far'){farChunks++;maxPixelBound=Math.max(maxPixelBound,pixels);}
   }
   if(next!==e.lod){g.setIndex(next==='far'?e.farIndex:e.fineIndex);e.lod=next;changed++;lodSwitches++;}activeTriangles+=g.index.count/3;
  }
  let microTriangles=0;for(const e of localSolids.values())microTriangles+=e.mesh.geometry.attributes.position.count/3;
  return {activeTriangles,nativeTriangles,farTriangles,microTriangles,eligible,farChunks,changed,lodSwitches,geometryGeneration,maxPixelBound,mode};
 }
 function lodProof(){return {report:lod.report,blocks:[...lod.blocks.values()],nativeGeometryIds:[...chunks.values()].map(e=>e.g.geometry.uuid),microGeometryIds:[...localSolids.values()].map(e=>e.mesh.geometry.uuid)};}
 function boundaryEdges(axis,side){const boundary=side*surface.half,edges=new Set(),pk=(x,y,z)=>[Math.fround(x+parent.position.x),Math.fround(y),Math.fround(z+parent.position.z)].join(',');for(const e of chunks.values()){
  const g=e.g.geometry,a=g.attributes.position,ix=g.index;for(let i=0;i<ix.count;i+=3){for(let k=0;k<3;k++){const u=ix.getX(i+k),v=ix.getX(i+(k+1)%3),X=a.getX(u),Z=a.getZ(u),U=a.getX(v),V=a.getZ(v);if(Math.abs((axis==='x'?X:Z)-boundary)>1e-6||Math.abs((axis==='x'?U:V)-boundary)>1e-6)continue;const A=pk(X,a.getY(u),Z),B=pk(U,a.getY(v),V);edges.add(A<B?A+'|'+B:B+'|'+A);}}
 }return [...edges].sort();}
 function boundaryAttributes(axis,side){const bound=side*surface.half,out=new Map();for(const e of chunks.values()){const g=e.g.geometry,a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);if(Math.abs((axis==='x'?X:Z)-bound)>1e-6)continue;const k=[Math.fround(X+parent.position.x),Math.fround(Y),Math.fround(Z+parent.position.z)].join(','),v=[];for(const attr of ['normal','color','terrainPalette','terrainEnv','materialExposure']){const b=g.attributes[attr];for(let j=0;j<b.itemSize;j++)v.push(b.array[i*b.itemSize+j]);}out.set(k,v);}}return out;}
 function compareBoundaryAttributes(axis,side,other,otherSide){const A=boundaryAttributes(axis,side),B=other.boundaryAttributes(axis,otherSide);let max=0,missing=0;for(const [k,v] of A){const b=B.get(k);if(!b){missing++;continue;}for(let j=0;j<v.length;j++)max=Math.max(max,Math.abs(v[j]-b[j]));}return {attributeVertices:A.size,attributeOther:B.size,attributeMissing:missing,attributeMaxError:max};}
 function applyEnvironment(nextFrame){
  if(!frame||nextFrame.size!==frame.size||nextFrame.spacing!==frame.spacing||nextFrame.heights.some((y,i)=>y!==frame.heights[i])||nextFrame.cover.length!==frame.heights.length||nextFrame.depth.length!==frame.heights.length)throw Error('fresh environment terrain identity');
  const cover=nextFrame.cover.map(a=>a.reduce((u,v)=>u+v,0)),n=frame.size,s=frame.spacing,h=surface.half;let vertices=0,maxCoverError=0,maxWetError=0;const witnesses=[];
  for(const e of chunks.values()){const g=e.g.geometry,p=g.attributes.position,norm=g.attributes.normal,m=g.attributes.materialExposure,c=g.attributes.color,pal=g.attributes.terrainPalette,env=g.attributes.terrainEnv;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=field(cover,x,z,nextFrame),wet=field(nextFrame.depth,x,z,nextFrame),slope=env.getY(i),mw=[m.getX(i),m.getY(i),m.getZ(i),m.getW(i)],style=vertexStyle({x,y,z,wet,slope,cover:v,size:n,spacing:s,half:h,materialWeights:mw,worldX:x+sourceOrigin[0],worldZ:z+sourceOrigin[1]});c.setXYZ(i,...style.color);pal.setXYZ(i,...style.palette);env.setXYZ(i,...style.env);maxCoverError=Math.max(maxCoverError,Math.abs(env.getX(i)-v));maxWetError=Math.max(maxWetError,Math.abs(env.getZ(i)-wet));vertices++;if(i===0)witnesses.push([x,y,z,env.getX(i),env.getZ(i)]);}
   c.needsUpdate=pal.needsUpdate=env.needsUpdate=true;
  }
  frame=nextFrame;return {vertices,maxCoverError,maxWetError,geometryGeneration,witnesses,qualification:'existing native geometry buffers retained; only actual cover and finite depth appearance attributes updated'};
 }
 async function applyEnvironmentSliced(nextFrame,breathe){
  if(!frame||nextFrame.size!==frame.size||nextFrame.spacing!==frame.spacing||nextFrame.heights.some((y,i)=>y!==frame.heights[i])||nextFrame.cover.length!==frame.heights.length||nextFrame.depth.length!==frame.heights.length)throw Error('fresh environment terrain identity');
  const cover=nextFrame.cover.map(a=>a.reduce((u,v)=>u+v,0)),n=frame.size,s=frame.spacing,h=surface.half;let vertices=0,maxCoverError=0,maxWetError=0;const witnesses=[];
  for(const e of chunks.values()){let retry=true;while(retry){const g=e.g.geometry,p=g.attributes.position,norm=g.attributes.normal,m=g.attributes.materialExposure,c=g.attributes.color,pal=g.attributes.terrainPalette,env=g.attributes.terrainEnv;
   for(let i=0;i<p.count;i++){if((i&127)===0){const y=breathe();if(y)await y;}const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=field(cover,x,z,nextFrame),wet=field(nextFrame.depth,x,z,nextFrame),slope=env.getY(i),mw=[m.getX(i),m.getY(i),m.getZ(i),m.getW(i)],style=vertexStyle({x,y,z,wet,slope,cover:v,size:n,spacing:s,half:h,materialWeights:mw,worldX:x+sourceOrigin[0],worldZ:z+sourceOrigin[1]});c.setXYZ(i,...style.color);pal.setXYZ(i,...style.palette);env.setXYZ(i,...style.env);maxCoverError=Math.max(maxCoverError,Math.abs(env.getX(i)-v));maxWetError=Math.max(maxWetError,Math.abs(env.getZ(i)-wet));vertices++;if(i===0)witnesses.push([x,y,z,env.getX(i),env.getZ(i)]);}
   c.needsUpdate=pal.needsUpdate=env.needsUpdate=true;const pause=breathe(true);if(pause)await pause;retry=e.g.geometry!==g;}
  }
  frame=nextFrame;return {vertices,maxCoverError,maxWetError,geometryGeneration,witnesses,qualification:'existing native geometry buffers retained; only actual cover and finite depth appearance attributes updated'};
 }
 return {update,applySoilMicro,soilProbe,soilGeometryIds,root:parent,selectLOD,lodProof,boundaryEdges,boundaryAttributes,compareBoundaryAttributes,applyEnvironment,applyEnvironmentSliced};
}
