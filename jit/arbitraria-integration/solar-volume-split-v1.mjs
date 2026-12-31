// Illumination-aware directional volume over the existing aerial palette.
// A separate screen-space in-scattering pass, not a painted shaft or a change
// to native surface shadow sampling. Camera depth comes from real geometry.
import {projectionRole,opaqueMesh} from '../arbitraria-visual/portable/v2/visual-lighting.mjs';
export function createSolarVolume(T,renderer,scene,worldGroup,{actorRoots=[]}={}){
 const passScene=new T.Scene(),passCamera=new T.Camera(),depthMaterial=new T.MeshDepthMaterial({depthPacking:T.BasicDepthPacking,side:T.DoubleSide});depthMaterial.colorWrite=false;
 const u={cameraDepth:{value:null},movingMap:{value:null},movingMatrix:{value:new T.Matrix4()},movingSize:{value:new T.Vector2(1,1)},movingEnabled:{value:0},sunMap:{value:null},localSunMap:{value:null},localSunMatrix:{value:new T.Matrix4()},localMapSize:{value:new T.Vector2(1,1)},localBlend:{value:0},localSunMap2:{value:null},localSunMatrix2:{value:new T.Matrix4()},localMapSize2:{value:new T.Vector2(1,1)},localBlend2:{value:0},localViewport:{value:0},invProjection:{value:new T.Matrix4()},cameraWorld:{value:new T.Matrix4()},sunMatrix:{value:new T.Matrix4()},sunDirection:{value:new T.Vector3()},sunTint:{value:new T.Color()},lightPower:{value:0},occlusion:{value:0},mapSize:{value:new T.Vector2(1,1)},fogOrigin:{value:new T.Vector3()},baseDensity:{value:.0015},mistDensity:{value:0}};
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:`
 varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 varying vec2 vUv;
 uniform highp sampler2D cameraDepth,sunMap,localSunMap,localSunMap2,movingMap;
 uniform mat4 invProjection,cameraWorld,sunMatrix,localSunMatrix,localSunMatrix2,movingMatrix;
 uniform vec3 sunDirection,sunTint,fogOrigin;
 uniform vec2 mapSize,localMapSize,localMapSize2,movingSize;uniform float movingEnabled;uniform float lightPower,occlusion,baseDensity,mistDensity,localBlend,localBlend2,localViewport;
 #include <packing>
 vec3 worldAt(float d){vec4 view=invProjection*vec4(vUv*2.-1.,d*2.-1.,1.);view/=view.w;return (cameraWorld*view).xyz;}
 float sampleSun(sampler2D tex,mat4 mat,vec2 size,vec3 p){
  vec4 a=mat*vec4(p,1.);vec3 q=a.xyz/a.w;
  if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.||q.z<=0.||q.z>=1.)return 1.;
  vec2 h=.65/size;float d=q.z-.00008;
  float lit=step(d,unpackRGBAToDepth(texture2D(tex,q.xy+vec2(-h.x,-h.y))));
  lit+=step(d,unpackRGBAToDepth(texture2D(tex,q.xy+vec2(h.x,-h.y))));
  lit+=step(d,unpackRGBAToDepth(texture2D(tex,q.xy+vec2(-h.x,h.y))));
  lit+=step(d,unpackRGBAToDepth(texture2D(tex,q.xy+vec2(h.x,h.y))));
  vec2 edge=min(q.xy,1.-q.xy);
  return mix(1.,lit*.25,smoothstep(0.,.02,min(edge.x,edge.y)));
 }
 float viewportWeight(mat4 mat,vec3 p,float weight){
  if(weight<=0.)return 0.;
  vec4 a=mat*vec4(p,1.);vec3 q=a.xyz/a.w;
  float edge=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
  return weight*smoothstep(.025,mix(.18,.10,localViewport),edge)*step(0.,q.z)*step(q.z,1.);
 }
 float visibleSun(vec3 p){
  if(occlusion<.5)return 1.;
  float w=viewportWeight(localSunMatrix,p,localBlend),w2=viewportWeight(localSunMatrix2,p,localBlend2),total=clamp(w+w2,0.,1.);
  float broad=1.,fine=1.,fine2=1.;
  if(total<.99999)broad=sampleSun(sunMap,sunMatrix,mapSize,p);
  if(w>.00001)fine=sampleSun(localSunMap,localSunMatrix,localMapSize,p);
  if(w2>.00001)fine2=sampleSun(localSunMap2,localSunMatrix2,localMapSize2,p);
  float staticVis=w2<=0.?mix(broad,fine,w):broad*(1.-total)+fine*w+fine2*w2;return min(staticVis,movingEnabled>.5?sampleSun(movingMap,movingMatrix,movingSize,p):1.);
 }

 void main(){
  vec3 origin=worldAt(0.),end=worldAt(texture2D(cameraDepth,vUv).r),delta=end-origin;
  float len=length(delta);vec3 dir=delta/max(len,.001);
  // Intersect the local display atmosphere, not a camera-following painted beam.
  float lo=0.,hi=min(len,260.);
  if(abs(dir.y)>.00001){float a=(-3.-origin.y)/dir.y,b=(76.-origin.y)/dir.y;lo=max(lo,min(a,b));hi=min(hi,max(a,b));}
  else if(origin.y<-3.||origin.y>76.)hi=0.;
  if(hi<=lo){gl_FragColor=vec4(0.);return;}
  float stepLength=(hi-lo)/64.,optical=0.,scatter=0.;
  for(int i=0;i<64;i++){
   vec3 p=origin+dir*(lo+(float(i)+.5)*stepLength);
   float lowAir=exp(-max(0.,p.y)/28.);
   vec2 local=(p.xz-fogOrigin.xz)/vec2(42.,28.);
   float mist=exp(-dot(local,local)*2.)*exp(-max(0.,p.y-fogOrigin.y)/9.);
   float tau=(baseDensity*lowAir+mistDensity*mist)*stepLength;
   scatter+=exp(-optical)*(1.-exp(-tau))*visibleSun(p);optical+=tau;
  }
  // Restrained forward-scattering approximation; the existing fog already
  // owns extinction. Add sunlight in lit air, not another extinction layer.
  float phase=.24+.72*pow(max(0.,dot(dir,sunDirection)),4.);
  float alpha=clamp(scatter*phase*lightPower*.72,0.,.28);
  gl_FragColor=vec4(sunTint,alpha);
 }
 `});const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;passScene.add(quad);
 let target=null,key='',generation=0,last=null;
 function prepare({mode,camera,dynamic,frame,sun,shadowState,weather,fogOrigin,tick,fixture,sharedDepth}){
  const weatherOk=['clear','mist','cloud','rain','snow','mixed'].includes(weather);
  const reason=mode==='off'?'off':!dynamic?'solar mode required':!weatherOk?'legacy weather preview':!frame||frame.beam<=0||sun.intensity<=.01?'no solar beam':!renderer.capabilities.isWebGL2?'depth texture unavailable':'active';
  if(reason!=='active')return {active:false,reason,mode};
  const w=renderer.domElement.width,h=renderer.domElement.height;
  camera.updateMatrixWorld(true);u.invProjection.value.copy(camera.projectionMatrixInverse);u.cameraWorld.value.copy(camera.matrixWorld);u.sunDirection.value.fromArray(frame.direction);u.sunTint.value.copy(sun.color).convertLinearToSRGB();u.lightPower.value=Math.min(2.3,sun.intensity);u.fogOrigin.value.copy(fogOrigin);
  u.baseDensity.value=weather==='cloud'?.0023:weather==='rain'||weather==='snow'?.0032:.0015;u.mistDensity.value=weather==='mist'||weather==='mixed'?.013:0;
  const useShared=sharedDepth&&sharedDepth.width===w&&sharedDepth.height===h;
  const next=JSON.stringify([w,h,camera.matrixWorld.elements,camera.projectionMatrix.elements,tick,fixture?.active?fixture.route?.id:null,fixture?.active?fixture.cycle:null,fixture?.active?fixture.poseRevision:null]);
  let refreshed=false,source='ambient shared depth';
  if(useShared)u.cameraDepth.value=sharedDepth.texture;else{
   source='dedicated camera depth';
   if(!target){const depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);depthTexture.minFilter=depthTexture.magFilter=T.NearestFilter;target=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,stencilBuffer:false});target.depthTexture=depthTexture;key='';}
   if(target.width!==w||target.height!==h){target.setSize(w,h);key='';}
   if(next!==key){
    const start=performance.now(),allowed=new Set(),admit=o=>{const role=projectionRole(o);if(opaqueMesh(o)&&(role==='heightfield-receiver'||role==='physical'&&o.castShadow))allowed.add(o);};
    worldGroup.traverseVisible(admit);for(const root of actorRoots)root?.traverseVisible(admit);
    const hidden=[],oldTarget=renderer.getRenderTarget(),oldBackground=scene.background,oldOverride=scene.overrideMaterial,oldShadowEnabled=renderer.shadowMap.enabled,oldShadowUpdate=renderer.shadowMap.needsUpdate,oldAutoClear=renderer.autoClear;
    try{scene.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&o.visible&&!allowed.has(o)){hidden.push(o);o.visible=false;}});scene.background=null;scene.overrideMaterial=depthMaterial;renderer.shadowMap.enabled=false;renderer.autoClear=false;renderer.setRenderTarget(target);renderer.state.buffers.depth.setMask(true);renderer.clear(false,true,false);renderer.render(scene,camera);generation++;last={generation,width:w,height:h,admitted:allowed.size,excluded:hidden.length,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,submissionMs:performance.now()-start};key=next;refreshed=true;}
    finally{for(const o of hidden)o.visible=true;scene.background=oldBackground;scene.overrideMaterial=oldOverride;renderer.shadowMap.enabled=oldShadowEnabled;renderer.shadowMap.needsUpdate=oldShadowUpdate;renderer.autoClear=oldAutoClear;renderer.setRenderTarget(oldTarget);}
   }
   u.cameraDepth.value=target.depthTexture;
  }
  return {active:true,reason,mode,source,refreshed,depthGeneration:useShared?sharedDepth.generation:generation,last:useShared?null:last,occlusionRequested:mode==='shadow'&&!!shadowState?.active,baseDensity:u.baseDensity.value,mistDensity:u.mistDensity.value,steps:64};
 }
 function render(state,sun,local=null,moving=null){
  if(!state.active)return state;
  const canShadow=state.occlusionRequested&&!!sun.shadow.map?.texture;
  u.movingEnabled.value=canShadow&&moving?.texture?1:0;u.movingMap.value=moving?.texture??null;if(moving?.texture){u.movingMatrix.value.copy(moving.matrix);u.movingSize.value.copy(moving.size);}u.occlusion.value=canShadow?1:0;u.sunMap.value=canShadow?sun.shadow.map.texture:null;u.sunMatrix.value.copy(sun.shadow.matrix);u.mapSize.value.copy(sun.shadow.mapSize);const m=local?.maps?.[0],m2=local?.maps?.[1];u.localViewport.value=local?.viewport?1:0;u.localBlend.value=canShadow&&m?.texture?m.weight:0;u.localSunMap.value=m?.texture??null;if(m?.texture){u.localSunMatrix.value.copy(m.matrix);u.localMapSize.value.copy(m.size);}u.localBlend2.value=canShadow&&m2?.texture?m2.weight:0;u.localSunMap2.value=m2?.texture??null;if(m2?.texture){u.localSunMatrix2.value.copy(m2.matrix);u.localMapSize2.value.copy(m2.size);}
  const start=performance.now(),oldTarget=renderer.getRenderTarget(),oldAuto=renderer.autoClear,oldShadow=renderer.shadowMap.enabled,oldNeeds=renderer.shadowMap.needsUpdate;
  try{renderer.autoClear=false;renderer.shadowMap.enabled=false;renderer.setRenderTarget(null);renderer.render(passScene,passCamera);}
  finally{renderer.autoClear=oldAuto;renderer.shadowMap.enabled=oldShadow;renderer.shadowMap.needsUpdate=oldNeeds;renderer.setRenderTarget(oldTarget);}
  return {...state,occlusion:canShadow,localBlend:u.localBlend.value+u.localBlend2.value,localWeights:[u.localBlend.value,u.localBlend2.value],localViewport:u.localViewport.value===1,submissionMs:performance.now()-start};
 }
 return {prepare,render,invalidate:()=>{key='';}};
}
