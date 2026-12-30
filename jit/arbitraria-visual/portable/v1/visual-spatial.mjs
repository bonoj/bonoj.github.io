// L04: deterministic partition of one world-size plant batch by actual plant
// root, never geometry decimation. Every tile references the same global
// immutable vertex attributes, and all original oriented triangles are retained.
// Both original and corrected shadow-topology layouts have exact index receipts.
export function partitionPlantGeometry(T,source,tileSize=48){
 const frame=source.attributes.plantFrame,pos=source.attributes.position,src=source.index,count=src?.count??pos.count,at=i=>src?src.getX(i):i;
 if(!frame||count%3)throw Error('invalid vegetation partition source');
 const buckets=new Map(),groups=source.groups.length?source.groups:[{start:0,count,materialIndex:0}];
 for(const g of groups)for(let i=g.start;i<g.start+g.count;i+=3){
  const u=at(i),x=Math.floor(frame.getX(u)*.01/tileSize),z=Math.floor(frame.getZ(u)*.01/tileSize),key=x+','+z;
  let b=buckets.get(key);if(!b){b={key,x,z,groups:new Map(),bounds:new T.Box3()};buckets.set(key,b);}
  let part=b.groups.get(g.materialIndex);if(!part){part={indices:[],slots:[]};b.groups.set(g.materialIndex,part);}
  part.slots.push(i);for(let j=0;j<3;j++){const k=at(i+j);part.indices.push(k);b.bounds.min.x=Math.min(b.bounds.min.x,pos.getX(k));b.bounds.min.y=Math.min(b.bounds.min.y,pos.getY(k));b.bounds.min.z=Math.min(b.bounds.min.z,pos.getZ(k));b.bounds.max.x=Math.max(b.bounds.max.x,pos.getX(k));b.bounds.max.y=Math.max(b.bounds.max.y,pos.getY(k));b.bounds.max.z=Math.max(b.bounds.max.z,pos.getZ(k));}
 }
 let total=0,maxTile=0,hash=2166136261;const rebuilt=new Uint32Array(count),seen=new Uint8Array(count/3),tiles=[];
 for(const b of [...buckets.values()].sort((a,b)=>a.z-b.z||a.x-b.x)){
  const entries=[...b.groups.entries()].sort((a,b)=>a[0]-b[0]),length=entries.reduce((s,[,p])=>s+p.indices.length,0),ind=pos.count>65535?new Uint32Array(length):new Uint16Array(length),geo=new T.BufferGeometry();
  for(const [name,attr]of Object.entries(source.attributes))geo.setAttribute(name,attr);
  let offset=0;for(const [material,p]of entries){ind.set(p.indices,offset);if(source.groups.length)geo.addGroup(offset,p.indices.length,material);offset+=p.indices.length;
   for(let j=0;j<p.slots.length;j++){const i=p.slots[j];if(seen[i/3]++)throw Error('duplicate vegetation triangle');rebuilt.set(p.indices.slice(j*3,j*3+3),i);}
  }
  geo.setIndex(new T.BufferAttribute(ind,1));geo.boundingBox=b.bounds;geo.boundingSphere=b.bounds.getBoundingSphere(new T.Sphere());total+=length;maxTile=Math.max(maxTile,length/3);tiles.push({key:b.key,geometry:geo});
 }
 if(total!==count||seen.some(v=>v!==1))throw Error('vegetation partition coverage');
 for(let i=0;i<count;i++){if(rebuilt[i]!==at(i))throw Error('vegetation index permutation mismatch');hash=Math.imul(hash^rebuilt[i],16777619)>>>0;}
 return {tiles,receipt:{tileSize,tiles:tiles.length,triangles:count/3,maxTileTriangles:maxTile,exactOrientedIndexPermutation:true,sourceIndexFNV32:hash.toString(16).padStart(8,'0'),sharesAllVertexAttributes:tiles.every(t=>Object.entries(source.attributes).every(([k,v])=>t.geometry.attributes[k]===v))}};
}
export function createPlantSpatialPartition(T,mesh,parent,tileSize=48){
 const root=new T.Group();root.name='vegetation-spatial-partition';root.visible=false;parent.add(root);
 const layouts=new Map(),objects=new Map();let active=false,current=null;
 function sync(){
  const geometry=mesh.geometry;let layout=layouts.get(geometry);if(!layout){layout=partitionPlantGeometry(T,geometry,tileSize);layouts.set(geometry,layout);}
  for(const tile of layout.tiles){let o=objects.get(tile.key);if(!o){o=new T.Mesh(tile.geometry,mesh.material);o.name='vegetation-tile';root.add(o);objects.set(tile.key,o);}o.geometry=tile.geometry;o.material=mesh.material;o.castShadow=mesh.castShadow;o.receiveShadow=mesh.receiveShadow;}
  current=layout.receipt;return receipt();
 }
 function receipt(){return {...current,active};}
 function setEnabled(v){active=v;sync();root.visible=v;mesh.visible=!v;return receipt();}
 function members(){return [...objects.values()];}
 function dispose(){for(const layout of layouts.values())for(const t of layout.tiles)t.geometry.dispose();root.removeFromParent();layouts.clear();objects.clear();mesh.visible=true;}
 sync();return {setEnabled,sync,receipt,members,dispose};
}
