// L01e render-only topology admission. Canonical donor positions, face order,
// history and manual baseline are not mutated. A closed convex primitive uses
// outward-facing geometry and native back-side depth; an open face/ring/pipe
// remains two-sided. Mixed batches are partitioned into at most two draw groups.
const signedTriple=(a,b,c)=>a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
export function componentTopology(part){
 if(part.operator==='beam')return 1; // donor beam builds right-handed u,v,d
 if(part.operator==='prism'){const d=signedTriple(...part.args.slice(1,4));return Math.abs(d)>1e-10?Math.sign(d):0;}
 return 0; // explicit face and one-ended pipe are not closed
}
export function makeTopologyVariant(T,source,classify){
 const pos=source.attributes.position,n=source.attributes.normal,src=source.index,count=src?.count??pos.count,at=i=>src?src.getX(i):i;
 let open=0,closed=0,reversed=0;const kinds=new Int8Array(count/3);
 for(let i=0;i<count;i+=3){const k=classify(at(i));kinds[i/3]=k;if(k){closed+=3;if(k<0)reversed+=3;}else open+=3;}
 if(!closed)return {geometry:source,open:open/3,closed:0,reversed:0};
 const index=pos.count>65535?new Uint32Array(count):new Uint16Array(count),normals=reversed?new Float32Array(n.array):null,flipped=reversed?new Uint8Array(pos.count):null;
 let a=0,b=open;
 for(let i=0;i<count;i+=3){const k=kinds[i/3],u=at(i),v=at(i+1),w=at(i+2),j=k?b:a;if(k)b+=3;else a+=3;index[j]=u;index[j+1]=k<0?w:v;index[j+2]=k<0?v:w;if(k<0)for(const x of [u,v,w])if(!flipped[x]){flipped[x]=1;for(let l=0;l<3;l++)normals[x*3+l]=-normals[x*3+l];}}
 const g=new T.BufferGeometry();for(const [name,attr]of Object.entries(source.attributes))g.setAttribute(name,name==='normal'&&normals?new T.BufferAttribute(normals,3):attr);
 g.setIndex(new T.BufferAttribute(index,1));if(open)g.addGroup(0,open,0);g.addGroup(open,closed,1);
 g.boundingBox=source.boundingBox;g.boundingSphere=source.boundingSphere;return {geometry:g,open:open/3,closed:closed/3,reversed:reversed/3};
}
export function createShadowTopology(T){
 const records=new Map(),replicas=new WeakMap();let enabled=false;
 const shadowReplica=base=>{let m=replicas.get(base);if(!m){m=base.clone();m.shadowSide=T.BackSide;m.userData={...base.userData,topologyReplica:true};m.onBeforeCompile=(s,r)=>base.onBeforeCompile(s,r);m.customProgramCacheKey=()=>base.customProgramCacheKey();replicas.set(base,m);}return m;};
 function apply(r){const b=r.base;if(!enabled||b.transparent||!b.depthWrite){r.mesh.geometry=r.source;r.mesh.material=b;return;}r.variant??=makeTopologyVariant(T,r.source,r.classify);if(!r.variant.closed){r.mesh.geometry=r.source;r.mesh.material=b;return;}r.mesh.geometry=r.variant.geometry;r.mesh.material=[b,shadowReplica(b)];}
 function add(mesh,classify){const r={mesh,source:mesh.geometry,base:mesh.material,classify,variant:null};records.set(mesh,r);if(enabled)apply(r);}
 function setBase(mesh,base){const r=records.get(mesh);if(!r){mesh.material=base;return;}r.base=base;apply(r);}
 function setEnabled(value){enabled=value;for(const r of records.values())apply(r);return receipt();}
 function receipt(){const result={enabled,meshes:records.size,closed:0,open:0,reversed:0,partitioned:0};for(const r of records.values())if(r.variant){result.closed+=r.variant.closed;result.open+=r.variant.open;result.reversed+=r.variant.reversed;if(r.variant.closed)result.partitioned++;}return result;}
 function clear(){for(const r of records.values()){r.mesh.geometry=r.source;r.mesh.material=r.base;if(r.variant?.geometry!==r.source)r.variant?.geometry.dispose();}records.clear();}
 return {add,setBase,setEnabled,receipt,clear};
}
