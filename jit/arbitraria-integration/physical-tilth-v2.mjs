// AGR02: local refinement of the accepted heightfield. Source geometry and
// water owner never change; render indices replace (not overlay) coarse faces.
// All tilth is inferred microgeometry, not a soil-volume or crop transaction.
import {MICRO,key as microKey,coords as microCoords,world as microWorld,sampleMicro} from './soil-work-v1.mjs';
import {selectDirtyChunks} from '../arbitraria-land/strand-dirty.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const rnd=(a,b,c=0)=>{let h=Math.imul(a+1987,73856093)^Math.imul(b+311,19349663)^Math.imul(c+7,83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;};
export function createPhysicalTilth(T,{source,mesh,field,size,spacing,divisions=16,tileCells=5}){
 const n=Math.round(Math.sqrt(source.attributes.position.count)),side=n-1,half=(size-1)*spacing/2,step=2*half/side;
 const root=new T.Group();root.name='Strand cultivation detail';root.userData.projectionRole='heightfield-receiver';mesh.add(root);
 const coarse=new T.BufferGeometry();for(const [k,a] of Object.entries(source.attributes))coarse.setAttribute(k,a);
 coarse.setIndex(source.index.clone());coarse.boundingBox=source.boundingBox?.clone()??null;coarse.boundingSphere=source.boundingSphere?.clone()??null;mesh.geometry=coarse;
 const chunks=new Map(),selected=new Set(),fields=['position','color','terrainPalette','terrainEnv','normal'],ico=new T.IcosahedronGeometry(1,0),icoPos=ico.attributes.position;
 let previous=new Map(),updates=0,last=null,microNodes={},lastMicro=null,microRevision=-1;const heightDelta=(x,z)=>sampleMicro(microNodes,x,z);if(side!==MICRO.coarse||divisions!==MICRO.divisions||Math.abs(step/divisions-MICRO.step)>1e-10)throw Error('actual Strand refined lattice mismatch');
 const index=(i,j)=>j*side+i,coord=id=>[id%side,Math.floor(id/side)],tile=(i,j)=>Math.floor(j/tileCells)*Math.ceil(side/tileCells)+Math.floor(i/tileCells),world=(i)=>-half+i*step;
 function locate(x,z){let u=clamp((x+half)/step,0,side-1e-8),v=clamp((z+half)/step,0,side-1e-8),i=Math.floor(u),j=Math.floor(v);return {i,j,u:u-i,v:v-j};}
 function interp(i,j,u,v,k){let a=j*n+i,b=a+n,c=b+1,d=a+1,attr=source.attributes[k],out=[0,0,0];let ids,weights;if(u+v<=1){ids=[a,b,d];weights=[1-u-v,v,u];}else{ids=[b,c,d];weights=[1-u,u+v-1,1-v];}for(let l=0;l<3;l++){out[0]+=attr.getX(ids[l])*weights[l];out[1]+=attr.getY(ids[l])*weights[l];out[2]+=attr.getZ(ids[l])*weights[l];}return out;}
 function base(x,z,k='position'){const {i,j,u,v}=locate(x,z);return interp(i,j,u,v,k);}
 function relief(x,z){const fieldD=field.sample(x,z);if(fieldD>=-.10)return 0;
  const loc=locate(x,z);if(!selected.has(index(loc.i,loc.j)))return 0;
  // A refinement may meet unrefined source triangles at a cropped support edge.
  // Force the shared edge onto the exact source plane, including diagonal corners.
  let seam=1;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){let i=loc.i+di,j=loc.j+dj;if(i>=0&&j>=0&&i<side&&j<side&&selected.has(index(i,j)))continue;const dx=Math.max(world(i)-x,0,x-world(i+1)),dz=Math.max(world(j)-z,0,z-world(j+1));seam=Math.min(seam,smooth(0,.55,Math.hypot(dx,dz)));}if(seam<1e-10)return 0;
  const p=base(x,z),env=base(x,z,'terrainEnv'),edge=smooth(.10,.65,-fieldD)*seam,dry=1-smooth(.025,.13,env[2]),slope=1-smooth(.20,.72,env[1]);const phase=(.89*x+.46*z+.58*p[1]+.11*Math.sin(z*.57)+.07*Math.sin(x*.72))/1.02;
  // Shallow contour-biased tillage marks, not seeded crop rows. No bulk soil moved.
  return edge*dry*slope*(.050*Math.cos(phase*Math.PI*2)+.009*Math.sin(x*11.7+z*9.3)*Math.sin(z*15.3-x*4.1));}
 function yAtVertex(i,j,u,v){const x=world(i+u),z=world(j+v);return interp(i,j,u,v,'position')[1]+relief(x,z)+heightDelta(x,z);}
 function surface(x,z){const {i,j,u,v}=locate(x,z);if(!selected.has(index(i,j)))return base(x,z)[1];const a=Math.min(divisions-1,Math.floor(u*divisions)),b=Math.min(divisions-1,Math.floor(v*divisions)),s=u*divisions-a,t=v*divisions-b;const h=(a,b)=>yAtVertex(i,j,a/divisions,b/divisions);return s+t<=1?h(a,b)*(1-s-t)+h(a,b+1)*t+h(a+1,b)*s:h(a,b+1)*(1-s)+h(a+1,b+1)*(s+t-1)+h(a+1,b)*(1-t);}
 function elevation(x,z,native){const d=field.sample(x,z),delta=heightDelta(x,z);if(d>=-.04)return native(x,z)+delta;const w=smooth(.04,.33,-d);return native(x,z)*(1-w)+(surface(x,z)-delta)*w+delta;}
 function covered(map){const out=new Set();for(const [id,c] of map){if(c<=0)continue;const x=(id%size)*spacing-half,z=Math.floor(id/size)*spacing-half;
  const a=locate(x-spacing*.5,z-spacing*.5),b=locate(x+spacing*.5,z+spacing*.5);for(let j=a.j;j<=b.j;j++)for(let i=a.i;i<=b.i;i++)out.add(index(i,j));}for(const k of Object.keys(microNodes)){const [x,z]=microCoords(k);for(let j=Math.floor((z-1)/divisions);j<=Math.floor(z/divisions);j++)for(let i=Math.floor((x-1)/divisions);i<=Math.floor(x/divisions);i++)if(i>=0&&j>=0&&i<side&&j<side)out.add(index(i,j));}return out;}
 function rebuildIndex(){const old=source.index.array,arr=new old.constructor(old.length-selected.size*6);let w=0;for(let id=0;id<side*side;id++)if(!selected.has(id)){for(let k=0;k<6;k++)arr[w++]=old[id*6+k];}coarse.setIndex(new T.BufferAttribute(arr,1));}
 const lengths=()=>Object.fromEntries(fields.map(k=>[k,[]]));
 const normalAt=(x,z)=>{let a=base(x,z,'normal'),e=.045,nx=(relief(x+e,z)+heightDelta(x+e,z)-relief(x-e,z)-heightDelta(x-e,z))/(2*e),nz=(relief(x,z+e)+heightDelta(x,z+e)-relief(x,z-e)-heightDelta(x,z-e))/(2*e);return new T.Vector3(a[0]-nx,a[1],a[2]-nz).normalize().toArray();};
 function geometry(ids){
  const out=lengths(),idx=[],surfaceRefs=new Map(),clodRefs=[];let clods=0,grains=0,low=0,high=0;
  const put=(x,y,z,normal,attrs)=>{out.position.push(x,y,z);out.normal.push(...normal);for(const k of ['color','terrainPalette','terrainEnv'])out[k].push(...attrs[k]);};

  const attrsAt=(i,j,u,v)=>Object.fromEntries(['color','terrainPalette','terrainEnv'].map(k=>[k,interp(i,j,u,v,k)]));
  for(const id of ids){const [i,j]=coord(id),start=out.position.length/3,m=divisions+1;
   for(let b=0;b<=divisions;b++)for(let a=0;a<=divisions;a++){let u=a/divisions,v=b/divisions,x=world(i+u),z=world(j+v),r=relief(x,z)+heightDelta(x,z),k=microKey(i*divisions+a,j*divisions+b),vertex=out.position.length/3;if(!surfaceRefs.has(k))surfaceRefs.set(k,[]);surfaceRefs.get(k).push({vertex,i,j,u,v,x,z});low=Math.min(low,r);high=Math.max(high,r);put(x,interp(i,j,u,v,'position')[1]+r,z,normalAt(x,z),attrsAt(i,j,u,v));}
   for(let b=0;b<divisions;b++)for(let a=0;a<divisions;a++){let k=start+b*m+a;idx.push(k,k+m,k+1,k+m,k+m+1,k+1);}
   // Stable metre lattice, irregular solid clods nested into the surface. Not loose mass.
   const x0=world(i),x1=world(i+1),z0=world(j),z1=world(j+1);
   for(let iz=Math.floor(z0/.65);iz<=Math.floor(z1/.65);iz++)for(let ix=Math.floor(x0/.65);ix<=Math.floor(x1/.65);ix++){
    let x=(ix+.16+.68*rnd(ix,iz,1))*.65,z=(iz+.16+.68*rnd(ix,iz,2))*.65;if(x<x0||x>=x1||z<z0||z>=z1||field.sample(x,z)>-.28||base(x,z,'terrainEnv')[2]>.08)continue;
    let r=.055+.105*rnd(ix,iz,3),h=.035+.043*rnd(ix,iz,4),y=surface(x,z)-h*.22,angle=rnd(ix,iz,8)*Math.PI*2,cs=Math.cos(angle),sn=Math.sin(angle),attrs=attrsAt(i,j,(x-x0)/step,(z-z0)/step);let start=out.position.length/3;
    for(let k=0;k<icoPos.count;k+=3){const pts=[];for(let l=0;l<3;l++){let v=new T.Vector3().fromBufferAttribute(icoPos,k+l),s=.82+.28*rnd(ix+Math.round(v.x*100),iz+Math.round(v.z*100),Math.round(v.y*100));let q=v.x*r*s,w=v.z*r*.72*s;pts.push(new T.Vector3(x+q*cs-w*sn,y+v.y*h*s,z+q*sn+w*cs));}let nn=new T.Vector3().subVectors(pts[1],pts[0]).cross(new T.Vector3().subVectors(pts[2],pts[0])).normalize().toArray();for(const p of pts){idx.push(out.position.length/3);put(p.x,p.y,p.z,nn,attrs);}}
    clods++;grains+=out.position.length/3-start;clodRefs.push({start,count:out.position.length/3-start,x,z});
   }
  }
  const g=new T.BufferGeometry();for(const k of fields)g.setAttribute(k,new T.Float32BufferAttribute(out[k],3));g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();return {g,clods,grains,low,high,surfaceRefs,clodRefs,triangles:idx.length/3};
 }
 function update(plots,sourceChanged=[]){
  const start=performance.now(),map=new Map(plots.filter(p=>p[1]>0)),next=covered(map),changed=new Set(),dirty=new Set(),bins=new Map();for(const id of new Set([...previous.keys(),...map.keys()]))if(previous.get(id)!==map.get(id))changed.add(id);
  for(const id of next){const [i,j]=coord(id),k=tile(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(id);if(!selected.has(id))dirty.add(k);}
  let indexChanged=next.size!==selected.size||[...next].some(id=>!selected.has(id));for(const id of selected)if(!next.has(id)){const [i,j]=coord(id);dirty.add(tile(i,j));}
  for(const id of [...changed,...sourceChanged]){const x=(id%size)*spacing-half,z=Math.floor(id/size)*spacing-half,a=locate(x-spacing*2.6,z-spacing*2.6),b=locate(x+spacing*2.6,z+spacing*2.6);for(let j=a.j;j<=b.j;j++)for(let i=a.i;i<=b.i;i++){let k=tile(i,j);if(bins.has(k)||chunks.has(k))dirty.add(k);}}
  selected.clear();for(const id of next)selected.add(id);if(indexChanged)rebuildIndex();let built=0,removed=0;
  for(const k of dirty){let ids=bins.get(k);const old=chunks.get(k);if(!ids?.length){if(old){root.remove(old.mesh);old.mesh.geometry.dispose();chunks.delete(k);removed++;}continue;}
   const data=geometry(ids.sort((a,b)=>a-b));if(old){old.mesh.geometry.dispose();old.mesh.geometry=data.g;chunks.set(k,{...data,mesh:old.mesh});}else{const m=new T.Mesh(data.g,mesh.material);m.name='cultivated ground '+k;m.castShadow=false;m.receiveShadow=mesh.receiveShadow;m.userData.projectionRole='heightfield-receiver';root.add(m);chunks.set(k,{...data,mesh:m});}built++;
  }
  previous=map;updates++;last={updates,sourceCells:map.size,changedSource:changed.size,terrainChanged:sourceChanged.length,refinedCells:selected.size,chunks:chunks.size,rebuiltChunks:built,removedChunks:removed,coarseTriangles:coarse.index.count/3,refinedTriangles:[...chunks.values()].reduce((a,c)=>a+c.triangles,0),clods:[...chunks.values()].reduce((a,c)=>a+c.clods,0),relief:[Math.min(0,...[...chunks.values()].map(c=>c.low)),Math.max(0,...[...chunks.values()].map(c=>c.high))],sourceTriangles:source.index.count/3,fullBuilds:0,indexChanged,seconds:(performance.now()-start)/1000,authority:'microrelief projection, native terrain/water/soil stock untouched'};
  return last;
 }
 // Actual signed micro edits use Strand's bounded dirty-chunk selection.
 // On existing support only touch the affected vertices and nearby normals;
 // clods translate with their local support. No geometry/index replacement.
 function applyMicro(state){
 const rev=state?.revision??0,next=state?.nodes??{},old=microNodes;if(rev===microRevision)return lastMicro?{...lastMicro,changedNodes:0,touchedChunks:0,skipped:true}:null;
 const changed=[...new Set([...Object.keys(old),...Object.keys(next)])].filter(k=>(old[k]??0)!==(next[k]??0)).map(Number),start=performance.now(),beforeIndex=coarse.index,beforeGeometries=new Map([...chunks].map(([k,c])=>[k,c.mesh.geometry]));microNodes={...next};microRevision=rev;
 const must=covered(previous),supportMissing=[...must].filter(id=>!selected.has(id));if(supportMissing.length)update([...previous]);const nodeSet=new Set(changed),near=new Set(),cells=new Set();
 for(const k of changed){const [i,j]=microCoords(k);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){near.add(microKey(i+dx,j+dz));const x=microWorld(i+dx),z=microWorld(j+dz),cx=Math.round((x+half)/spacing),cz=Math.round((z+half)/spacing);if(cx>=0&&cz>=0&&cx<size&&cz<size)cells.add(cz*size+cx);}}
 const bounds=changed.map(k=>{const [i,j]=microCoords(k);return {x0:(i-1)/divisions,x1:(i+1)/divisions,z0:(j-1)/divisions,z1:(j+1)/divisions};}),selection=selectDirtyChunks({nx:n,nz:n,chunkCells:tileCells,bounds});
 let touchedChunks=0,surfaceVertices=0,normalVertices=0,clodVertices=0,preserved=0,rebuilt=0;
 const mark=(attr,ids)=>{if(!ids.size)return;const a=[...ids].sort((x,y)=>x-y);if(typeof attr.addUpdateRange==='function'){let x=a[0],last=x;for(const v of a.slice(1)){if(v===last+1){last=v;continue;}attr.addUpdateRange(x*3,(last-x+1)*3);x=last=v;}attr.addUpdateRange(x*3,(last-x+1)*3);}attr.needsUpdate=true;};
 for(const {id} of selection.chunks){const c=chunks.get(id);if(!c)continue;if(c.mesh.geometry!==beforeGeometries.get(id)){rebuilt++;continue;}const g=c.mesh.geometry,pos=g.attributes.position,norm=g.attributes.normal,ps=new Set(),ns=new Set();
  for(const k of near)for(const q of c.surfaceRefs.get(k)??[]){const v=q.vertex;if(nodeSet.has(k)){pos.setY(v,yAtVertex(q.i,q.j,q.u,q.v));ps.add(v);surfaceVertices++;}norm.setXYZ(v,...normalAt(q.x,q.z));ns.add(v);normalVertices++;}
  for(const q of c.clodRefs){const dy=heightDelta(q.x,q.z)-sampleMicro(old,q.x,q.z);if(Math.abs(dy)<1e-12)continue;for(let i=q.start;i<q.start+q.count;i++){pos.setY(i,pos.getY(i)+dy);ps.add(i);clodVertices++;}}
  if(ps.size||ns.size){mark(pos,ps);mark(norm,ns);g.computeBoundingBox();g.computeBoundingSphere();touchedChunks++;preserved++;}
 }
 lastMicro={revision:rev,changedNodes:changed.length,dirtyBounds:bounds,affectedCells:[...cells].sort((a,b)=>a-b),selectedChunks:selection.dirtyChunks,touchedChunks,surfaceVertices,normalVertices,clodVertices,geometryPreserved:preserved,rebuiltChunks:rebuilt,coarseIndexPreserved:coarse.index===beforeIndex,fullBuilds:0,supportAdded:supportMissing.length,seconds:(performance.now()-start)/1000,authority:'exact native signed microheight; in-place Strand dirty chunks'};return lastMicro;
 }
 function microProbe(x,z){const k=microKey(Math.round((x+half)/MICRO.step),Math.round((z+half)/MICRO.step)),rendered=[];for(const c of chunks.values())for(const q of c.surfaceRefs.get(k)??[])rendered.push(c.mesh.geometry.attributes.position.getY(q.vertex));return {x,z,delta:heightDelta(x,z),surface:surface(x,z),rendered,revision:microRevision};}
 function sync(){for(const c of chunks.values()){c.mesh.material=mesh.material;c.mesh.receiveShadow=mesh.receiveShadow;c.mesh.castShadow=false;}}
 function inspect(){return last;}
 function verify(){let seam=0,outer=0,contact=0,outside=0,checked=0;for(const id of selected){const [i,j]=coord(id);for(let k=0;k<=divisions;k++){const t=k/divisions;for(const [u,v,di,dj] of [[0,t,-1,0],[1,t,1,0],[t,0,0,-1],[t,1,0,1]]){let x=world(i+u),z=world(j+v),y=yAtVertex(i,j,u,v),ni=i+di,nj=j+dj;if(ni>=0&&nj>=0&&ni<side&&nj<side&&selected.has(index(ni,nj)))seam=Math.max(seam,Math.abs(y-yAtVertex(ni,nj,u-di,v-dj)));else outer=Math.max(outer,Math.abs(y-interp(i,j,u,v,'position')[1]));contact=Math.max(contact,Math.abs(y-surface(x,z)));checked++;}}}
  for(const [k,c] of chunks)if(c.mesh.castShadow||c.mesh.parent!==root)outside++;return {seam,outer,contact,checked,invalidMeshes:outside,oneSurface:coarse.index.count/3+selected.size*2===source.index.count/3};}
 return {update,applyMicro,microProbe,microInspect:()=>lastMicro,sync,inspect,verify,elevation,surface,root,source,coarse};
}
export function installTilthTexture(material){
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);material.onBeforeCompile=s=>{prior?.(s);s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb=mix(diffuseColor.rgb,agrSoil,agrMask);',`
 // World-anchored fine dirt grains, filtered as the pixel footprint grows.
 float agrPixel=length(fwidth(vCultivationXZ));
 float agrGrain=mix(agrNoise(vCultivationXZ*24.5+7.3),.5,smoothstep(.012,.065,agrPixel));
 float agrCrumb=mix(agrNoise(vCultivationXZ*7.8-19.6),.5,smoothstep(.035,.23,agrPixel));
 float agrMottle=agrNoise(vCultivationXZ*2.9+13.1);
 agrSoil*=1.+.47*(agrGrain-.5)+.30*(agrCrumb-.5)+.14*(agrMottle-.5);
 diffuseColor.rgb=mix(diffuseColor.rgb,agrSoil,agrMask);`);};material.customProgramCacheKey=()=>key()+'|agr02-granular';material.needsUpdate=true;
}
