// Project committed region state without introducing scene-specific placements.
export function regionProjection(T,snapshot,terrainGeometry){
 const e=snapshot.entities.region,t=e.terrain,root=new T.Group(),g=terrainGeometry(T,t),colors=[];
 for(let b of e.biomass){let c=new T.Color().setRGB(.36-.18*b,.28+.24*b,.16+.05*b);colors.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));let ground=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));root.add(ground);
 for(let site of e.sites)for(let n of site.structure.nodes){let mesh=new T.Mesh(new T.BoxGeometry(n.x1-n.x0,n.top-n.bottom,n.z1-n.z0),new T.MeshStandardMaterial({color:n.material==='timber'?0x785138:n.grounded?0x77736b:0x8d806e}));mesh.position.set((n.x0+n.x1)/2,(n.bottom+n.top)/2,(n.z0+n.z1)/2);mesh.userData={site:site.id,node:n.id};root.add(mesh)}
 return root;
}
