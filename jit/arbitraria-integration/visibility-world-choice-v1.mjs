// Shared geometry visibility experiment, r160 WebGL2 + pinned three-mesh-bvh 0.8.3.
// Static and moving geometry share the same finite ray contract; no light projection maps.
import {MeshBVH,MeshBVHUniformStruct,SAH,CENTER,shaderStructs,shaderIntersectFunction} from 'three-mesh-bvh';
const roles=o=>{for(let p=o;p;p=p.parent)if(p.userData?.projectionRole)return p.userData.projectionRole;return 'physical';};
const physical=o=>o.isMesh&&o.castShadow&&roles(o)==='physical'&&o.geometry?.attributes?.position&&(Array.isArray(o.material)?o.material:[o.material]).every(m=>m&&!m.transparent&&m.depthWrite&&m.colorWrite);
function visible(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}
// Actual indexed triangle geometry, including material groups and instance transforms.
// Static and moving membership stored separately, no duplicate representation.
export function packWorldGeometry(T,meshes,{dynamic=false}={}){
 const entries=[];let nv=0,ni=0;for(const o of meshes){if(!physical(o)||!dynamic&&!visible(o))continue;const g=o.geometry,pos=g.attributes.position,index=g.index,limit=index?.count??pos.count,ds=Math.max(0,g.drawRange.start),de=Math.min(limit,ds+g.drawRange.count),ranges=[];
  if(Array.isArray(o.material)){for(const group of g.groups){if(!o.material[group.materialIndex]?.visible)continue;let a=Math.max(ds,group.start),b=Math.min(de,group.start+group.count);if(b-a>=3)ranges.push([a,b]);}}else if(o.material.visible&&de-ds>=3)ranges.push([ds,de]);if(!ranges.length)continue;
  // Spatial vegetation tiles intentionally share original scene-wide vertex attributes.
  // Expand only the referenced vertices, not entire shared attributes for each tile.
  const remap=new Map(),used=[],local=[];for(const [a,b]of ranges)for(let j=a;j+2<b;j+=3)for(let k=0;k<3;k++){const src=index?index.getX(j+k):j+k;if(!remap.has(src)){remap.set(src,used.length);used.push(src);}local.push(remap.get(src));}
  const use=Uint32Array.from(used),indices=Uint32Array.from(local),count=o.isInstancedMesh?o.count:1;for(let k=0;k<count;k++){entries.push({o,pos,used:use,local:indices,instance:o.isInstancedMesh?k:null,vertex:nv,indexOffset:ni,nIndex:indices.length});nv+=use.length;ni+=indices.length;}
 }
 if(!ni)throw Error('no admitted occluders');
 if(nv>8000000||ni>24000000)throw Error('occlusion geometry exceeds bounded experiment texture budget '+JSON.stringify({vertices:nv,indices:ni,entries:entries.length}));
 const xyz=new Float32Array(nv*3),idx=new Uint32Array(ni),g=new T.BufferGeometry(),p=new T.Vector3(),matrix=new T.Matrix4(),instance=new T.Matrix4();
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(new T.BufferAttribute(idx,1));for(const e of entries)for(let k=0;k<e.local.length;k++)idx[e.indexOffset+k]=e.vertex+e.local[k];
 function refresh({includeHidden=false}={}){let active=0,triangles=0;for(const e of entries){const o=e.o,live=includeHidden||visible(o);if(live){active++;triangles+=e.nIndex/3;}matrix.copy(o.matrixWorld);if(e.instance!==null){o.getMatrixAt(e.instance,instance);matrix.multiply(instance);}if(!live){p.set(0,0,0).applyMatrix4(matrix);for(let i=0,k=e.vertex*3;i<e.used.length;i++,k+=3){xyz[k]=p.x;xyz[k+1]=p.y;xyz[k+2]=p.z;}continue;}
   const a=matrix.elements;for(let i=0,k=e.vertex*3;i<e.used.length;i++,k+=3){const j=e.used[i],x=e.pos.getX(j),y=e.pos.getY(j),z=e.pos.getZ(j);xyz[k]=a[0]*x+a[4]*y+a[8]*z+a[12];xyz[k+1]=a[1]*x+a[5]*y+a[9]*z+a[13];xyz[k+2]=a[2]*x+a[6]*y+a[10]*z+a[14];}
  }g.attributes.position.needsUpdate=true;return {active,triangles};}
 try{const initial=refresh({includeHidden:dynamic});const bvh=new MeshBVH(g,{strategy:dynamic?CENTER:SAH,maxLeafTris:dynamic?8:4,maxDepth:40});const uniform=new MeshBVHUniformStruct();if(dynamic){refresh();bvh.refit();}uniform.updateFrom(bvh);
 return {geometry:g,bvh,uniform,entries,refresh,vertices:nv,triangles:ni/3,initial,dispose(){uniform.dispose();g.dispose();}};
 }catch(e){throw Error('BVH pack '+JSON.stringify({dynamic,entries:entries.length,vertices:nv,triangles:ni/3})+' '+e.message);}
}
// Pinned v0.8.3 pack format: node = 32 bytes, bounds live at first six float32s.
// Only changed position and bounds textures uploaded on refit, static topology/index textures persist.
// Qualification compares byte-for-byte against the library's own updateFrom.
export function updateRefittedTextures(packed){
 const {geometry,bvh,uniform}=packed,src=geometry.attributes.position.array,dst=uniform.position.image.data;
 for(let i=0,j=0;i<src.length;i+=3,j+=4){dst[j]=src[i];dst[j+1]=src[i+1];dst[j+2]=src[i+2];}
 const roots=bvh._roots;if(roots.length!==1)throw Error('pinned single-root geometry');const a=new Float32Array(roots[0]),b=uniform.bvhBounds.image.data;
 for(let i=0;i<a.length;i+=8){b[i]=a[i];b[i+1]=a[i+1];b[i+2]=a[i+2];b[i+4]=a[i+3];b[i+5]=a[i+4];b[i+6]=a[i+5];}
 uniform.position.needsUpdate=true;uniform.bvhBounds.needsUpdate=true;
}
const GLSL=`
precision highp usampler2D;
precision highp isampler2D;
precision highp sampler2D;
#define BVH_STACK_DEPTH 64
${shaderStructs}
${shaderIntersectFunction}
uniform BVH visStatic,visMoving;
uniform float visEnabled,visDynamic,visSamples;
varying vec3 vVisWorld;
// Upstream texture and intersection helpers; finite segment any-hit, return at first valid blocker.
// Avoid a closest-hit search for visibility. The immutable geometry/packed hierarchy is the authority.
bool visAnyHit(sampler2D p,usampler2D ix,sampler2D bounds,usampler2D contents,vec3 origin,vec3 ray,float farT){
 uint stack[BVH_STACK_DEPTH];int ptr=0;stack[0]=0u;
 while(ptr>=0&&ptr<BVH_STACK_DEPTH){
  uint node=stack[ptr--];float nearT;
  if(!intersectsBVHNodeBounds(origin,ray,bounds,node,nearT)||nearT>farT)continue;
  uvec2 desc=uTexelFetch1D(contents,node).xy;
  if((desc.x&0xffff0000u)!=0u){uint count=desc.x&0xffffu;uint start=desc.y;
   for(uint i=start;i<start+count;i++){uvec3 ids=uTexelFetch1D(ix,i).xyz;vec3 a=texelFetch1D(p,ids.x).xyz,b=texelFetch1D(p,ids.y).xyz,c=texelFetch1D(p,ids.z).xyz;
    // Degenerate hidden triangles have no intersection. Do not let a zero determinant
    // or negative near-origin intersection hide a legitimate farther blocker.
    vec3 bc,n;float t,side;if(intersectsTriangle(origin,ray,a,b,c,bc,n,t,side)&&t>.0001&&t<farT)return true;
   }
  }else{uint l=node+1u,r=desc.y,axis=desc.x&0xffffu;bool forward=ray[axis]>=0.;stack[++ptr]=forward?r:l;stack[++ptr]=forward?l:r;}
 }return false;
}
#define visHit(tree,origin,ray,farT) visAnyHit(tree.position,tree.index,tree.bvhBounds,tree.bvhContents,origin,ray,farT)
float visTrace(vec3 origin,vec3 ray,float farT){
 ray=normalize(ray+vec3(.00000013,.00000019,.00000023));
 if(visHit(visStatic,origin,ray,farT))return 0.;
 if(visDynamic>.5&&visHit(visMoving,origin,ray,farT))return 0.;
 return 1.;
}
float visLighting(vec3 direction,float distance,vec3 geometryNormal,vec3 dx,vec3 dy){
 if(visEnabled<.5)return 1.;
 // Use true geometric surface orientation, not bump/normal map perturbation, to leave the surface.
 vec3 gn=cross(dx,dy);float gnl=length(gn);gn=gnl>1e-10?gn/gnl:inverseTransformDirection(geometryNormal,viewMatrix);
 float eps=.003;vec3 origin=vVisWorld+gn*(dot(gn,direction)>=0.?eps:-eps)+direction*.001;
 return visTrace(origin,direction,max(0.,distance-.004));
}
`;
export function createWorldVisibility(T,renderer,scene,{staticRoot,movingRoot,enabled=true}={}){
 const supported=renderer.capabilities.isWebGL2&&renderer.capabilities.maxTextures>=12;let active=enabled&&supported,staticPack=null,dynamicPack=null,staticDirty=true,dynamicPose=-1,last=null,staticBuilds=0,dynamicBuilds=0,dynamicRefits=0,materials=0,extraLights=[],oracle=null,failed=null;
 const dummy=new MeshBVHUniformStruct();if(active){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([10000,10000,10000,10001,10000,10000,10000,10001,10000],3));dummy.updateFrom(new MeshBVH(g));g.dispose();}const uniforms={visStatic:{value:dummy},visMoving:{value:dummy},visEnabled:{value:0},visDynamic:{value:0},visSamples:{value:1}};
 const bound=new Map(),stock=T.ShaderChunk.lights_fragment_begin,patch=source=>source.replace('IncidentLight directLight;','IncidentLight directLight; vec3 visDX=dFdx(vVisWorld); vec3 visDY=dFdy(vVisWorld);').replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );\n if(visEnabled>.5 && directLight.visible && receiveShadow && dot(geometryNormal,directLight.direction)>0.)directLight.color*=visLighting(inverseTransformDirection(directLight.direction,viewMatrix),length(pointLight.position-geometryPosition),geometryNormal,visDX,visDY);').replace('getSpotLightInfo( spotLight, geometryPosition, directLight );','getSpotLightInfo( spotLight, geometryPosition, directLight );\n if(visEnabled>.5 && directLight.visible && receiveShadow && dot(geometryNormal,directLight.direction)>0.)directLight.color*=visLighting(inverseTransformDirection(directLight.direction,viewMatrix),length(spotLight.position-geometryPosition),geometryNormal,visDX,visDY);').replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n if(visEnabled>.5 && directLight.visible && receiveShadow && dot(geometryNormal,directLight.direction)>0.)directLight.color*=visLighting(inverseTransformDirection(directLight.direction,viewMatrix),1e20,geometryNormal,visDX,visDY);');
 function bindMaterial(m){if(!m||bound.has(m)||m.userData?.topologyReplica||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshToonMaterial))return;materials++;const prev=m.onBeforeCompile,priorKeyFn=m.customProgramCacheKey,key=priorKeyFn.call(m);const wrapper=(shader,r)=>{prev?.call(m,shader,r);if(!shader.fragmentShader.includes('#include <lights_fragment_begin>')&&!shader.fragmentShader.includes('IncidentLight directLight;'))return;Object.assign(shader.uniforms,uniforms);shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVisWorld;').replace('#include <project_vertex>',`#include <project_vertex>
  vec4 visPos=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   visPos=instanceMatrix*visPos;
  #endif
  vVisWorld=(modelMatrix*visPos).xyz;`);
  shader.fragmentShader=patch(shader.fragmentShader.replace('#include <common>','#include <common>\n'+GLSL).replace('#include <lights_fragment_begin>',stock));};const keyWrapper=()=>key+'|visibility-bvh-choice-v1';m.onBeforeCompile=wrapper;m.customProgramCacheKey=keyWrapper;bound.set(m,{prev,priorKeyFn,wrapper,keyWrapper});m.needsUpdate=true;}
 function bindScene(){if(!active)return;scene.traverse(o=>{if(o.isMesh&&o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])bindMaterial(m);});}
 function collect(root,includeHidden){const out=[];(includeHidden?root.traverse.bind(root):root.traverseVisible.bind(root))(o=>{if(physical(o))out.push(o);});return out;}
 function invalidateStatic(){staticDirty=true;}
 function suspend({release=true}={}){
  uniforms.visEnabled.value=0;uniforms.visDynamic.value=0;
  for(const [m,r] of bound){if(m.onBeforeCompile===r.wrapper){m.onBeforeCompile=r.prev;if(m.customProgramCacheKey===r.keyWrapper)m.customProgramCacheKey=r.priorKeyFn;m.needsUpdate=true;}}
  bound.clear();materials=0;
  if(release){staticPack?.dispose();dynamicPack?.dispose();staticPack=null;dynamicPack=null;uniforms.visStatic.value=dummy;uniforms.visMoving.value=dummy;staticDirty=true;dynamicPose=-1;}
  last=null;return {active:false,supported,reason:'off',staticBuilds,dynamicBuilds,dynamicRefits,resources:staticPack?1:0};
 }
 function prepare({enabled=true,pose=0}={}){
  uniforms.visEnabled.value=0;if(!active||!enabled)return {active:false,supported,reason:failed??(!supported?'WebGL2 texture budget':'off'),staticBuilds,dynamicBuilds,dynamicRefits};
  const start=performance.now();let statMs=0,dynMs=0,dynamicActive=null;
  if(staticDirty||!staticPack)staticRoot.updateWorldMatrix(true,true);if(!dynamicPack||dynamicPose!==pose)movingRoot.updateWorldMatrix(true,true);
  try{
   if(staticDirty||!staticPack){const at=performance.now();staticPack?.dispose();staticPack=packWorldGeometry(T,collect(staticRoot,false));uniforms.visStatic.value=staticPack.uniform;staticBuilds++;staticDirty=false;statMs=performance.now()-at;}
   if(!dynamicPack){const at=performance.now();dynamicPack=packWorldGeometry(T,collect(movingRoot,true),{dynamic:true});uniforms.visMoving.value=dynamicPack.uniform;uniforms.visDynamic.value=1;dynamicBuilds++;dynamicPose=pose;dynMs=performance.now()-at;dynamicActive=dynamicPack.refresh();}
   else if(dynamicPose!==pose){const at=performance.now();dynamicActive=dynamicPack.refresh();dynamicPack.bvh.refit();updateRefittedTextures(dynamicPack);dynamicPose=pose;dynamicRefits++;dynMs=performance.now()-at;}
   uniforms.visEnabled.value=1;last={active:true,supported,reason:'shared bounded ray visibility',materials,staticBuilds,dynamicBuilds,dynamicRefits,static:{meshes:staticPack.entries.length,vertices:staticPack.vertices,triangles:staticPack.triangles},moving:{meshes:dynamicPack.entries.length,vertices:dynamicPack.vertices,triangles:dynamicPack.triangles,active:dynamicActive},staticMs:statMs,dynamicMs:dynMs,prepareMs:performance.now()-start,shadowMaps:0,mode:'geometry-raster direct light visibility'};
  }catch(e){failed=e.message;active=false;uniforms.visEnabled.value=0;last={active:false,supported,reason:failed};}
  return last;
 }
 function inspect(){return last;}
 function enabledNow(){return active;}
 function rayCPU(origin,dir,far=2000){const ray=new T.Ray(new T.Vector3(...origin),new T.Vector3(...dir).normalize());const hit=p=>p?.bvh.raycastFirst(ray,T.DoubleSide,.0001,far);const a=hit(staticPack),b=hit(dynamicPack),t=Math.min(a?.distance??Infinity,b?.distance??Infinity);return {blocked:t<far,distance:Number.isFinite(t)?t:null};}
 // Probe identical GPU query at selected actual world points. No separate world or fake geometry.
 function rayGPU(origin,dir,far=2000){
  if(!staticPack||!dynamicPack)throw Error('visibility not ready');if(!oracle){const sc=new T.Scene(),cam=new T.Camera(),u={...uniforms,probeOrigin:{value:new T.Vector3()},probeDir:{value:new T.Vector3()},probeFar:{value:2000}};const m=new T.ShaderMaterial({uniforms:u,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:'out vec3 vVisWorld;void main(){vVisWorld=vec3(0.);gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
   ${GLSL.replace('varying vec3 vVisWorld;','in vec3 vVisWorld;')}
   uniform vec3 probeOrigin,probeDir;uniform float probeFar;out vec4 fragColor;
   void main(){float v=visTrace(probeOrigin,normalize(probeDir),probeFar);fragColor=vec4(v,v,v,1.);}
  `.replace('inverseTransformDirection(geometryNormal,viewMatrix)','geometryNormal')});const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);oracle={sc,cam,u,target:new T.WebGLRenderTarget(1,1),pixels:new Uint8Array(4)};}
  const {sc,cam,u,target,pixels}=oracle;u.probeOrigin.value.fromArray(origin);u.probeDir.value.fromArray(dir);u.probeFar.value=far;const old=renderer.getRenderTarget(),oldShadow=renderer.shadowMap.enabled;try{renderer.shadowMap.enabled=false;renderer.setRenderTarget(target);renderer.render(sc,cam);renderer.readRenderTargetPixels(target,0,0,1,1,pixels);}finally{renderer.setRenderTarget(old);renderer.shadowMap.enabled=oldShadow;}return {blocked:pixels[0]<128,raw:pixels[0]};
 }
 return {supported,enabledNow,prepare,inspect,bindScene,invalidateStatic,suspend,rayCPU,rayGPU};
}
