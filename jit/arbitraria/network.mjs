import {elevation} from './terrain.mjs';
import {depthAt} from './hydrology.mjs';
export function roadHeight(seed,p,q){const ground=elevation(seed,q.x,q.z),base=p.raised?ground+p.raised:p.crossing?p.deck:ground+.15,L=Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z)||1,s=((q.x-p.a.x)*(p.b.x-p.a.x)+(q.z-p.a.z)*(p.b.z-p.a.z))/L;return Math.max(base,...(p.repairs??[]).map(r=>ground+.15+Math.max(0,r.lift-.25*Math.max(r.start-s,0,s-r.end))))}
export function repairCandidates(seed,p,water){const L=Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z),N=Math.ceil(L*4),out=[];if(!N)return out;let run=null;for(let i=0;i<=N;i++){const s=L*i/N,q={x:p.a.x+(p.b.x-p.a.x)*i/N,z:p.a.z+(p.b.z-p.a.z)*i/N},d=depthAt(water,q.x,q.z);if(elevation(seed,q.x,q.z)+d>roadHeight(seed,p,q)){if(!run)run={start:s,end:s,lift:0};run.end=s;run.lift=Math.max(run.lift,d+.05)}else if(run){out.push(run);run=null}}if(run)out.push(run);return out.map(r=>({...r,start:Math.max(0,r.start-.25),end:Math.min(L,r.end+.25)}))}
export function connectivity(seed,paths,water,hubs=[]){
 const ps=Object.values(paths),cuts=ps.map(()=>[0,1]),links=[],cross=(a,b)=>a.x*b.z-a.z*b.x,sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z}),point=(p,t)=>({x:p.a.x+(p.b.x-p.a.x)*t,z:p.a.z+(p.b.z-p.a.z)*t}),height=(p,q)=>roadHeight(seed,p,q);
 for(let i=0;i<ps.length;i++)for(let j=0;j<i;j++){const p=ps[i],q=ps[j],a=sub(p.b,p.a),b=sub(q.b,q.a),d=cross(a,b);if(Math.abs(d)<1e-9)continue;const c=sub(q.a,p.a),t=cross(c,b)/d,s=cross(c,a)/d;if(t< -1e-8||t>1+1e-8||s< -1e-8||s>1+1e-8)continue;const x=Math.max(0,Math.min(1,t)),y=Math.max(0,Math.min(1,s));if(Math.abs(height(p,point(p,x))-height(q,point(q,y)))>.35)continue;cuts[i].push(x);cuts[j].push(y);links.push([i,x,j,y])}
 const root=ps.findIndex(p=>p.id==='P0');if(root>=0)cuts[root].push(.5);
 const adj=new Map(),key=(i,t)=>i+':'+t.toFixed(8),join=(a,b)=>{if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a)};
 const dry=(p,t)=>{const q=point(p,t);return elevation(seed,q.x,q.z)+depthAt(water,q.x,q.z)<=height(p,q)};
 for(let i=0;i<ps.length;i++){const p=ps[i],ts=[...new Set(cuts[i].map(t=>+t.toFixed(8)))].sort((a,b)=>a-b);for(let j=1;j<ts.length;j++){const a=ts[j-1],b=ts[j],n=Math.max(1,Math.ceil(Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z)*(b-a)*4));if(Array.from({length:n+1},(_,k)=>dry(p,a+(b-a)*k/n)).every(Boolean))join(key(i,a),key(i,b))}}
 for(const [i,t,j,s] of links)if(dry(ps[i],t)&&dry(ps[j],s))join(key(i,t),key(j,s));
 const visited=new Set(),queue=root>=0&&dry(ps[root],.5)?[key(root,.5)]:[];for(const id of hubs){const i=ps.findIndex(p=>p.id===id);if(i>=0&&dry(ps[i],0))queue.push(key(i,0))}for(let i=0;i<queue.length;i++){const k=queue[i];if(visited.has(k))continue;visited.add(k);for(const n of adj.get(k)??[])if(!visited.has(n))queue.push(n)}
 return Object.fromEntries(ps.map((p,i)=>[p.id,{open:visited.has(key(i,0)),reachable:cuts[i].some(t=>visited.has(key(i,t)))}]));
}
