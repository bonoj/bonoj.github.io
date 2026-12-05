// Patina portable compiler v0 — extracted from E28; no DOM or renderer.
const vocabulary={
 transition:{shape:"drum",color:[149,123,97]},material:{shape:"lamella",color:[123,143,150]},construct:{shape:"block",color:[132,149,126]},transform:{shape:"cone",color:[154,159,172]},interface:{shape:"panel",color:[108,147,160]},render:{shape:"lens",color:[114,149,156]},coordinate:{shape:"ring",color:[176,152,104]},constraint:{shape:"gate",color:[168,122,104]},observe:{shape:"dish",color:[120,158,150]},unknown:{shape:"block",color:[105,113,119]}
};
function compileTopology(spec){
 const ids=spec.nodes.map(n=>n.id),adj=new Map(ids.map(id=>[id,[]]));for(const [a,b] of spec.edges)adj.get(a).push(b);
 function reachable(id){const seen=new Set([id]),q=[id];for(let i=0;i<q.length;i++)for(const b of adj.get(q[i]))if(!seen.has(b)){seen.add(b);q.push(b)}return seen}
 const reach=new Map(ids.map(id=>[id,reachable(id)])),remaining=new Set(ids),groups=[];
 for(const id of ids){if(!remaining.has(id))continue;const members=ids.filter(b=>remaining.has(b)&&reach.get(id).has(b)&&reach.get(b).has(id));members.forEach(b=>remaining.delete(b));groups.push(members)}
 const owner=new Map(groups.flatMap((g,i)=>g.map(id=>[id,i]))),links=[...new Set(spec.edges.map(([a,b])=>owner.get(a)+":"+owner.get(b)))].map(s=>s.split(":").map(Number)).filter(([a,b])=>a!==b);
 const depth=groups.map(()=>0);for(let i=0;i<groups.length;i++)for(const [a,b] of links)depth[b]=Math.max(depth[b],depth[a]+1);
 const largest=Math.max(...groups.map(g=>g.length)),recurrence=largest/ids.length,maxDepth=Math.max(...depth),radial=recurrence>=.5;
 const nodes=[],centers=[];
 for(let i=0;i<groups.length;i++){const members=groups[i],same=groups.map((_,j)=>j).filter(j=>depth[j]===depth[i]),lane=same.indexOf(i)-(same.length-1)/2;
 const center=radial?[0,0,0]:[(depth[i]/Math.max(1,maxDepth)-.5)*5.5,lane*1.05,0];centers.push(center);
 for(let j=0;j<members.length;j++){const n=spec.nodes.find(x=>x.id===members[j]),angle=2*Math.PI*j/members.length+Math.PI/7,r=radial?2.05:members.length>1?.64:0;
 const x=center[0]+(radial?Math.cos(angle)*r:0),y=center[1]+(radial?Math.sin(angle)*r:Math.cos(angle)*r),z=center[2]+(radial?.22*Math.sin(angle*2):Math.sin(angle)*r);
 nodes.push({...n,x,y,z,angle,group:i})}}
 return{kind:radial?"recurrent":"layered",recurrence,groups,links,depth,centers,nodes}
}

// E27: compositional grammar. Every recurrent component gets its own ring; the condensation graph connects regions.
function compileRegions(spec){
 const topology=compileTopology(spec),groups=topology.groups,depth=topology.depth,maxDepth=Math.max(...depth),regions=[],nodes=[];
 const radii=groups.map(g=>g.length>1?Math.max(.64,Math.min(2.05,g.length*.16)):0);
 const layers=Array.from({length:maxDepth+1},(_,d)=>groups.map((_,i)=>i).filter(i=>depth[i]===d));
 const widths=layers.map(l=>Math.max(.42,...l.map(i=>radii[i]+.42))),xs=[0];for(let d=1;d<layers.length;d++)xs[d]=xs[d-1]+widths[d-1]+widths[d]+.34;
 const mid=(xs[0]+xs.at(-1))/2,scale=Math.min(1,6.4/Math.max(1,xs.at(-1)-xs[0]+widths[0]+widths.at(-1)));
 for(let d=0;d<layers.length;d++){const l=layers[d],heights=l.map(i=>Math.max(.45,radii[i]+.38)),total=heights.reduce((s,h)=>s+2*h,0)+Math.max(0,l.length-1)*.22;let cursor=-total/2;
 for(let k=0;k<l.length;k++){const i=l[k],g=groups[i],radius=radii[i]*scale,center=[(xs[d]-mid)*scale,(cursor+heights[k])*scale,0];cursor+=2*heights[k]+.22;
 const recurrent=g.length>1||spec.edges.some(([a,b])=>a===b&&g.includes(a)),region={id:i,kind:recurrent?"ring":"junction",members:g.slice(),center,radius:recurrent?Math.max(.42,radius):0};regions.push(region);
 for(let j=0;j<g.length;j++){const n=spec.nodes.find(n=>n.id===g[j]),angle=2*Math.PI*j/g.length+Math.PI/7,r=region.radius;
 nodes.push({...n,x:center[0]+Math.cos(angle)*r,y:center[1]+Math.sin(angle)*r,z:.14*Math.sin(angle*2)*(recurrent?1:0),angle,group:i,regionKind:region.kind})}
 }}
 return{...topology,kind:regions.length===1&&regions[0].kind==="ring"?"recurrent":regions.some(r=>r.kind==="ring")?"composite":"layered",regions,nodes,centers:groups.map((_,i)=>regions.find(r=>r.id===i).center),scale}
}
function validateSpec(spec){if(!spec||typeof spec.title!=="string"||!spec.title.trim()||typeof spec.provenance!=="string"||!spec.provenance.trim()||!Array.isArray(spec.nodes)||!spec.nodes.length||!Array.isArray(spec.edges))throw Error("Invalid specimen envelope");const ids=new Set();for(const n of spec.nodes){if(typeof n.id!=="string"||!n.id.trim()||ids.has(n.id)||!Object.hasOwn(vocabulary,n.role)||!["reservoir","process"].includes(n.kind)||!Number.isFinite(n.capacity)||n.capacity<0||n.capacity>5)throw Error("Invalid node: "+n.id);ids.add(n.id)}for(const e of spec.edges)if(!Array.isArray(e)||e.length!==2||!e.every(id=>ids.has(id)))throw Error("Invalid edge");return spec}
function compileArtifact(spec){validateSpec(spec);const t=compileRegions(spec);return {schema:"patina.scene.v0",title:spec.title,provenance:spec.provenance,kind:t.kind,regions:t.regions,links:t.links,nodes:t.nodes.map(n=>({...n,motif:vocabulary[n.role]})),edges:spec.edges.map(([a,b])=>({a,b})),depth:t.depth}}
export {validateSpec,compileArtifact,compileRegions,compileTopology,vocabulary};
