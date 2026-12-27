export function surfaces(T,scene){
let s=142;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
const geo=new T.CylinderGeometry(.65,1,1,5),mats=[0x3d1019,0x721c2a,0x9c3c42].map(color=>new T.MeshStandardMaterial({color,roughness:.92})),dummy=new T.Object3D(),up=new T.Vector3(0,1,0),sets=[[],[],[]];function segment(a,b,w,k){const d=b.clone().sub(a);dummy.position.copy(a).addScaledVector(d,.5);dummy.scale.set(w,d.length(),w);dummy.quaternion.setFromUnitVectors(up,d.normalize());dummy.updateMatrix();sets[k].push(dummy.matrix.clone())}
for(let i=0;i<220;i++){const x=(r()-.5)*115,z=(r()-.5)*115;for(let j=0;j<9;j++){let a=new T.Vector3(x+(r()-.5)*2,.04,z+(r()-.5)*2),angle=r()*6.28;for(let k=0;k<9;k++){angle+=(r()-.5)*.9;const b=a.clone().add(new T.Vector3(Math.cos(angle)*(.35+r()*.5),0,Math.sin(angle)*(.35+r()*.5)));b.y=.05+Math.sin(k/9*Math.PI)*(.12+r()*.2);segment(a,b,.025+r()*.055,j%3);a=b}}}
for(let i=0;i<3;i++){const mesh=new T.InstancedMesh(geo,mats[i],sets[i].length);sets[i].forEach((m,j)=>mesh.setMatrixAt(j,m));scene.add(mesh)}
}
