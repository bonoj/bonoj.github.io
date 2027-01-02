// Native condition/paid replacement projection; no independent service/energy clock.
import {servicePoint,sampleVillageSaw} from './capsule/civilization/native-village-saw-v3.mjs';
export function createMaintenanceProjection(T,scene,style,localWorld){
 const brass=new T.MeshLambertMaterial({color:0xc9a162,flatShading:true}),worn=new T.MeshLambertMaterial({color:0x985147,flatShading:true}),neutral=new T.MeshLambertMaterial({color:0x727a80,flatShading:true}),ink=style.create();
 const ring=(name,mat)=>{const g=new T.TorusGeometry(.09,.025,8,20),m=new T.Mesh(g,mat);m.name=name;m.add(new T.LineSegments(new T.EdgesGeometry(g,30),ink));m.visible=false;scene.add(m);return m;},seat=ring('native condition service seat',neutral),part=ring('actual paid service component in hand',brass);
 function apply(f,p,t){const m=f?.maintenance,machine=f?.machine,q=p?.depotCargo,active=machine?sampleVillageSaw(machine,t):null;seat.visible=!!m&&!!machine;part.visible=!!m&&!!q?.parcelUnits&&m.carriedUnits>0;let failed=false,installed=false;
 if(seat.visible){const trip=machine.planned.flatMap(x=>x.condition.failures??[]).filter(x=>x.at*120<=t+1e-7).at(-1);installed=!!m.repair?.accepted&&t>=m.repair.at&&m.installedUnits===100;failed=!!trip&&!installed;seat.material=failed?worn:installed?brass:neutral;seat.position.fromArray(localWorld(servicePoint(machine)));seat.rotation.y=machine.placement.heading;seat.updateWorldMatrix(true,false);}
 if(part.visible){part.position.fromArray(q.centerWorld);part.rotation.y=q.heading;part.updateWorldMatrix(true,false);}
 const view=x=>({id:x.id,visible:x.visible,position:x.getWorldPosition(new T.Vector3()).toArray()});return {at:t,phase:m?.phase,failed,installed,seat:{...view(seat),units:installed?100:0},hand:{...view(part),units:m?.carriedUnits??0,gripError:q?.maxGripError??null},machineActive:active?.active??false,workJ:active?.workJ??0,partOrigin:m?.partOrigin??null};}
 return {seat,part,apply};
}
