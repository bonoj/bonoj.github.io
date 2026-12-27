// Explicit metric surface graph. Nodes represent control areas; edges are physical adjacency.
export function surfaceGraph(nodes,edges){
const n=nodes.length,ids=new Map(nodes.map((p,i)=>[p.id,i]));
if(ids.size!==n||nodes.some(p=>!(p.area>0)||!Number.isFinite(p.area)))throw Error('Invalid nodes');
const links=edges.map(e=>{let a=ids.get(e.a),b=ids.get(e.b);if(a===undefined||b===undefined||a===b||!(e.length>0)||!(e.distance>0))throw Error('Invalid edge');return [a,b,e.length/e.distance]});
const keys=new Set();for(const [a,b] of links){let k=Math.min(a,b)+':'+Math.max(a,b);if(keys.has(k))throw Error('Duplicate edge');keys.add(k)}
const area=nodes.map(p=>p.area);
function transport(field,dt=.1){if(field.length!==n||!Number.isFinite(dt)||dt<0||Array.from(field).some(v=>!Number.isFinite(v)||v<0))throw Error('Invalid field');const flux=links.map(([a,b,k])=>dt*k*(field[a]-field[b])),out=new Float64Array(n),mass=Float64Array.from(field,(v,i)=>v*area[i]);links.forEach(([a,b],i)=>{let q=flux[i];out[q>=0?a:b]+=Math.abs(q)});links.forEach(([a,b],i)=>{let q=flux[i],d=q>=0?a:b;q*=out[d]>0?Math.min(1,mass[d]/out[d]):1; // use original mass below
flux[i]=q}); // mass unchanged during limiting
links.forEach(([a,b],i)=>{mass[a]-=flux[i];mass[b]+=flux[i]});return Float64Array.from(mass,(v,i)=>Math.max(0,v/area[i]))}
return {nodes,edges,transport,total:field=>Array.from(field).reduce((s,v,i)=>s+v*area[i],0)};
}
// Cylinder fixture: two charts with explicitly joined edges, no axial wrap.
export function cylinderGraph({radius=.2,height=1,around=32,along=48,joined=true}={}){
const nodes=[],edges=[],du=2*Math.PI*radius/around,dv=height/along,id=(u,v)=>v*around+u;
for(let v=0;v<along;v++)for(let u=0;u<around;u++){let a=(u+.5)*2*Math.PI/around;nodes.push({id:id(u,v),chart:u<around/2?0:1,area:du*dv,position:[radius*Math.cos(a),(v+.5)*dv,radius*Math.sin(a)]});if(v+1<along)edges.push({a:id(u,v),b:id(u,v+1),length:du,distance:dv});if(joined||(u!==around/2-1&&u!==around-1))edges.push({a:id(u,v),b:id((u+1)%around,v),length:dv,distance:du})}
return surfaceGraph(nodes,edges)
}
