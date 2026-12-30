// Three adapter. It consumes resolved geometry and immutable kinematic observations;
// it never computes an independent animation, clock or product.
import {gearOutline,fingerprint} from './mechanism.mjs';
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
const TAU=2*Math.PI,wrap=(v,m)=>((v%m)+m)%m;
export function createMachineProjection(T,assembly,{inkStyle=createInkStyle(T)}={}){
 const root=new T.Group();root.name='mch01-machine';root.userData.projectionRole='physical';
 const mats={stone:new T.MeshLambertMaterial({color:0x777d79,flatShading:true}),wood:new T.MeshLambertMaterial({color:0x9a7951,flatShading:true}),woodDark:new T.MeshLambertMaterial({color:0x72573d,flatShading:true}),steel:new T.MeshLambertMaterial({color:0x89928e,flatShading:true}),dark:new T.MeshLambertMaterial({color:0x4b5656,flatShading:true}),bronze:new T.MeshLambertMaterial({color:0xb58b52,flatShading:true}),copper:new T.MeshLambertMaterial({color:0xa3664e,flatShading:true}),cream:new T.MeshLambertMaterial({color:0xd3bf98,flatShading:true}),mark:new T.MeshLambertMaterial({color:0xedc477,flatShading:true})};
 const ink=inkStyle.create(),records=new Map();let meshCount=0;
 function mesh(parent,g,mat,xyz=[0,0,0],inked=true){const m=new T.Mesh(g,mat);m.position.fromArray(xyz);m.castShadow=m.receiveShadow=true;parent.add(m);meshCount++;if(inked){const lines=new T.LineSegments(new T.EdgesGeometry(g,27),ink);lines.name='polygon-ink';m.add(lines);}return m;}
 const box=(parent,x,y,z,mat,pos)=>mesh(parent,new T.BoxGeometry(x,y,z),mat,pos);
 function cyl(parent,r,h,mat,pos,segments=24){const g=new T.CylinderGeometry(r,r,h,segments,1);g.rotateX(Math.PI/2);return mesh(parent,g,mat,pos);}
 function circPath(radius,x=0,y=0){const p=new T.Path();p.absarc(x,y,radius,0,TAU,true);return p;}
 function plate(shape,depth){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:18,steps:1});g.translate(0,0,-depth/2);g.computeVertexNormals();return g;}
 function annulus(parent,r,inner,depth,mat,pos){const s=new T.Shape();s.absarc(0,0,r,0,TAU,false);s.holes.push(circPath(inner));return mesh(parent,plate(s,depth),mat,pos);}
 function wheelGeometry(g){const s=new T.Shape(),points=gearOutline(g);for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i===0)s.moveTo(x,y);else s.lineTo(x,y);}s.closePath();s.holes.push(circPath(.122));const holeRadius=Math.min(g.pitchRadius*.19,(g.rootRadius-.24)*.28);if(holeRadius>.045){const count=g.teeth>=18?6:4;for(let j=0;j<count;j++){const a=(j+.5)*TAU/count,r=g.pitchRadius*.54;s.holes.push(circPath(holeRadius,r*Math.cos(a),r*Math.sin(a)));}}return plate(s,g.width);}
 function pedestal(group,g,centerY,height,width=.60,depth=.46){const bottom=-height,top=-.20;box(group,width,.12,depth+.17,mats.dark,[0,bottom+.06,0]);box(group,width*.65,Math.max(.09,top-bottom-.12),depth,mats.woodDark,[0,(top+bottom+.12)/2,0]);for(const x of [-width*.32,width*.32])box(group,.08,Math.max(.10,top-bottom-.12),depth*.84,mats.steel,[x,(top+bottom+.12)/2,0]);}
 for(const c of assembly.components){const frame=new T.Group();frame.name='mechanical:'+c.id;frame.position.fromArray(c.position);root.add(frame);const rotor=new T.Group();rotor.name='coordinate:'+c.id;frame.add(rotor);records.set(c.id,{c,frame,rotor});const g=c.geometry;
  if(c.type==='base'){
   // A bounded authored workbench floor, all support contacts validated by engine.
   box(frame,g.width,.20,g.depth,mats.stone,[0,.10,0]);const n=Math.ceil(g.width/.72),w=g.width/n;
   for(let i=0;i<n;i++)box(frame,w-.012,.055,g.depth-.08,mats.wood,[(-g.width+w)/2+i*w,g.top-.0275,0]);
   for(const x of [-1,1])box(frame,.11,.16,g.depth,mats.woodDark,[x*(g.width/2-.055),.12,0]);
  }
  if(c.type==='shaft'){cyl(rotor,g.radius,g.length,mats.steel,[0,0,0],16);for(const z of [-1.76,1.76]){cyl(rotor,.17,.09,mats.dark,[0,0,z],16);box(rotor,.055,.14,.13,mats.mark,[g.radius+.02,0,z]);}}
  if(c.type==='bearing'){pedestal(frame,g,c.position[1],g.height,g.width,g.depth);annulus(frame,g.outer,g.bore,g.depth,mats.dark,[0,0,0]);for(const z of [-g.depth*.52,g.depth*.52])annulus(frame,g.outer*.9,g.bore,.07,mats.bronze,[0,0,z]);}
  if(c.type==='gear'){
   mesh(rotor,wheelGeometry(g),c.id==='wheel-a'?mats.bronze:mats.copper,[0,0,0]);
   for(const z of [-g.width*.5-.025,g.width*.5+.025])annulus(rotor,.235,.122,.065,mats.dark,[0,0,z]);
   // The radial witness mark identifies the tooth phase; no UI-painted rotation.
   box(rotor,.19,.045,.035,mats.cream,[g.pitchRadius*.72,0,g.width*.5+.02]);
  }
  if(c.type==='drive'){
   pedestal(frame,g,c.position[1],g.height,.75,.70);annulus(frame,g.radius+.09,.19,g.length*.81,mats.dark,[0,0,-.025]);
   for(const z of [-.33,.33])annulus(frame,g.radius+.12,.19,.065,mats.bronze,[0,0,z]);
   cyl(rotor,.16,g.length,mats.steel,[0,0,0],16);cyl(rotor,.26,.075,mats.bronze,[0,0,.38]);box(rotor,.18,.075,.06,mats.mark,[.13,0,.43]);
   cyl(rotor,.23,.07,mats.bronze,[0,0,-.42]);box(rotor,.17,.05,.05,mats.cream,[.12,0,-.48]);
  }
  if(c.type==='crank'){
   annulus(rotor,g.discRadius,.122,g.width,mats.copper,[0,0,0]);
   annulus(rotor,.23,.122,.075,mats.dark,[0,0,-.105]);
   box(rotor,g.radius+.05,.13,.04,mats.bronze,[g.radius*.50,0,.105]);
   cyl(rotor,g.pinRadius,.24,mats.steel,[g.radius,0,.14],20);
   cyl(rotor,.096,.035,mats.bronze,[g.radius,0,.28],20);
   const pin=new T.Object3D();pin.name='crank-pin:'+c.id;pin.position.fromArray(c.ports.pin.origin);rotor.add(pin);records.get(c.id).pin=pin;
   box(rotor,.18,.16,.065,mats.dark,[-g.radius*.78,0,.105]);
  }
  if(c.type==='load'){
   pedestal(frame,g,c.position[1],g.height,.72,.46);annulus(frame,.43,.40,.45,mats.dark,[0,0,0]);cyl(rotor,.26,g.length,mats.steel,[0,0,0],16);
   for(const z of [-.31,.31]){annulus(rotor,.37,.119,.09,mats.bronze,[0,0,z]);box(rotor,.27,.065,.04,mats.cream,[.18,0,z+(z<0?-.055:.055)]);}
  }
 }
 function apply(observation){for(const [id,{rotor,c}] of records){if(c.moving)rotor.rotation.z=wrap(observation.state[id].angle,TAU);}
  root.updateMatrixWorld(true);}
 function receipt(){const parts={};for(const [id,{frame,rotor,c,pin}] of records){const world=new T.Vector3();frame.getWorldPosition(world);const mark=new T.Vector3(1,0,0).applyQuaternion(rotor.getWorldQuaternion(new T.Quaternion()));parts[id]={type:c.type,pin:pin?pin.getWorldPosition(new T.Vector3()).toArray():null,profile:c.type==='gear'?{points:gearOutline(c.geometry).length,fingerprint:fingerprint(gearOutline(c.geometry))}:null,position:world.toArray(),angle:Math.atan2(mark.y,mark.x),axis:new T.Vector3(0,0,1).applyQuaternion(frame.getWorldQuaternion(new T.Quaternion())).toArray()};}return {parts,meshCount,ink:inkStyle.receipt()};}
 function dispose(){root.traverse(o=>{if(o.geometry)o.geometry.dispose();});for(const m of Object.values(mats))m.dispose();ink.dispose();inkStyle.clear();}
 return {root,apply,receipt,dispose,records};
}
