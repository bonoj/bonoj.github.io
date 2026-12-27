// Visual archaeology only: independent RNG, no simulation mutations.
export function archaeology(T,scene){
 let seed=731;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const mats=[0x77716b,0xb5aaa0,0x39383a,0x351014,0x652329].map(color=>new T.MeshStandardMaterial({color,roughness:.95}));
 mats.push(new T.MeshStandardMaterial({color:0xaaa49a,roughness:.72}));mats[5].userData.family='plating';
 const batches=new Map(),box=new T.BoxGeometry(1,1,1),rod=new T.CylinderGeometry(.7,1,1,5),dummy=new T.Object3D();
 function add(geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();const k=geo.uuid+':'+m.uuid;if(!batches.has(k))batches.set(k,{geo,m,matrices:[]});batches.get(k).matrices.push(dummy.matrix.clone())}
 const B=(m,...a)=>add(box,mats[m],...a);
 function beam(a,b,width,m=0,geo=box){const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),P=A.clone().addScaledVector(D,.5);dummy.position.copy(P);dummy.scale.set(width,D.length(),width);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());dummy.updateMatrix();const k=geo.uuid+':'+mats[m].uuid;if(!batches.has(k))batches.set(k,{geo,m:mats[m],matrices:[]});batches.get(k).matrices.push(dummy.matrix.clone())}
 // Broken industrial nave: alternating structural bays, recessed panels, service rails.
 for(const side of [-1,1])for(let z=-68;z<=44;z+=14){const x=side*31,h=22+r()*12;B(5,x,h/2,z,5,h,10);B(5,x-side*3,h*.55,z,1.3,h*.8,8);for(let y=3;y<h-2;y+=4){for(let k=0;k<18;k++){const zz=z-4.2+k*.48;B(k%3,x-side*4.02,y+.25,zz,.14,.12+r()*.7,.06);B(2,x-side*4.1,y-.55,zz,.18,.06,.36)}B(2,x-side*3.8,y,z,.45,.32,9);for(let k=-3;k<=3;k+=2)B(0,x-side*4,y+1,z+k,.5,1.3,1.4)}beam([x-side*4,1,z-5],[x-side*12,h*.78,z+4],.8,1);beam([x-side*5,h*.8,z],[x-side*13,h*.8,z],1.1,0);if(r()>.32)beam([x,h,z],[side*5,h+3,z],1.8,0);for(let k=0;k<6;k++){const xx=x-side*(4+r()*9),zz=z+(r()-.5)*10;B(2,xx,.3,zz,1+r()*3,.5,2+r()*5,0,r()*6,.12)}}
 // Gothic silhouette assembled from structural ribs, not a solid wall.
 for(let z=-57;z<=-29;z+=7){for(const side of [-1,1]){let a=[side*12,0,z];for(let k=1;k<=8;k++){const u=k/8,b=[side*12*(1-u),22*Math.sin(u*Math.PI/2)+u*4,z];beam(a,b,.8,0);beam([a[0]+side*1.4,a[1],z],[b[0]+side*1.4,b[1],z],.35,1);a=b}B(2,side*12,8,z,1.6,16,1.6);B(1,side*12,18,z,.8,6,.8)}B(0,0,28,z,1.2,7,1.2);B(1,0,32,z,3,.25,.25)}
 // Fallen trusses and exposed mechanical ribs.
 for(let i=0;i<7;i++){const x=(r()-.5)*55,z=(r()-.5)*100;if(Math.abs(x)<16)continue;const angle=r()*6.28,L=6+r()*13,dx=Math.cos(angle),dz=Math.sin(angle);for(const side of [-1,1])beam([x-side*dz*1.3,.6,z+side*dx*1.3],[x+dx*L-side*dz*1.3,2+r()*2,z+dz*L+side*dx*1.3],.55,1);for(let k=0;k<L;k+=2)beam([x+dx*k-dz*1.3,.6,z+dz*k+dx*1.3],[x+dx*(k+2)+dz*1.3,1.4,z+dz*(k+2)-dx*1.3],.3,2)}
 // Crimson root carpet: branching segmented tendrils, separate visual seed.
 for(let i=0;i<1700;i++){let x=(r()-.5)*125,z=(r()-.5)*125,y=.025+r()*.08,angle=r()*6.28;for(let k=0;k<5;k++){angle+=(r()-.5)*1.4;const d=.45+r()*1.2,nx=x+Math.cos(angle)*d,nz=z+Math.sin(angle)*d,ny=.025+r()*.12;beam([x,y,z],[nx,ny,nz],.018+r()*.045,3+(i%2),rod);x=nx;y=ny;z=nz}}
 for(let i=0;i<120;i++){const side=i%2?1:-1,z=-66+r()*110,x=side*(25+r()*3),y=3+r()*23;let a=[x,y,z];for(let k=0;k<8;k++){const b=[a[0]-side*r()*.4,a[1]-.3-r()*.6,a[2]+(r()-.5)*.8];beam(a,b,.035+r()*.05,3,rod);a=b}}
 for(const {geo,m,matrices} of batches.values()){const mesh=new T.InstancedMesh(geo,m,matrices.length);matrices.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.instanceMatrix.needsUpdate=true;scene.add(mesh)}
 return [...batches.values()].reduce((n,b)=>n+b.matrices.length,0)
}
