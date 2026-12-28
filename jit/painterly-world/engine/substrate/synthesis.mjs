import {pools} from './pools.mjs';
import {terrain,foundation,supportAudit} from './terrain.mjs';
import {drainage} from './hydrology.mjs';
// Generate candidate sites from terrain, not scene coordinates.
export function synthesize(seed){
 const t=terrain(seed),d=drainage(t),sites=[],basins=pools(t,d,[]);
 for(let z=1;z<t.size-3;z+=3)for(let x=1;x<t.size-3;x+=3){
  if(basins.some(p=>p.triangles.some(tri=>Math.min(...tri.map(v=>v[0]))<x+2&&Math.max(...tri.map(v=>v[0]))>x&&Math.min(...tri.map(v=>v[2]))<z+2&&Math.max(...tri.map(v=>v[2]))>z)))continue;
  let f=foundation(t,[x,z,x+2,z+2],.8);if(!f.feasible)continue;
  let i=z*t.size+x;if(d.accum[i]>8)continue;
  sites.push({id:'site-'+x+'-'+z,foundation:f,catchment:d.accum[i]});
 }
 sites.sort((a,b)=>a.foundation.depth-b.foundation.depth||a.id.localeCompare(b.id));
 return {seed,terrain:t,drainage:d,sites};
}
export function structure(site){
 let f=site.foundation;if(!f.feasible)throw Error('infeasible site');let [x0,z0,x1,z1]=f.footprint;
 let root={id:'foundation',grounded:true,x0,z0,x1,z1,bottom:f.bottom,top:f.top};
 let upper={id:'platform',grounded:false,x0,z0,x1,z1,bottom:f.top,top:f.top+.2};
 let nodes=[root,upper],edges=[{lower:root.id,upper:upper.id}];if(supportAudit(nodes,edges).length)throw Error('unsupported');return {nodes,edges};
}
