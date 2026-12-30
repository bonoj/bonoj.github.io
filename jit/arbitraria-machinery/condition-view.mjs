import {createChainProjection} from './chain-view.mjs';
import {createHostActor} from '../arbitraria-visual/portable/v2/host-actor.mjs';
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
import {actionState} from '../arbitraria-visual/portable/v2/visual-actions.mjs';
const flat=()=>0;
export function createConditionProjection(T,lab){
 const chain=createChainProjection(T,lab.chain),root=new T.Group();root.name='condition-lab';root.add(chain.root);const service=new T.Group();service.name='press-service-station';service.position.fromArray(lab.chain.a.offset);root.add(service);
 const inkStyle=createInkStyle(T),ink=inkStyle.create(),metal=new T.MeshLambertMaterial({color:0x65786f,flatShading:true}),wood=new T.MeshLambertMaterial({color:0x826346,flatShading:true}),brass=new T.MeshLambertMaterial({color:0xc1a65e,flatShading:true}),worn=new T.MeshLambertMaterial({color:0xa26348,flatShading:true}),dark=new T.MeshLambertMaterial({color:0x313b38,flatShading:true}),status=new T.MeshLambertMaterial({color:0x7fa482,flatShading:true});
 function mesh(g,m,p){const o=new T.Mesh(g,m);o.position.fromArray(p);o.castShadow=o.receiveShadow=true;const line=new T.LineSegments(new T.EdgesGeometry(g,27),ink);line.name='polygon-ink';o.add(line);service.add(o);return o;}
 const box=(x,y,z,m,p)=>mesh(new T.BoxGeometry(x,y,z),m,p),target=lab.host.targets.repair;
 box(.34,.12,.34,metal,[target[0],.06,target[2]]);box(.14,.86,.14,wood,[target[0],.55,target[2]]);box(.30,.24,.28,metal,[target[0],1.0,target[2]]);const socket=mesh(new T.SphereGeometry(.065,12,8),brass,target);socket.name='repair-socket';
 const rx=target[0]-1.04,rz=target[2]-.66;box(1.10,.11,.48,wood,[rx,.64,rz]);for(const x of [-.42,.42])box(.10,.58,.10,metal,[rx+x,.29,rz]);const spare=[],retired=[];
 for(let i=0;i<(lab.chain.a.model.condition?.parts??0);i++){const x=rx-.30+i*.30;let ring=mesh(new T.TorusGeometry(.11,.045,7,14),brass,[x,.78,rz]);ring.rotation.x=Math.PI/2;ring.name='spare:'+i;spare.push(ring);ring=mesh(new T.TorusGeometry(.11,.045,7,14),worn,[x,.78,rz-.31]);ring.rotation.x=Math.PI/2;ring.name='retired:'+i;retired.push(ring);}
 box(.78,.25,.135,dark,[target[0],1.42,target[2]]);const gauge=box(.66,.12,.16,status,[target[0],1.42,target[2]]);gauge.name='condition-gauge';
 const actor=createHostActor(T,{id:lab.host.id,inkStyle,variant:0});service.add(actor.root);actor.attachments.group.visible=false;const cfg=lab.host,local=[-.24,1.12,.38];let hostReceipt=null,near=null;
 function apply(s){chain.apply(s);const c=s.a.condition;
  service.visible=!!c;gauge.scale.x=c?.health??1;gauge.visible=gauge.scale.x>0;gauge.position.x=target[0]-.33+.33*gauge.scale.x;status.color.set(c?.failed?0xa04838:0x7fa482);socket.material=c?.failed?worn:brass;
  spare.forEach((o,i)=>o.visible=c?.parts.includes('press:service-part:'+i)??false);retired.forEach((o,i)=>o.visible=c?.retiredParts.includes('press:service-part:'+i)??false);
  near=lab.options.repairActionsA.find(a=>Math.abs(a.at-s.time)<=.6);const visible=!!c&&!!near,phase=near?Math.max(0,Math.min(1,.5+(s.time-near.at)/1.2)):0;
  hostReceipt=actor.project(visible?{visible:true,route:cfg.route,cycle:cfg.stationCycle,motion:'idle',role:'artisan',action:actionState('reach',phase,local),elevation:flat}:{visible:false});actor.attachments.group.visible=false;root.updateMatrixWorld(true);
 }
 const wp=o=>o.getWorldPosition(new T.Vector3()).toArray(),gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 function receipt(s){const hand=actor.root.visible?wp(actor.rig.joints.armleft.end):null,t=wp(socket);return {...chain.receipt(s),service:{visible:service.visible,spares:spare.filter(o=>o.visible).length,retired:retired.filter(o=>o.visible).length,health:gauge.scale.x,failed:s.a.condition?.failed??false,actor:{visible:actor.root.visible,hand,target:t,reachError:hand?gap(hand,t):null,proposal:near?.id??null},host:hostReceipt}};}
 function dispose(){chain.dispose();service.traverse(o=>o.geometry?.dispose());for(const m of [metal,wood,brass,worn,dark,status,ink])m.dispose();inkStyle.clear();}
 return {root,apply,receipt,dispose};
}
