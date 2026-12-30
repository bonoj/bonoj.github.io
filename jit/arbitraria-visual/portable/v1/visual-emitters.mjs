// Portable light laboratory fixture. These are renderer-side actors, not
// canonical population, energy, transport, or invented route authority.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function makeRoute({id,from,to,points}){
 if(!id||points.length<2)return null;const cumulative=[0];
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];cumulative.push(cumulative.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));}
 const length=cumulative.at(-1);return length>0?{id:String(id),from,to,points,cumulative,length}:null;
}
export function sampleRoute(route,cycle){
 const phase=((cycle%2)+2)%2,forward=phase<=1,s=route.length*(forward?phase:2-phase);
 let i=1;while(i<route.cumulative.length-1&&route.cumulative[i]<s)i++;
 const a=route.points[i-1],b=route.points[i],span=route.cumulative[i]-route.cumulative[i-1],u=span?clamp((s-route.cumulative[i-1])/span,0,1):0;
 const position=a.map((v,k)=>v+(b[k]-v)*u),heading=Math.atan2(b[0]-a[0],b[2]-a[2])+(forward?0:Math.PI);
 return {position,heading,metres:s,segment:i-1,phase,forward};
}
export function createPortableRig(THREE,renderer,scene){
 const root=new THREE.Group();root.name='illustrative-portable-emitters';root.visible=false;scene.add(root);
 const configs=[{id:'amber',color:0xffa34d,intensity:62,range:19,coat:0x68523c},{id:'cyan',color:0x75d6e5,intensity:46,range:17,coat:0x425460}];
 const actors=configs.map(cfg=>{
  const anchor=new THREE.Group();root.add(anchor);
  const material=new THREE.MeshLambertMaterial({color:cfg.coat});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.65,4,8),material);body.position.y=.73;body.castShadow=body.receiveShadow=true;anchor.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshLambertMaterial({color:0xb29b79}));head.position.y=1.37;head.castShadow=head.receiveShadow=true;anchor.add(head);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.42,.095,.095),material);arm.position.set(.34,1.04,.12);arm.castShadow=arm.receiveShadow=true;anchor.add(arm);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.115,12,8),new THREE.MeshBasicMaterial({color:cfg.color}));lamp.position.set(.56,1.09,.19);anchor.add(lamp);
  const light=new THREE.PointLight(cfg.color,0,cfg.range,2);light.position.copy(lamp.position);light.shadow.mapSize.set(512,512);light.shadow.camera.near=.12;light.shadow.camera.far=cfg.range;light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.025;light.shadow.bias=-.00008;light.shadow.radius=1.5;light.shadow.autoUpdate=false;anchor.add(light);
  return {cfg,anchor,lamp,light};
 });
 let key='',generation=0,draws={},last=null;const bound=new WeakSet();
 function registerCasters(group){
  group.traverse(o=>{if(!o.isMesh||!o.castShadow||bound.has(o))return;bound.add(o);const before=o.onBeforeShadow;o.onBeforeShadow=function(r,obj,camera,shadowCamera,geometry,material,part){before?.call(this,r,obj,camera,shadowCamera,geometry,material,part);const actor=actors.find(a=>a.light.shadow.camera===shadowCamera);if(!actor)return;const count=part?.count??geometry.index?.count??geometry.attributes.position.count;const d=draws[actor.cfg.id]??(draws[actor.cfg.id]={draws:0,triangles:0});d.draws++;d.triangles+=count/3*(o.isInstancedMesh?o.count:1);};});
 }
 registerCasters(root);
 function prepare({enabled,route,cycle,lights,shadowMode,tick,weather}){
  const active=Boolean(enabled&&route),offset=active?Math.min(.22,6.5/route.length):0,localShadows=active&&weather!=='distort'&&shadowMode!=='off';
  const next=JSON.stringify([active,route?.id,cycle,lights,shadowMode,tick,weather]),changed=next!==key;
  root.visible=active;
  const states=actors.map((actor,i)=>{
   const on=active&&lights[i],cast=on&&localShadows&&(i===0||shadowMode==='both'),sample=active?sampleRoute(route,cycle+i*offset):null;
   actor.light.intensity=on?actor.cfg.intensity:0;actor.light.castShadow=Boolean(cast);actor.lamp.visible=Boolean(on);
   if(active){actor.anchor.position.fromArray(sample.position);actor.anchor.rotation.y=sample.heading;}
   if(changed&&cast)actor.light.shadow.needsUpdate=true;
   return {id:actor.cfg.id,active:Boolean(on),cast:Boolean(cast),position:sample?.position??null,metres:sample?.metres??null,segment:sample?.segment??null,range:actor.cfg.range,intensity:actor.light.intensity};
  });
  const casting=states.some(s=>s.cast),refresh=changed&&casting;
  if(changed){key=next;if(refresh){draws={};generation++;renderer.shadowMap.needsUpdate=true;}}
  // The sun controller has just prepared the global renderer. Preserve that
  // result and admit local shadow passes independently, even at midnight.
  if(casting)renderer.shadowMap.enabled=true;
  return {active,changed,casting,refresh,generation,route:active?{id:route.id,from:route.from,to:route.to,length:route.length,points:route.points.length}:null,cycle,states,shadowMode,distortionFallback:active&&weather==='distort'};
 }
 function finish(state,submissionMs){
  if(state.refresh){const maps={};for(const a of actors)if(a.light.castShadow){maps[a.cfg.id]={faceSize:a.light.shadow.mapSize.x,width:a.light.shadow.map?.width??0,height:a.light.shadow.map?.height??0,draws:draws[a.cfg.id]??null};}last={generation,maps,submissionMs};}
  return {...state,lastMap:last,submissionMs};
 }
 return {prepare,finish,registerCasters,invalidate:()=>{key='';}};
}
