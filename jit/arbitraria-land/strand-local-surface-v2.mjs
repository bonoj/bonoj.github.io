// Local heightfield transport of Strand's signed-field dirty-chunk contract.
// No renderer, scene, material, terrain generation, or world-object recreation.
import {selectDirtyChunks,sourceNodeBounds} from './strand-dirty.mjs';
const f32=Math.fround,now=()=>performance.now(),range=(a)=>[...a].sort((x,y)=>x-y);
function mark(attr,ids,size){if(!ids.size)return;const items=range(ids);if(typeof attr.addUpdateRange==='function'){let start=items[0],last=start;for(const v of items.slice(1)){if(v===last+1){last=v;continue;}attr.addUpdateRange(start*size,(last-start+1)*size);start=last=v;}attr.addUpdateRange(start*size,(last-start+1)*size);}else if(attr.updateRange){const lo=items[0]*size,hi=(items.at(-1)+1)*size,old=attr.updateRange,oldLo=old.offset,oldHi=old.offset+old.count,had=old.count>=0;old.offset=had?Math.min(oldLo,lo):lo;old.count=had?Math.max(oldHi,hi)-old.offset:hi-lo;}attr.needsUpdate=true;}
export function createStrandLocalSurface(T,{frame,ground,water,verts,sample,vertexFields,clipWater,chunkCells=10,allowOceanChange=false}){
 const setupStart=now(),n=Math.round(Math.sqrt(ground.attributes.position.count)),extent=(frame.size-1)*frame.spacing,half=extent/2;
 if(n*n!==ground.attributes.position.count||!ground.index)throw Error('native indexed heightfield required');
 const index=ground.index.array,triangles=index.length/3,incident=Array.from({length:n*n},()=>[]),waterCache=[],waterOffsets=new Int32Array(triangles+1);let cursor=0;
 for(let t=0;t<triangles;t++){const i=t*3;for(let k=0;k<3;k++)incident[index[i+k]].push(i);const v=clipWater(verts,i);waterCache[t]=v;waterOffsets[t]=cursor;cursor+=v.length;}
 waterOffsets[triangles]=cursor;if(cursor!==water.attributes.position.array.length)throw Error('native water clip topology mismatch');for(let t=0;t<triangles;t++)for(let j=0;j<waterCache[t].length;j++)if(!Object.is(f32(waterCache[t][j]),water.attributes.position.array[waterOffsets[t]+j]))throw Error('native water clip position mismatch');
 let current=frame,currentDepth=depth(frame),cover=frame.cover.map(v=>v.reduce((a,b)=>a+b,0)),updates=0;
 function depth(f){return f.depth.map((v,i)=>f.ocean[i]?Math.max(0,-f.heights[i]):v);}
 function change3(attr,i,a,b,c,changed){const p=i*3,x=f32(a),y=f32(b),z=f32(c);if(Object.is(attr.array[p],x)&&Object.is(attr.array[p+1],y)&&Object.is(attr.array[p+2],z))return;attr.setXYZ(i,a,b,c);changed.add(i);}
 const pA=new T.Vector3(),pB=new T.Vector3(),pC=new T.Vector3(),cb=new T.Vector3(),ab=new T.Vector3(),v=new T.Vector3();
 // Exact native normal accumulation: global triangle index order, Float32
 // accumulation at each incident triangle, then Three.Vector3 normalization.
 function normalForVertex(i){const p=ground.attributes.position;let x=0,y=0,z=0;for(const off of incident[i]){pA.fromBufferAttribute(p,index[off]);pB.fromBufferAttribute(p,index[off+1]);pC.fromBufferAttribute(p,index[off+2]);cb.subVectors(pC,pB);ab.subVectors(pA,pB);cb.cross(ab);x=f32(x+cb.x);y=f32(y+cb.y);z=f32(z+cb.z);}return v.set(x,y,z).normalize();}
 function update(next){
  const start=now(),changedSource=[];if(next.size!==current.size||next.spacing!==current.spacing||(!allowOceanChange&&next.ocean!==current.ocean)||next.cover!==current.cover)throw Error('local source topology/cover changed; deliberate recompile required');
  const nd=depth(next);for(let i=0;i<next.heights.length;i++)if(next.heights[i]!==current.heights[i]||nd[i]!==currentDepth[i])changedSource.push(i);
  const bounds=sourceNodeBounds(changedSource,{sourceSize:next.size,sourceSpacing:next.spacing,renderN:n,extent,extra:1}),selection=selectDirtyChunks({nx:n,nz:n,chunkCells,bounds}),dirtyVerts=new Set();
  for(const c of selection.chunks)for(let z=c.z0;z<=c.z1;z++)for(let x=c.x0;x<=c.x1;x++)dirtyVerts.add(z*n+x);
  const pos=ground.attributes.position,col=ground.attributes.color,pal=ground.attributes.terrainPalette,env=ground.attributes.terrainEnv,norm=ground.attributes.normal,positionChanged=new Set(),colorChanged=new Set(),paletteChanged=new Set(),envChanged=new Set(),waterVerts=new Set(),dirtyNormals=new Set(),dirtyTriangles=new Set();
  for(const i of dirtyVerts){const q=vertexFields(next,nd,cover,i),old=verts[i];if(old[1]!==q.vert[1]||old[3]!==q.vert[3])waterVerts.add(i);verts[i]=q.vert;
   change3(pos,i,q.vert[0],q.vert[1],q.vert[2],positionChanged);change3(col,i,...q.color,colorChanged);change3(pal,i,...q.palette,paletteChanged);change3(env,i,...q.env,envChanged);
  }
  for(const v of positionChanged)for(const off of incident[v]){dirtyNormals.add(index[off]);dirtyNormals.add(index[off+1]);dirtyNormals.add(index[off+2]);}
  const normalChanged=new Set();for(const i of dirtyNormals){const v=normalForVertex(i);change3(norm,i,v.x,v.y,v.z,normalChanged);}
  for(const v of waterVerts)for(const off of incident[v])dirtyTriangles.add(off/3);
  let topologyChanged=false;for(const t of dirtyTriangles){const v=clipWater(verts,t*3);if(v.length!==waterCache[t].length)topologyChanged=true;waterCache[t]=v;}
  let waterPositions=0,waterNormals=0;
  if(topologyChanged){const length=waterCache.reduce((a,b)=>a+b.length,0),a=new Float32Array(length);let j=0;for(let t=0;t<triangles;t++){waterOffsets[t]=j;a.set(waterCache[t],j);j+=waterCache[t].length;}waterOffsets[triangles]=length;water.setAttribute('position',new T.Float32BufferAttribute(a,3));water.deleteAttribute('normal');water.computeVertexNormals();waterPositions=length/3;waterNormals=length/3;}
  else{const wp=water.attributes.position,wn=water.attributes.normal,wpc=new Set(),wnc=new Set();
   for(const t of dirtyTriangles){const values=waterCache[t],off=waterOffsets[t]/3;for(let j=0;j<values.length;j+=3)change3(wp,off+j/3,values[j],values[j+1],values[j+2],wpc);
    for(let j=0;j<values.length;j+=9){const k=off+j/3;pA.fromBufferAttribute(wp,k);pB.fromBufferAttribute(wp,k+1);pC.fromBufferAttribute(wp,k+2);cb.subVectors(pC,pB);ab.subVectors(pA,pB);cb.cross(ab);
     // Native unindexed normals first write cross to Float32, then normalize.
     v.set(f32(cb.x),f32(cb.y),f32(cb.z)).normalize();for(let p=0;p<3;p++)change3(wn,k+p,v.x,v.y,v.z,wnc);}
   }mark(wp,wpc,3);mark(wn,wnc,3);waterPositions=wpc.size;waterNormals=wnc.size;
  }
  mark(pos,positionChanged,3);mark(col,colorChanged,3);mark(pal,paletteChanged,3);mark(env,envChanged,3);mark(norm,normalChanged,3);
  const oldBounds=ground.boundingBox?.clone();if(positionChanged.size){ground.computeBoundingBox();ground.computeBoundingSphere();}if(waterPositions||topologyChanged){water.computeBoundingBox();water.computeBoundingSphere();}const boundsChanged=oldBounds?!(oldBounds.min.equals(ground.boundingBox.min)&&oldBounds.max.equals(ground.boundingBox.max)):false;
  current=next;currentDepth=nd;updates++;
  return {sourceNodes:changedSource.length,sourceIndices:changedSource,renderVertices:n*n,renderTriangles:triangles,dirtyChunks:selection.dirtyChunks,totalChunks:selection.totalChunks,dirtyCells:selection.dirtyCells,totalCells:selection.totalCells,chunkIds:selection.chunks.map(c=>c.id),evaluatedVertices:dirtyVerts.size,positionVertices:positionChanged.size,normalVertices:normalChanged.size,waterTrianglesReclipped:dirtyTriangles.size,waterPositionVertices:waterPositions,waterNormalVertices:waterNormals,waterTopologyChanged:topologyChanged,boundsChanged,groundGeometryReused:true,waterGeometryReused:true,updates,setupMs,updateMs:now()-start};
 }
 const setupMs=now()-setupStart;return {update,elevation:(x,z)=>sample(current.heights,x,z),waterDepth:(x,z)=>Math.abs(x)>half||Math.abs(z)>half?0:sample(currentDepth,x,z),ground,water,inspect:()=>({setupMs,updates,renderVertices:n*n,renderTriangles:triangles})};
}
