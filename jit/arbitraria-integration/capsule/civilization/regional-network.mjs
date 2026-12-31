// Derived walking routes, not constructed roads. Cardinal terrain graph.
export function regionalNetwork(frame,occupation,{maxSlope=.2,maxDepth=.1,blockedEdge=()=>false}={}){
 const g=frame.land.geology.entities.region.data,w=frame.land.water,n=g.size,s=g.spacing;
 const sites=Object.values(occupation.state.entities).filter(e=>e.type==='settlement').map(e=>e.data).sort((a,b)=>a.cell-b.cell);
 const dry=i=>!w.ocean[i]&&w.depth[i]<=maxDepth;
 const neighbors=i=>[i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*(n-1)?i+n:-1].filter(j=>j>=0&&dry(j)&&!blockedEdge(i,j)&&Math.abs(g.heights[j]-g.heights[i])/s<=maxSlope);
 const routes=[];
 for(let a=0;a<sites.length;a++){
 const start=sites[a].cell,dist=new Float64Array(n*n).fill(Infinity),prev=new Int32Array(n*n).fill(-1),done=new Uint8Array(n*n);
 const heap=[],less=(a,b)=>a.d<b.d||a.d===b.d&&a.i<b.i;function push(v){let k=heap.length;heap.push(v);while(k){const p=(k-1)>>1;if(!less(v,heap[p]))break;heap[k]=heap[p];k=p}heap[k]=v}function pop(){const v=heap[0],last=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&less(heap[j+1],heap[j]))j++;if(!less(heap[j],last))break;heap[k]=heap[j];k=j}heap[k]=last}return v}if(dry(start)){dist[start]=0;push({i:start,d:0})}
 while(heap.length){const {i,d:best}=pop();if(done[i]||best!==dist[i])continue;done[i]=1;
 for(const j of neighbors(i)){const d=best+Math.hypot(s,g.heights[j]-g.heights[i]);if(d<dist[j]){dist[j]=d;prev[j]=i;push({i:j,d})}}}
 for(let b=a+1;b<sites.length;b++){const end=sites[b].cell,path=[];if(Number.isFinite(dist[end])){for(let k=end;k!==-1;k=prev[k])path.push(k);path.reverse()}routes.push({from:sites[a].id,to:sites[b].id,distance:path.length?dist[end]:null,path})}
 }
 return routes;
}
