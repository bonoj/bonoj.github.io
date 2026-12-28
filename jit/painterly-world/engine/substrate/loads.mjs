// Vertical load feasibility for rectangular supports, SI units.
export function loadAudit(nodes,edges,gravity=9.81){
 const by=new Map(nodes.map(n=>[n.id,n]));if(by.size!==nodes.length||!(gravity>0))throw Error('invalid load graph');
 let loads=new Map(nodes.map(n=>{if(![n.mass,n.capacity].every(Number.isFinite)||n.mass<0||n.capacity<=0)throw Error('invalid material capacity');return [n.id,n.mass*gravity]}));
 let sorted=[...nodes].sort((a,b)=>b.bottom-a.bottom||a.id.localeCompare(b.id)),violations=[];
 for(let n of sorted){let links=edges.filter(e=>e.upper===n.id);if(loads.get(n.id)>n.capacity)violations.push({id:n.id,reason:'capacity',load:loads.get(n.id)});if(!links.length){if(!n.grounded)violations.push({id:n.id,reason:'no support'});continue}
 let total=links.reduce((s,e)=>s+e.area,0);if(!(total>0))throw Error('invalid contact area');
 for(let e of links){let lower=by.get(e.lower);if(!lower||!(lower.bottom<n.bottom)||!(e.area>0))throw Error('invalid load path');loads.set(lower.id,loads.get(lower.id)+loads.get(n.id)*e.area/total)}
 }
 return {loads:Object.fromEntries(loads),violations};
}
