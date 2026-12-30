// ACT03 — pure semantic action composition and Three adapter for render fixtures.
// The caller owns motion/action time and targets. No jobs, transactions or actors are created here.
import {twoBone,HUMAN_RIG} from './visual-actor.mjs?v=act03';
export const ACTION_KINDS=Object.freeze(['lantern','look','reach','carry','haul','work']);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,w)=>a.map((x,i)=>x+(b[i]-x)*w),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),len=a=>Math.hypot(...a),dist=(a,b)=>len(sub(a,b));
const rest=[0,.92,.34],leftGrip=[-.224,.035,0],rightGrip=[.224,.035,0],toolTip=[0,-.12,.10];
export const ACTION_FIXTURE=Object.freeze({rest:Object.freeze(rest),grips:Object.freeze({left:Object.freeze(leftGrip),right:Object.freeze(rightGrip)}),toolTip:Object.freeze(toolTip),standTop:.76,crateHalfHeight:.16});
const validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
export function actionState(kind='lantern',phase=0,target=null){if(!ACTION_KINDS.includes(kind))throw Error('Unknown actor action '+kind);if(!Number.isFinite(phase))throw Error('invalid action phase');if(target!==null&&!validPoint(target))throw Error('invalid actor-local target');return {kind,phase:clamp(phase),target:target?.slice()??null,authority:'render-specimen'};}
export function composeActorAction(base,input=actionState(),rig=HUMAN_RIG){
 const {kind,phase:t,target}=actionState(input.kind,input.phase,input.target),arms={...base.arms};
 const ramp=(a,b)=>smooth((t-a)/(b-a)),envelope=ramp(0,.20)*(1-ramp(.80,1)),lift=ramp(.22,.40)*(1-ramp(.64,.82)),carry=kind==='carry',haul=kind==='haul',crate=carry||haul||kind==='reach'||kind==='work';
 const hold=[0,base.pelvisY+.24,.39],crateCenter=haul?add(hold,[0,.018*Math.sin(2*Math.PI*t),0]):carry?mix(rest,hold,lift):rest.slice();
 const gripTargets={left:add(crateCenter,leftGrip),right:add(crateCenter,rightGrip)},gripWeight=haul?1:carry?ramp(0,.22)*(1-ramp(.82,1)):0;
 const workTop=add(rest,[0,.16,0]),impact=target??add(workTop,[-.10,0,0]),strike=kind==='work'?Math.pow(Math.sin(Math.PI*t*3),2):0;
 const desired={left:base.arms.left.end,right:base.arms.right.end};let tool=null,gaze=null;
 if(kind==='look'){gaze=target??[.60*Math.sin(2*Math.PI*t),base.pelvisY+.50,1];}
 if(kind==='reach'){const reach=target??gripTargets.left;desired.left=mix(desired.left,reach,envelope);gaze=reach;}
 if(carry||haul){for(const side of ['left','right'])desired[side]=mix(desired[side],gripTargets[side],gripWeight);gaze=crateCenter;}
 if(kind==='work'){const strikeHand=sub(impact,toolTip),raised=add(strikeHand,[-.12,.16,-.06]);desired.left=mix(desired.left,mix(raised,strikeHand,strike),envelope);gaze=impact;tool={kind:'mallet',socket:'left-hand',tipLocal:toolTip,impact,contact:envelope>.999999&&strike>.999999};}
 if(kind==='reach'||carry||haul||kind==='work'){for(const side of ['left','right'])if(desired[side]!==base.arms[side].end)arms[side]=twoBone(base.arms[side].origin,desired[side],rig.upperArm,rig.forearm,[side==='left'?-.25:.25,-1,-.45]);}
 const lampHand=add(arms.right.end,[0,-.14,.015]),belt=[.23,base.pelvisY-.085,-.08],beltWeight=haul?1:carry?ramp(0,.22)*(1-ramp(.82,1)):0,lamp=beltWeight===0?lampHand:mix(lampHand,belt,beltWeight);
 const g=gaze?sub(gaze,[0,base.pelvisY+.635,.015]):null,lookWeight=kind==='look'?envelope:haul?1:envelope;
 const head=g?{yaw:clamp(Math.atan2(g[0],g[2]),-.75,.75)*lookWeight,pitch:clamp(-Math.atan2(g[1],Math.hypot(g[0],g[2])),-.42,.42)*lookWeight}:{yaw:0,pitch:0};
 const action={kind,phase:t,authority:'render-specimen',target:target??(kind==='reach'?gripTargets.left:kind==='work'?impact:null),head,gripWeight,gripTargets:crate?gripTargets:null,crate:crate?{center:crateCenter,stand:!haul,engaged:gripWeight>.999999}:null,tool,lamp:{position:lamp,handWeight:1-beltWeight,beltWeight},reachError:kind==='reach'&&envelope>.999999?dist(arms.left.end,target??gripTargets.left):null,gripError:gripWeight>.999999?Math.max(dist(arms.left.end,gripTargets.left),dist(arms.right.end,gripTargets.right)):null,toolError:tool?.contact?dist(add(arms.left.end,toolTip),impact):null};
 return {...base,arms,lampAnchor:lamp,action};
}
// The props are deliberately illustrative, attached to the projected route actor.
// They use ordinary native material, and are absent from the scene in the default action.
export function createActionAttachments(T,rig,{inkStyle=null}={}){
 const group=new T.Group();group.name='actor-action-specimens';rig.root.add(group);
 const crate=new T.Group(),stand=new T.Group(),tool=new T.Group();group.add(crate,stand,tool);
 const palette={wood:new T.MeshLambertMaterial({color:0x947044,flatShading:true}),trim:new T.MeshLambertMaterial({color:0x5b4734,flatShading:true}),metal:new T.MeshLambertMaterial({color:0x756f61,flatShading:true})};
 const ink=inkStyle?.create();const physical=[];
 function box(parent,w,h,d,pos,mat,line=true){const geo=new T.BoxGeometry(w,h,d),m=new T.Mesh(geo,mat);m.position.fromArray(pos);m.castShadow=m.receiveShadow=true;parent.add(m);physical.push(m);if(ink&&line){const e=new T.LineSegments(new T.EdgesGeometry(geo,32),ink);e.name='polygon-ink';m.add(e);}return m;}
 box(crate,.35,.32,.29,[0,0,0],palette.wood);
 for(const y of [-.125,.125])box(crate,.358,.04,.298,[0,y,0],palette.trim);
 for(const side of [-1,1])box(crate,.10,.055,.08,[side*.224,.035,0],palette.trim);
 for(const x of [-.12,.12])box(crate,.03,.235,.30,[x,0,0],palette.trim,false);
 box(stand,.53,.055,.47,[0,ACTION_FIXTURE.standTop-.0275,0],palette.trim);
 for(const x of [-.20,.20])for(const z of [-.16,.16])box(stand,.065,.73,.065,[x,.365,z],palette.wood,false);
 box(tool,.04,.04,.2,[0,-.015,.064],palette.wood);box(tool,.10,.19,.075,[0,-.025,.10],palette.metal);
 const gripMarkers={left:new T.Object3D(),right:new T.Object3D()};for(const side of ['left','right']){gripMarkers[side].position.fromArray(ACTION_FIXTURE.grips[side]);crate.add(gripMarkers[side]);}
 const tip=new T.Object3D();tip.position.fromArray(toolTip);tool.add(tip);
 const lampFrame=new T.Group();lampFrame.name='semantic-lamp-frame';rig.root.add(lampFrame);
 function apply(p){const a=p?.action;crate.visible=Boolean(a?.crate);stand.visible=Boolean(a?.crate?.stand);tool.visible=Boolean(a?.tool);if(!a)return;lampFrame.position.fromArray(a.lamp.position);
 if(a.crate){crate.position.fromArray(a.crate.center);stand.position.set(rest[0],0,rest[2]);}
 if(a.tool)tool.position.fromArray(p.arms.left.end);rig.root.updateMatrixWorld(true);}
 const wp=o=>o.getWorldPosition(new T.Vector3()).toArray();
 function receipt(p){const a=p?.action;if(!a)return null;const hand={left:wp(rig.joints.armleft.end),right:wp(rig.joints.armright.end)},grips=a.crate?{left:wp(gripMarkers.left),right:wp(gripMarkers.right)}:null,toolPosition=a.tool?wp(tip):null,worldTarget=a.target?rig.root.localToWorld(new T.Vector3().fromArray(a.target)).toArray():null;return {kind:a.kind,phase:a.phase,authority:a.authority,head:a.head,gripWeight:a.gripWeight,beltWeight:a.lamp.beltWeight,hand,grips,gripError:a.crate?.engaged?Math.max(dist(hand.left,grips.left),dist(hand.right,grips.right)):null,toolPosition,worldTarget,toolError:a.tool?.contact?dist(toolPosition,worldTarget):null,reachError:a.reachError,crateCenter:a.crate?wp(crate):null,visible:{crate:crate.visible,stand:stand.visible,tool:tool.visible},lampFrame:wp(lampFrame)};}
 apply(null);return {group,lampFrame,physical,apply,receipt};
}
