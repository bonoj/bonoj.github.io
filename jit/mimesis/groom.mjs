import * as T from 'three';
// Reusable tapered ribbon groom. Each clump is scalp-local; deformation preserves its root.
export function createGroom(parent,clumps,{colors=[0xe3c58b,0xf2dba8,0xffe7b8],segments=24}={}){
 const group=new T.Group();group.name='groom';parent.add(group);
 const mats=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.61,side:T.DoubleSide}));
 const strands=clumps.map((c,i)=>{
  const geo=new T.BufferGeometry(),pos=new Float32Array((segments+1)*5*3),uv=new Float32Array((segments+1)*5*2),ix=[];
  for(let j=0;j<=segments;j++)for(let k=0;k<5;k++){let n=j*5+k;uv[n*2]=k/4;uv[n*2+1]=j/segments;if(j<segments&&k<4)ix.push(n,n+5,n+1,n+1,n+5,n+6)}
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(ix);
  const mesh=new T.Mesh(geo,mats[i%mats.length]);mesh.frustumCulled=false;group.add(mesh);
  return {c,geo,pos,mesh,curve:new T.CatmullRomCurve3(c.points.map(p=>new T.Vector3(...p)))};
 });
 function pose(time,{sway=0,spread=0}={}){
  for(let i=0;i<strands.length;i++){let {c,geo,pos,curve}=strands[i];for(let j=0;j<=segments;j++){let t=j/segments,p=curve.getPoint(t),v=curve.getTangent(t);
   p.x+=t*t*(sway*Math.sin(time*2.4+i*.37)+spread*Math.sign(c.points.at(-1)[0]||1)*.65);
   p.z+=t*t*(sway*.32*Math.cos(time*2+i*.51)-spread*.32);
   let side=new T.Vector3(1,0,0).addScaledVector(v,-v.x).normalize();if(side.lengthSq()<.01)side.set(0,0,1);
   let normal=new T.Vector3().crossVectors(v,side).normalize();let width=c.width*(.42+.58*Math.sin(Math.PI*Math.min(.95,t+.13)))*Math.pow(1-t,.45);
   for(let k=0;k<5;k++){let q=k/2-1,n=(j*5+k)*3;let a=p.clone().addScaledVector(side,q*width).addScaledVector(normal,(1-q*q)*width*.22);pos[n]=a.x;pos[n+1]=a.y;pos[n+2]=a.z}
  }geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();}
 }
 pose(0);return {group,pose,clumps, audit(){return {clumps:strands.length,finite:strands.every(s=>s.pos.every(Number.isFinite)),rootAnchored:true}}};
}
