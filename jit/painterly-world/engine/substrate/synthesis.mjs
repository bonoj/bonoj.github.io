import {channels} from './channels.mjs';
import {pools} from './pools.mjs';
import {terrain,foundation,supportAudit} from './terrain.mjs';
import {drainage} from './hydrology.mjs';
// Generate candidate sites from terrain, not scene coordinates.
export function synthesize(seed,profile='control'){
 const t=terrain(seed,33,1,profile),d=drainage(t),sites=[],candidates=[],basins=pools(t,d,[]),reaches=channels(t,d,basins);
 const basinBoxes=basins.flatMap(p=>p.triangles.map(tri=>[Math.min(...tri.map(v=>v[0])),Math.min(...tri.map(v=>v[2])),Math.max(...tri.map(v=>v[0])),Math.max(...tri.map(v=>v[2]))]));
 for(let z=1;z<t.size-4;z++)for(let x=1;x<t.size-4;x++)for(const [w,l] of [[2,2],[3,2],[2,3],[3,3]]){
  if(basinBoxes.some(([a,b,c,d])=>a<x+w&&c>x&&b<z+l&&d>z))continue;
  if(reaches.some(r=>[r.from,r.to].some(i=>i%t.size>=x-.2&&i%t.size<=x+w+.2&&Math.floor(i/t.size)>=z-.2&&Math.floor(i/t.size)<=z+l+.2)))continue;
  let f=foundation(t,[x,z,x+w,z+l],.8);if(!f.feasible)continue;
  let i=z*t.size+x;if(d.accum[i]>8)continue;
  let score=f.depth+.035*Math.log1p(d.accum[i])-.045*w*l;
  candidates.push({id:'site-'+x+'-'+z,foundation:f,catchment:d.accum[i],score});
 }
 candidates.sort((a,b)=>a.score-b.score||a.id.localeCompare(b.id));
 for(const s of candidates){let [a,b,c,d]=s.foundation.footprint;if(sites.some(q=>{let [e,f,g,h]=q.foundation.footprint;return a<g+1.2&&c>e-1.2&&b<h+1.2&&d>f-1.2}))continue;sites.push(s);if(sites.length>=18)break}
 sites.sort((a,b)=>a.foundation.depth-b.foundation.depth||a.id.localeCompare(b.id));
 return {seed,terrain:t,drainage:d,sites};
}
export function structure(site){
 let f=site.foundation;if(!f.feasible)throw Error('infeasible site');let [x0,z0,x1,z1]=f.footprint;
 let root={id:'foundation',grounded:true,x0,z0,x1,z1,bottom:f.bottom,top:f.top};
 let upper={id:'platform',grounded:false,x0,z0,x1,z1,bottom:f.top,top:f.top+.2};
 let nodes=[root,upper],edges=[{lower:root.id,upper:upper.id}];if(supportAudit(nodes,edges).length)throw Error('unsupported');return {nodes,edges};
}
