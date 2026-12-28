// Project committed region state without introducing scene-specific placements.
export function regionProjection(T,snapshot,terrainGeometry){
 const e=snapshot.entities.region,t=e.terrain,root=new T.Group(),g=terrainGeometry(T,t),colors=[];
 for(let [i,b] of e.biomass.entries()){let wear=1-Math.exp(-(e.circulation?.traffic[i]??0)*.35);let c=new T.Color().setRGB(.36-.18*b,.28+.24*b,.16+.05*b).lerp(new T.Color(0x987d58),wear);colors.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));let ground=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));root.add(ground);
 for(let site of e.sites)for(let n of site.structure.nodes){let mesh=new T.Mesh(new T.BoxGeometry(n.x1-n.x0,n.top-n.bottom,n.z1-n.z0),new T.MeshStandardMaterial({color:n.material==='timber'?0x785138:n.material==='infill'?0xc1ad88:n.grounded?0x77736b:0x8d806e}));mesh.position.set((n.x0+n.x1)/2,(n.bottom+n.top)/2,(n.z0+n.z1)/2);mesh.userData={site:site.id,node:n.id};root.add(mesh)}
 const water=new T.Group();water.name='water';for(const p of e.pools??[]){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.surface.flat(),3));g.computeVertexNormals();let m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x668e9b,roughness:.17,metalness:.25,side:T.DoubleSide}));m.userData={pool:p.id};water.add(m)}root.add(water);
 const stairs=new T.Group();stairs.name='entrances';for(const a of e.circulation?.access??[])for(const n of a.connection?.steps??[]){let m=new T.Mesh(new T.BoxGeometry(n.x1-n.x0,n.top-n.bottom,n.z1-n.z0),new T.MeshStandardMaterial({color:0x8d806e}));m.position.set((n.x0+n.x1)/2,(n.bottom+n.top)/2,(n.z0+n.z1)/2);stairs.add(m)}root.add(stairs);
 const flora=new T.Group();flora.name='vegetation';
 for(const v of e.vegetation??[]){let h=v.potential*Math.sqrt(e.biomass[v.cell]);if(h<.15)continue;let tree=new T.Group();tree.position.set(v.x,v.y,v.z);tree.userData={entity:v.id};let trunk=new T.Mesh(new T.CylinderGeometry(h*.025,h*.045,h*.7,7),new T.MeshStandardMaterial({color:0x66513b}));trunk.position.y=h*.35;tree.add(trunk);const leaf=new T.MeshStandardMaterial({color:0x8d773a,roughness:1});for(let k=0;k<5;k++){let angle=k*2.399963+v.cell,rad=k===0?0:h*.15;let crown=new T.Mesh(new T.IcosahedronGeometry(h*(k===0?.24:.19),1),leaf);crown.position.set(Math.cos(angle)*rad,h*(k===0?.88:.72),Math.sin(angle)*rad);tree.add(crown)}flora.add(tree)}
 root.add(flora);
 return root;
}
