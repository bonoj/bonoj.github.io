// Deterministic illustrative solar clock; no canonical astronomy or history mutation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function solarFrame(minute){
 const m=((Math.round(minute)%1440)+1440)%1440,h=(m-720)*Math.PI/720;
 // Fixed obliquity approximation: sun moves east to west, crosses zenith's south side.
 const y=.87*Math.cos(h),x=-Math.sin(h),z=.49*Math.cos(h);
 const length=Math.hypot(x,y,z),direction=[x/length,y/length,z/length];
 const elevation=Math.asin(direction[1])*180/Math.PI;
 const daylight=smooth(-7,12,elevation),night=1-daylight,beam=smooth(0,15,elevation);
 return {minute:m,hour:Math.floor(m/60),label:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),direction,elevation,night,beam,warmth:1-smooth(10,45,elevation)};
}
export const opaqueMesh=o=>Boolean(o.isMesh&&o.geometry?.attributes?.position&&o.material&&(Array.isArray(o.material)?o.material:[o.material]).every(m=>!m.transparent&&m.depthWrite&&m.colorWrite));
export function createSolarShadows(THREE,renderer,scene,sun){
 const camera=sun.shadow.camera,up=new THREE.Vector3(0,1,0),right=new THREE.Vector3(),vertical=new THREE.Vector3(),direction=new THREE.Vector3(),centre=new THREE.Vector3();
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;sun.shadow.autoUpdate=false;
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00012;sun.shadow.normalBias=.045;scene.add(sun.target);
 let key='',generation=0,receipt=null,draws={};
 function register(group,classification){
  group.traverse(o=>{if(!opaqueMesh(o))return;o.castShadow=true;o.receiveShadow=true;const kind=classification(o);o.onBeforeShadow=(_r,_o,_c,_sc,g,_m,part)=>{const count=part?.count??g.index?.count??g.attributes.position.count;const d=draws[kind]??(draws[kind]={draws:0,triangles:0});d.draws++;d.triangles+=count/3*(o.isInstancedMesh?o.count:1);};});
  key='';
 }
 function prepare({enabled,requested,frame,target,distance,aspect,weather,tick}){
  const reason=!enabled?'manual':!requested?'disabled':weather==='distort'?'spatial distortion':frame.elevation<5?'below usable solar altitude':distance>190?'regional overview':'active';
  const active=reason==='active';renderer.shadowMap.enabled=active;sun.castShadow=active;
  if(!enabled){key='';return {active,reason,refresh:false};}
  direction.fromArray(frame.direction);if(direction.y<=0)direction.set(-direction.x,.22,-direction.z).normalize();
  const radius=clamp(distance*Math.max(.75,.6*aspect),24,155);
  right.crossVectors(up,direction).normalize();vertical.crossVectors(direction,right).normalize();
  const texel=2*radius/1024;centre.copy(target);
  centre.addScaledVector(right,Math.round(centre.dot(right)/texel)*texel-centre.dot(right));
  centre.addScaledVector(vertical,Math.round(centre.dot(vertical)/texel)*texel-centre.dot(vertical));
  sun.target.position.copy(centre);sun.position.copy(centre).addScaledVector(direction,350);
  if(!active){key='';return {active,reason,refresh:false};}
  camera.left=camera.bottom=-radius;camera.right=camera.top=radius;camera.near=1;camera.far=700;camera.updateProjectionMatrix();
  const next=JSON.stringify([frame.minute,centre.x,centre.y,centre.z,radius,tick]);
  const refresh=next!==key;
  if(refresh){key=next;draws={};sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;generation++;}
  return {active,reason,refresh,radius,texel,generation};
 }
 function finish(state,submissionMs){if(state.refresh)receipt={generation,draws,submissionMs,radius:state.radius,texel:state.texel,mapSize:1024};return {...state,lastMap:receipt,submissionMs};}
 function restore(){renderer.shadowMap.enabled=false;sun.castShadow=false;sun.target.position.set(0,0,0);key='';}
 return {register,prepare,finish,restore,invalidate:()=>{key=''}};
}
