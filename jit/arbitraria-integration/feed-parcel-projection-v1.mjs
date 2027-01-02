// A native selected crop-share packet has one visible geometry, attached to
// measured ACT contact targets. No renderer custody or additional feed stock.
import {BUNDLE_GRIPS} from './animation-prop-contact-v1.mjs';
import {HERD_CONTACT_PIPELINE} from './animation-herd-contact-v1.mjs';
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
export function createFeedParcelProjection(T,{scene,inkStyle=null,packet}){const root=new T.Group();root.name='actual carried crop-share packet:'+packet.id;scene.add(root);const plant=new T.MeshLambertMaterial({color:0xc4ae68,flatShading:true}),binding=new T.MeshLambertMaterial({color:0x766442}),ink=inkStyle?.create(),pieces=[],marks={};
 function mesh(geom,mat,pos,rotation=0){const m=new T.Mesh(geom,mat);m.position.fromArray(pos);m.rotation.z=rotation;m.castShadow=false;if(ink)m.add(new T.LineSegments(new T.EdgesGeometry(geom,30),ink));root.add(m);pieces.push(m.id);return m;}
 for(let j=0;j<5;j++)mesh(new T.CylinderGeometry(.046,.053,.43,6),plant,[0,-.05+(j%2)*.075,(j-2)*.048],Math.PI/2);
 for(const [side,v] of Object.entries(BUNDLE_GRIPS)){mesh(new T.BoxGeometry(.065,.10,.17),binding,[v[0],0,0]);const marker=new T.Object3D();marker.position.fromArray(v);root.add(marker);marks[side]=marker;}
 let report=null;function update(receipt){if(receipt.packet.id!==packet.id)throw Error('feed packet identity changed');root.visible=true;root.position.fromArray(receipt.centerWorld);root.rotation.y=receipt.heading;root.updateWorldMatrix(true,true);const grips=Object.fromEntries(Object.entries(marks).map(([k,v])=>[k,v.getWorldPosition(new T.Vector3()).toArray()])),errors=Object.fromEntries(Object.entries(grips).map(([k,v])=>[k,distance(v,receipt.handsWorld[k])]));report={pipeline:HERD_CONTACT_PIPELINE,id:packet.id,units:receipt.packet.units,shares:receipt.packet.shares,rootId:root.id,componentIds:pieces,center:root.getWorldPosition(new T.Vector3()).toArray(),heading:receipt.heading,phase:receipt.phase,grip:receipt.grip,actualGrips:grips,actualHands:receipt.handsWorld,errors,visible:true};return report;}
 return {root,update,inspect:()=>report};}
