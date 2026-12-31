// Independent commissioned control: no actual A007 terrain renderer here.
// Physical support is drawn only from the qualified LND02 paid receipt. All
// machine, linkage, workface, actor, ink and shadows use existing portable packs.
import {createMachineProjection,createLinkageProjection,createProcessProjection,createHostActor,createInkStyle} from '../arbitraria-machinery/portable/v1/projection.mjs';
import {SUPPORT_POLICY} from './support.mjs';
const at=(p,u,v)=>[p.x+u*Math.cos(p.angle)+v*Math.sin(p.angle),p.z-u*Math.sin(p.angle)+v*Math.cos(p.angle)];
const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
export function createPaidSupportProjection(T,host){
 const q=host.proposal,g=q.geometry,p=g.pad,root=new T.Group();root.name='paid-support:'+q.id;root.userData.projectionRole='physical';
 const style=createInkStyle(T),ink=style.create(),mat={stone:new T.MeshLambertMaterial({color:0x88877c,flatShading:true}),wood:new T.MeshLambertMaterial({color:0x9c805a,flatShading:true}),beam:new T.MeshLambertMaterial({color:0x6b5941,flatShading:true}),deck:new T.MeshLambertMaterial({color:0xb4a076,flatShading:true}),steel:new T.MeshLambertMaterial({color:0x596765,flatShading:true})};let parts=0;
 function box(w,h,d,position,angle,m){if(!(w>1e-8&&h>1e-8&&d>1e-8))return null;const geo=new T.BoxGeometry(w,h,d),o=new T.Mesh(geo,m);o.position.fromArray(position);o.rotation.y=angle;o.castShadow=o.receiveShadow=true;root.add(o);const l=new T.LineSegments(new T.EdgesGeometry(geo,28),ink);l.name='polygon-ink';o.add(l);parts++;return o;}
 const footings=[...g.grid.feet,...g.ramp.footings];let footError=0,shoeTopIntrusion=0,shoeCount=0;
 for(const f of footings){const [x,y,z]=f.point;if(f.lowShoeHeight!==undefined){const h=f.lowShoeHeight;if(h>1e-8){
   // A low shoe's nominal height is measured at its centre. A horizontal
   // box at that height breaks through the inclined walking surface at its
   // uphill corners. Conform its top to the actual ramp and bury it 8mm
   // beneath the deck surface; the ramp skins the shoe, not vice versa.
   const corners=[[-.23,-.23],[.23,-.23],[.23,.23],[-.23,.23]].map(([u,v])=>[x+u*Math.cos(p.angle)+v*Math.sin(p.angle),z-u*Math.sin(p.angle)+v*Math.cos(p.angle)]),
    low=corners.map(([a,b])=>[a,host.order.snapshot.elevation(a,b),b]),high=corners.map(([a,b])=>{const surface=host.surface(a,b).height,top=surface-.008;shoeTopIntrusion=Math.max(shoeTopIntrusion,top-surface);return [a,top,b];});
   const gq=new T.BufferGeometry();gq.setAttribute('position',new T.Float32BufferAttribute([...low,...high].flat(),3));gq.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);gq.computeVertexNormals();const o=new T.Mesh(gq,mat.stone);o.castShadow=o.receiveShadow=true;root.add(o);const lines=new T.LineSegments(new T.EdgesGeometry(gq,28),ink);lines.name='polygon-ink';o.add(lines);parts++;shoeCount++;
   footError=Math.max(footError,Math.abs(host.order.snapshot.elevation(x,z)-y));
 }continue;}
  const a=box(SUPPORT_POLICY.footSize,SUPPORT_POLICY.footThickness,SUPPORT_POLICY.footSize,[x,y+SUPPORT_POLICY.footThickness/2,z],p.angle,mat.stone);const b=box(.18,f.column,.18,[x,f.baseTop+f.column/2,z],p.angle,mat.beam);footError=Math.max(footError,Math.abs(a.position.y-SUPPORT_POLICY.footThickness/2-y),Math.abs(b.position.y+f.column/2-f.underside));}
 for(const b of g.grid.beams){const a=b.a,c=b.b;box(.13,.12,b.length,[(a[0]+c[0])/2,a[1]+.06,(a[2]+c[2])/2],Math.atan2(c[0]-a[0],c[2]-a[2]),mat.beam);}
 // Deck exact admitted rectangular surface; segmented planks are a visual
 // treatment of the paid area, not additional inventory.
 const r=g.rect,n=Math.ceil((r.x1-r.x0)/.62),w=(r.x1-r.x0)/n,d=r.z1-r.z0;for(let i=0;i<n;i++){const [x,z]=at(p,r.x0+(i+.5)*w,(r.z0+r.z1)/2);box(w, SUPPORT_POLICY.deckThickness,d,[x,g.level-SUPPORT_POLICY.deckThickness/2,z],p.angle,mat.deck);}
 // Exact ramp top quadrilateral (linear support evaluator), thickness below it.
 const a=g.ramp.start,b=g.ramp.end,dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),wx=-dz/len*g.ramp.width/2,wz=dx/len*g.ramp.width/2;
 const top=[[a[0]+wx,a[1],a[2]+wz],[a[0]-wx,a[1],a[2]-wz],[b[0]-wx,b[1],b[2]-wz],[b[0]+wx,b[1],b[2]+wz]],bottom=top.map(([x,y,z])=>[x,y-SUPPORT_POLICY.deckThickness,z]),pts=[...top,...bottom],geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geo.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);geo.computeVertexNormals();const ramp=new T.Mesh(geo,mat.deck);ramp.castShadow=ramp.receiveShadow=true;root.add(ramp);const edge=new T.LineSegments(new T.EdgesGeometry(geo,25),ink);edge.name='polygon-ink';ramp.add(edge);parts++;
 // Correct top-face orientation against the known up normal (not DoubleSide).
 const i0=geo.index.array[0],i1=geo.index.array[1],i2=geo.index.array[2],norm=new T.Vector3().subVectors(new T.Vector3(...pts[i1]),new T.Vector3(...pts[i0])).cross(new T.Vector3().subVectors(new T.Vector3(...pts[i2]),new T.Vector3(...pts[i0])));
 if(norm.y<0){for(let i=0;i<geo.index.count;i+=3){const v=geo.index.array[i+1];geo.index.array[i+1]=geo.index.array[i+2];geo.index.array[i+2]=v;}geo.index.needsUpdate=true;geo.computeVertexNormals();}
 let rampError=0;for(const [x,y,z]of top)rampError=Math.max(rampError,Math.abs(host.surface(x,z).height-y));
 return {root,receipt:{level:g.level,parts,footings:footings.length,beams:g.grid.beams.length,area:g.area,footError,rampError,shoeTopIntrusion,shoeCount,paid:host.paid.installed,stockMount:host.paid.installedSupport.stockMount},dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of Object.values(mat))m.dispose();ink.dispose();style.clear();}};
}
export function createUsefulProjection(T,host){
 const root=new T.Group();root.name='independent-useful-workface';
 const support=createPaidSupportProjection(T,host);root.add(support.root);
 const f=host.fixture,machine=createMachineProjection(T,f.assembly),link=createLinkageProjection(T,f.plan),press=createProcessProjection(T,f.workface,host.model);machine.root.add(link.root,press.root);machine.root.position.fromArray(host.offset);root.add(machine.root);
 const actor=createHostActor(T,{id:host.actor.id,inkStyle:createInkStyle(T),variant:0}),courier=createHostActor(T,{id:'paid-support:courier',inkStyle:createInkStyle(T),variant:1});root.add(actor.root,courier.root);actor.attachments.group.visible=false;
 const stand=new T.Group();stand.name='named deck control';root.add(stand);const style=createInkStyle(T),ink=style.create(),mats={wood:new T.MeshLambertMaterial({color:0x7c6045}),steel:new T.MeshLambertMaterial({color:0x596765}),admit:new T.MeshLambertMaterial({color:0xc2a15c}),unload:new T.MeshLambertMaterial({color:0xaf6b4f}),repair:new T.MeshLambertMaterial({color:0x9cb6a5})};
 const mesh=(geo,m,pos)=>{let o=new T.Mesh(geo,m);o.position.fromArray(pos);o.castShadow=o.receiveShadow=true;stand.add(o);const lines=new T.LineSegments(new T.EdgesGeometry(geo,30),ink);lines.name='polygon-ink';o.add(lines);return o;};
 const [x,y,z]=host.berth;mesh(new T.BoxGeometry(.24,.10,.24),mats.steel,[x,y+.05,z]);mesh(new T.BoxGeometry(.12,.90,.12),mats.wood,[x,y+.55,z]);mesh(new T.BoxGeometry(.26,.18,.24),mats.steel,[x,y+1.03,z]);const targets={};for(const [kind,t]of Object.entries(host.actor.targets)){targets[kind]=mesh(new T.SphereGeometry(.055,12,8),mats[kind],t);targets[kind].name='control:'+kind;}
 const wp=o=>o.getWorldPosition(new T.Vector3()).toArray(),toWorld=v=>v.map((x,i)=>x+host.offset[i]);let last=null;
 function apply(s){machine.apply(s.process.power.observation);link.apply(s.process.link);press.apply(s.process);const a=actor.project({visible:true,route:host.actor.route,cycle:s.actor.cycle,motion:'idle',role:'artisan',action:{kind:s.actor.kind,phase:.5,target:s.actor.target},elevation:host.elevation});actor.attachments.group.visible=false;
  const cargo=s.cargo,c=courier.project(cargo?{visible:true,route:cargo.route,cycle:cargo.cycle,motion:'gait',role:'porter',action:{kind:'haul',phase:.5},elevation:host.elevation}:{visible:false});root.updateMatrixWorld(true);
  const m=machine.receipt(),l=link.receipt(),p=press.receipt(),hand=s.actor.reach?wp(actor.rig.joints.armleft.end):null;
  last={support:support.receipt,machine:{base:wp(machine.root),tip:p.tip,expectedTip:toWorld(s.process.tool.tip),toolError:gap(p.tip,toWorld(s.process.tool.tip)),linkError:Math.max(gap(m.parts.crank.pin,toWorld(s.process.link.pin)),gap(l.carriage,toWorld(s.process.link.carriage))),feed:p.visibleFeed,product:p.visibleProduct,residue:p.visibleResidue},actor:{...a,hand,target:hand?s.actor.reach.target:null,reachError:hand?gap(hand,s.actor.reach.target):null},courier:c};
 }
 function dispose(){root.remove(support.root,machine.root,actor.root,courier.root,stand);support.dispose();machine.root.remove(link.root,press.root);link.dispose();press.dispose();machine.dispose();for(const g of [actor.root,courier.root,stand])g.traverse(o=>o.geometry?.dispose());for(const m of Object.values(mats))m.dispose();ink.dispose();style.clear();}
 return {root,apply,receipt:()=>last,dispose};
}
