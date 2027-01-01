// TS03: conforming, locally refined projection of the existing native source.
// Discrete histories: each coarse triangle cell's signed geometric integral is
// preserved. No finer material ledger is invented. Analytic sources may provide
// separately verified references, with exact native anchors and no volume claim.
const finite=Number.isFinite,check=(v,m)=>{if(!v)throw Error(m)},clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const levelFor=e=>e>2?16:e>.8?8:e>.24?4:e>.12?2:1;
const key2=(u,v)=>u+','+v;
function bary(p,a,b,c){
 const det=(b.v-c.v)*(a.u-c.u)+(c.u-b.u)*(a.v-c.v),x=((b.v-c.v)*(p.u-c.u)+(c.u-b.u)*(p.v-c.v))/det,y=((c.v-a.v)*(p.u-c.u)+(a.u-c.u)*(p.v-c.v))/det;return [x,y,1-x-y];
}
export function createMesoSurface(frame,{reference=null,previous=null,chunkCells=10}={}){
 const n=frame.size,s=frame.spacing,N=n-1,half=N*s/2,h=frame.heights;
 check(Number.isInteger(n)&&n>=2&&finite(s)&&s>0&&Array.isArray(h)&&h.length===n*n&&h.every(finite),'meso source');
 if(previous)check(previous.size===n&&previous.spacing===s,'meso grid changed');
 const at=(x,z)=>z*N+x,info=Array(N*N),byId=(x,z)=>x>=0&&x<N&&z>=0&&z<N?info[at(x,z)]:null;
 function corners(i,j){const a=j*n+i;return [h[a],h[a+1],h[a+n],h[a+n+1]];}
 const bil=(v,u,w)=>(1-w)*((1-u)*v[0]+u*v[1])+w*((1-u)*v[2]+u*v[3]);
 const tri=(v,u,w)=>u+w<=1?v[0]*(1-u-w)+v[1]*u+v[2]*w:v[1]*(1-w)+v[2]*(1-u)+v[3]*(u+w-1);
 function targetAt(cell,u,v){
  if(!reference)return bil(cell.c,u,v);
  const x=(cell.i+u)*s-half,z=(cell.j+v)*s-half;
  return reference.sample(x,z)+bil(cell.residual,u,v);
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const c=corners(i,j),x=i*s-half,z=j*s-half,residual=reference?c.map((h,k)=>h-reference.sample(x+(k%2)*s,z+Math.floor(k/2)*s)):null;
  const cell={i,j,c,residual,level:1,metric:0,refKey:reference?.cellKey(i,j,x,z,s)??null};
  if(reference){for(const u of [.25,.5,.75])for(const v of [.25,.5,.75])cell.metric=Math.max(cell.metric,Math.abs(targetAt(cell,u,v)-tri(c,u,v)));}else cell.metric=Math.abs(c[0]+c[3]-c[1]-c[2])/4;
  cell.level=Math.max(levelFor(cell.metric),reference?.minimumLevel?.(i,j,x,z,s)??1);check([1,2,4,8,16].includes(cell.level),'admitted resolution level');info[at(i,j)]=cell;
 }
 const chunks=new Map(),cells=[],changedCells=[],dirtyChunks=new Set(),chunkN=Math.ceil(N/chunkCells);let refined=0,transitions=0,maxResidual=0,oldVolume=0,newVolume=0,boundedFallbacks=0,triangles=0,vertices=0;
 function build(cell,edge){
  const {i,j,c,level:d}=cell,verts=[],indices=[],subs=Array(d*d),lookup=new Map(),weights=[],area=s*s,oldMean=(c[0]+c[3]+2*c[1]+2*c[2])/6;
  const unit=(u,v)=>{const k=key2(u,v);if(lookup.has(k))return lookup.get(k);let y=targetAt(cell,u,v);
   // Existing coarse edge anchors are exact. A known reference may refine
   // edges only with matching adjacent subdivisions; discrete edges stay linear.
   if((u===0||u===1)&&(v===0||v===1))y=c[v*2+u];
   const idx=verts.length;lookup.set(k,idx);verts.push({u,v,x:(i+u)*s-half,z:(j+v)*s-half,y});weights.push(0);return idx;};
  function face(a,b,c,sub){const A=verts[a],B=verts[b],C=verts[c],w=Math.abs((B.u-A.u)*(C.v-A.v)-(B.v-A.v)*(C.u-A.u))/6;check(w>0,'degenerate meso triangle');weights[a]+=w;weights[b]+=w;weights[c]+=w;const idx=indices.length;indices.push(a,b,c);sub.push(idx);}
  if(d===1&&edge.every(x=>x===1)){const a=unit(0,0),b=unit(1,0),c=unit(0,1),d0=unit(1,1),sub=[];face(a,c,b,sub);face(c,d0,b,sub);subs[0]=sub;}
  else for(let v=0;v<d;v++)for(let u=0;u<d;u++){
   const U=u/d,V=v/d,U1=(u+1)/d,V1=(v+1)/d,centre=unit((U+U1)/2,(V+V1)/2),boundary=[],sub=[];
   // Clockwise in x/z gives upward-facing triangles. Coarse-edge resolution
   // is the maximum of both incident cells, including transition fans.
   const side=(a,b,k)=>{for(let j=0;j<k;j++)boundary.push(unit(a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k));};
   side([U,V],[U,V1],u===0?edge[0]/d:1);
   side([U,V1],[U1,V1],v===d-1?edge[1]/d:1);
   side([U1,V1],[U1,V],u===d-1?edge[2]/d:1);
   side([U1,V],[U,V],v===0?edge[3]/d:1);
   for(let k=0;k<boundary.length;k++)face(centre,boundary[k],boundary[(k+1)%boundary.length],sub);subs[v*d+u]=sub;
  }
  // Integrals are signed relative to an origin to avoid cancellation; weights
  // sum to one per cell. Fix all coarse boundary nodes, solve a bounded
  // conservative interior correction toward the original triangular integral.
  let residual=0,fallback=false;
  if(!reference&&verts.length>4){
   const lo=Math.min(...c),hi=Math.max(...c),base=c[0],desired=oldMean-base;
   const original=verts.map(p=>p.y),bump=verts.map(p=>Math.min(1,4*Math.min(p.u,1-p.u,p.v,1-p.v)));
   const mean=lambda=>verts.reduce((sum,p,k)=>sum+weights[k]*(clamp(original[k]+lambda*bump[k],lo,hi)-base),0);
   let l=-4*(hi-lo),r=-l,goal=desired;
   if(mean(l)>goal+1e-10||mean(r)<goal-1e-10){fallback=true;for(const p of verts)p.y=tri(c,p.u,p.v);}
   else{
    for(let k=0;k<45;k++){const mid=(l+r)/2;if(mean(mid)<goal)l=mid;else r=mid;}
    const m=(l+r)/2;for(let k=0;k<verts.length;k++)verts[k].y=clamp(original[k]+m*bump[k],lo,hi);
    let delta=goal-verts.reduce((sum,p,k)=>sum+weights[k]*(p.y-base),0);
    for(let k=0;k<verts.length&&Math.abs(delta)>1e-14;k++)if(bump[k]>0&&weights[k]>0){const p=verts[k],next=p.y+delta/weights[k];if(next>=lo&&next<=hi){p.y=next;delta=0;}}
   }
  }
  const integral=area*verts.reduce((a,p,k)=>a+weights[k]*p.y,0),oldIntegral=oldMean*area;
  residual=integral-oldIntegral;if(!reference)check(Math.abs(residual)<1e-7,'meso discrete cell volume residual');
  return {verts,indices,subs,level:d,edge,oldIntegral,integral,residual,fallback,cell:[i,j]};
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const cell=info[at(i,j)],d=cell.level,edge=[byId(i-1,j),byId(i,j+1),byId(i+1,j),byId(i,j-1)].map(v=>Math.max(d,v?.level??1));
  if(d>1)refined++;else if(edge.some(x=>x>1))transitions++;
  const signature=JSON.stringify([cell.c,d,edge,cell.refKey]);let mesh=previous?.cells[at(i,j)];
  if(!mesh||mesh.signature!==signature){mesh=build(cell,edge);mesh.signature=signature;changedCells.push(at(i,j));for(let z=Math.max(0,j-1);z<=Math.min(N-1,j+1);z++)for(let x=Math.max(0,i-1);x<=Math.min(N-1,i+1);x++)dirtyChunks.add(Math.floor(z/chunkCells)*chunkN+Math.floor(x/chunkCells));}
  cells.push(mesh);
  const chunk=Math.floor(j/chunkCells)*chunkN+Math.floor(i/chunkCells);if(!chunks.has(chunk))chunks.set(chunk,[]);chunks.get(chunk).push(at(i,j));
  oldVolume+=mesh.oldIntegral;newVolume+=mesh.integral;maxResidual=Math.max(maxResidual,Math.abs(mesh.residual));if(mesh.fallback)boundedFallbacks++;triangles+=mesh.indices.length/3;vertices+=mesh.verts.length;
 }
 function sample(x,z){
  if(![x,z].every(finite)||x<-half-1e-9||x>half+1e-9||z<-half-1e-9||z>half+1e-9)return null;
  const u=clamp((x+half)/s,0,N),v=clamp((z+half)/s,0,N),i=Math.min(N-1,Math.floor(u)),j=Math.min(N-1,Math.floor(v)),p={u:u-i,v:v-j},m=cells[at(i,j)],d=m.level,k=Math.min(d-1,Math.floor(p.u*d)),l=Math.min(d-1,Math.floor(p.v*d));
  for(const a of m.subs[l*d+k]){const v=m.indices.slice(a,a+3).map(k=>m.verts[k]),w=bary(p,...v);if(w.every(x=>x>=-1e-9))return w.reduce((sum,x,k)=>sum+x*v[k].y,0);}
  throw Error('meso sample uncovered');
 }
 return {size:n,spacing:s,half,chunkCells,chunkN,cells,chunks,changedCells,dirtyChunks:[...dirtyChunks].sort((a,b)=>a-b),sample,report:{sourceNodes:n*n,refinedCells:refined,transitionCells:transitions,totalCells:N*N,triangles,cellVertexRefs:vertices,changedCells:changedCells.length,dirtyChunks:dirtyChunks.size,totalChunks:chunkN*chunkN,maxCellVolumeResidualM3:maxResidual,globalIntegralDeltaM3:newVolume-oldVolume,boundedFallbacks,reference:reference?'qualified analytic model with exact recorded anchors; volume not inferred':'discrete conservative reconstruction; old per-cell triangle integral, range and boundary preserved; no subgrid geological oracle'}};
}
export function createGeologicalMeso(region,previous=null){
 // An explicitly native worker-projected packet is a read-only representation
 // of the completed discrete region, not a second geological mutation owner.
 if(!region.geology){
  const p=region.projectionSource;
  check(p?.schema===1&&p.owner==='native-resolved-landscape-worker'&&p.representation==='discrete-conservative'&&p.region===region.region&&p.epoch===region.epoch&&typeof p.canonicalSHA==='string'&&region.resolvedWater?.epoch===region.epoch,'unqualified worker region packet');
  return createMesoSurface(region.frame,{reference:null,previous});
 }
 const survey=region.geology.featureSurvey(),d=survey.describe(),analytic=d.initialPrior.representation==='verified-analytic-model'&&d.features.every(f=>['analytic-component','no-displacement'].includes(f.representation));
 let reference=null;if(analytic){const shapes=d.features.filter(x=>x.representation==='analytic-component'),state=region.geology.snapshot();
  reference={sample:(x,z)=>Math.round((Math.round(survey.query({x,z}).initialModelReferenceM*1e6)/1e6+shapes.reduce((sum,f)=>sum+(survey.featureSample({id:f.id,x,z}).deltaM??0),0))*1e6)/1e6,cellKey:(i,j,x,z,s)=>'prior:'+d.initialPrior.seed+':'+shapes.filter(f=>Math.hypot(x+s/2-f.support.x,z+s/2-f.support.z)<f.support.radiusM+s).map(f=>{const k=state.entities[f.id].data;return JSON.stringify([f.id,k.kind,k.x,k.z,k.radius,k.amplitude,k.angle]);}).join('|')};
 }
 const result=createMesoSurface(region.frame,{reference,previous});return result;
}
