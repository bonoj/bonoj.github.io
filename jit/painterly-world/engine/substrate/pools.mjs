// Closed one-ring terrain basins. Exact piecewise-linear bed integration.
function clip(tri,h){let out=[];for(let i=0;i<3;i++){let a=tri[i],b=tri[(i+1)%3];if(a[1]<h)out.push(a);if((a[1]<h)!==(b[1]<h)){let u=(h-a[1])/(b[1]-a[1]);out.push([a[0]+u*(b[0]-a[0]),h,a[2]+u*(b[2]-a[2])])}}return out}
function measure(tris,h){let volume=0,surface=[],depth=[];for(let tri of tris){let p=clip(tri,h);for(let i=1;i+1<p.length;i++){let [a,b,c]=[p[0],p[i],p[i+1]],area=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2;volume+=area*(h-(a[1]+b[1]+c[1])/3);surface.push(...[a,b,c].map(v=>[v[0],h,v[2]]));depth.push(...[a,b,c].map(v=>h-v[1]))}}return {volume,surface,depth}}
export function pools(t,d,sites,rain=.015){
 const n=t.size,point=i=>[i%n*t.spacing,t.heights[i],Math.floor(i/n)*t.spacing],out=[];
 const h=t.heights,neighbors=i=>{let x=i%n,z=Math.floor(i/n);return [[-1,0],[0,-1],[1,-1],[1,0],[0,1],[-1,1]].map(([a,b])=>[x+a,z+b]).filter(([a,b])=>a>=0&&a<n&&b>=0&&b<n).map(([a,b])=>b*n+a)};
 const boundary=i=>i%n===0||i%n===n-1||i<n||i>=n*(n-1);
 const spill=Array(h.length).fill(Infinity),queue=[];for(let i=0;i<h.length;i++)if(boundary(i)){spill[i]=h[i];queue.push(i)}
 while(queue.length){queue.sort((a,b)=>spill[b]-spill[a]);let i=queue.pop();for(let j of neighbors(i)){let v=Math.max(spill[i],h[j]);if(v<spill[j]){spill[j]=v;queue.push(j)}}}
 const claimed=new Set(),all=[];for(let z=0;z<n-1;z++)for(let x=0;x<n-1;x++){let a=z*n+x,b=a+1,c=a+n,e=c+1;all.push([a,c,b],[b,c,e])}
 for(let i of [...d.sinks].sort((a,b)=>h[a]-h[b]||a-b)){let rim=spill[i],bed=h[i];if(boundary(i)||rim-bed<.025||claimed.has(i))continue;
 let wet=new Set([i]),q=[i];for(let k=0;k<q.length;k++)for(let j of neighbors(q[k]))if(h[j]<rim&&!wet.has(j)){wet.add(j);q.push(j)}
 if(q.some(j=>claimed.has(j)))continue;
 let ids=all.filter(tri=>tri.some(j=>wet.has(j))),tris=ids.map(tri=>tri.map(point));
 if(tris.some(tri=>sites.some(s=>{let [a,b,c,d]=s.foundation.footprint;return Math.min(...tri.map(v=>v[0]))<c&&Math.max(...tri.map(v=>v[0]))>a&&Math.min(...tri.map(v=>v[2]))<d&&Math.max(...tri.map(v=>v[2]))>b})))continue;
 for(let j of wet)claimed.add(j);
 let capacity=measure(tris,rim).volume,volume=Math.min(capacity*.85,rain*d.sinks.filter(j=>wet.has(j)).reduce((sum,j)=>sum+d.accum[j],0)*t.spacing*t.spacing);
 let lo=bed,hi=rim;for(let k=0;k<48;k++){let m=(lo+hi)/2;if(measure(tris,m).volume>volume)hi=m;else lo=m}
 let level=(lo+hi)/2,m=measure(tris,level);if(volume>0)out.push({id:'pool-'+i,cell:i,level,rim,volume:m.volume,capacity,surface:m.surface,depth:m.depth,triangles:tris,catchment:d.sinks.filter(j=>wet.has(j)).reduce((sum,j)=>sum+d.accum[j],0)*t.spacing*t.spacing});
 }return out;
}

export function evolvePools(previous,rain,evaporation){if(![rain,evaporation].every(x=>Number.isFinite(x)&&x>=0))throw Error('invalid weather');return previous.map(p=>{let input=rain*p.catchment,available=p.volume+input,loss=Math.min(available,evaporation*p.catchment),overflow=Math.max(0,available-loss-p.capacity),target=available-loss-overflow;let lo=Math.min(...p.triangles.flat().map(v=>v[1])),hi=p.rim;for(let i=0;i<48;i++){let m=(lo+hi)/2;if(measure(p.triangles,m).volume>target)hi=m;else lo=m}let level=target===0?Math.min(...p.triangles.flat().map(v=>v[1])):(lo+hi)/2,m=measure(p.triangles,level);return {...p,level,volume:target,surface:target===0?[]:m.surface,depth:target===0?[]:m.depth,budget:{input,loss,overflow}}})}
