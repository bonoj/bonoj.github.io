import {createArticulatedActor,evaluateActorPose} from './visual-actor.mjs?v=act04';
import {createRoleAppearance,roleMotionInput} from './visual-roles.mjs?v=act04';
import {actionState,composeActorAction,createActionAttachments} from './visual-actions.mjs?v=act03';
// Portable light laboratory fixture. These are renderer-side actors, not
// canonical population, energy, transport, or invented route authority.
import {makeRoute,sampleRoute,evaluateTerrainMotion,footContactReceipt} from './visual-route-motion.mjs?v=act02';
export {makeRoute,sampleRoute,advanceActorCycle} from './visual-route-motion.mjs?v=act02';
export function createPortableRig(THREE,renderer,scene,{inkStyle=null}={}){
 const root=new THREE.Group();root.name='illustrative-portable-emitters';root.visible=false;scene.add(root);
 const configs=[{id:'amber',color:0xffa34d,intensity:62,range:19,coat:0x68523c},{id:'cyan',color:0x75d6e5,intensity:46,range:17,coat:0x425460}];
 const actors=configs.map((cfg,index)=>{
  const anchor=new THREE.Group();root.add(anchor);const legacy=new THREE.Group();legacy.name='legacy-lantern-carrier';anchor.add(legacy);
  const material=new THREE.MeshLambertMaterial({color:cfg.coat});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.65,4,8),material);body.position.y=.73;body.castShadow=body.receiveShadow=true;legacy.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshLambertMaterial({color:0xb29b79}));head.position.y=1.37;head.castShadow=head.receiveShadow=true;legacy.add(head);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.42,.095,.095),material);arm.position.set(.34,1.04,.12);arm.castShadow=arm.receiveShadow=true;legacy.add(arm);
  const legacySocket=new THREE.Group();legacySocket.position.set(.56,1.09,.19);legacy.add(legacySocket);const rig=createArticulatedActor(THREE,{coat:cfg.coat,inkStyle});anchor.add(rig.root);const attachments=createActionAttachments(THREE,rig,{inkStyle}),appearance=createRoleAppearance(THREE,rig,{inkStyle,variant:index});const lamp=new THREE.Mesh(new THREE.SphereGeometry(.115,12,8),new THREE.MeshBasicMaterial({color:cfg.color}));rig.lampSocket.add(lamp);
  const light=new THREE.PointLight(cfg.color,0,cfg.range,2);light.position.set(0,0,0);light.shadow.mapSize.set(512,512);light.shadow.camera.near=.12;light.shadow.camera.far=cfg.range;light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.025;light.shadow.bias=-.00008;light.shadow.radius=1.5;light.shadow.autoUpdate=false;rig.lampSocket.add(light);legacy.visible=false;
  return {cfg,anchor,lamp,light,legacy,legacySocket,rig,attachments,appearance};
 });
 let key='',generation=0,draws={},last=null;const bound=new WeakSet();
 function registerCasters(group){
  group.traverse(o=>{if(!o.isMesh||!o.castShadow||bound.has(o))return;bound.add(o);const before=o.onBeforeShadow;o.onBeforeShadow=function(r,obj,camera,shadowCamera,geometry,material,part){before?.call(this,r,obj,camera,shadowCamera,geometry,material,part);const actor=actors.find(a=>a.light.shadow.camera===shadowCamera);if(!actor)return;const count=part?.count??geometry.index?.count??geometry.attributes.position.count;const d=draws[actor.cfg.id]??(draws[actor.cfg.id]={draws:0,triangles:0});d.draws++;d.triangles+=count/3*(o.isInstancedMesh?o.count:1);};});
 }
 registerCasters(root);
 function prepare({enabled,route,cycle,lights,shadowMode,tick,weather,actorMode='articulated',actorMotion='gait',locomotionMode='terrain',elevation=null,actorAction='lantern',actionPhase=0,roleAssignments=null}){
  const active=Boolean(enabled&&route),offset=active?Math.min(.22,6.5/route.length):0,localShadows=active&&weather!=='distort'&&shadowMode!=='off';
  const action=actorMode==='articulated'?actionState(actorAction,actorAction==='lantern'?0:actionPhase):actionState();const roleInputs=active&&actorMode==='articulated'&&roleAssignments?roleAssignments.map((context,index)=>roleMotionInput({role:context.role,context,route,cycle,phase:actionPhase,index})):null;const poseInputs=roleInputs??[cycle,actorMode,actorMotion,locomotionMode,action];const next=JSON.stringify([active,route?.id,lights,shadowMode,tick,weather,locomotionMode,poseInputs]),changed=next!==key;const poseRevision=active?JSON.stringify([route.id,locomotionMode,poseInputs]):null;
  root.visible=active;
  const states=actors.map((actor,i)=>{
   const roleInput=roleInputs?.[i]??null,actorActive=active&&roleInput?.available!==false,actorCycle=roleInput?.cycle??cycle+i*offset,motionType=roleInput?.motion??actorMotion,semantic=roleInput?actionState(roleInput.action,roleInput.phase):action;actor.anchor.visible=actorActive;const on=actorActive&&lights[i],cast=on&&localShadows&&(i===0||shadowMode==='both'),sample=actorActive?sampleRoute(route,actorCycle):null;
   actor.light.intensity=on?actor.cfg.intensity:0;actor.light.castShadow=Boolean(cast);actor.lamp.visible=Boolean(on);
   let pose=null,socketError=null,lampPosition=null,lightPosition=null,socketPosition=null,motion=null,contact=null,rootPosition=null,visualHeading=null,actionReceipt=null,roleReceipt=null;if(actorActive){const articulated=actorMode==='articulated',grounded=articulated&&locomotionMode==='terrain'&&typeof elevation==='function';if(grounded){motion=evaluateTerrainMotion({route,cycle:actorCycle,motion:motionType,elevation});contact=footContactReceipt(motion,elevation);}rootPosition=motion?.root??sample.position;visualHeading=motion?.heading??sample.heading;actor.anchor.position.fromArray(rootPosition);actor.anchor.rotation.y=visualHeading;const socket=articulated?(semantic.kind==='lantern'?actor.rig.lampSocket:actor.attachments.lampFrame):actor.legacySocket;actor.legacy.visible=!articulated;actor.rig.root.visible=articulated;if(actor.lamp.parent!==socket)socket.add(actor.lamp,actor.light);actor.lamp.position.set(0,0,0);actor.light.position.set(0,0,0);if(articulated){if(actor.rig.lampGrip.parent!==socket)socket.add(actor.rig.lampGrip);pose=motion?.pose??evaluateActorPose({routeLength:route.length,cycle:actorCycle,motion:motionType});if(semantic.kind!=='lantern')pose=composeActorAction(pose,semantic,actor.rig.rig);actor.appearance.apply(roleInput?.role??null);actor.rig.applyPose(pose);actor.attachments.apply(pose);}actor.anchor.updateMatrixWorld(true);if(articulated&&pose.action)actionReceipt=actor.attachments.receipt(pose);if(articulated&&roleInput)roleReceipt={...actor.appearance.receipt(),context:roleInput.context,motion:motionType,action:semantic.kind,specimenOnly:true};lampPosition=actor.lamp.getWorldPosition(new THREE.Vector3()).toArray();lightPosition=actor.light.getWorldPosition(new THREE.Vector3()).toArray();socketPosition=socket.getWorldPosition(new THREE.Vector3()).toArray();socketError=Math.max(Math.hypot(...lampPosition.map((v,k)=>v-lightPosition[k])),Math.hypot(...lampPosition.map((v,k)=>v-socketPosition[k])));}
   if(changed&&cast)actor.light.shadow.needsUpdate=true;
   return {id:actor.cfg.id,active:Boolean(on),cast:Boolean(cast),position:sample?.position??null,metres:sample?.metres??null,segment:sample?.segment??null,range:actor.cfg.range,intensity:actor.light.intensity,heading:visualHeading,sampleHeading:sample?.heading??null,rootPosition,forward:sample?.forward??null,grounding:motion?{turn:motion.turn,pace:motion.pace,contacts:contact,projectedRootDelta:motion.root[1]-sample.position[1]}:null,pose:pose?{phase:pose.phase,pelvisY:pose.pelvisY,motion:pose.motion,stride:pose.gait.stride,traveled:pose.gait.traveled,feet:{left:pose.legs.left.target,right:pose.legs.right.target},stance:{left:pose.legs.left.stance,right:pose.legs.right.stance},limbError:Math.max(...Object.values(pose.legs).map(x=>x.error),...Object.values(pose.arms).map(x=>x.error))}:null,lampPosition,lightPosition,socketPosition,socketError,action:actionReceipt,role:roleReceipt};
  });
  const casting=states.some(s=>s.cast),refresh=changed&&casting;
  if(changed){key=next;if(refresh){draws={};generation++;renderer.shadowMap.needsUpdate=true;}}
  // The sun controller has just prepared the global renderer. Preserve that
  // result and admit local shadow passes independently, even at midnight.
  if(casting)renderer.shadowMap.enabled=true;
  return {active,changed,casting,refresh,generation,route:active?{id:route.id,from:route.from,to:route.to,length:route.length,points:route.points.length}:null,cycle,states,shadowMode,actorMode,actorMotion,locomotionMode,actorAction:roleInputs?'roles':action.kind,actionPhase:roleInputs?actionPhase:action.phase,roleMode:Boolean(roleInputs),roleAssignments:roleInputs?roleAssignments:null,poseRevision,distortionFallback:active&&weather==='distort'};
 }
 function finish(state,submissionMs){
  if(state.refresh){const maps={};for(const a of actors)if(a.light.castShadow){maps[a.cfg.id]={faceSize:a.light.shadow.mapSize.x,width:a.light.shadow.map?.width??0,height:a.light.shadow.map?.height??0,draws:draws[a.cfg.id]??null};}last={generation,maps,submissionMs};}
  return {...state,lastMap:last,submissionMs};
 }
 return {prepare,finish,registerCasters,invalidate:()=>{key='';}};
}
