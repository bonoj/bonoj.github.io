// Native cardinal snapshot route field, adapted from regional-network's deterministic heap/Dijkstra.
// This accepts source indices and validated edges; it creates no occupation or movement.
const req=(v,m)=>{if(!v)throw Error(m)};
export function buildNativeRouteGraph(address,context,edgeRead,{maxDepth=.1,maxSlope=.2}={}){
 const n=address.n,N=address.N,s=address.s,adj=Array.from({length:N},()=>[]),dry=i=>!context.water.ocean[i]&&context.water.depth[i]<=maxDepth,counts={edges:0,open:0,openLocal:0,openCross:0,wet:0,steep:0,nativeCrossDenied:0,nativeLocalDenied:0};
 for(let i=0;i<N;i++)for(const j of [i%n<n-1?i+1:-1,i+n<N?i+n:-1]){if(j<0)continue;counts.edges++;const cross=address.nodes[i].owner!==address.nodes[j].owner;if(!dry(i)||!dry(j)){counts.wet++;continue;}if(Math.abs(context.heights[i]-context.heights[j])/s>maxSlope){counts.steep++;continue;}const d=edgeRead(i,j);if(d===null){counts[cross?'nativeCrossDenied':'nativeLocalDenied']++;continue;}req(Number.isFinite(d)&&Math.abs(d-Math.hypot(s,context.heights[i]-context.heights[j]))<1e-9,'native edge cost mismatch');adj[i].push({to:j,d});adj[j].push({to:i,d});counts.open++;counts[cross?'openCross':'openLocal']++;}
 req(counts.edges===2*n*(n-1)&&counts.open===counts.openLocal+counts.openCross&&counts.edges===counts.open+counts.wet+counts.steep+counts.nativeCrossDenied+counts.nativeLocalDenied,'native graph accounting');
 for(const a of adj)a.sort((x,y)=>x.to-y.to);const component=new Int32Array(N).fill(-1),components=[];for(let i=0;i<N;i++){if(!dry(i)){component[i]=-2;continue;}if(component[i]>=0)continue;const id=components.length,q=[i];component[i]=id;const byOwner={};for(let k=0;k<q.length;k++){const j=q[k],owner=address.nodes[j].owner;byOwner[owner]=(byOwner[owner]??0)+1;for(const e of adj[j])if(component[e.to]===-1){component[e.to]=id;q.push(e.to);}}components.push({id,nodes:q.length,byOwner});}
 return {adj,component,components,counts,dry};
}
export function nativeRouteField(graph,start){
 const N=graph.adj.length,dist=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N),heap=[],less=(a,b)=>a.d<b.d||a.d===b.d&&a.i<b.i;
 function push(v){let k=heap.length;heap.push(v);while(k){const p=(k-1)>>1;if(!less(v,heap[p]))break;heap[k]=heap[p];k=p;}heap[k]=v;}
 function pop(){const v=heap[0],last=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&less(heap[j+1],heap[j]))j++;if(!less(heap[j],last))break;heap[k]=heap[j];k=j;}heap[k]=last;}return v;}
 if(graph.dry(start)){dist[start]=0;push({i:start,d:0});}let visited=0;while(heap.length){const {i,d}=pop();if(done[i]||d!==dist[i])continue;done[i]=1;visited++;for(const e of graph.adj[i]){const j=e.to,nd=d+e.d;if(nd<dist[j]){dist[j]=nd;prev[j]=i;push({i:j,d:nd});}}}
 function path(to){if(!Number.isFinite(dist[to]))return null;const a=[];for(let i=to;i!==-1;i=prev[i])a.push(i);a.reverse();req(a[0]===start&&a.at(-1)===to,'native route predecessor mismatch');return a;}
 return {dist,visited,path};
}
