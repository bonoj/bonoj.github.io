// A host-owned identity is projected, never synthesized or advanced here.
import {createArticulatedActor,twoBone} from './visual-actor.mjs';
import {evaluateTerrainMotion,footContactReceipt} from './visual-route-motion.mjs';
import {actionState,composeActorAction,createActionAttachments} from './visual-actions.mjs';
import {ACTOR_ROLES,createRoleAppearance} from './visual-roles.mjs';
export function createHostActor(T,{id,inkStyle=null,coat,skin,variant=0}={}){
 if(typeof id!=='string'||!id.trim())throw Error('host actor id required');
 const rig=createArticulatedActor(T,{coat,skin,inkStyle}),appearance=createRoleAppearance(T,rig,{inkStyle,variant}),attachments=createActionAttachments(T,rig,{inkStyle});
 attachments.lampFrame.add(rig.lampGrip);const root=rig.root;root.name='host-actor:'+id;root.visible=false;
 function project({visible=true,route,cycle,motion,role=null,action=null,elevation,lantern=false}={}){
  if(!visible){root.visible=false;return {id,visible:false,authority:'host-projection'};}
  if(!route||!(route.length>0)||!Number.isFinite(cycle)||!['idle','gait'].includes(motion)||typeof elevation!=='function')throw Error('host route, cycle, motion and elevation required');
  if(role!==null&&!Object.hasOwn(ACTOR_ROLES,role))throw Error('unknown appearance role '+role);
  const input=action?actionState(action.kind,action.phase,action.target??null):actionState('look',0),ground=evaluateTerrainMotion({route,cycle,motion,elevation});
  let base=ground.pose;
  if(!lantern){const r=base.arms.right,goal=[.27,base.pelvisY-.055,.045-(base.idle?0:.20*Math.sin(2*Math.PI*base.phase))];base={...base,arms:{...base.arms,right:twoBone(r.origin,goal,r.upper,r.lower,[.25,-1,-.45])}};}
  const pose=composeActorAction(base,input);root.position.fromArray(ground.root);root.rotation.y=ground.heading;root.visible=true;appearance.apply(role);rig.lampGrip.visible=lantern;rig.applyPose(pose);attachments.apply(pose);
  return {id,visible:true,authority:'host-projection',route:route.id,cycle,motion,role,root:ground.root,heading:ground.heading,grounding:footContactReceipt(ground,elevation),appearance:appearance.receipt(),action:attachments.receipt(pose)};
 }
 return {id,root,rig,appearance,attachments,lampFrame:attachments.lampFrame,project};
}
