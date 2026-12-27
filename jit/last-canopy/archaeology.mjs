// Visual archaeology only: independent RNG, no simulation mutations.
import {specimenPhysics} from './specimen-physics.mjs';
export function archaeology(T,scene,{intact=false,onPlate=null}={}){
 const physics=specimenPhysics(T,scene);let specimen=false;const parts=[];let scope='nave';const record=(kind,m,args)=>parts.push({id:scope+':'+parts.length,kind,material:m,geometry:args,condition:1});
 let seed=731;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const mats=[0x77716b,0xb5aaa0,0x39383a,0x351014,0x652329].map(color=>new T.MeshStandardMaterial({color,roughness:.95}));
 mats.push(new T.MeshStandardMaterial({color:0xaaa49a,roughness:.72}));mats[5].userData.family='plating';
 const batches=new Map(),box=new T.BoxGeometry(1,1,1),rod=new T.CylinderGeometry(.7,1,1,5),dummy=new T.Object3D();
 function add(geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();const k=geo.uuid+':'+m.uuid;if(!batches.has(k))batches.set(k,{geo,m,matrices:[]});batches.get(k).matrices.push(dummy.matrix.clone())}
 const B=(m,...a)=>{record('box',m,a);if(!specimen||m!==5)add(box,mats[m],...a);if(specimen){const [x,y,z,w,h,d,rx=0,ry=0,rz=0]=a;const pose=m===5?new T.Mesh(new T.BoxGeometry(w,h,d),mats[m]):new T.Object3D();pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);const body=physics.register(pose,[w/2,h/2,d/2],true);if(m===5){scene.add(pose);pose.castShadow=true;pose.receiveShadow=true;body.connection={strength:2.5,load:0};if(onPlate)onPlate(pose,body,parts.at(-1))}}};
 function beam(a,b,width,m=0,geo=box){record('beam',m,[a,b,width,geo===rod?'rod':'box']);const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),P=A.clone().addScaledVector(D,.5);dummy.position.copy(P);dummy.scale.set(width,D.length(),width);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());dummy.updateMatrix();const k=geo.uuid+':'+mats[m].uuid;if(!batches.has(k))batches.set(k,{geo,m:mats[m],matrices:[]});batches.get(k).matrices.push(dummy.matrix.clone())}
 // Broken industrial nave: alternating structural bays, recessed panels, service rails.
 for(const side of [-1,1])for(let z=-68;z<=44;z+=14){const x=side*31,h=22+r()*12;B(5,x,h/2,z,5,h,10);B(5,x-side*3,h*.55,z,1.3,h*.8,8);for(let y=3;y<h-2;y+=4){for(let k=0;k<18;k++){const zz=z-4.2+k*.48;B(k%3,x-side*4.02,y+.25,zz,.14,.12+r()*.7,.06);B(2,x-side*4.1,y-.55,zz,.18,.06,.36)}B(2,x-side*3.8,y,z,.45,.32,9);for(let k=-3;k<=3;k+=2)B(0,x-side*4,y+1,z+k,.5,1.3,1.4)}beam([x-side*4,1,z-5],[x-side*12,h*.78,z+4],.8,1);beam([x-side*5,h*.8,z],[x-side*13,h*.8,z],1.1,0);if(r()>.32||intact)beam([x,h,z],[side*5,h+3,z],1.8,0);for(let k=0;k<6;k++){const xx=x-side*(4+r()*9),zz=z+(r()-.5)*10;const args=[xx,.3,zz,1+r()*3,.5,2+r()*5,0,r()*6,.12];if(!intact)B(2,...args)}}
 // V07 specimen: one inhabited-scale service pier, layered fabrication and failure.
 const sx=-9,sz=-12;specimen=true;scope='service-pier';
 B(2,sx,.25,sz,5,.5,5);
 B(0,sx,4.4,sz,2.4,8.8,2.2);
 for(const side of [-1,1]){
   B(1,sx+side*1.28,4.4,sz,.28,8.8,2.65);
   B(2,sx+side*.83,4.4,sz+1.22,.22,8.2,.18);
   for(let y=.65;y<8.4;y+=.76){
     B(1,sx+side*1.1,y,sz+1.37,.44,.18,.28);
     for(const dx of [-.13,.13]) B(2,sx+side*1.1+dx,y,sz+1.54,.085,.085,.075);
   }
 }
 for(let j=0;j<6;j++){
   const y=1+j*1.28;
   if(j===3||j===4){if(intact){B(5,sx,y,sz+1.25,1.34,1.13,.25);B(2,sx,y-.42,sz+1.4,1.1,.09,.09);for(const dx of [-.54,.54])for(const dy of [-.43,.43])B(2,sx+dx,y+dy,sz+1.43,.085,.085,.08);}continue;}
   const args=[sx+(r()-.5)*.12,y,sz+1.25,1.30+r()*.08,1.10+r()*.06,.25,(r()-.5)*.12,(r()-.5)*.15,(r()-.5)*.12];if(intact){args[0]=sx;args[6]=args[7]=args[8]=0;}B(5,...args);
   B(2,sx,y-.42,sz+1.4,1.1,.09,.09);
   for(const dx of [-.54,.54])for(const dy of [-.43,.43])B(2,sx+dx,y+dy,sz+1.43,.085,.085,.08);
 }
 // Open service cavity: parallel pipes, brackets, a broken diagonal plate.
 for(let j=0;j<5;j++){
   const x=sx-.48+j*.24;
   beam([x,3.9,sz+1.2],[x,6.7,sz+1.2],.12,j%2?1:2,rod);
   B(2,x,4.5,sz+1.29,.19,.12,.22);
   B(2,x,6.1,sz+1.29,.19,.12,.22);
 }
 if(!intact)B(5,sx+.42,5.6,sz+1.52,.65,1.15,.14,0,.16,-.48);
 B(1,sx,8.7,sz,3.2,.35,3);
 for(let j=0;j<9;j++)B(2,sx-1.2+j*.3,8.45,sz+1.4,.12,.42,.35);
 specimen=false;scope='decay';
 if(!intact){
 // Continuous tapered root tubes with recursive branch junctions.
 const rootMat=new T.MeshStandardMaterial({color:0x69232d,roughness:.88});
 function root(points,radius,depth=0){
   const target=new T.Vector3(...points[points.length-1]),origin=physics.clearance(new T.Vector3(...points[0]),radius*1.35).point;
   const samples=[origin],dir=new T.Vector3(...points[1]).sub(origin).normalize(),step=.075;
   for(let i=0;i<160;i++){const last=samples.at(-1),want=target.clone().sub(last);if(want.length()<step)break;want.normalize();let best=null,score=-Infinity;
     for(const yaw of [0,.15,-.15,.3,-.3,.48,-.48])for(const pitch of [0,.15,-.15,.3,-.3]){const d=dir.clone().addScaledVector(want,.18).normalize().applyAxisAngle(new T.Vector3(0,1,0),yaw).applyAxisAngle(new T.Vector3(1,0,0),pitch);if(d.dot(dir)<.85)continue;const next=last.clone().addScaledVector(d,step);if(!physics.free(next,radius*1.35)||!physics.free(last.clone().lerp(next,.5),radius*1.35))continue;const gap=physics.surfaceDistance(next)-radius*1.35; if(gap>.32)continue;const s=.55*d.dot(want)+.65*d.dot(dir)-4*Math.abs(gap-.025);if(s>score){score=s;best={next,d}}}if(!best)break;samples.push(best.next);dir.copy(best.d);
   }
   if(samples.length<3)return;
   const curve=new T.CatmullRomCurve3(samples,false,'centripetal');
   if(depth===0){let age=0;physics.growth.push(()=>{age++;for(const point of samples.filter((_,i)=>i%8===0))for(const body of physics.blockers(point,radius*1.35+Math.min(.3,age*.006)))physics.pressure(body,.015,point)})}
   const n=samples.length-1,sides=10,g=new T.TubeGeometry(curve,n,radius,sides,false),a=g.attributes.position;
   for(let i=0;i<a.count;i++){const ring=Math.floor(i/(sides+1)),u=ring/n,c=curve.getPointAt(u),v=new T.Vector3().fromBufferAttribute(a,i).sub(c);const rib=1+.13*Math.sin(i%(sides+1)*Math.PI*6/sides+u*14)+.08*Math.sin(u*57);v.multiplyScalar((.15+.85*Math.pow(1-u,.72))*rib).add(c);a.setXYZ(i,v.x,v.y,v.z)}
   g.computeVertexNormals();const mesh=new T.Mesh(g,rootMat);mesh.castShadow=depth===0;mesh.receiveShadow=true;scene.add(mesh);
   if(depth<2)for(let j=0;j<(depth===0?5:2);j++){const u=.16+j*.15+r()*.08,q=curve.getPointAt(u),dir=(r()-.5)*2,dy=depth===0?-.8:-.25;root([[q.x,q.y,q.z],[q.x+dir*.4,q.y+dy*.4,q.z+.13],[q.x+dir,q.y+dy,q.z+.25+r()*.35],[q.x+dir*1.3,Math.max(.035,q.y+dy*1.8),q.z+.15]],radius*(.24+r()*.15),depth+1)}
 }
 for(let j=0;j<5;j++){
   const x=sx+(r()-.5)*2.1,y=3.2+r()*4.5;
   root([[x,y,sz+1.65],[x+.4*Math.sin(j*2),y-.65,sz+1.52],[sx+(j%2?1:-1)*1.18,y*.55,sz+1.32],[sx+(j%2?1:-1)*1.5,.8,sz+.85],[x,.12,sz+2.2],[x+(j-2)*.8,.04,sz+4.8]],.14+r()*.12);
 }
 // Broken edges: exposed aggregate, oxidized flakes and irregular missing corners.
 const chipMat=new T.MeshStandardMaterial({color:0x72513e,roughness:1});
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),chipMat,180);
 for(let j=0;j<180;j++){const side=j%2?1:-1,y=.3+r()*8.2;dummy.position.set(sx+side*(1.19+r()*.12),y,sz+1.13+r()*.27);dummy.rotation.set(r()*6,r()*6,r()*6);dummy.scale.set(.035+r()*.12,.04+r()*.18,.025+r()*.09);dummy.updateMatrix();chips.setMatrixAt(j,dummy.matrix)}chips.receiveShadow=true;scene.add(chips);
 // Fallen plates partly buried at the foot, with irregular orientations.
 for(let j=0;j<12;j++){const x=sx+(r()-.5)*5,z=sz+2+r()*3;const w=.35+r()*.8,d=.4+r()*.9,mesh=new T.Mesh(new T.BoxGeometry(w,.12,d),mats[j%2?5:2]);mesh.position.set(x,.8+j*.17,z);mesh.rotation.set(.08,r()*6,.12);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);physics.register(mesh,[w/2,.06,d/2],false)}
 }
 scope='arches';
 // Gothic silhouette assembled from structural ribs, not a solid wall.
 for(let z=-57;z<=-29;z+=7){for(const side of [-1,1]){let a=[side*12,0,z];for(let k=1;k<=8;k++){const u=k/8,b=[side*12*(1-u),22*Math.sin(u*Math.PI/2)+u*4,z];beam(a,b,.8,0);beam([a[0]+side*1.4,a[1],z],[b[0]+side*1.4,b[1],z],.35,1);a=b}B(2,side*12,8,z,1.6,16,1.6);B(1,side*12,18,z,.8,6,.8)}B(0,0,28,z,1.2,7,1.2);B(1,0,32,z,3,.25,.25)}
 if(!intact){
 // Fallen trusses and exposed mechanical ribs.
 for(let i=0;i<7;i++){const x=(r()-.5)*55,z=(r()-.5)*100;if(Math.abs(x)<16)continue;const angle=r()*6.28,L=6+r()*13,dx=Math.cos(angle),dz=Math.sin(angle);for(const side of [-1,1])beam([x-side*dz*1.3,.6,z+side*dx*1.3],[x+dx*L-side*dz*1.3,2+r()*2,z+dz*L+side*dx*1.3],.55,1);for(let k=0;k<L;k+=2)beam([x+dx*k-dz*1.3,.6,z+dz*k+dx*1.3],[x+dx*(k+2)+dz*1.3,1.4,z+dz*(k+2)-dx*1.3],.3,2)}
 // Crimson root carpet: branching segmented tendrils, separate visual seed.
 for(let i=0;i<1700;i++){let x=(r()-.5)*125,z=(r()-.5)*125,y=.025+r()*.08,angle=r()*6.28;for(let k=0;k<5;k++){angle+=(r()-.5)*1.4;const d=.45+r()*1.2,nx=x+Math.cos(angle)*d,nz=z+Math.sin(angle)*d,ny=.025+r()*.12;beam([x,y,z],[nx,ny,nz],.018+r()*.045,3+(i%2),rod);x=nx;y=ny;z=nz}}
 for(let i=0;i<120;i++){const side=i%2?1:-1,z=-66+r()*110,x=side*(25+r()*3),y=3+r()*23;let a=[x,y,z];for(let k=0;k<8;k++){const b=[a[0]-side*r()*.4,a[1]-.3-r()*.6,a[2]+(r()-.5)*.8];beam(a,b,.035+r()*.05,3,rod);a=b}}
 }
 for(const {geo,m,matrices} of batches.values()){const mesh=new T.InstancedMesh(geo,m,matrices.length);matrices.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.instanceMatrix.needsUpdate=true;scene.add(mesh)}
 physics.parts=parts;return physics
}
