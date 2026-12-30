import {createMachineProjection} from './projection.mjs';
import {createLinkageProjection} from './linkage-view.mjs';
import {createProcessProjection} from './process-view.mjs';
import {flatGround} from './operator.mjs';
import {createHostActor} from '../arbitraria-visual/portable/v2/host-actor.mjs';
import {actionState} from '../arbitraria-visual/portable/v2/visual-actions.mjs';
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
export function createOperatorProjection(T,fixture){
 const root=new T.Group();root.name='operator-fixture';
 const machine=createMachineProjection(T,fixture.assembly,{inkStyle:createInkStyle(T)}),link=createLinkageProjection(T,fixture.plan,{inkStyle:createInkStyle(T)}),press=createProcessProjection(T,fixture.workface,fixture.model,{inkStyle:createInkStyle(T)});machine.root.add(link.root,press.root);root.add(machine.root);
 const actor=createHostActor(T,{id:fixture.operator.id,inkStyle:createInkStyle(T),variant:0});root.add(actor.root);actor.attachments.group.visible=false; // reaching an actual lever, not the donor crate/stand specimen
 const stand=new T.Group();stand.name='named-custody-controls';root.add(stand);const mats={wood:new T.MeshLambertMaterial({color:0x7c6045,flatShading:true}),steel:new T.MeshLambertMaterial({color:0x56635e,flatShading:true}),admit:new T.MeshLambertMaterial({color:0xc2a15c,flatShading:true}),unload:new T.MeshLambertMaterial({color:0xaf6b4f,flatShading:true})},style=createInkStyle(T),line=style.create();
 function mesh(g,m,p){const o=new T.Mesh(g,m);o.position.fromArray(p);o.castShadow=o.receiveShadow=true;stand.add(o);const l=new T.LineSegments(new T.EdgesGeometry(g,30),line);l.name='polygon-ink';o.add(l);return o;}
 const p=fixture.operator.targets.admit,q=fixture.operator.targets.unload,c=[(p[0]+q[0])/2,0,(p[2]+q[2])/2],H=Math.min(p[1],q[1])-.17;mesh(new T.BoxGeometry(.42,.10,.42),mats.steel,[c[0],.05,c[2]]);mesh(new T.BoxGeometry(.14,H-.1,.14),mats.wood,[c[0],.1+(H-.1)/2,c[2]]);mesh(new T.BoxGeometry(.30,.27,.31),mats.steel,[c[0],H+.10,c[2]]);
 const targets={};for(const [kind,pos] of Object.entries(fixture.operator.targets)){const g=new T.SphereGeometry(.058,12,8),handle=mesh(g,mats[kind],pos);handle.name='control:'+kind;targets[kind]=handle;}
 let host=null;
 function apply(s){const p=s.process;machine.apply(p.power.observation);link.apply(p.link);press.apply(p);const v=s.view;host=actor.project(v.visible?{visible:true,route:fixture.operator.route,cycle:v.cycle,motion:'idle',role:'artisan',action:actionState('reach',v.phase,v.localTarget),elevation:flatGround}:{visible:false});actor.attachments.group.visible=false;root.updateMatrixWorld(true);}
 const wp=o=>o.getWorldPosition(new T.Vector3()).toArray(),gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 function receipt(s){const m=machine.receipt(),l=link.receipt(),p=press.receipt(),v=s.view,hand=v.visible?wp(actor.rig.joints.armleft.end):null,target=wp(targets[v.kind]);return {host,actor:{id:actor.id,visible:actor.root.visible,root:wp(actor.root),hand,target,renderPoseError:hand?gap(hand,v.expectedHand):null,reachError:hand?gap(hand,target):null,targets:Object.fromEntries(Object.entries(targets).map(([k,o])=>[k,wp(o)])),propsHidden:!actor.attachments.group.visible},workface:{tip:p.tip,blank:p.blank,feed:p.visibleFeed,product:p.visibleProduct,residue:p.visibleResidue,toolError:gap(p.tip,s.process.tool.tip)},mechanism:{pin:m.parts.crank.pin,rodHead:l.head,rodTail:l.tail,carriage:l.carriage,error:Math.max(gap(m.parts.crank.pin,s.process.link.pin),gap(l.carriage,s.process.link.carriage))}};}
 function dispose(){machine.root.remove(link.root,press.root);link.dispose();press.dispose();machine.dispose();for(const group of [actor.root,stand])group.traverse(o=>{o.geometry?.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose?.();});line.dispose();for(const m of Object.values(mats))m.dispose();}
 return {root,apply,receipt,dispose};
}
