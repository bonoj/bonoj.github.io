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
// Last Canopy shadow baseline: stock Three r160 PCFSoft. The continuous
// heightfield is a receiver in the object map; its own occlusion is a separate
// physical problem. No custom shadow comparator, depth texture or camera fit.
export function createSolarShadows(THREE,renderer,scene,sun){
 const camera=sun.shadow.camera,direction=new THREE.Vector3(),worldCentre=new THREE.Vector3();
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;sun.shadow.autoUpdate=false;
 sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.035;scene.add(sun.target);
 let key='',generation=0,receipt=null,draws={},mapSize=4096,worldRadius=370,depthDistance=400;
 function register(group,classification){
  const admission={},bounds=new THREE.Box3(),sphere=new THREE.Sphere();group.updateMatrixWorld(true);
  group.traverse(o=>{if(!opaqueMesh(o))return;
   const role=projectionRole(o),cast=role==='physical',kind=cast?classification(o):role;
   o.castShadow=cast;o.receiveShadow=true;
   const info=admission[role]??(admission[role]={receivers:0,casters:0});info.receivers++;if(cast)info.casters++;
   // The region bounds include the actual heightfield even though it is not in
   // the object occluder map. No fit to the view or change upon zoom.
   if(cast||role==='heightfield-receiver'){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.geometry.boundingBox.isEmpty())bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
   o.onBeforeShadow=(_r,_o,_c,_sc,g,_m,part)=>{if(_sc!==camera)return;const count=part?.count??g.index?.count??g.attributes.position.count;const d=draws[kind]??(draws[kind]={draws:0,triangles:0});d.draws++;d.triangles+=count/3*(o.isInstancedMesh?o.count:1);};
  });
  if(!bounds.isEmpty()){bounds.getBoundingSphere(sphere);worldCentre.copy(sphere.center);worldRadius=sphere.radius+8;depthDistance=worldRadius+24;}
  // Last Canopy's -.0004 over its 149 m depth range is ~0.06 m.
  // Preserve that world-space scale in this fixed larger region.
  sun.shadow.bias=-.0596/(2*depthDistance-1);
  camera.left=camera.bottom=-worldRadius;camera.right=camera.top=worldRadius;camera.near=1;camera.far=2*depthDistance;camera.updateProjectionMatrix();
  key='';return {admission,worldRadius,worldCentre:worldCentre.toArray(),depthDistance,architecture:'native-object-only'};
 }
 function prepare({enabled,requested,frame,shadowFrame=frame,weather,tick,resolution=4096}){
  const reason=!enabled?'manual':!requested?'disabled':weather==='distort'?'spatial distortion':frame.elevation<=0?'below usable solar altitude':'active';
  const active=reason==='active';renderer.shadowMap.enabled=active;sun.castShadow=active;
  if(!enabled){key='';return {active,reason,refresh:false};}
  direction.fromArray(frame.direction);if(direction.y<=0)direction.set(-direction.x,.22,-direction.z).normalize();
  sun.target.position.copy(worldCentre);sun.position.copy(worldCentre).addScaledVector(direction,depthDistance);
  if(!active){key='';return {active,reason,refresh:false};}
  const nextSize=Math.max(512,Math.min(resolution,renderer.capabilities.maxTextureSize));if(nextSize!==mapSize){mapSize=nextSize;sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapPass?.dispose();sun.shadow.mapPass=null;sun.shadow.mapSize.set(mapSize,mapSize);key='';}
  const next=JSON.stringify([shadowFrame.minute,tick,mapSize]);
  const refresh=next!==key;if(refresh){key=next;draws={};sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;generation++;}
  return {active,reason,refresh,radius:worldRadius,texel:2*worldRadius/mapSize,generation,mapSize,centre:worldCentre.toArray(),architecture:'native-object-only',comparison:'stock-PCFSoft'};
 }
 function finish(state,submissionMs){if(state.refresh)receipt={generation,draws,submissionMs,radius:state.radius,texel:state.texel,mapSize:state.mapSize};return {...state,lastMap:receipt,submissionMs};}
 function restore(){renderer.shadowMap.enabled=false;sun.castShadow=false;sun.target.position.set(0,0,0);key='';}
 return {register,prepare,finish,restore,invalidate:()=>{key=''}};
}
