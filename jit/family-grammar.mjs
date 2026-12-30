import {createPack,provenance} from './component-operators.mjs';
import {replayParts,bearingMate,partsAt,worldFaces} from './component-grammar.mjs';
// Family differences are geometric rules, not per-role models. Every recipe uses Stratum's existing primitive operators.
// These are deliberately grounded variants: no fictitious suspension, excavation, or aquatic infrastructure.
export const families=Object.freeze(['industrial','woodland','citadel','tidemarrow','sunken-sun','cloudloom','rootvault','glasswake','bellreef','inversion','seedfleet']);
export const roles=Object.freeze(['home','warehouse','market','workshop']);
// [outline, width multiplier, depth multiplier, roof profile, ridge rise, bays, foundation, frame, shell]
// Colors are sampled from each actual donor, checked in qualification.
const traits={
 industrial:['rect',1,1.35,'monitor',.55,3,'#b8b0a7','#a6a3a1','#c7c4bd'],
 woodland:['rect',1,1,'gable',.9,2,'#9e9c89','#75604a','#d4c5a3'],
 citadel:['oct',1.15,1,'faceted',1.2,1,'#8274aa','#b9b9d1','#b8a1ee'],
 tidemarrow:['rect',1,1.18,'hip',.6,3,'#9a7251','#594c45','#648b78'],
 'sunken-sun':['oct',1.18,1,'terraced',.75,1,'#514e58','#c49a59','#d3bda0'],
 cloudloom:['hex',1,1,'mast',1.4,1,'#777b80','#c2a66e','#d9d2b8'],
 rootvault:['oct',1.05,1.05,'woven',1,1,'#c1ac85','#9b815f','#d4c5a2'],
 glasswake:['rect',1,1.1,'shed',.75,3,'#b48a64','#b48a64','#8ba8a6'],
 bellreef:['hex',1.15,1,'arched',1.1,1,'#5d6766','#a68a60','#668b80'],
 inversion:['rect',1,1.14,'counterbrace',.8,2,'#a78a67','#5f5b60','#c3b29b'],
 seedfleet:['oct',1,1.4,'pod',.8,3,'#796b4e','#a78b56','#c3ac73']
};
const unsupported={tidemarrow:['waterborne or raised pile foundations'], 'sunken-sun':['below-grade excavation'],cloudloom:['suspended platform and aerial anchor'],rootvault:['living root support and suspended habitat'],bellreef:['hung bell enclosure'],inversion:['inverted suspended load'],seedfleet:['detachable floating modules'],citadel:['levitating habitat']};
const eps=1e-8,rounded=x=>Math.round(x*1e6)/1e6;
const finite=n=>Number.isFinite(n)&&n>0;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const vec=(a,b)=>b.map((x,i)=>x-a[i]);
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const bounds=faces=>{const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const f of faces)for(const v of f.v)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i]);}if(!min.every(Number.isFinite)||!max.every(Number.isFinite))throw Error('invalid assembled bounds');return {min,max};};
const corners=(w,d,outline)=>{const x=w/2,z=d/2;if(outline==='rect')return [[-x,-z],[x,-z],[x,z],[-x,z]];if(outline==='hex')return [[-x*.58,-z],[x*.58,-z],[x,0],[x*.58,z],[-x*.58,z],[-x,0]];return [[-x*.72,-z],[x*.72,-z],[x,-z*.72],[x,z*.72],[x*.72,z],[-x*.72,z],[-x,z*.72],[-x,-z*.72]];};
function factory(id){
 const parts=[],names=new Set();
 function add(name,kind,stage,operator,args){const key=id+':'+name;if(names.has(key))throw Error('duplicate component');names.add(key);const recipe={id:key,kind,stage,operator,args};const faces=replayParts([recipe]),envelope=bounds(faces);const axisPrism=operator==='prism'&&args.slice(1,4).every(v=>v.filter(x=>Math.abs(x)>eps).length===1)&&new Set(args.slice(1,4).map(v=>v.findIndex(x=>Math.abs(x)>eps))).size===3;const part={...recipe,envelope,axisPrism,surfacePalette:[...new Set(faces.map(f=>f.col))]};parts.push(part);return part;}
 const box=(name,kind,stage,x,y,z,w,h,d,color)=>add(name,kind,stage,'prism',[[x,y,z],[w,0,0],[0,h,0],[0,0,d],color]);
 const beam=(name,kind,stage,a,b,w,color)=>add(name,kind,stage,'beam',[a,b,w,color]);
 const skin=(name,kind,stage,vertices,color)=>{const unique=vertices.filter((v,i)=>!vertices.slice(0,i).some(u=>u.every((x,k)=>Math.abs(x-v[k])<eps)));if(unique.length<3)throw Error('degenerate skin');return add(name,kind,stage,'face',[unique,color]);};
 const pipe=(name,kind,stage,a,b,r,color,n=8)=>add(name,kind,stage,'pipe',[a,b,r,color,n]);
 return {parts,box,beam,skin,pipe,add};
}
export function donorRecipes(family,parameters){if(!families.includes(family))throw Error('family');const recipes=[],p=createPack({onComponent:v=>recipes.push({operator:v.kind,args:v.args,label:v.label})});p.assembly(family,parameters);return {recipes,faces:p.take(),provenance:{...provenance,baselineBlob:'dfddb76da34ef9e684487804cfeee99d2b3b5871'}};}
// A single aperture-and-aisle grammar supports different original roles. Non-home apertures stay wide for real recorded conversion.
function planFor(family,parameters,role){
 if(!families.includes(family)||!roles.includes(role)||!parameters||!['width','length','height'].every(k=>finite(parameters[k])))throw Error('family plan');
 const [outline,wm,dm,roof,rise,bays,baseColor,frameColor,shellColor]=traits[family],minW=role==='warehouse'?3.4:role==='home'?2.8:3.1,minD=role==='workshop'?3.7:role==='warehouse'?3.8:3.1;
 const w=rounded(Math.max(minW,parameters.width*wm)),d=rounded(Math.max(minD,parameters.length*dm)),floor=.22,h=rounded(clamp(parameters.height,2.4,5.5)),post=.16,ring=corners(w-.4,d-.4,outline),front=ring[1][0]-ring[0][0],entryWidth=rounded(front*(role==='home'?.55:.8)),aisle=Math.min(entryWidth*.72,1.12);
 return {outline,roof,rise,bays,baseColor,frameColor,shellColor,w,d,h,floor,post,ring,entryWidth,aisle,frontZ:ring[0][1],unsupported:unsupported[family]??[]};
}
function shellWall(f,tag,a,b,y,h,color){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<=eps||h<=eps)return;f.add(tag,'wall','shell','prism',[[a[0],y,a[1]],[dx,0,dz],[0,h,0],[-dz/l*.09,0,dx/l*.09],color]);}
function roofAssembly(f,p){const {ring,floor,h,rise,frameColor:fc,shellColor:sc,roof}=p,y=floor+h;
 // Tie ring supports the shared roof profiles. Ridge profiles vary section and axis; radial profiles vary ring elevations and crown.
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];f.beam('tie-'+i,'beam','frame',[a[0],y,a[1]],[b[0],y,b[1]],.13,fc);}
 const profile=['gable','monitor','shed','counterbrace'].includes(roof);
 if(profile){
  const x=Math.max(...ring.map(v=>Math.abs(v[0]))),z=Math.max(...ring.map(v=>Math.abs(v[1])));let seq;
  if(roof==='gable')seq=[[-x,0],[0,rise],[x,0]];
  else if(roof==='monitor')seq=[[-x,0],[-x*.3,rise*.4],[-x*.3,rise],[x*.3,rise],[x*.3,rise*.4],[x,0]];
  else if(roof==='shed')seq=[[-x,0],[x,rise]];
  else seq=[[-x,rise*.7],[0,0],[x,rise*.7]];
  for(let i=0;i<seq.length-1;i++){const a=seq[i],b=seq[i+1];f.skin('roof-panel-'+i,'roof','shell',[[a[0],y+a[1],-z],[a[0],y+a[1],z],[b[0],y+b[1],z],[b[0],y+b[1],-z]],sc);for(const zz of [-z,z])f.beam('rafter-'+i+':'+zz,'beam','frame',[a[0],y+a[1],zz],[b[0],y+b[1],zz],.10,fc);}
  for(let j=1;j<p.bays;j++){const zz=-z+2*z*j/p.bays;for(let i=0;i<seq.length-1;i++){const a=seq[i],b=seq[i+1];f.beam('bay-rafter-'+j+':'+i,'beam','frame',[a[0],y+a[1],zz],[b[0],y+b[1],zz],.09,fc);}}
  // Close end gables with skin above the wall without obstructing the entry.
  for(const zz of [-z,z])for(let i=0;i<seq.length-1;i++){const a=seq[i],b=seq[i+1];if(a[1]+b[1]>eps&&Math.abs(a[0]-b[0])>eps)f.skin('gable-'+zz+':'+i,'panel','shell',[[a[0],y,zz],[b[0],y,zz],[b[0],y+b[1],zz],[a[0],y+a[1],zz]],sc);}
 }else{
  const tiers=roof==='terraced'?[[1,0],[.82,.25],[.62,.25],[.48,.58],[.28,.58],[.16,1]]:roof==='arched'||roof==='pod'?[[1,0],[.86,.53],[.53,.85],[.16,1]]:roof==='mast'?[[1,0],[.12,1]]:roof==='woven'?[[1,0],[.65,.55],[.12,1]]:roof==='hip'?[[1,0],[.45,.74],[.12,1]]:[[1,0],[.48,.65],[.12,1]];
  for(let t=0;t<tiers.length-1;t++){const [s0,h0]=tiers[t],[s1,h1]=tiers[t+1];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],v=[[a[0]*s0,y+rise*h0,a[1]*s0],[b[0]*s0,y+rise*h0,b[1]*s0],[b[0]*s1,y+rise*h1,b[1]*s1],[a[0]*s1,y+rise*h1,a[1]*s1]];f.skin('roof-tier-'+t+':'+i,'roof','shell',v,sc);if(t===0||roof==='woven'||roof==='arched')f.beam('rib-'+t+':'+i,'beam','frame',v[0],v[3],.10,fc);}}
  const [s,h1]=tiers.at(-1);f.skin('crown','roof','shell',ring.map(a=>[a[0]*s,y+rise*h1,a[1]*s]).reverse(),sc);
 }
}
export function composeFamily({id,fabricId=id+':fabric',family,parameters,originalRole,angle=0,x=0,z=0,base=0,size}){
 if(!id||!fabricId||![angle,x,z,base].every(Number.isFinite))throw Error('fabric identity');
 const p=planFor(family,parameters,originalRole),f=factory(fabricId),{w,d,floor,h,post,ring,baseColor:bc,frameColor:fc,shellColor:sc}=p;
 const slab=f.box('ground-slab','foundation','foundation',-w/2,0,-d/2,w,floor,d,bc);
 const posts=[];for(let i=0;i<ring.length;i++){const a=ring[i];posts.push(f.box('pier-'+i,'pier','frame',a[0]-post/2,floor,a[1]-post/2,post,h,post,fc));}
 // Rectilinear families get genuine intermediate side posts; the rounded families use radial supports instead.
 if(p.outline==='rect')for(let i=1;i<p.bays;i++)for(const side of [-1,1]){const xx=side*(w-.4)/2,zz=-(d-.4)/2+(d-.4)*i/p.bays;posts.push(f.box('side-pier-'+side+':'+i,'pier','frame',xx-post/2,floor,zz-post/2,post,h,post,fc));}
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];if(i!==0){shellWall(f,'wall-'+i,a,b,floor,h,sc);continue;}const left=[-p.entryWidth/2,a[1]],right=[p.entryWidth/2,a[1]];shellWall(f,'front-left',a,left,floor,h,sc);shellWall(f,'front-right',right,b,floor,h,sc);shellWall(f,'lintel',left,right,floor+Math.min(2,h*.88),h-Math.min(2,h*.88),sc);}
 roofAssembly(f,p);
 // Counterbraced grounded alternative; no inverted/suspended load. Braces stay outside frontal passage.
 if(p.roof==='counterbrace')for(const side of [-1,1]){const xx=side*(w-.4)/2,zz=(d-.4)/2;f.beam('counter-brace-'+side,'brace','frame',[xx,floor,-zz],[xx,floor+h,zz],.11,fc);}
 const faces=replayParts(f.parts),envelope=bounds(faces),extent=envelope.max.map((v,i)=>v-envelope.min[i]);
 if(size&&(!Array.isArray(size)||size.length!==3||extent.some((v,i)=>Math.abs(v-size[i])>eps)))throw Error('admitted extent mismatch');
 const bearings=posts.map(v=>({lower:slab.id,upper:v.id,...bearingMate(slab,v)}));if(bearings.some(v=>!v.accepted))throw Error('missing base contact');
 return {id,fabricId,family,originalRole,parameters:{...parameters},placement:{x,z,base,angle},plan:p,envelope,extent,parts:f.parts,bearings,phaseMapped:true,grammar:'grounded-v1',unsupported:p.unsupported,qualification:'geometric base contacts and access envelope; no structural rating or typed material bill',materialBill:null,provenance:{...provenance,baselineBlob:'dfddb76da34ef9e684487804cfeee99d2b3b5871'}};
}
// Mutable occupation is a separate layer rooted in the same admitted fabric. Leave the middle aisle empty.
export function occupationParts(fabric,role){if(!roles.includes(role))throw Error('role');const p=fabric.plan,{w,d,floor,aisle,frameColor:fc,baseColor:bc}=p,f=factory(fabric.fabricId+':occupation:'+role),inner=Math.min(...p.ring.filter(v=>v[1]===p.frontZ).map(v=>Math.abs(v[0]))),slot=Math.max(.12,Math.min((inner-aisle/2)*.78,.44)),x=aisle/2+.05,z=d*.10;
 const box=(id,kind,xx,zz,ww,hh,dd,color)=>f.box(id,kind,'commissioned',xx,floor,zz,ww,hh,dd,color);
 if(role==='home'){box('bed','deck',x,z,slot,.35,.95,fc);box('chest','bin',-x-slot,z+.1,slot,.45,.42,bc);}
 else if(role==='warehouse'){for(const side of [-1,1])for(let j=0;j<2;j++){const xx=side>0?x:-x-slot;box('rack-'+side+':'+j,'rack',xx,-.45+j*.70,slot,.85,.5,fc);}}
 else if(role==='market'){for(const side of [-1,1]){const xx=side>0?x:-x-slot;box('stall-'+side,'counter',xx,-.65,slot,.7,.62,fc);}}
 else {box('bench','bench',x,-.15,slot,.8,.9,fc);box('tool-store','rack',-x-slot,.12,slot,.75,.7,bc);}
 if(f.parts.some(v=>v.envelope.min[0]<aisle/2-eps&&v.envelope.max[0]>-aisle/2+eps))throw Error('blocked occupation aisle');
 const inRing=(x,z)=>p.ring.every((a,i)=>{const b=p.ring[(i+1)%p.ring.length];return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>=-eps;});if(f.parts.some(v=>[v.envelope.min[0],v.envelope.max[0]].some(x=>[v.envelope.min[2],v.envelope.max[2]].some(z=>!inRing(x,z)))))throw Error('occupation bounds');
 return f.parts;
}
export function projectFamily(fabric,stage,role=null){const permanent=partsAt(fabric,stage),mutable=stage==='commissioned'&&role?occupationParts(fabric,role):[];return {permanent,mutable,faces:worldFaces(fabric,[...permanent,...mutable])};}
