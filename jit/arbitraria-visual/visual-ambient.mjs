// Generic ambient-only contact from actual scene geometry.
// Uses the pinned Three r160 GTAOPass normal/depth + GTAO + Poisson denoise
// passes, but does not multiply final colour (which would dim direct lights/fog).
import {projectionRole,opaqueMesh} from './visual-lighting.mjs?v=visual-l03b';
export function createAmbientContact(T,renderer,scene,worldGroup){
 const uniforms={visualAOEnabled:{value:0},visualAOTexture:{value:null},visualAODepth:{value:null},visualAOSize:{value:new T.Vector2(1,1)},visualAONear:{value:.1},visualAOFar:{value:900},visualAOPerspective:{value:1},visualAOStrength:{value:.72}};
 let pass=null,failed=null,pending=null,key='',generation=0,last=null;const bound=new WeakSet();
 const radius=1.15,thickness=.7;
 function bindMaterial(m){if(!m||bound.has(m))return;bound.add(m);const previous=m.onBeforeCompile,previousKey=m.customProgramCacheKey();m.onBeforeCompile=(shader,r)=>{previous?.call(m,shader,r);Object.assign(shader.uniforms,uniforms);shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 uniform float visualAOEnabled,visualAONear,visualAOFar,visualAOPerspective,visualAOStrength;
 uniform vec2 visualAOSize;uniform highp sampler2D visualAOTexture,visualAODepth;
 float visualViewDepth(float x){return visualAOPerspective>.5?(visualAONear*visualAOFar)/((visualAOFar-visualAONear)*x-visualAOFar):x*(visualAONear-visualAOFar)-visualAONear;}
 `).replace('#include <aomap_fragment>',`#include <aomap_fragment>
 if(visualAOEnabled>.5){
  vec2 aoUV=gl_FragCoord.xy/visualAOSize;
  float recordedDepth=texture2D(visualAODepth,aoUV).r;
  float depthAgreement=(1.-smoothstep(.12,.42,abs(visualViewDepth(recordedDepth)-visualViewDepth(gl_FragCoord.z))))*step(recordedDepth,.999999);
  float ambientVisibility=clamp(texture2D(visualAOTexture,aoUV).r,.25,1.);
  reflectedLight.indirectDiffuse*=mix(1.,ambientVisibility,visualAOStrength*depthAgreement);
 }
 `);};m.customProgramCacheKey=()=>previousKey+'|ambient-contact-l03';m.needsUpdate=true;}
 function seededNoise(){const a=new Uint8Array(64*64*4);let seed=0x93ac31f2;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed>>>24;}const t=new T.DataTexture(a,64,64,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t;}
 async function activate(camera){
  if(pass)return true;if(failed)return false;if(pending)return pending;
  pending=(async()=>{try{
   if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))throw Error('Native AO requires WebGL2 half-float render targets');
   const {GTAOPass}=await import('three/addons/postprocessing/GTAOPass.js');
   pass=new GTAOPass(scene,camera,Math.max(1,renderer.domElement.width),Math.max(1,renderer.domElement.height),undefined,{radius,thickness,samples:16,scale:1,screenSpaceRadius:false,distanceFallOff:1},{samples:16,radius:6,depthPhi:.7,normalPhi:3,lumaPhi:1});
   pass.normalMaterial.side=T.DoubleSide;pass.pdNoiseTexture.dispose();pass.pdNoiseTexture=seededNoise();pass.pdMaterial.uniforms.tNoise.value=pass.pdNoiseTexture;
   uniforms.visualAOTexture.value=pass.pdRenderTarget.texture;uniforms.visualAODepth.value=pass.normalRenderTarget.depthTexture;key='';return true;
  }catch(e){failed=e.message??String(e);pass=null;return false;}})();return pending;
 }
 function prepare({enabled,camera,weather,tick,fixture}){
  uniforms.visualAOEnabled.value=0;
  const reason=!enabled?'off':failed?'unavailable':!pass?'loading':weather==='distort'?'spatial distortion':'active';
  if(reason!=='active'){if(weather==='distort')key='';return {active:false,reason,error:failed};}
  const w=renderer.domElement.width,h=renderer.domElement.height,perspective=camera.isPerspectiveCamera?1:0;
  if(pass.width!==w||pass.height!==h){pass.setSize(w,h);key='';}
  camera.updateMatrixWorld(true);pass.camera=camera;
  if(pass.gtaoMaterial.defines.PERSPECTIVE_CAMERA!==perspective){pass.gtaoMaterial.defines.PERSPECTIVE_CAMERA=perspective;pass.gtaoMaterial.needsUpdate=true;}
  uniforms.visualAOSize.value.set(w,h);uniforms.visualAONear.value=camera.near;uniforms.visualAOFar.value=camera.far;uniforms.visualAOPerspective.value=perspective;
  const next=JSON.stringify([w,h,camera.matrixWorld.elements,camera.projectionMatrix.elements,tick,fixture?.active?fixture.route?.id:null,fixture?.active?fixture.cycle:null,fixture?.active?fixture.poseRevision:null]);
  if(next===key){uniforms.visualAOEnabled.value=1;return {active:true,reason,refresh:false,generation,last};}
  const start=performance.now(),allowed=new Set();
  // Actual opaque volume and terrain only. A rendered field/extraction surface
  // represents information, not additional occluding geometry. Portable bodies
  // are physical-looking visual fixtures; their emissive bulb is not an occluder.
  const admit=o=>{const role=projectionRole(o);if(opaqueMesh(o)&&(role==='heightfield-receiver'||role==='physical'&&o.castShadow))allowed.add(o);};
  worldGroup.traverseVisible(admit);scene.getObjectByName('illustrative-portable-emitters')?.traverseVisible(admit);scene.getObjectByName('illustrative-cohort')?.traverseVisible(admit);
  const hidden=[],oldTarget=renderer.getRenderTarget(),oldBackground=scene.background,oldOverride=scene.overrideMaterial,oldShadowEnabled=renderer.shadowMap.enabled,oldShadowUpdate=renderer.shadowMap.needsUpdate;
  let normalCalls=0,normalTriangles=0,excluded=0;
  try{
   scene.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&o.visible&&!allowed.has(o)){hidden.push(o);o.visible=false;excluded++;}});
   scene.background=null;renderer.shadowMap.enabled=false;
   pass.renderOverride(renderer,pass.normalMaterial,pass.normalRenderTarget,0x7777ff,1);
   normalCalls=renderer.info.render.calls;normalTriangles=renderer.info.render.triangles;
  }finally{for(const o of hidden)o.visible=true;scene.background=oldBackground;scene.overrideMaterial=oldOverride;renderer.shadowMap.enabled=oldShadowEnabled;renderer.shadowMap.needsUpdate=oldShadowUpdate;renderer.setRenderTarget(oldTarget);}
  const g=pass.gtaoMaterial.uniforms;g.cameraNear.value=camera.near;g.cameraFar.value=camera.far;g.cameraProjectionMatrix.value.copy(camera.projectionMatrix);g.cameraProjectionMatrixInverse.value.copy(camera.projectionMatrixInverse);g.cameraWorldMatrix.value.copy(camera.matrixWorld);
  try{renderer.shadowMap.enabled=false;pass.renderPass(renderer,pass.gtaoMaterial,pass.gtaoRenderTarget,0xffffff,1);pass.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(camera.projectionMatrixInverse);pass.renderPass(renderer,pass.pdMaterial,pass.pdRenderTarget,0xffffff,1);}finally{renderer.shadowMap.enabled=oldShadowEnabled;renderer.shadowMap.needsUpdate=oldShadowUpdate;renderer.setRenderTarget(oldTarget);}
  key=next;generation++;uniforms.visualAOEnabled.value=1;last={generation,width:w,height:h,radius,thickness,strength:uniforms.visualAOStrength.value,admitted:allowed.size,excluded,normalCalls,normalTriangles,submissionMs:performance.now()-start};
  return {active:true,reason,refresh:true,generation,last};
 }
 function depthSource(){return uniforms.visualAOEnabled.value>.5&&pass?{texture:pass.normalRenderTarget.depthTexture,width:pass.width,height:pass.height,generation}:null;}
 return {activate,bindMaterial,prepare,depthSource,invalidate:()=>{key='';}};
}
