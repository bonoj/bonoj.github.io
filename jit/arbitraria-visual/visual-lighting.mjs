// Deterministic illustrative solar clock; no canonical astronomy or history mutation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function solarFrame(minute){
 const m=((minute%1440)+1440)%1440,h=(m-720)*Math.PI/720;
 // Fixed obliquity approximation: sun moves east to west, crosses zenith's south side.
 const y=.87*Math.cos(h),x=-Math.sin(h),z=.49*Math.cos(h);
 const length=Math.hypot(x,y,z),direction=[x/length,y/length,z/length];
 const elevation=Math.asin(direction[1])*180/Math.PI;
 const daylight=smooth(-7,12,elevation),night=1-daylight,beam=smooth(0,15,elevation);
 return {minute:m,hour:Math.floor(m/60),label:String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0'),direction,elevation,night,beam,warmth:1-smooth(10,45,elevation)};
}
// Render semantics, not an individual object's shadow recipe. Surface observations
// and diagnostic representations can receive light without inventing physical mass.
export function projectionRole(o){for(let p=o;p;p=p.parent)if(p.userData?.projectionRole)return p.userData.projectionRole;return 'physical';}
export const opaqueMesh=o=>Boolean(o.isMesh&&o.geometry?.attributes?.position&&o.material&&(Array.isArray(o.material)?o.material:[o.material]).every(m=>!m.transparent&&m.depthWrite&&m.colorWrite));
// r160 native PCF receiver-plane correction and smooth coverage boundary.
// Operates on the existing projected triangle, independent of object kind.
export function installShadowSampling(THREE){
 const name='shadowmap_pars_fragment',source=THREE.ShaderChunk[name],start=source.indexOf('float getShadow('),end=source.indexOf('vec2 cubeToUV(',start);
 if(source.includes('visualReceiverCompare'))return;
 if(THREE.REVISION!=='160'||start<0||end<start)throw Error('Unsupported native shadow shader');
 let block=source.slice(start,end);
 const helper=`float visualReceiverCompare(sampler2D map, vec2 uv, vec3 reference, vec2 plane, vec2 mapSize){
  // Native PCF fetches nearest depth texels: compare against the actual sample centre,
  // not the fractional filter coordinate (important at grazing angles).
  vec2 sampleCentre=(floor(clamp(uv,vec2(0.0),vec2(1.0)-0.5/mapSize)*mapSize)+0.5)/mapSize;
  return texture2DCompare(map,uv,reference.z-0.000015+clamp(dot(plane,sampleCentre-reference.xy),-.001,.001));
 }
 `;
 block=block.replace('shadowCoord.z += shadowBias;',`shadowCoord.z += shadowBias;
  vec3 rx=dFdx(shadowCoord.xyz), ry=dFdy(shadowCoord.xyz);
  float determinant=rx.x*ry.y-rx.y*ry.x;
  vec2 receiverPlane=abs(determinant)>1e-12?vec2(ry.y*rx.z-rx.y*ry.z,rx.x*ry.z-ry.x*rx.z)/determinant:vec2(0.0);
 `);
 block=block.replace(/texture2DCompare\( shadowMap, (.*?), shadowCoord\.z \)/g,'visualReceiverCompare( shadowMap, $1, shadowCoord.xyz, receiverPlane, shadowMapSize )');
 block=block.replace('return shadow;',`vec2 border=min(shadowCoord.xy,1.0-shadowCoord.xy);
  float coverage=smoothstep(0.0,0.12,min(border.x,border.y));
  return mix(1.0,shadow,coverage);`);
 if(!block.includes('receiverPlane')||!block.includes('float coverage'))throw Error('Native shadow adapter patch failed');
 // The native sun comparator samples a real hardware depth attachment, avoiding
 // packed-RGBA encode/decode/carry precision. Spot/point paths retain native r160 packing.
 const nativeHelper=helper.replace('visualReceiverCompare','visualNativeReceiverCompare').replace('return texture2DCompare(map,uv,reference.z-0.000015+clamp(dot(plane,sampleCentre-reference.xy),-.001,.001));','return step(reference.z-0.000015+clamp(dot(plane,sampleCentre-reference.xy),-.001,.001),texture2D(map,uv).r);');
 const nativeBlock=block.replace('float getShadow(','float getVisualSunShadow(').replaceAll('visualReceiverCompare(','visualNativeReceiverCompare(');
 const nativeUniforms='uniform highp sampler2D visualSunDepth; uniform highp float visualNativeSunDepth;\n';
 THREE.ShaderChunk[name]=(source.slice(0,start)+helper+block+nativeUniforms+nativeHelper+nativeBlock+source.slice(end)).replaceAll('varying vec4 vDirectionalShadowCoord','varying highp vec4 vDirectionalShadowCoord');
 THREE.ShaderChunk.shadowmap_pars_vertex=THREE.ShaderChunk.shadowmap_pars_vertex.replaceAll('varying vec4 vDirectionalShadowCoord','varying highp vec4 vDirectionalShadowCoord');
 const call='getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )';
 const lighting=THREE.ShaderChunk.lights_fragment_begin;
 if(!lighting.includes(call))throw Error('Native directional shadow call missing');
 THREE.ShaderChunk.lights_fragment_begin=lighting.replace(call,'( ( NUM_DIR_LIGHT_SHADOWS == 1 && visualNativeSunDepth > 0.5 ) ? getVisualSunShadow( visualSunDepth, directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : '+call+' )');
}
export function createSolarShadows(THREE,renderer,scene,sun){
 installShadowSampling(THREE);
 const camera=sun.shadow.camera,up=new THREE.Vector3(0,1,0),right=new THREE.Vector3(),vertical=new THREE.Vector3(),direction=new THREE.Vector3(),centre=new THREE.Vector3();
 renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;sun.shadow.autoUpdate=false;
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00012;sun.shadow.normalBias=.045;scene.add(sun.target);
 let key='',generation=0,receipt=null,draws={},mapSize=2048,worldRadius=380,depthDistance=800;const worldCentre=new THREE.Vector3();
 const depthSupport=renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture'),depthUniform={value:null},nativeUniform={value:0},bound=new WeakSet();
 function bindMaterial(m){if(!m||bound.has(m))return;bound.add(m);const before=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(shader,activeRenderer)=>{before?.call(m,shader,activeRenderer);shader.uniforms.visualSunDepth=depthUniform;shader.uniforms.visualNativeSunDepth=nativeUniform;};m.customProgramCacheKey=()=>key+'|native-sun-depth';m.needsUpdate=true;}
 function makeMap(){if(!depthSupport)return;const depth=new THREE.DepthTexture(mapSize,mapSize,THREE.UnsignedIntType);depth.minFilter=depth.magFilter=THREE.NearestFilter;const map=new THREE.WebGLRenderTarget(mapSize,mapSize,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true,stencilBuffer:false});map.depthTexture=depth;sun.shadow.map=map;depthUniform.value=depth;}
 function register(group,classification){
  const admission={},bounds=new THREE.Box3(),sphere=new THREE.Sphere();
  group.updateMatrixWorld(true);
  group.traverse(o=>{if(!opaqueMesh(o))return;
   const role=projectionRole(o),cast=role==='physical',kind=cast?classification(o):role;
   o.castShadow=cast;o.receiveShadow=true;
   const info=admission[role]??(admission[role]={receivers:0,casters:0});info.receivers++;if(cast){info.casters++;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.geometry.boundingBox.isEmpty())bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
   o.onBeforeShadow=(_r,_o,_c,_sc,g,_m,part)=>{const count=part?.count??g.index?.count??g.attributes.position.count;const d=draws[kind]??(draws[kind]={draws:0,triangles:0});d.draws++;d.triangles+=count/3*(o.isInstancedMesh?o.count:1);};
  });
  if(!bounds.isEmpty()){bounds.getBoundingSphere(sphere);worldCentre.copy(sphere.center);worldRadius=sphere.radius/.76+8;depthDistance=Math.max(350,sphere.radius*2.1);}
  // Retain the calibrated depth bias in metres as the world depth range expands.
  sun.shadow.bias=-.084/(2*depthDistance-1);
  key='';return {admission,worldRadius,worldCentre:worldCentre.toArray(),depthDistance};
 }
 function prepare({enabled,requested,frame,target,distance,aspect,weather,tick,resolution=2048,depthMode='native'}){
  const reason=!enabled?'manual':!requested?'disabled':weather==='distort'?'spatial distortion':frame.elevation<=0?'below usable solar altitude':'active';
  const active=reason==='active';renderer.shadowMap.enabled=active;sun.castShadow=active;
  if(!enabled){key='';nativeUniform.value=0;return {active,reason,refresh:false};}
  direction.fromArray(frame.direction);if(direction.y<=0)direction.set(-direction.x,.22,-direction.z).normalize();
  const regional=smooth(140,380,distance),localRadius=clamp(distance*Math.max(.75,.6*aspect)+4,24,worldRadius),radius=Math.max(localRadius,worldRadius*regional);
  const nextSize=Math.max(512,Math.min(resolution,renderer.capabilities.maxTextureSize));if(nextSize!==mapSize){mapSize=nextSize;sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapPass?.dispose();sun.shadow.mapPass=null;depthUniform.value=null;sun.shadow.mapSize.set(mapSize,mapSize);key='';}if(active&&!sun.shadow.map)makeMap();nativeUniform.value=active&&depthMode==='native'&&depthSupport&&!!depthUniform.value?1:0;
  right.crossVectors(up,direction).normalize();vertical.crossVectors(direction,right).normalize();
  const texel=2*radius/mapSize;centre.copy(target).lerp(worldCentre,regional);
  // Keep soft filtering in a bounded world-space range rather than a fixed 1-texel blur.
  sun.shadow.radius=clamp(.16/texel,1.25,6);
  centre.addScaledVector(right,Math.round(centre.dot(right)/texel)*texel-centre.dot(right));
  centre.addScaledVector(vertical,Math.round(centre.dot(vertical)/texel)*texel-centre.dot(vertical));
  sun.target.position.copy(centre);sun.position.copy(centre).addScaledVector(direction,depthDistance);
  if(!active){key='';return {active,reason,refresh:false};}
  camera.left=camera.bottom=-radius;camera.right=camera.top=radius;camera.near=1;camera.far=2*depthDistance;camera.updateProjectionMatrix();
  const next=JSON.stringify([frame.minute,centre.x,centre.y,centre.z,radius,tick,mapSize]);
  const refresh=next!==key;
  if(refresh){key=next;draws={};sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;generation++;}
  return {active,reason,refresh,radius,texel,generation,mapSize,regional,filterRadius:sun.shadow.radius,centre:centre.toArray(),depthMode:nativeUniform.value?'native':'packed',depthSupport};
 }
 function finish(state,submissionMs){if(state.refresh)receipt={generation,draws,submissionMs,radius:state.radius,texel:state.texel,mapSize:state.mapSize,filterRadius:state.filterRadius};return {...state,lastMap:receipt,submissionMs};}
 function restore(){nativeUniform.value=0;renderer.shadowMap.enabled=false;sun.castShadow=false;sun.target.position.set(0,0,0);key='';}
 return {register,prepare,finish,restore,bindMaterial,invalidate:()=>{key=''}};
}
