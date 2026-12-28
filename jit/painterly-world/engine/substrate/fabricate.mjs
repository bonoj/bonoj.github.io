import {frame} from './frame.mjs';import {supportAudit} from './terrain.mjs';import {loadAudit} from './loads.mjs';
export function fabricate(site){
 let f=frame(site),nodes=[...site.structure.nodes,...f.nodes],edges=[...site.structure.edges,...f.edges];if(supportAudit(nodes,edges).length)throw Error('unsupported frame');
 let by=new Map(nodes.map(n=>[n.id,n]));
 let physical=nodes.map(n=>{let area=(n.x1-n.x0)*(n.z1-n.z0),timber=n.material==='timber';return {...n,mass:area*(n.top-n.bottom)*(timber?500:2400)+(n.profile?2*(Math.max(n.x1-n.x0,n.z1-n.z0)+2*n.profile.eave)*Math.hypot(Math.min(n.x1-n.x0,n.z1-n.z0)/2+n.profile.eave,n.profile.rise)*.06*500:0),capacity:area*(timber?1e6:5e6)}});
 let contacts=edges.map(e=>{let a=by.get(e.lower),b=by.get(e.upper);return {...e,area:(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*(Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0))}});
 let audit=loadAudit(physical,contacts);if(audit.violations.length)throw Error('vertical load failure');return {nodes:physical,edges:contacts,loads:audit.loads};
}
