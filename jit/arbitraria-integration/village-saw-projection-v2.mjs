// Actual MCH assembly and loan-mounted saw, adapted from saw-projection-v4.
// All angles/effort/feed derive from the actual native interval schedule, not frame time.
import {createMachineProjection} from '../arbitraria-machinery/portable/v1/projection.mjs';
import {evaluateCoordinates} from '../arbitraria-machinery/portable/v1/arbitraria-machinery/mechanism.mjs';
import {villageSawBlueprint,sampleVillageSaw} from './capsule/civilization/native-village-saw-v1.mjs';
export function createVillageSawProjection(T,scene,style,localWorld){
 const bp=villageSawBlueprint(),root=new T.Group();root.name='native paid floor portable saw';root.userData.projectionRole='physical';scene.add(root);
 const machine=createMachineProjection(T,bp.assembly,{inkStyle:style});root.add(machine.root);const ink=style.create(),metal=new T.MeshLambertMaterial({color:0x929a9e,flatShading:true}),dark=new T.MeshLambertMaterial({color:0x4c5049,flatShading:true}),wood=new T.MeshLambertMaterial({color:0x967349,flatShading:true}),warm=new T.MeshLambertMaterial({color:0xd3ac76,flatShading:true}),rawMat=new T.MeshLambertMaterial({color:0x9b7246,flatShading:true}),amber=new T.MeshLambertMaterial({color:0xbb955a,flatShading:true});
 function mesh(parent,geo,mat,xyz=[0,0,0]){const m=new T.Mesh(geo,mat);m.position.fromArray(xyz);m.castShadow=m.receiveShadow=true;const lines=new T.LineSegments(new T.EdgesGeometry(geo,27),ink);lines.name='polygon-ink';m.add(lines);parent.add(m);return m;}
 const box=(par,w,h,d,mat,pos)=>mesh(par,new T.BoxGeometry(w,h,d),mat,pos);
 const rotor=machine.records.get(bp.tool.mount).rotor,frame=machine.records.get(bp.tool.mount).frame,drive=machine.records.get('driver').rotor,shape=new T.Shape(),teeth=28;
 for(let k=0;k<teeth*3;k++){const a=k*Math.PI*2/(teeth*3),r=bp.tool.radius*(k%3===1?1:.88),x=r*Math.cos(a),y=r*Math.sin(a);if(k)shape.lineTo(x,y);else shape.moveTo(x,y);}shape.closePath();const bore=new T.Path();bore.absarc(0,0,.135,0,Math.PI*2,true);shape.holes.push(bore);const g=new T.ExtrudeGeometry(shape,{depth:bp.tool.depth,bevelEnabled:false,steps:1,curveSegments:12});g.translate(0,0,-bp.tool.depth/2);const blade=mesh(rotor,g,metal,bp.tool.localCenter);
 mesh(frame,new T.TorusGeometry(bp.tool.radius+.035,.045,8,28,Math.PI),dark,bp.tool.localCenter);const z=bp.tool.localCenter[2];for(const side of [-1,1])box(frame,bp.tool.feedGuideLength,.075,.12,wood,[0,-.25,z+side*.33]);
 const handZ=bp.tool.sourceGrip[2];mesh(drive,new T.TorusGeometry(.23,.045,7,20),amber,[0,0,handZ]);box(drive,.46,.045,.045,dark,[0,0,handZ]);const grip=mesh(drive,new T.CylinderGeometry(.055,.055,.13,10),wood,[.23,0,handZ]);grip.rotation.x=Math.PI/2;
 // A real fixed brace point and support to the loan bed, used by the contact adapter.
 const brace=box(machine.root,.22,.09,.18,wood,[.45,2.23,-2.72]);box(machine.root,.13,2.01,.13,wood,[.45,1.225,-2.72]);
 const legs=Array.from({length:4},()=>box(root,.085,1,.085,wood,[0,0,0])),tray=box(root,.20,.032,.15,wood,[0,0,0]),residueTray=box(root,.13,.032,.14,wood,[0,0,0]);
 const raw=box(root,.24,.04,.105,rawMat,[0,0,0]),hand=box(scene,.24,.04,.105,rawMat,[0,0,0]),finished=new T.Group(),residue=new T.Group();root.add(finished,residue);
 for(let i=0;i<3;i++)box(finished,.16,.018,.095,warm,[0,(i-1)*.02,0]);for(let i=0;i<4;i++)box(residue,.025,.035,.045,rawMat,[(i%2-.5)*.034,0,(Math.floor(i/2)-.5)*.055]);
 const vec=p=>new T.Vector3().fromArray(p),world=(m)=>m.getWorldPosition(new T.Vector3()).toArray(),set=(o,p,h=0)=>{o.position.fromArray(p);o.rotation.y=h;},snap=(o,units)=>({id:o.id,visible:o.visible&&((o===hand)||root.visible),units,position:o.position.toArray(),matrixPosition:world(o),bounds:o.visible&&((o===hand)||root.visible)?{min:new T.Box3().setFromObject(o).min.toArray(),max:new T.Box3().setFromObject(o).max.toArray()}:null});
 function apply(f,p,t){const m=f?.machine,actor=p?.depotCargo;root.visible=!!m;hand.visible=!!actor?.parcelUnits;if(hand.visible){set(hand,actor.centerWorld,actor.heading);hand.updateMatrixWorld(true);}if(!m)return {at:t,raw:snap(raw,0),finished:snap(finished,0),residue:snap(residue,0),hand:snap(hand,actor?.parcelUnits??0),machine:null};const pl=m.placement,origin=localWorld(pl.root),a=sampleVillageSaw(m,t),heading=pl.heading,move=(point,dx)=>[point[0]+dx*Math.cos(heading),point[1],point[2]-dx*Math.sin(heading)];
 set(machine.root,origin,heading);machine.root.scale.setScalar(pl.scale);
 const kin=evaluateCoordinates(bp.assembly,{time:0,drives:{driver:{angle:a.angle,omega:a.active?36*Math.PI/30:0,on:a.active,reason:'native accepted interval'}}});machine.apply(kin);
 for(const [i,foot] of pl.feet.entries()){const v=localWorld(foot),leg=legs[i],length=pl.root[1]-foot[1];set(leg,[v[0],v[1]+length/2,v[2]],heading);leg.scale.y=length;}
 const output=localWorld(pl.output),res=localWorld(pl.residue);set(tray,[output[0],output[1]-.045,output[2]],heading);set(residueTray,[res[0],res[1]-.0335,res[2]],heading);set(finished,output,heading);set(residue,res,heading);
 raw.visible=f.raw>0;finished.visible=f.finished>0;finished.children.forEach((m,i)=>m.visible=i<Math.ceil(f.finished/300));residue.visible=f.residue>0;if(raw.visible)set(raw,localWorld(move(pl.input,-.12*a.progress)),heading);root.updateMatrixWorld(true);
 const footBounds=legs.map(x=>({min:new T.Box3().setFromObject(x).min.toArray(),max:new T.Box3().setFromObject(x).max.toArray()})),row=machine.receipt();
 return {at:t,raw:snap(raw,f.raw),finished:snap(finished,f.finished),residue:snap(residue,f.residue),hand:snap(hand,actor?.parcelUnits??0),machine:{id:m.id,root:world(machine.root),placement:pl,driveAngle:a.angle,terminalAngle:a.terminalAngle,driverRPM:a.driverRPM,terminalRPM:a.terminalRPM,active:a.active,workJ:a.workJ,progress:a.progress,gripWorld:world(grip),braceWorld:world(brace),bladeWorld:world(blade),footBounds,machineReceipt:row,checks:kin.checks,rawGuideTop:localWorld(pl.input)[1]-.02,finishedTrayTop:output[1]-.029,residueTrayTop:res[1]-.0175}};
 }return {root,hand,apply};
}
