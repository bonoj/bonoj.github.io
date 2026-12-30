// Independent Three host for two already-proven mechanisms and a finite route.
// Actual cart transforms and cargo counts come only from transit custody receipts.
import {createMachineProjection} from './projection.mjs';
import {createLinkageProjection} from './linkage-view.mjs';
import {createProcessProjection} from './process-view.mjs';
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
import {sampleTransfer} from './chain.mjs';
export function createChainProjection(T,chain){
 const root=new T.Group();root.name='linked-workfaces';
 function station(f,name){const g=new T.Group();g.name=name;g.position.fromArray(f.offset);root.add(g);const machine=createMachineProjection(T,f.assembly,{inkStyle:createInkStyle(T)}),link=createLinkageProjection(T,f.plan,{inkStyle:createInkStyle(T)}),process=createProcessProjection(T,f.workface,f.model,{inkStyle:createInkStyle(T)});machine.root.add(link.root,process.root);g.add(machine.root);return {g,machine,link,process,offset:f.offset};}
 const a=station(chain.a,'press-A'),b=station(chain.b,'finisher-B'),track=new T.Group();track.name='supported-transfer-track';root.add(track);
 const mats={wood:new T.MeshLambertMaterial({color:0x847454,flatShading:true}),rail:new T.MeshLambertMaterial({color:0x5e6e68,flatShading:true}),stone:new T.MeshLambertMaterial({color:0x6f7974,flatShading:true}),cart:new T.MeshLambertMaterial({color:0xa18454,flatShading:true}),tile:new T.MeshLambertMaterial({color:0xb97e55,flatShading:true}),wheel:new T.MeshLambertMaterial({color:0x414c4a,flatShading:true})},inkStyle=createInkStyle(T),ink=inkStyle.create(),stockInk=inkStyle.create('stock');
 function mesh(parent,g,m,pos=[0,0,0],stock=false){const o=new T.Mesh(g,m);o.position.fromArray(pos);o.castShadow=o.receiveShadow=true;parent.add(o);const line=new T.LineSegments(new T.EdgesGeometry(g,27),stock?stockInk:ink);line.name='polygon-ink';o.add(line);return o;}
 const box=(p,x,y,z,m,pos,stock=false)=>mesh(p,new T.BoxGeometry(x,y,z),m,pos,stock);
 for(let i=1;i<chain.route.points.length;i++){const p=chain.route.points[i-1],q=chain.route.points[i],length=Math.hypot(q[0]-p[0],q[2]-p[2]),mid=p.map((v,k)=>(v+q[k])/2),g=new T.Group();g.position.fromArray(mid);g.rotation.y=Math.atan2(q[0]-p[0],q[2]-p[2]);track.add(g);
  box(g,.67,.10,length+.03,mats.wood,[0,-.05,0]);for(const x of [-.30,.30])box(g,.055,.07,length+.03,mats.rail,[x,.035,0]);
  const n=Math.max(1,Math.ceil(length/1.6));for(let j=0;j<n;j++){const z=-length/2+(j+.5)*length/n;box(g,.57,.12,.22,mats.stone,[0,-.16,z]);}
 }
 for(const p of chain.route.points.slice(1,-1))box(track,.68,.10,.68,mats.wood,[p[0],p[1]-.05,p[2]]);
 const cart=new T.Group();cart.name='active-transit-lot';root.add(cart);cart.visible=false;
 box(cart,.54,.09,.66,mats.cart,[0,.12,0]);box(cart,.60,.06,.08,mats.rail,[0,.205,-.29]);box(cart,.60,.06,.08,mats.rail,[0,.205,.29]);
 const wheels=[];for(const x of [-.26,.26])for(const z of [-.22,.22]){const geo=new T.CylinderGeometry(.105,.105,.065,16);geo.rotateZ(Math.PI/2);const o=mesh(cart,geo,mats.wheel,[x,.04,z]);wheels.push(o);}
 const cargo=[];for(let i=0;i<chain.route.capacity;i++){const o=box(cart,.19,.085,.24,mats.tile,[(i-1)*.015,.205+i*.09,0],true);o.name='cargo-quantum:'+i;cargo.push(o);}
 function applyStation(s,state){s.machine.apply(state.power.observation);s.link.apply(state.link);s.process.apply(state);}
 function apply(state){applyStation(a,state.a);applyStation(b,state.b);const lot=state.transport.active;cart.visible=!!lot;if(lot){cart.position.fromArray(lot.sample.position);cart.rotation.y=lot.sample.heading;for(const o of wheels)o.rotation.x=lot.distance/.105;for(let i=0;i<cargo.length;i++)cargo[i].visible=i<lot.items.length;}else for(const o of cargo)o.visible=false;root.updateMatrixWorld(true);}
 const wp=o=>o.getWorldPosition(new T.Vector3()).toArray(),gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),shift=(v,o)=>v.map((x,i)=>x+o[i]);
 function stationReceipt(st,state){const m=st.machine.receipt(),l=st.link.receipt(),p=st.process.receipt(),pin=shift(state.link.pin,st.offset),tail=shift(state.link.carriage,st.offset),tip=shift(state.tool.tip,st.offset),maxError=Math.max(gap(m.parts[state.link.driver].pin,pin),gap(l.head,pin),gap(l.tail,tail),gap(l.carriage,tail),gap(p.tip,tip),Math.abs(l.rodLength-state.link.rod.length));return {maxError,feed:p.visibleFeed,product:p.visibleProduct,residue:p.visibleResidue,blank:p.blank.visible,tip:p.tip,pin:l.head,carriage:l.carriage,offset:st.offset};}
 function receipt(state){const position=wp(cart),lot=state.transport.active;return {a:stationReceipt(a,state.a),b:stationReceipt(b,state.b),cargo:{visible:cart.visible,count:cargo.filter(o=>o.visible&&cart.visible).length,position,heading:cart.rotation.y,maxError:lot?gap(position,lot.sample.position):0},track:{route:chain.route.id,length:chain.route.length,segments:chain.route.points.length-1}};}
 function dispose(){for(const s of [a,b]){s.machine.root.remove(s.link.root,s.process.root);s.link.dispose();s.process.dispose();s.machine.dispose();}track.traverse(o=>o.geometry?.dispose());cart.traverse(o=>o.geometry?.dispose());for(const m of Object.values(mats))m.dispose();ink.dispose();stockInk.dispose();inkStyle.clear();}
 return {root,apply,receipt,dispose,cart};
}
