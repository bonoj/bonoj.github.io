import * as T from 'three';
import {createStoneContacts} from './food-contacts.mjs?v=M0013';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
export function createFoodLibrary(){
 const r=rng(73),defs={};
 function make(name,geo,color,half,roughness=.78){geo.computeVertexNormals();defs[name]={geo,mat:new T.MeshStandardMaterial({color,roughness}),half};}
 function organic(name,half,color,rough=.7){let g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.09*Math.sin(x*31+y*19+z*23);p.setXYZ(i,x*half[0]*k,y*half[1]*k,z*half[2]*k)}make(name,g,color,half,rough)}
 organic('rice',[.006,.0026,.003],0xe7a53f);organic('bean',[.007,.004,.0045],0x35251f,.38);organic('corn',[.0045,.004,.0045],0xffcf36);organic('pea',[.004,.004,.004],0x659631);organic('chicken',[.034,.013,.019],0xa9682e);organic('shredded chicken',[.013,.0035,.004],0xc6a178);organic('tomato',[.018,.009,.014],0xe34e31,.45);
 make('fry',new T.BoxGeometry(.065,.009,.009,2,1,1),0xeab344,[.0325,.0045,.0045]);make('cheese',new T.BoxGeometry(.024,.0025,.003),0xf8a51d,[.012,.00125,.0015]);make('tortilla strip',new T.BoxGeometry(.037,.002,.007),0xdba849,[.0185,.001,.0035]);
 let leaf=new T.PlaneGeometry(.055,.043,10,8),p=leaf.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i);p.setXYZ(i,x*(.75+.25*Math.cos(y*65)),.004*Math.sin(x*220+y*90)+.008*Math.cos(y*55),y)}make('lettuce',leaf,0x6b9d36,[.028,.013,.022]);defs.lettuce.mat.side=T.DoubleSide;
 const tortilla=new T.Shape();tortilla.moveTo(0,0);tortilla.lineTo(.087,0);tortilla.absarc(0,0,.087,0,Math.PI/2,false);tortilla.lineTo(0,0);let g=new T.ExtrudeGeometry(tortilla,{depth:.004,bevelEnabled:false,curveSegments:12});g.translate(-.035,-.035,-.002);g.rotateX(-Math.PI/2);make('tortilla wedge',g,0xe8d3a5,[.055,.002,.055]);
 let wrap=new T.CylinderGeometry(.036,.033,.095,24,5,true,0,Math.PI*1.65);wrap.rotateZ(Math.PI/2);make('burrito wrap',wrap,0xe5cda3,[.048,.037,.037]);defs['burrito wrap'].mat.side=T.DoubleSide;
 // Procedural toasted spots, shared by tortilla surfaces; no photo textures.
 let canvas=document.createElement('canvas');canvas.width=canvas.height=256;let c=canvas.getContext('2d');c.fillStyle='#fff2d5';c.fillRect(0,0,256,256);for(let i=0;i<150;i++){let x=r()*256,y=r()*256,rad=1+r()*9,grad=c.createRadialGradient(x,y,0,x,y,rad);grad.addColorStop(0,'#ab6c36aa');grad.addColorStop(1,'#b9814600');c.fillStyle=grad;c.fillRect(x-rad,y-rad,2*rad,2*rad)}let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;defs['burrito wrap'].mat.map=tex;
 return {defs,instantiate(name){let d=defs[name];if(!d)throw Error(name);let mesh=new T.Mesh(d.geo,d.mat);mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;return {mesh,half:d.half.slice()}}};
}
export const recipes={
 quesadilla:[['tortilla wedge',4],['rice',70],['pea',8],['shredded chicken',20],['cheese',22]],
 burrito:[['burrito wrap',2],['rice',48],['bean',18],['corn',16],['cheese',20],['shredded chicken',18]],
 salad:[['lettuce',22],['tomato',6],['tortilla strip',18]],
 tenders:[['chicken',5],['fry',28]]
};
export function createDinner(Tparent){
 const library=createFoodLibrary(),root=new T.Group();root.name='Composable dinner';Tparent.add(root);const bodies=[],plates=[],random=rng(99);let steps=0,acc=0,blasts=0;
 const tableY=.78,plateBaseY=tableY+.0015,plateY=plateBaseY+.006,centers=[[-.87,.34],[-.29,-.34],[.30,.34],[.89,-.34]];
 // Positive field is solid, as in Strand. Horizontal support surfaces use exact
 // plate/table/floor heights; no approximate terrain gradients at flat tops.
 function height(x,z){let y=.008;if(Math.abs(x)<1.325&&Math.abs(z-.25)<.56)y=tableY;for(let p of plates)if(Math.hypot(x-p.x,z-p.z)<.125)y=Math.max(y,plateY);return y}
 const terrain={sample(x,y,z){return height(x,z)-y}};
 const contacts=createStoneContacts(T,terrain,[.01,.01,.01],{stone:{friction:.86,restitution:.08},food:{friction:.82,restitution:.08}});
 const axis=new T.Vector3(),rot=new T.Quaternion();
 function add(name,x,y,z,dish){let b=library.instantiate(name);b.mesh.position.set(x,y,z);b.mesh.rotation.y=random()*6.28;b.mesh.updateMatrix();root.add(b.mesh);let mass=Math.max(.0001,800*8*b.half.reduce((a,x)=>a*x,1));Object.assign(b,{id:bodies.length,material:'food',dish,mass,invI:1/(mass*(b.half.reduce((a,x)=>a+x*x,0))/3),v:new T.Vector3(),spin:new T.Vector3(),awake:false,quiet:0,home:b.mesh.position.clone(),homeQ:b.mesh.quaternion.clone()});bodies.push(b);return b}
 let dishNames=Object.keys(recipes);for(let i=0;i<4;i++){let [x,dz]=centers[i],z=dz+.25,dish=dishNames[i];plates.push({x,z,dish});let profile=[[0,.006],[.09,.006],[.115,.010],[.132,.018],[.137,.018],[.137,.014],[.12,.003],[.082,0],[.068,0],[.068,.002],[0,.002]].map(([a,b])=>new T.Vector2(a,b));let plate=new T.Mesh(new T.LatheGeometry(profile,48),new T.MeshStandardMaterial({color:i===3?0xb9b9b7:0x232625,roughness:.45,metalness:i===3?.72:0}));plate.position.set(x,plateBaseY,z);root.add(plate);plate.receiveShadow=true;
 for(let [name,n] of recipes[dish])for(let j=0;j<n;j++){let a=random()*6.28,rad=Math.sqrt(random())*.081,xx=x+Math.cos(a)*rad,zz=z+Math.sin(a)*rad,h=library.defs[name].half[1],yy=plateY+h+random()*.024;if(name==='tortilla wedge'){xx=x-.035+j*.024;zz=z-.025;yy=plateY+.023+(j%2)*.008}if(name==='burrito wrap'){xx=x+(j? .046:-.046);zz=z;yy=plateY+.036}if(name==='chicken'){xx=x+Math.cos(j*1.25)*.045;zz=z+Math.sin(j*1.25)*.045;yy=plateY+.015}add(name,xx,yy,zz,dish)}}
 function blast(dish=null){blasts++;for(let b of bodies){if(b.carried||dish&&b.dish!==dish)continue;let plate=plates.find(p=>p.dish===b.dish),dx=b.mesh.position.x-plate.x,dz=b.mesh.position.z-plate.z,a=random()*6.28;b.awake=true;b.quiet=0;b.v.set(dx*8+Math.cos(a)*(.35+random()*1.1),.8+random()*1.9,dz*8+Math.sin(a)*(.35+random()*1.1));b.spin.set((random()-.5)*20,(random()-.5)*20,(random()-.5)*20)}}
 function reset(){for(let b of bodies){b.carried=false;b.mesh.position.copy(b.home);b.mesh.quaternion.copy(b.homeQ);b.v.set(0,0,0);b.spin.set(0,0,0);b.awake=false;b.quiet=0}acc=0}
 const STEP=1/120;
 function step(){contacts.beginStep();for(let b of bodies){if(b.carried||!b.awake)continue;b.v.y-=contacts.gravity*STEP;b.mesh.position.addScaledVector(b.v,STEP);let speed=b.spin.length();if(speed>1e-7)b.mesh.quaternion.premultiply(rot.setFromAxisAngle(axis.copy(b.spin).divideScalar(speed),speed*STEP)).normalize();b.spin.multiplyScalar(.986);b.v.multiplyScalar(.999);let p=b.mesh.position;for(let [k,limit] of [['x',2.17],['z',2.36]])if(Math.abs(p[k])>limit){p[k]=Math.sign(p[k])*limit;b.v[k]*=-.2}}
 // Strand-style spatial bins, variable extents and oriented support contacts.
 let bins=new Map(),cell=.13,key=(x,y,z)=>x+','+y+','+z;for(let b of bodies){if(b.carried)continue;let p=b.mesh.position,x=Math.floor(p.x/cell),y=Math.floor(p.y/cell),z=Math.floor(p.z/cell),k=key(x,y,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b)}
 for(let b of bodies){if(!b.awake)continue;let p=b.mesh.position,x=Math.floor(p.x/cell),y=Math.floor(p.y/cell),z=Math.floor(p.z/cell);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)for(let a of bins.get(key(x+i,y+j,z+k))||[]){if(a===b||a.carried||a.awake&&a.id<b.id)continue;contacts.pair(b,a)}contacts.terrainBody(b);
 // Exact flat support fallback for tiny ingredients (Strand's original
 // penetration tolerance was tuned for bricks, not millimetre rice grains).
 let h=height(p.x,p.z),q=b.mesh.quaternion,extent=0;for(let i=0;i<3;i++){axis.set(i===0?1:0,i===1?1:0,i===2?1:0).applyQuaternion(q);extent+=Math.abs(axis.y)*b.half[i]}if(p.y<h+extent){p.y=h+extent;if(b.v.y<0)b.v.y=Math.abs(b.v.y)>.32?-b.v.y*.12:0;b.v.x*=.78;b.v.z*=.78;b.spin.multiplyScalar(.82)}let supported=p.y<=h+extent+.003;if(supported&&b.v.lengthSq()<.003&&b.spin.lengthSq()<.12)b.quiet++;else b.quiet=0;if(b.quiet>35){b.awake=false;b.v.set(0,0,0);b.spin.set(0,0,0)}}steps++}
 function update(dt){if(!bodies.some(b=>b.awake))return;acc=Math.min(.05,acc+Math.max(0,Math.min(.05,dt)));while(acc>=STEP){step();acc-=STEP}}
 return {root,library,bodies,plates,blast,reset,update,inspect:()=>({pieces:bodies.length,awake:bodies.filter(b=>b.awake).length,steps,blasts,contacts:contacts.stats.contacts,finite:bodies.every(b=>b.mesh.position.toArray().every(Number.isFinite))})};
}
