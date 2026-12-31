// New saw-specific mount/fixture projection for the existing MCH assembly.
// The native rotary graph and receipt angles own all motion.
import {createMachineProjection} from '../arbitraria-machinery/portable/v1/projection.mjs';
import {evaluateCoordinates} from '../arbitraria-machinery/portable/v1/arbitraria-machinery/mechanism.mjs';
export function createRegionalSaw(T,bp,placement,style,rackSpec){
 const root=new T.Group();root.name='accepted-powered-saw';root.userData.projectionRole='physical';root.userData.operationalKind='machine';
 const machine=createMachineProjection(T,bp.assembly,{inkStyle:style}),p=placement;machine.root.position.set(p.pad.x,p.tableY,p.pad.z);machine.root.rotation.y=p.pad.angle;machine.root.scale.setScalar(p.scale);root.add(machine.root);
 const ink=style.create(),metal=new T.MeshLambertMaterial({color:0x929a9e,flatShading:true}),dark=new T.MeshLambertMaterial({color:0x4c5049,flatShading:true}),wood=new T.MeshLambertMaterial({color:0x967349,flatShading:true}),warm=new T.MeshLambertMaterial({color:0xb99a70,flatShading:true}),amber=new T.MeshLambertMaterial({color:0xbb955a,flatShading:true});
 function mesh(parent,geo,mat,xyz=[0,0,0]){const m=new T.Mesh(geo,mat);m.position.fromArray(xyz);m.castShadow=m.receiveShadow=true;const lines=new T.LineSegments(new T.EdgesGeometry(geo,27),ink);lines.name='polygon-ink';m.add(lines);parent.add(m);return m;}
 const box=(par,w,h,d,mat,pos)=>mesh(par,new T.BoxGeometry(w,h,d),mat,pos);
 const rotor=machine.records.get(bp.tool.mount).rotor,frame=machine.records.get(bp.tool.mount).frame,driver=machine.records.get('driver').rotor;const s=new T.Shape(),teeth=28;
 for(let k=0;k<teeth*3;k++){const a=k*Math.PI*2/(teeth*3),r=bp.tool.radius*(k%3===1?1:.88),x=r*Math.cos(a),y=r*Math.sin(a);if(k)s.lineTo(x,y);else s.moveTo(x,y)}s.closePath();let bore=new T.Path();bore.absarc(0,0,.135,0,Math.PI*2,true);s.holes.push(bore);const g=new T.ExtrudeGeometry(s,{depth:bp.tool.depth,bevelEnabled:false,steps:1,curveSegments:12});g.translate(0,0,-bp.tool.depth/2);mesh(rotor,g,metal,bp.tool.localCenter);
 const guard=new T.TorusGeometry(bp.tool.radius+.035,.045,8,28,Math.PI);mesh(frame,guard,dark,bp.tool.localCenter);const [_,__,z]=bp.tool.localCenter;for(const side of [-1,1])box(frame,bp.tool.feedGuideLength,.075,.12,wood,[0,-.25,z+side*.33]);
 const handZ=bp.tool.sourceGrip[2];mesh(driver,new T.TorusGeometry(.23,.045,7,20),amber,[0,0,handZ]);box(driver,.46,.045,.045,dark,[0,0,handZ]);const grip=mesh(driver,new T.CylinderGeometry(.055,.055,.13,10),wood,[.23,0,handZ]);grip.rotation.x=Math.PI/2;
 for(const f of [...p.machineFeet,...p.rackFeet])box(root,.095,Math.max(.01,f.length),.095,wood,[f.x,(f.y+f.top)/2,f.z]);
 const platform=new T.Group();platform.position.set(p.rack.x,p.rackY-.06,p.rack.z);platform.rotation.y=p.rack.angle;root.add(platform);box(platform,p.rack.width,.12,p.rack.depth,dark,[0,0,0]);
 const rack=new T.Group();rack.position.set(p.rack.x,p.rackY,p.rack.z);rack.rotation.y=p.rack.angle;root.add(rack);const rackParts=new Map();for(const part of rackSpec.parts){const d=part.max.map((x,i)=>x-part.min[i]),pos=part.min.map((x,i)=>(x+part.max[i])/2);rackParts.set(part.id,box(rack,...d,wood,pos));}
 const boards=[];for(let i=0;i<7;i++)boards.push(box(rack,.78,.055,.32,warm,[0,1.25+.03+i*.058,0]));const billet=box(frame,.85,.25,.25,warm,[-.42,-.09,z]);let lastAngle=0;
 function apply(f,angle,active){const k=evaluateCoordinates(bp.assembly,{time:0,drives:{driver:{angle,omega:0,on:false,reason:'receipt projection'}}});machine.apply(k);lastAngle=k.state[bp.tool.mount].angle;const paid=f.rack?.installed??[],ids=new Set(paid.map(a=>a.part));for(const [id,obj]of rackParts)obj.visible=ids.has(id);for(let i=0;i<boards.length;i++)boards[i].visible=f.rack?.stage==='commissioned'&&(f.outputQuantity??(f.machine?.processed??0)*.75)>i*(SAW_RACK_LIMIT()/boards.length);billet.visible=!!active;root.visible=!!f.machine?.placement;root.updateMatrixWorld(true);return {angle,terminalAngle:lastAngle,visible:root.visible,rackParts:[...rackParts.values()].filter(x=>x.visible).length,boards:boards.filter(x=>x.visible).length,active:billet.visible,machine:machine.receipt()};}
 function SAW_RACK_LIMIT(){return 60}
 return {root,apply,dispose:()=>{machine.dispose();root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});style.clear();}};
}
