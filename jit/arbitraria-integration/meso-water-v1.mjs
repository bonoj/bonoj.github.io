// TS04: one finite water stock per resolved *coarse compartment*.
// Actual meso triangles define storage/flat free-surface and shared sill heights.
// Regional abstract relaxation, not predictive shallow-water momentum.
const check=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function triangleCapacity(a,b,c,area,L){
 const [lo,mid,hi]=[a,b,c].sort((x,y)=>x-y),mean=(lo+mid+hi)/3;
 if(L<=lo)return {volume:0,area:0};
 if(L>=hi)return {volume:area*(L-mean),area};
 if(L<=mid){const d=L-lo,k=area*d*d/((mid-lo)*(hi-lo));return {volume:k*d/3,area:k};}
 const d=hi-L,k=area*d*d/((hi-lo)*(hi-mid));return {volume:Math.max(0,area*(L-mean)+k*d/3),area:area-k};
}
export function cellCapacity(mesh,cellId){
 const m=mesh.cells[cellId],triangles=[];let min=Infinity,max=-Infinity,total=0,mean=0;
 for(let k=0;k<m.indices.length;k+=3){
  const [a,b,c]=m.indices.slice(k,k+3).map(i=>m.verts[i]),area=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;
  const h=[a.y,b.y,c.y].sort((a,b)=>a-b);check(area>0,'hydraulic triangle area');
  triangles.push({h,area,mean:(h[0]+h[1]+h[2])/3});min=Math.min(min,h[0]);max=Math.max(max,h[2]);total+=area;mean+=area*(h[0]+h[1]+h[2])/3;
 }
 check(Math.abs(total-mesh.spacing**2)<1e-8,'hydraulic cell area');
 const area=total,meanBed=mean/area;
 function at(L){let volume=0,wetArea=0;for(const t of triangles){const [lo,mid,hi]=t.h;
  if(L<=lo)continue;if(L>=hi){volume+=t.area*(L-t.mean);wetArea+=t.area;continue;}
  if(L<=mid){const d=L-lo,k=t.area*d*d/((mid-lo)*(hi-lo));volume+=k*d/3;wetArea+=k;}
  else{const d=hi-L,k=t.area*d*d/((hi-lo)*(hi-mid));volume+=Math.max(0,t.area*(L-t.mean)+k*d/3);wetArea+=t.area-k;}
 }return {volume,wetArea};}
 const peak=area*(max-meanBed);
 function level(V){check(finite(V)&&V>=0,'water volume');if(V===0)return min;if(V>=peak)return meanBed+V/area;let lo=min,hi=max;for(let i=0;i<40;i++){const mid=(lo+hi)/2;if(at(mid).volume<V)lo=mid;else hi=mid;}return (lo+hi)/2;}
 const edge=(u,v)=>Math.min(...m.verts.filter(p=>u===null?p.v===v:p.u===u).map(p=>p.y));
 return {area,meanBed,min,max,edge:[edge(0,null),edge(null,1),edge(1,null),edge(null,0)],at,level};
}
// Legacy coarse node stock is finite. Distribution to incident physical cells
// preserves accounted volume, not the old (n*n)*spacing² nominal area/datum.
export function mapLegacyNodeStorage(depth,size,spacing){
 check(Number.isInteger(size)&&size>=2&&finite(spacing)&&spacing>0&&depth.length===size*size&&depth.every(v=>finite(v)&&v>=0),'legacy stock');
 const N=size-1,A=spacing*spacing,volumes=Array(N*N).fill(0);let input=0;
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const volume=depth[z*size+x]*A,cells=[];
  for(let j=z-1;j<=z;j++)for(let i=x-1;i<=x;i++)if(i>=0&&i<N&&j>=0&&j<N)cells.push(j*N+i);
  input+=volume;for(const i of cells)volumes[i]+=volume/cells.length;
 }
 const total=volumes.reduce((a,b)=>a+b,0);check(Math.abs(total-input)<1e-8*Math.max(1,input),'legacy volume mapping');
 return {volumes,input,total,residual:input-total,legacyNominalAreaM2:size*size*A,resolvedAreaM2:N*N*A,qualification:'explicit stock remap only; not equal water levels or automatic warm-world transfer'};
}
export function mesoWaterModel(mesh,{region,epoch,seaLevel=0,hydraulicOffsets=null,closed=false,previous=null,initial=null}={}){
 const N=mesh.size-1,count=N*N,s=mesh.spacing,A=s*s;
 check(typeof region==='string'&&Number.isSafeInteger(epoch)&&epoch>=0&&finite(seaLevel),'water identity');
 const offsets=hydraulicOffsets===null?Array(count).fill(0):Array.from(hydraulicOffsets);
 check(offsets.length===count&&offsets.every(x=>finite(x)&&Math.abs(x)<=s*.01),'hydraulic offsets');
 const cells=Array.from({length:count},(_,i)=>cellCapacity(mesh,i));
 const neighbors=i=>{const x=i%N,z=Math.floor(i/N),a=[];if(x>0)a.push([i-1,0,2]);if(z<N-1)a.push([i+N,1,3]);if(x<N-1)a.push([i+1,2,0]);if(z>0)a.push([i-N,3,1]);return a;};
 const links=Array.from({length:count},(_,i)=>neighbors(i).map(([j,e,op])=>{const a=cells[i].edge[e],b=cells[j].edge[op];check(Math.abs(a-b)<1e-8,'hydraulic seam sill');return {to:j,sill:a};}));
 const ocean=Array(count).fill(false),queue=[];
 if(!closed){for(let i=0;i<count;i++){const x=i%N,z=Math.floor(i/N),edge=cells[i].edge,open=x===0&&edge[0]<seaLevel||z===N-1&&edge[1]<seaLevel||x===N-1&&edge[2]<seaLevel||z===0&&edge[3]<seaLevel;if(open&&cells[i].min<seaLevel){ocean[i]=true;queue.push(i)}}
 for(let k=0;k<queue.length;k++)for(const l of links[queue[k]])if(!ocean[l.to]&&l.sill<seaLevel&&cells[l.to].min<seaLevel){ocean[l.to]=true;queue.push(l.to);}}
 let volume=Array(count).fill(0),input=0,exported=0,evaporated=0,events=[],fluxes=[];
 check(!(initial&&previous),'single initial water authority');
 if(initial){check(initial.length===count&&initial.every(x=>finite(x)&&x>=0),'initial finite water stock');volume=initial.slice();input=volume.reduce((a,b)=>a+b,0);}
 if(previous){check(previous.region===region&&previous.epoch<epoch&&previous.size===mesh.size&&previous.spacing===s&&previous.seaLevel===seaLevel&&previous.closed===closed&&previous.volumes.length===count&&JSON.stringify(previous.hydraulicOffsets)===JSON.stringify(offsets),'stale water remap identity');
  check(previous.volumes.every(v=>finite(v)&&v>=0),'previous stock');volume=previous.volumes.slice();input=previous.input;exported=previous.exported;evaporated=previous.evaporated;events=structuredClone(previous.events);}
 let newlyExported=0;for(let i=0;i<count;i++)if(ocean[i]){newlyExported+=volume[i];volume[i]=0;}exported+=newlyExported;
 if(previous||initial)events.push({remap:epoch,exported:newlyExported,initial:!!initial});
 function residual(){return input-exported-evaporated-volume.reduce((a,b)=>a+b,0);}
 function snapshot(){const levels=volume.map((v,i)=>ocean[i]?seaLevel:cells[i].level(v)),wetArea=levels.map((l,i)=>ocean[i]||volume[i]>0?cells[i].at(l).wetArea:0),volumeResidual=levels.reduce((a,l,i)=>Math.max(a,ocean[i]?0:Math.abs(cells[i].at(l).volume-volume[i])),0);
  return {schema:1,region,epoch,size:mesh.size,spacing:s,closed,seaLevel,hydraulicOffsets:offsets.slice(),ocean:ocean.slice(),volumes:volume.slice(),levels,wetArea,meanBed:cells.map(c=>c.meanBed),input,exported,evaporated,storage:volume.reduce((a,b)=>a+b,0),residual:residual(),maxCellCapacityResidualM3:volumeResidual,fluxes:structuredClone(fluxes),events:structuredClone(events),controlAreaM2:A,qualification:'finite coarse compartments over exact meso triangle capacity and shared sill; intra-cell wet pockets share datum, no momentum or subcell routing claims; external ocean stock excluded'};
 }
 check(Math.abs(residual())<1e-7*Math.max(1,input),'initial water balance');
 function step({rain=0,evap=0}={}){
  check([rain,evap].every(x=>finite(x)&&x>=0&&x<=10),'water forcing');
  const d=volume.map((v,i)=>ocean[i]?0:v+rain*A),L=d.map((v,i)=>ocean[i]?seaLevel:cells[i].level(v)),change=Array(count).fill(0),moves=[];let added=0,out=0,loss=0;
  for(let i=0;i<count;i++){
   if(ocean[i])continue;added+=rain*A;if(d[i]<=0)continue;
   const eligible=links[i].map(({to,sill})=>({to,sill,head:L[i]+offsets[i]-(ocean[to]?seaLevel:L[to]+offsets[to]),available:Math.max(0,d[i]-cells[i].at(sill).volume)})).filter(a=>L[i]>a.sill&&a.head>0&&a.available>0);
   const w=eligible.reduce((a,b)=>a+b.head,0);if(w<=0)continue;
   const total=Math.min(d[i]*.45,Math.max(...eligible.map(a=>a.available)),.18*s*w);
   for(const a of eligible){const q=Math.min(a.available,total*a.head/w);if(q<=0)continue;change[i]-=q;if(ocean[a.to])out+=q;else change[a.to]+=q;moves.push({from:i,to:a.to,volume:q,physicalSillM:a.sill,sourceMeanBedM:cells[i].meanBed,receiverMeanBedM:cells[a.to].meanBed,headDropM:a.head,destinationOcean:ocean[a.to]});}
  }
  for(let i=0;i<count;i++){d[i]+=change[i];check(d[i]>=-1e-12&&finite(d[i]),'negative water');if(d[i]<0)d[i]=0;const wet=d[i]>0?cells[i].at(cells[i].level(d[i])).wetArea:0,e=Math.min(d[i],evap*wet);d[i]-=e;loss+=e;}
  volume=d;input+=added;exported+=out;evaporated+=loss;fluxes=moves;events.push({rain,evap,added,exported:out,evaporated:loss});
  check(Math.abs(residual())<1e-8*Math.max(1,input),'water budget');return snapshot();
 }
 return {step,snapshot,cells,links};
}
