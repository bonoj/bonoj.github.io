// L07 receiver footprint. Render-only conservative intersections of actual
// terrain/receiver tile bounds with the native camera frustum. Casters are never
// culled by this receiver query: the native shadow cameras retain upstream depth.
import {projectionRole,opaqueMesh} from '../arbitraria-visual/portable/v2/visual-lighting.mjs';
const DOT=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const EDGES=[];for(let i=0;i<8;i++)for(const bit of [1,2,4])if((i&bit)===0)EDGES.push([i,i|bit]);
const corners=b=>Array.from({length:8},(_,i)=>[(i&1)?b.max.x:b.min.x,(i&2)?b.max.y:b.min.y,(i&4)?b.max.z:b.min.z]);
const boxPlanes=b=>[[1,0,0,-b.min.x],[-1,0,0,b.max.x],[0,1,0,-b.min.y],[0,-1,0,b.max.y],[0,0,1,-b.min.z],[0,0,-1,b.max.z]];
function signed(p,x){return p[0]*x[0]+p[1]*x[1]+p[2]*x[2]+p[3];}
function clipSegment(a,b,planes,out){let lo=0,hi=1;for(const p of planes){const da=signed(p,a),db=signed(p,b);if(da<-.00001&&db<-.00001)return;if(da<0||db<0){const denom=da-db;if(Math.abs(denom)<1e-15)return;const t=da/denom;if(da<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return;}}
 const d=b.map((x,i)=>x-a[i]);out.push(a.map((x,i)=>x+d[i]*lo),a.map((x,i)=>x+d[i]*hi));}
export function intersectReceiverBox(T,box,planes,frustumCorners,out=[]){const c=corners(box);if(c.every(x=>planes.every(p=>signed(p,x)>=-.00001))){out.push(...c);return out;}for(const [i,j]of EDGES)clipSegment(c[i],c[j],planes,out);const bp=boxPlanes(box);for(const [i,j]of EDGES)clipSegment(frustumCorners[i],frustumCorners[j],bp,out);return out;}
export function createViewportReceiverGrid(T,{tileSize=32,actorMargin=2.65}={}){
 let tiles=new Map(),revision=0,cache=null,geometryCount=0,terrainCells=0;
 function add(x0,y0,z0,x1,y1,z1){if(![x0,y0,z0,x1,y1,z1].every(Number.isFinite)||x1<x0||y1<y0||z1<z0)return;
  const ix0=Math.floor(x0/tileSize),ix1=Math.floor((x1===x0?x1:x1-1e-8)/tileSize),iz0=Math.floor(z0/tileSize),iz1=Math.floor((z1===z0?z1:z1-1e-8)/tileSize);
  if((ix1-ix0+1)*(iz1-iz0+1)>10000)throw Error('receiver box out of bounds');
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){const k=ix+':'+iz,lo=new T.Vector3(Math.max(x0,ix*tileSize),y0,Math.max(z0,iz*tileSize)),hi=new T.Vector3(Math.min(x1,(ix+1)*tileSize),y1,Math.min(z1,(iz+1)*tileSize)),b=tiles.get(k);if(b){b.expandByPoint(lo);b.expandByPoint(hi);}else tiles.set(k,new T.Box3(lo,hi));}}
 function update(frame,registration){tiles=new Map();terrainCells=0;geometryCount=0;const n=frame.size,sp=frame.spacing,half=(n-1)*sp/2,h=frame.heights,d=frame.depth??[];
  if(n<2||h.length!==n*n||sp<=0)throw Error('invalid receiver terrain');
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const k=j*n+i,ids=[k,k+1,k+n,k+n+1],lo=Math.min(...ids.map(q=>h[q]))-.22,hi=Math.max(...ids.map(q=>h[q]+Math.max(0,d[q]??0)))+actorMargin,x=i*sp-half,z=j*sp-half;add(x,lo,z,x+sp,hi,z+sp);terrainCells++;}
  registration.updateMatrixWorld?.(true);registration.traverse(o=>{if(!opaqueMesh(o)||projectionRole(o)!=='physical')return;let bounds;if(o.isInstancedMesh){if(!o.boundingBox)o.computeBoundingBox();bounds=o.boundingBox;}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bounds=o.geometry.boundingBox;}if(!bounds||bounds.isEmpty())return;let b=bounds.clone().applyMatrix4(o.matrixWorld);if(b.isEmpty())return;add(b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z);geometryCount++;});
  revision++;cache=null;return {revision,tiles:tiles.size,terrainCells,geometryCount,tileSize};}
 function clip(camera){camera.updateMatrixWorld(true);const key=JSON.stringify([revision,camera.matrixWorld.elements,camera.projectionMatrix.elements]);if(cache?.key===key)return {...cache,refresh:false};const combined=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),frustum=new T.Frustum().setFromProjectionMatrix(combined),planes=frustum.planes.map(p=>[p.normal.x,p.normal.y,p.normal.z,p.constant]),fc=Array.from({length:8},(_,i)=>new T.Vector3((i&1)?1:-1,(i&2)?1:-1,(i&4)?1:-1).unproject(camera).toArray()),points=[];let visibleTiles=0;for(const b of tiles.values()){if(!frustum.intersectsBox(b))continue;const before=points.length;intersectReceiverBox(T,b,planes,fc,points);if(points.length>before)visibleTiles++;}
  cache={key,points,visibleTiles,tiles:tiles.size,revision,terrainCells,geometryCount,refresh:true};return cache;}
 function project(camera,direction){const q=clip(camera),d=direction.clone().normalize(),right=new T.Vector3(0,1,0).cross(d).normalize(),up=d.clone().cross(right).normalize();if(!q.points.length||right.lengthSq()<.9)return {points:q.points,visibleTiles:q.visibleTiles,tiles:q.tiles,revision:q.revision,refresh:q.refresh,geometryCount,terrainCells,valid:false};const r=right.toArray(),u=up.toArray();let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const p of q.points){const x=DOT(p,r),y=DOT(p,u);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  return {valid:true,points:q.points,visibleTiles:q.visibleTiles,tiles:q.tiles,revision:q.revision,refresh:q.refresh,geometryCount,terrainCells,bounds:[minX,minY,maxX,maxY],span:[maxX-minX,maxY-minY],centre:[(minX+maxX)/2,(minY+maxY)/2],right,up,d};}
 return {update,clip,project,get revision(){return revision;}};
}
export const VIEWPORT_TIERS=Object.freeze([{width:80,size:2048},{width:128,size:3072},{width:192,size:3072},{width:256,size:4096},{width:384,size:4096},{width:512,size:4096},{width:640,size:4096}].map(Object.freeze));
export const VIEWPORT_PROFILE=Object.freeze({innerEdge:.10,outerEdge:.025,fill:.795,transitionStart:.84,transitionEnd:.97});
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function viewportTierWeights(span,tiers=VIEWPORT_TIERS,profile=VIEWPORT_PROFILE){const need=Math.max(...span)/profile.fill+.35;let i=tiers.findIndex(t=>t.width>=need);if(i<0)i=tiers.length-1;const a=tiers[i],b=tiers[i+1],u=b?smooth(profile.transitionStart,profile.transitionEnd,need/a.width):0;let maps=[];if(1-u>1e-7)maps.push({...a,weight:1-u});if(b&&u>1e-7)maps.push({...b,weight:u});return {need,weights:maps,bounded:need<=tiers.at(-1).width};}
export function viewportCoverage(points,right,up,maps,{outerEdge=.025,innerEdge=.10}={}){let full=0,partial=0,sum=0,min=1;const r=right.toArray(),u=up.toArray();for(const p of points){const x=DOT(p,r),y=DOT(p,u);let weight=0;for(const m of maps){const edge=.5-Math.max(Math.abs(x-m.centre[0]),Math.abs(y-m.centre[1]))/m.width;weight+=m.weight*smooth(outerEdge,innerEdge,edge);}sum+=weight;min=Math.min(min,weight);if(weight>=.999)full++;if(weight>1e-6)partial++;}return {vertices:points.length,fullFraction:points.length?full/points.length:0,partialFraction:points.length?partial/points.length:0,meanWeight:points.length?sum/points.length:0,minWeight:points.length?min:0};}
