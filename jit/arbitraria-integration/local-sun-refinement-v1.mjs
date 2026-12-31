// L06: native dual-resolution directional coverage. Geometry, time, source sun and
// the existing fixed regional shadow map remain authoritative. The second light
// is a zero-radiance native shadow-map carrier, not a second source of light.
const MODES=['regional','fine','fine-soft'];
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export const LOCAL_SHADOW_PROFILE=Object.freeze({radius:40,mapSize:2048,innerEdge:.18,outerEdge:.025,overviewStart:120,overviewEnd:300,softSpacing:2.2});
export function stableLightAnchor(T,focus,sunCentre,direction,depthDistance,texel){
 const d=direction.clone().normalize(),right=new T.Vector3(0,1,0).cross(d).normalize(),up=d.clone().cross(right).normalize();
 if(right.lengthSq()<.9)throw Error('unstable vertical light basis');
 const x=Math.round(focus.dot(right)/texel)*texel,y=Math.round(focus.dot(up)/texel)*texel,z=sunCentre.dot(d),target=right.clone().multiplyScalar(x).addScaledVector(up,y).addScaledVector(d,z);
 return {right,up,d,x,y,z,target,position:target.clone().addScaledVector(d,depthDistance)};
}
export function localCoverage(q,viewWeight=1,{outerEdge=.025,innerEdge=.18}={}){
 if(q[2]<0||q[2]>1)return 0;return viewWeight*smooth(outerEdge,innerEdge,Math.min(q[0],q[1],1-q[0],1-q[1]));
}
export function overviewCoverage(distance){return 1-smooth(LOCAL_SHADOW_PROFILE.overviewStart,LOCAL_SHADOW_PROFILE.overviewEnd,distance);}
const REGIONAL_LINE='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
const FUNCTIONS=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
uniform float l06LocalBlend;
uniform float l06LocalFilter;
float l06Coverage(vec4 coord) {
 vec3 q=coord.xyz/coord.w;
 float edge=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
 return l06LocalBlend*smoothstep(.025,.18,edge)*step(0.,q.z)*step(q.z,1.);
}
// A deterministic world-sized spatial kernel; no frame noise or sun stepping.
// Compare packed depth at texel centres then bilinearly interpolate visibility.
float l06Bilinear(sampler2D tex,vec2 size,vec2 uv,float d){
 vec2 p=uv*size-.5,base=(floor(p)+.5)/size,f=fract(p),h=1./size;
 float a=texture2DCompare(tex,base,d),b=texture2DCompare(tex,base+vec2(h.x,0.),d);
 float c=texture2DCompare(tex,base+vec2(0.,h.y),d),e=texture2DCompare(tex,base+h,d);
 return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
}
float l06Soft(sampler2D tex,vec2 size,float bias,vec4 coord){
 vec3 q=coord.xyz/coord.w;float d=q.z+bias;
 vec2 h=2.2/size;float sum=0.;
 for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){
  float w=(x==0?2.:1.)*(y==0?2.:1.);
  sum+=w*l06Bilinear(tex,size,q.xy+vec2(float(x),float(y))*h,d);
 }}
 return sum/16.;
}
#endif
`;
const REPLACEMENT=`
#if NUM_DIR_LIGHT_SHADOWS > 1 && ( UNROLLED_LOOP_INDEX == 0 )
{
 float w=l06Coverage(vDirectionalShadowCoord[1]);
 float broad=1.0, fine=1.0;
 if(directLight.visible && receiveShadow){
   if(w<.99999)broad=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
   if(w>.00001){
    if(l06LocalFilter>.5)fine=l06Soft(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,vDirectionalShadowCoord[1]);
    else fine=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
   }
 }
 directLight.color*=mix(broad,fine,w);
}
#else
${REGIONAL_LINE}
#endif
`;
export function createLocalSunRefinement(T,renderer,scene,sun,{profile=LOCAL_SHADOW_PROFILE,initial='fine'}={}){
 const light=new T.DirectionalLight(0xffffff,0);light.name='L06 refinement shadow-only carrier';light.intensity=0;light.visible=false;light.castShadow=false;light.shadow.autoUpdate=false;scene.add(light,light.target);
 const supported=renderer.capabilities.isWebGL2&&renderer.capabilities.maxTextureSize>=profile.mapSize&&renderer.capabilities.maxTextures>=8;
 const radius=profile.radius,mapSize=profile.mapSize,texel=2*radius/mapSize,cam=light.shadow.camera;
 light.shadow.mapSize.set(mapSize,mapSize);cam.left=cam.bottom=-radius;cam.right=cam.top=radius;cam.updateProjectionMatrix();
 const uniforms={l06LocalBlend:{value:0},l06LocalFilter:{value:0}};
 const bound=new WeakSet(),wrappers=new WeakMap();let mode=MODES.includes(initial)?initial:'regional',key='',generation=0,draws={draws:0,triangles:0},last=null,materials=0;
 const stock=T.ShaderChunk.lights_fragment_begin;
 if(stock.split(REGIONAL_LINE).length!==2)throw Error('L06 requires pinned r160 directional shadow shader seam');
 const patched=stock.replace(REGIONAL_LINE,REPLACEMENT);
 function bindMaterial(m){if(!m||bound.has(m)||m.userData?.topologyReplica||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshToonMaterial))return;
  bound.add(m);materials++;const prior=m.onBeforeCompile,priorKey=m.customProgramCacheKey();
  m.onBeforeCompile=(shader,r)=>{prior?.call(m,shader,r);if(!shader.fragmentShader.includes('#include <lights_fragment_begin>')||!shader.fragmentShader.includes('#include <shadowmap_pars_fragment>'))return;Object.assign(shader.uniforms,uniforms);shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+FUNCTIONS).replace('#include <lights_fragment_begin>',patched);};
  m.customProgramCacheKey=()=>priorKey+'|l06-refinement-v1';m.needsUpdate=true;
 }
 function bindScene(){scene.traverse(o=>{if(o.isMesh&&o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])bindMaterial(m);});}
 function register(group){group.traverse(o=>{if(!o.isMesh)return;const previous=o.onBeforeShadow,record=wrappers.get(o);if(record?.wrapper===previous)return;const wrapper=function(r,ob,view,shadowCamera,g,m,part){previous?.call(this,r,ob,view,shadowCamera,g,m,part);if(shadowCamera===cam){draws.draws++;draws.triangles+=(part?.count??g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}};wrappers.set(o,{wrapper});o.onBeforeShadow=wrapper;});bindScene();key='';}
 function setMode(v){if(!MODES.includes(v))throw Error('bad shadow mode '+v);mode=v;uniforms.l06LocalFilter.value=v==='fine-soft'?1:0;if(v==='regional'){light.visible=false;light.castShadow=false;uniforms.l06LocalBlend.value=0;key='';}return mode;}
 function prepare({regional,frame,target,viewCamera,tick}){
  const weight=overviewCoverage(viewCamera.position.distanceTo(target)),reason=mode==='regional'?'regional comparator':!supported?'unsupported local texture budget':!regional?.active?'regional sun inactive':renderer.shadowMap.type!==T.PCFSoftShadowMap?'native PCFSoft required':weight<=0?'regional overview':'active';
  const active=reason==='active';light.visible=active;light.castShadow=active;uniforms.l06LocalBlend.value=active?weight:0;uniforms.l06LocalFilter.value=mode==='fine-soft'?1:0;
  if(!active){key='';return {mode,active,reason,weight:0,refresh:false,generation,radius,texel,mapSize,materials};}
  const dirs=[];scene.traverse(o=>{if(o.isDirectionalLight&&o.visible)dirs.push(o);});if(dirs.length!==2||dirs[0]!==sun||dirs[1]!==light)throw Error('L06 sole sun + native zero-radiance map order');
  const dir=new T.Vector3(...frame.direction),depthDistance=sun.position.distanceTo(sun.target.position),a=stableLightAnchor(T,target,sun.target.position,dir,depthDistance,texel);
  light.position.copy(a.position);light.target.position.copy(a.target);light.shadow.bias=sun.shadow.bias;light.shadow.normalBias=sun.shadow.normalBias;
  if(cam.near!==sun.shadow.camera.near||cam.far!==sun.shadow.camera.far){cam.near=sun.shadow.camera.near;cam.far=sun.shadow.camera.far;cam.updateProjectionMatrix();key='';}
  const next=JSON.stringify([frame.minute,tick,a.x,a.y,a.z,depthDistance,regional.generation,mapSize]);const refresh=next!==key;
  if(refresh){key=next;draws={draws:0,triangles:0};light.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;generation++;}
  return {mode,active,reason,refresh,weight,generation,radius,texel,mapSize,centre:a.target.toArray(),snap:[a.x/texel,a.y/texel],bias:light.shadow.bias,normalBias:light.shadow.normalBias,materials,soleSolarRadiance:sun.intensity,localRadiance:light.intensity,coverage:'overlap with unchanged regional native shadow map'};
 }
 function finish(state,ms){if(state.refresh)last={generation,...draws,submissionMs:ms};return {...state,lastMap:last,texture:!!light.shadow.map?.texture};}
 function volumeInput(state){return state?.active&&light.shadow.map?.texture?{texture:light.shadow.map.texture,matrix:light.shadow.matrix,size:light.shadow.mapSize,weight:state.weight}:null;}
 setMode(mode);return {register,bindScene,prepare,finish,setMode,get mode(){return mode;},volumeInput,invalidate(){key='';},supported};
}
