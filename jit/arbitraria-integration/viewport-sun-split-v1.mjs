// L07 viewport receiver coverage with native r160 shadow carriers. The
// radiating regional sun and corrected geometry remain unchanged. An overlap
// of adjacent fixed texel tiers replaces the old blanket distance fade only
// in viewport modes. Legacy L06 fine/fine-soft remain bit-level comparators.
import {stableLightAnchor,overviewCoverage,LOCAL_SHADOW_PROFILE} from './local-sun-refinement-v1.mjs';
import {createViewportReceiverGrid,viewportTierWeights,viewportCoverage,VIEWPORT_PROFILE} from './viewport-receiver-v1.mjs';
const MODES=['regional','fine','fine-soft','viewport-fine','viewport-soft'];
const REGIONAL_LINE='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
const FUNCTIONS=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
uniform vec2 l07Weights;
uniform float l07Viewport,l07Filter;
float l07Coverage(vec4 coord,float weight){
 vec3 q=coord.xyz/coord.w;
 float edge=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
 return weight*smoothstep(.025,mix(.18,.10,l07Viewport),edge)*step(0.,q.z)*step(q.z,1.);
}
float l07Spacing(vec4 coord,vec2 size){
 if(l07Viewport<.5)return 2.2;
 vec2 q=(coord.xy/coord.w)*size;
 float footprint=max(length(dFdx(q)),length(dFdy(q)));
 return clamp(max(2.2,.48*footprint),2.2,4.5);
}
float l07Bilinear(sampler2D tex,vec2 size,vec2 uv,float d){
 vec2 p=uv*size-.5,base=(floor(p)+.5)/size,f=fract(p),h=1./size;
 float a=texture2DCompare(tex,base,d),b=texture2DCompare(tex,base+vec2(h.x,0.),d);
 float c=texture2DCompare(tex,base+vec2(0.,h.y),d),e=texture2DCompare(tex,base+h,d);
 return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
}
float l07Soft(sampler2D tex,vec2 size,float bias,vec4 coord,float spacing){
 vec3 q=coord.xyz/coord.w;float d=q.z+bias;
 vec2 h=spacing/size;float sum=0.;
 for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){
  float w=(x==0?2.:1.)*(y==0?2.:1.);
  sum+=w*l07Bilinear(tex,size,q.xy+vec2(float(x),float(y))*h,d);
 }}
 return sum/16.;
}
#endif
`;
const MOVING_FUNCTIONS=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D l08MovingMap;uniform vec2 l08MovingSize;uniform float l08MovingBias,l08MovingEnabled;varying vec4 vL08MovingCoord;
float l08MovingVisibility(){
 if(l08MovingEnabled<.5)return 1.;
 vec3 q=vL08MovingCoord.xyz/vL08MovingCoord.w;
 if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z<0.||q.z>1.)return 1.;
 #if NUM_DIR_LIGHT_SHADOWS > 1
 if(l07Filter>.5)return l07Soft(l08MovingMap,l08MovingSize,l08MovingBias,vL08MovingCoord,2.2);
 #endif
 return getShadow(l08MovingMap,l08MovingSize,l08MovingBias,1.,vL08MovingCoord);
}
#endif
`;
const REPLACEMENT=`
#if NUM_DIR_LIGHT_SHADOWS > 1 && ( UNROLLED_LOOP_INDEX == 0 )
{
 float w1=l07Coverage(vDirectionalShadowCoord[1],l07Weights.x),w2=0.;
 float spacing1=l07Spacing(vDirectionalShadowCoord[1],directionalLightShadows[1].shadowMapSize);
 #if NUM_DIR_LIGHT_SHADOWS > 2
 w2=l07Coverage(vDirectionalShadowCoord[2],l07Weights.y);
 float spacing2=l07Spacing(vDirectionalShadowCoord[2],directionalLightShadows[2].shadowMapSize);
 #endif
 float total=clamp(w1+w2,0.,1.);
 float broad=1., fine1=1., fine2=1.;
 if(directLight.visible && receiveShadow){
   if(total<.99999)broad=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
   if(w1>.00001){
    if(l07Filter>.5)fine1=l07Soft(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,vDirectionalShadowCoord[1],spacing1);
    else fine1=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
   }
   #if NUM_DIR_LIGHT_SHADOWS > 2
   if(w2>.00001){
    if(l07Filter>.5)fine2=l07Soft(directionalShadowMap[2],directionalLightShadows[2].shadowMapSize,directionalLightShadows[2].shadowBias,vDirectionalShadowCoord[2],spacing2);
    else fine2=getShadow(directionalShadowMap[2],directionalLightShadows[2].shadowMapSize,directionalLightShadows[2].shadowBias,directionalLightShadows[2].shadowRadius,vDirectionalShadowCoord[2]);
   }
   #endif
 }
 #if NUM_DIR_LIGHT_SHADOWS > 2
 directLight.color*=min(broad*(1.-total)+fine1*w1+fine2*w2,(directLight.visible && receiveShadow)?l08MovingVisibility():1.);
 #else
 directLight.color*=min(mix(broad,fine1,w1),(directLight.visible && receiveShadow)?l08MovingVisibility():1.);
 #endif
}
#else
#if ( UNROLLED_LOOP_INDEX == 0 )
 directLight.color *= ( directLight.visible && receiveShadow ) ? min(getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ),l08MovingVisibility()) : 1.0;
 #else
 ${REGIONAL_LINE}
 #endif
#endif
`;
export function createViewportSunRefinement(T,renderer,scene,sun,{initial='viewport-soft',dynamicUniform={}}={}){
 const supported=renderer.capabilities.isWebGL2&&renderer.capabilities.maxTextureSize>=2048&&renderer.capabilities.maxTextures>=9;
 const uniform={l07Weights:{value:new T.Vector2(0,0)},l07Viewport:{value:1},l07Filter:{value:1}};
 const pool=Array.from({length:2},(_,i)=>{const light=new T.DirectionalLight(0xffffff,0);light.name='L07 viewport native depth carrier '+i;light.intensity=0;light.visible=false;light.castShadow=false;light.shadow.autoUpdate=false;scene.add(light,light.target);return {i,light,cam:light.shadow.camera,width:0,size:0,key:'',generation:0,draws:{draws:0,triangles:0},last:null,active:false,lastActive:0,weight:0,anchor:null};});
 const receivers=createViewportReceiverGrid(T),bound=new WeakSet(),wrappers=new WeakMap();let mode=MODES.includes(initial)?initial:'viewport-soft',materials=0,receiverReceipt=null,lastState=null;
 const stock=T.ShaderChunk.lights_fragment_begin;if(stock.split(REGIONAL_LINE).length!==2)throw Error('L07 pinned native shader seam');
 const patched=stock.replace(REGIONAL_LINE,REPLACEMENT);
 function bindMaterial(m){if(!m||bound.has(m)||m.userData?.topologyReplica||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshToonMaterial))return;bound.add(m);materials++;const prior=m.onBeforeCompile,priorKey=m.customProgramCacheKey();m.onBeforeCompile=(shader,r)=>{prior?.call(m,shader,r);if(!shader.fragmentShader.includes('#include <lights_fragment_begin>')||!shader.fragmentShader.includes('#include <shadowmap_pars_fragment>'))return;Object.assign(shader.uniforms,uniform,dynamicUniform);shader.vertexShader=shader.vertexShader.replace('#include <common>',"#include <common>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\nuniform mat4 l08MovingMatrix;uniform float l08MovingNormalBias;varying vec4 vL08MovingCoord;\n#endif").replace('#include <shadowmap_vertex>',"#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\nvL08MovingCoord=l08MovingMatrix*(worldPosition+vec4(shadowWorldNormal*l08MovingNormalBias,0.));\n#endif");shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+FUNCTIONS+MOVING_FUNCTIONS).replace('#include <lights_fragment_begin>',patched);};m.customProgramCacheKey=()=>priorKey+'|l08-split-viewport-v1';m.needsUpdate=true;}
 function bindScene(){scene.traverse(o=>{if(o.isMesh&&o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])bindMaterial(m);});}
 function invalidate(){for(const s of pool)s.key='';}
 function updateReceivers(group,frame){if(frame)receiverReceipt=receivers.update(frame,group);}
 function register(group,frame){group.traverse(o=>{if(!o.isMesh)return;const previous=o.onBeforeShadow,record=wrappers.get(o);if(record?.wrapper===previous)return;const wrapper=function(r,ob,view,shadowCamera,g,m,part){previous?.call(this,r,ob,view,shadowCamera,g,m,part);const slot=pool.find(s=>s.cam===shadowCamera);if(slot){slot.draws.draws++;slot.draws.triangles+=(part?.count??g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}};wrappers.set(o,{wrapper});o.onBeforeShadow=wrapper;});bindScene();updateReceivers(group,frame);invalidate();}
 function hide(s,now){if(s.active){s.active=false;s.key='';s.lastActive=now;}s.light.visible=false;s.light.castShadow=false;s.weight=0;if(s.light.shadow.map&&now-s.lastActive>1800){s.light.shadow.map.dispose();s.light.shadow.map=null;s.light.shadow.mapPass?.dispose();s.light.shadow.mapPass=null;s.key='';}}
 function setMode(v){if(!MODES.includes(v))throw Error('bad viewport shadow mode '+v);mode=v;uniform.l07Viewport.value=v.startsWith('viewport')?1:0;uniform.l07Filter.value=v.endsWith('soft')?1:0;if(v==='regional'){for(const s of pool)hide(s,performance.now());uniform.l07Weights.value.set(0,0);}return mode;}
 function configure(s,tier,focus,regional,frame,tick){
  const size=Math.min(tier.size,renderer.capabilities.maxTextureSize),width=tier.width,texel=width/size,dir=new T.Vector3(...frame.direction),dist=sun.shadow.camera.far/2,a=stableLightAnchor(T,focus,sun.target.position,dir,dist,texel),cam=s.cam,L=s.light,H=L.shadow;
  const resized=s.size!==size,extent=s.width!==width;
  if(resized){H.map?.dispose();H.map=null;H.mapPass?.dispose();H.mapPass=null;H.mapSize.set(size,size);s.key='';}
  if(extent||resized||cam.near!==sun.shadow.camera.near||cam.far!==sun.shadow.camera.far){cam.left=cam.bottom=-width/2;cam.right=cam.top=width/2;cam.near=sun.shadow.camera.near;cam.far=sun.shadow.camera.far;cam.updateProjectionMatrix();s.key='';}
  s.size=size;s.width=width;s.anchor=a;s.weight=tier.weight;s.active=true;s.lastActive=performance.now();L.visible=true;L.castShadow=true;L.position.copy(a.position);L.target.position.copy(a.target);H.bias=sun.shadow.bias;H.normalBias=sun.shadow.normalBias;
  const next=JSON.stringify([frame.minute,tick,a.x,a.y,a.z,dist,regional.generation,size,width]);let refresh=next!==s.key;if(refresh){s.key=next;s.draws={draws:0,triangles:0};H.needsUpdate=true;renderer.shadowMap.needsUpdate=true;s.generation++;}
  return {slot:s.i,mode,width,mapSize:size,radius:width/2,texel,weight:tier.weight,generation:s.generation,refresh,centre:a.target.toArray(),lightCentre:[a.x,a.y],snap:[a.x/texel,a.y/texel],bias:H.bias,normalBias:H.normalBias,localRadiance:L.intensity};
 }
 // Assign the same width/size to the same carrier across transition bands;
 // a tier shared by either side of a boundary therefore retains its texture.
 function allocate(tiers){let slots=[],used=new Set();for(const tier of tiers){const size=Math.min(tier.size,renderer.capabilities.maxTextureSize);let s=pool.find(v=>!used.has(v)&&v.width===tier.width&&v.size===size);if(s){used.add(s);slots.push({s,tier});}else slots.push({s:null,tier});}for(const q of slots)if(!q.s){q.s=pool.find(v=>!used.has(v)&&!v.active)||pool.find(v=>!used.has(v));used.add(q.s);}return {slots,used};}
 function prepare({regional,frame,target,viewCamera,tick}){
  const viewport=mode.startsWith('viewport'),now=performance.now(),distance=viewCamera.position.distanceTo(target);
  const reason=mode==='regional'?'regional comparator':!supported?'unsupported local shadow texture budget':!regional?.active?'regional sun inactive':renderer.shadowMap.type!==T.PCFSoftShadowMap?'native PCFSoft required':!viewport&&overviewCoverage(distance)<=0?'regional overview':'active';
  uniform.l07Viewport.value=viewport?1:0;uniform.l07Filter.value=mode.endsWith('soft')?1:0;
  if(reason!=='active'){for(const s of pool)hide(s,now);uniform.l07Weights.value.set(0,0);return lastState={mode,active:false,reason,viewport,weight:0,generation:pool.reduce((n,s)=>n+s.generation,0),maps:[],materials,receivers:receiverReceipt};}
  let fit=null,tiers,focus=target,coverage=null,legacyCoverage=null,need=null,bounded=true;
  if(viewport){fit=receivers.project(viewCamera,new T.Vector3(...frame.direction));if(!fit.valid){for(const s of pool)hide(s,now);uniform.l07Weights.value.set(0,0);return lastState={mode,active:false,reason:'no visible physical receiver bound',viewport,weight:0,maps:[],materials,receivers:receiverReceipt};}
   const q=viewportTierWeights(fit.span);tiers=q.weights;need=q.need;bounded=q.bounded;focus=fit.right.clone().multiplyScalar(fit.centre[0]).addScaledVector(fit.up,fit.centre[1]).addScaledVector(fit.d,sun.target.position.dot(fit.d));
  }else tiers=[{width:2*LOCAL_SHADOW_PROFILE.radius,size:LOCAL_SHADOW_PROFILE.mapSize,weight:overviewCoverage(distance)}];
  const {slots,used}=allocate(tiers),records=[];for(const q of slots)records.push(configure(q.s,q.tier,focus,regional,frame,tick));for(const s of pool)if(!used.has(s))hide(s,now);
  records.sort((a,b)=>a.slot-b.slot);uniform.l07Weights.value.set(records[0]?.weight??0,records[1]?.weight??0);
  const dirs=[];scene.traverse(o=>{if(o.isDirectionalLight&&o.visible)dirs.push(o);});if(dirs[0]!==sun||dirs.length!==records.length+1||records.some((m,i)=>dirs[i+1]!==pool[m.slot].light))throw Error('L07 sole sun plus ordered native shadow carriers');
  if(viewport){coverage=viewportCoverage(fit.points,fit.right,fit.up,records.map(r=>({width:r.width,weight:r.weight,centre:r.lightCentre})));const a=stableLightAnchor(T,target,sun.target.position,new T.Vector3(...frame.direction),sun.position.distanceTo(sun.target.position),2*LOCAL_SHADOW_PROFILE.radius/LOCAL_SHADOW_PROFILE.mapSize);legacyCoverage=viewportCoverage(fit.points,fit.right,fit.up,[{width:80,weight:overviewCoverage(distance),centre:[a.x,a.y]}],{outerEdge:.025,innerEdge:.18});}
  return lastState={mode,active:true,reason:'active',viewport,weight:records.reduce((n,r)=>n+r.weight,0),generation:pool.reduce((n,s)=>n+s.generation,0),radius:records[0].radius,mapSize:records[0].mapSize,texel:records[0].texel,localRadiance:0,soleSolarRadiance:sun.intensity,refresh:records.some(r=>r.refresh),maps:records,materials,receivers:receiverReceipt,fit:fit?{bounds:fit.bounds,span:fit.span,centre:fit.centre,neededWidth:need,bounded,visibleTiles:fit.visibleTiles,tiles:fit.tiles,vertices:fit.points.length,clipRefresh:fit.refresh,coverage,legacyCoverage,distance}:null,coverage:'viewport light-space receiver bounds; native regional fallback; no viewport filtering of upstream casters'};
 }
 function finish(state,ms){if(!state?.active)return {...state,texture:false};const maps=state.maps.map(r=>{const s=pool[r.slot];if(r.refresh)s.last={generation:r.generation,...s.draws,submissionMs:ms};return {...r,lastMap:s.last,texture:!!s.light.shadow.map?.texture};});const live=maps.filter(r=>r.refresh),draws=live.reduce((n,r)=>n+(r.lastMap?.draws??0),0),triangles=live.reduce((n,r)=>n+(r.lastMap?.triangles??0),0);return {...state,maps,texture:maps.every(r=>r.texture),lastMap:{draws,triangles,submissionMs:ms}};}
 function volumeInput(state){if(!state?.active)return null;return {viewport:state.viewport,maps:state.maps.map(r=>{const s=pool[r.slot];return {texture:s.light.shadow.map?.texture??null,matrix:s.light.shadow.matrix,size:s.light.shadow.mapSize,weight:r.weight};})};}
 setMode(mode);return {register,bindScene,updateReceivers,prepare,finish,setMode,get mode(){return mode;},volumeInput,invalidate,supported};
}
