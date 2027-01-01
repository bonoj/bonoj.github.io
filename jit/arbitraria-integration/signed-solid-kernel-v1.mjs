// Native/headless adaptation of Abyss Strand shell/arcana/terrain.js
// 0a56805683f5f153a08b100868c983cbace61bd3 and public Painterly adapter
// 2f1324ec5a71a289fd2b22a632362915d2cce50b: same cube indexing, six tets,
// positive-solid sign, linear edge crossings, local x/z chunks. Adapted exact
// piecewise-tetra query (not donor trilinear), Float64 parent collar and volume.
const check=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite;
export const CORNERS=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
export const TETS=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
const FACES=[[0,1,2],[0,3,1],[0,2,3],[1,3,2]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],det=(a,b,c)=>dot(a,cross(b,c)),norm=a=>Math.hypot(...a),average=a=>a[0].map((_,i)=>a.reduce((s,p)=>s+p[i],0)/a.length);
const tetVol=(a,b,c,d)=>Math.abs(det(sub(b,a),sub(c,a),sub(d,a)))/6;
const lerp=(p,q,a,b)=>{const t=Math.max(0,Math.min(1,a/(a-b)));return p.map((v,i)=>v+(q[i]-v)*t);};
function iso(p,v){
 const inside=[0,1,2,3].filter(i=>v[i]>0),outside=[0,1,2,3].filter(i=>v[i]<=0);if(!inside.length||!outside.length)return [];
 let tris=[];
 if(inside.length===1||outside.length===1){const inv=outside.length===1,A=(inv?outside:inside)[0],others=inv?inside:outside,q=others.map(i=>lerp(p[A],p[i],v[A],v[i]));tris.push(inv?[q[0],q[2],q[1]]:q);}
 else{const [a,b]=inside,[c,d]=outside,q0=lerp(p[a],p[c],v[a],v[c]),q1=lerp(p[a],p[d],v[a],v[d]),q2=lerp(p[b],p[c],v[b],v[c]),q3=lerp(p[b],p[d],v[b],v[d]);tris.push([q0,q1,q2],[q2,q1,q3]);}
 const out=sub(average(outside.map(i=>p[i])),average(inside.map(i=>p[i])));
 return tris.filter(t=>norm(cross(sub(t[1],t[0]),sub(t[2],t[0])))>1e-13).map(t=>dot(cross(sub(t[1],t[0]),sub(t[2],t[0])),out)>=0?t:[t[0],t[2],t[1]]);
}
// Exact volume of the positive *linear tetra reconstruction*. For the mixed
// wedge, clip all four original faces + the donor iso polygon, integrate
// tetra pyramids from an interior centroid. No calibrated density/mass.
function cutVolume(p,v,tris){
 const n=v.filter(x=>x>0).length;if(n===0)return 0;if(n===4)return tetVol(...p);
 const polys=[];for(const face of FACES){const a=[];for(let j=0;j<3;j++){const i=face[j],k=face[(j+1)%3],A=v[i]>0,B=v[k]>0;if(A)a.push(p[i]);if(A!==B)a.push(lerp(p[i],p[k],v[i],v[k]));}if(a.length>=3)polys.push(a);}
 for(const t of tris)polys.push(t);const verts=polys.flat();if(!verts.length)return 0;const c=average(verts);let volume=0;for(const poly of polys)for(let j=1;j<poly.length-1;j++)volume+=tetVol(c,poly[0],poly[j],poly[j+1]);return volume;
}
function bary(p,t){const a=t[0],b=sub(t[1],a),c=sub(t[2],a),d=sub(t[3],a),v=sub(p,a),D=det(b,c,d),x=det(v,c,d)/D,y=det(b,v,d)/D,z=det(b,c,v)/D;return [1-x-y-z,x,y,z];}
function dimensions(min,max,s){return max.map((v,i)=>{const d=(v-min[i])/s;check(Math.abs(d-Math.round(d))<1e-8&&d>=1&&d<=256,'bounded aligned field dimension');return Math.round(d)+1;});}
const pointKey=p=>p.map(v=>Math.round(v*1e8)).join(',');
export function topologyReport(positions,bounds=null){
 const edges=new Map();let degenerate=0,verticalFaces=0,undersideFaces=0,upwardFaces=0,meshSignedVolume=0;
 for(let i=0;i<positions.length;i+=9){const t=Array.from({length:3},(_,k)=>positions.slice(i+k*3,i+k*3+3)),n=cross(sub(t[1],t[0]),sub(t[2],t[0])),len=norm(n);if(len<1e-13){degenerate++;continue;}const ny=n[1]/len;if(Math.abs(ny)<1e-6)verticalFaces++;if(ny<-.25)undersideFaces++;if(ny>.25)upwardFaces++;meshSignedVolume+=dot(t[0],cross(t[1],t[2]))/6;
  for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],ka=pointKey(a),kb=pointKey(b),key=[ka,kb].sort().join('|');if(ka===kb)continue;const e=edges.get(key)??{count:0,direction:0,a,b};e.count++;e.direction+=ka<kb?1:-1;edges.set(key,e);}
 }
 let boundary=0,internalBoundary=0,nonManifold=0,orientationMismatch=0;const boundaryEdges=[];
 for(const e of edges.values()){if(e.count===1){boundary++;boundaryEdges.push([e.a,e.b]);if(!bounds||![0,2].some(k=>[bounds.min[k],bounds.max[k]].some(v=>Math.abs(e.a[k]-v)<1e-7&&Math.abs(e.b[k]-v)<1e-7)))internalBoundary++;}else if(e.count!==2)nonManifold++;else if(e.direction!==0)orientationMismatch++;}
 return {triangles:positions.length/9,edges:edges.size,degenerate,verticalFaces,undersideFaces,upwardFaces,meshSignedVolume,boundary,internalBoundary,nonManifold,orientationMismatch,boundaryEdges};
}
export function createSignedSolid({min,max,spacing,core=null,sampleField,chunkSize=10}){
 check([min,max].every(a=>Array.isArray(a)&&a.length===3&&a.every(finite))&&finite(spacing)&&spacing>0&&typeof sampleField==='function'&&Number.isSafeInteger(chunkSize)&&chunkSize>0,'bounded signed field');const dims=dimensions(min,max,spacing),[nx,ny,nz]=dims,count=nx*ny*nz;check(count<=2500000,'bounded signed node budget');
 const field=new Float64Array(count),idx=(x,y,z)=>x+nx*(y+ny*z),pt=(x,y,z)=>[min[0]+x*spacing,min[1]+y*spacing,min[2]+z*spacing];
 const bound=core??{min:min.slice(),max:max.slice()};check(bound.min[1]===min[1]&&bound.max[1]===max[1],'vertical band');
 const lo=bound.min.map((v,i)=>Math.round((v-min[i])/spacing)),hi=bound.max.map((v,i)=>Math.round((v-min[i])/spacing));check(lo.every((v,i)=>v>=0&&hi[i]<=dims[i]-1&&hi[i]>v&&Math.abs(min[i]+v*spacing-bound.min[i])<1e-8&&Math.abs(min[i]+hi[i]*spacing-bound.max[i])<1e-8),'core lattice');
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const p=pt(x,y,z),v=sampleField(...p);check(finite(v),'nonfinite signed field');field[idx(x,y,z)]=v;}
 const chunks=new Map();for(let z=lo[2],cz=0;z<hi[2];z+=chunkSize,cz++)for(let x=lo[0],cx=0;x<hi[0];x+=chunkSize,cx++){const id=cx+':'+cz;chunks.set(id,{id,cx,cz,x0:x,x1:Math.min(hi[0],x+chunkSize),z0:z,z1:Math.min(hi[2],z+chunkSize),positions:[],volume:0,cellCount:0});}
 const cubeVolume=spacing**3;
 function extractChunk(c){
  let volume=0,cells=0,mixed=0;const pos=[];
  for(let z=c.z0;z<c.z1;z++)for(let y=lo[1];y<hi[1];y++)for(let x=c.x0;x<c.x1;x++){
   cells++;const v=CORNERS.map(q=>field[idx(x+q[0],y+q[1],z+q[2])]),positive=v.filter(s=>s>0).length;
   if(positive===8){volume+=cubeVolume;continue;}if(positive===0)continue;mixed++;
   const p=CORNERS.map(q=>pt(x+q[0],y+q[1],z+q[2]));for(const t of TETS){const a=t.map(i=>p[i]),b=t.map(i=>v[i]),triangles=iso(a,b);volume+=cutVolume(a,b,triangles);for(const q of triangles)pos.push(...q[0],...q[1],...q[2]);}
  }
  return {...c,positions:pos,volume,cellCount:cells,mixed,triangles:pos.length/9};
 }
 let revision=0,receipt=null;const edits=new Set(),history=[];
 function rebuild(ids){let rebuilt=0;for(const id of ids){const c=extractChunk(chunks.get(id));chunks.set(id,c);rebuilt+=c.cellCount;}return {dirtyChunks:ids.length,dirtyIds:ids.slice(),rebuiltCells:rebuilt,totalChunks:chunks.size};}
 const initialRebuild=rebuild([...chunks.keys()]),volume=()=>[...chunks.values()].reduce((a,c)=>a+c.volume,0);
 const initialVolume=volume(),initial=()=>({volumeM3:initialVolume,rebuild:initialRebuild,gridNodes:count,coreCells:(hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2]),positiveSolid:true});
 const incore=(x,y,z)=>[x,y,z].every((v,i)=>finite(v)&&v>=bound.min[i]-1e-9&&v<=bound.max[i]+1e-9);
 function sample(x,y,z,{collar=false}={}){
  if(!collar&&!incore(x,y,z))return null;const p=[x,y,z].map((v,i)=>(v-min[i])/spacing);if(p.some((v,i)=>v<-1e-9||v>dims[i]-1+1e-9))return null;
  const k=p.map((v,i)=>Math.min(dims[i]-2,Math.max(0,Math.floor(v)))),f=p.map((v,i)=>Math.max(0,Math.min(1,v-k[i]))),vs=CORNERS.map(q=>field[idx(k[0]+q[0],k[1]+q[1],k[2]+q[2])]);for(const t of TETS){const a=bary(f,t.map(i=>CORNERS[i]));if(a.every(v=>v>=-1e-9))return a.reduce((s,w,i)=>s+w*vs[t[i]],0);}throw Error('tetra query uncovered');
 }
 function vertical(x,z){
  if(!incore(x,bound.min[1],z))return {supported:false,reason:'outside bounded solid patch'};
  const fX=(x-min[0])/spacing,fZ=(z-min[2])/spacing,fx=fX-Math.floor(fX),fz=fZ-Math.floor(fZ),ys=[];
  // Kuhn split changes vertical interpolation at local frac(x) / frac(z).
  for(let y=lo[1];y<hi[1];y++){const a=min[1]+y*spacing;ys.push(a);for(const k of [fx,fz])if(k>1e-10&&k<1-1e-10)ys.push(a+k*spacing);}ys.push(bound.max[1]);ys.sort((a,b)=>a-b);
  const knots=ys.filter((v,i)=>i===0||v-ys[i-1]>1e-9),roots=[];
  for(let i=1;i<knots.length;i++){const a=knots[i-1],b=knots[i],A=sample(x,a,z),B=sample(x,b,z);if(Math.abs(A)<1e-10)roots.push(a);if((A>0)!==(B>0)&&A!==B)roots.push(a+(b-a)*A/(A-B));if(i===knots.length-1&&Math.abs(B)<1e-10)roots.push(b);}
  const unique=roots.sort((a,b)=>a-b).filter((v,i,a)=>i===0||v-a[i-1]>1e-7),cuts=[bound.min[1],...unique,bound.max[1]],intervals=[];
  for(let i=1;i<cuts.length;i++)if(cuts[i]-cuts[i-1]>1e-8){const p=sample(x,(cuts[i]+cuts[i-1])/2,z);intervals.push({from:cuts[i-1],to:cuts[i],occupancy:p>0?'modeled-solid':'modeled-void'});}
  return {supported:true,intersectionsM:unique,intervals,surfaceOnlySupported:unique.length===1,highestSurfaceM:unique.at(-1)??null,belowBand:'unknown',aboveBand:'unknown',qualification:'same positive-linear-tetra surface as mesh; multi-valued does not authorize navigation'};
 }
 function applyVoid({id,expectedRevision,shape,bounds}){
  check(typeof id==='string'&&id.length>0&&!edits.has(id)&&expectedRevision===revision&&typeof shape==='function','stale or duplicate occupancy edit');
  check(bounds.min.every((v,i)=>v>=bound.min[i]+(i===1?spacing:2*spacing))&&bounds.max.every((v,i)=>v<=bound.max[i]-(i===1?spacing:2*spacing)),'edit crosses qualified collar or vertical band');
  const before=volume(),changed=[],dirty=new Set(),limit=spacing*1.5;let positiveNodesRemoved=0,minDelta=0;
  const L=bounds.min.map((v,i)=>Math.max(lo[i],Math.floor((v-min[i]-limit)/spacing))),R=bounds.max.map((v,i)=>Math.min(hi[i],Math.ceil((v-min[i]+limit)/spacing)));
  for(let z=L[2];z<=R[2];z++)for(let y=L[1];y<=R[1];y++)for(let x=L[0];x<=R[0];x++){
   const p=pt(x,y,z),a=shape(...p);check(finite(a),'invalid void operand');if(a< -limit)continue;const k=idx(x,y,z),old=field[k],v=Math.min(old,-a);if(v===old)continue;
   check(x>lo[0]&&x<hi[0]&&z>lo[2]&&z<hi[2]&&y>lo[1]&&y<hi[1],'occupancy edit crossed fixed boundary');if(old>0&&v<=0)positiveNodesRemoved++;minDelta=Math.min(minDelta,v-old);changed.push([k,old,v]);
   for(const c of chunks.values())if(x>=c.x0&&x<=c.x1&&z>=c.z0&&z<=c.z1)dirty.add(c.id);
  }
  for(const [k,_,v] of changed)field[k]=v;const ids=[...dirty].sort();let rebuildInfo,after,removed;try{rebuildInfo=rebuild(ids);after=volume();removed=before-after;check(removed>=-1e-8,'void operation added modeled volume');}catch(e){for(const [k,old] of changed)field[k]=old;rebuild(ids);throw e;}
  edits.add(id);revision++;receipt={id,revision,changedNodes:changed.length,positiveNodesRemoved,reportedNodeCountIsNotVolume:true,volumeBeforeM3:before,volumeAfterM3:after,removedModeledGeometryM3:removed,materialStockDebitedM3:0,extractionAuthorized:false,minFieldDelta:minDelta,...rebuildInfo};history.push(receipt);return receipt;
 }
 return {min,max,spacing,dims,core:bound,field,initial,volume,chunks,sample,vertical,applyVoid,revision:()=>revision,history:()=>history.slice(),geometry:()=>[...chunks.values()].flatMap(c=>c.positions),topology:()=>topologyReport([...chunks.values()].flatMap(c=>c.positions),bound)};
}
