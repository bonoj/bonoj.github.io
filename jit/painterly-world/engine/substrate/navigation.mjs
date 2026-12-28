// Walkable terrain connectivity, with solid footprint exclusion and slope limit.
export function walkGraph(t,sites,maxSlope=.5){
 const n=t.size,blocked=new Set();for(let i=0;i<n*n;i++){let x=i%n*t.spacing,z=Math.floor(i/n)*t.spacing;if(sites.some(s=>{let [a,b,c,d]=s.foundation.footprint;return x>=a&&x<=c&&z>=b&&z<=d}))blocked.add(i)}
 const links=Array.from({length:n*n},(_,i)=>{if(blocked.has(i))return [];let x=i%n,z=Math.floor(i/n);return [[x-1,z],[x+1,z],[x,z-1],[x,z+1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>b*n+a).filter(j=>!blocked.has(j)&&Math.abs(t.heights[i]-t.heights[j])<=maxSlope*t.spacing)});
 return {links,blocked:[...blocked]};
}
export function route(g,start,end){if(!g.links[start]||!g.links[end]||g.blocked.includes(start)||g.blocked.includes(end))return null;let q=[start],prev=new Map([[start,null]]);for(let i=0;i<q.length;i++){let a=q[i];if(a===end){let p=[];while(a!==null){p.push(a);a=prev.get(a)}return p.reverse()}for(let b of g.links[a])if(!prev.has(b)){prev.set(b,a);q.push(b)}}return null}
