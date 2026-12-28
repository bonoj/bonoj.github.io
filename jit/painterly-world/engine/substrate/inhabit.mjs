import {channels} from './channels.mjs';
import {riparian,plantForm} from './riparian.mjs';
import {pools,evolvePools} from './pools.mjs';
import {enclose} from './enclosure.mjs';
import {entrance} from './entrance.mjs';
import {walkGraph,route} from './navigation.mjs';
import {world} from './world.mjs';
import {synthesize,structure} from './synthesis.mjs';
import {fabricate} from './fabricate.mjs';
import {environment,succession} from './ecology.mjs';
export function inhabit(seed,profile='control'){
 const a=synthesize(seed,profile),t=a.terrain,d=a.drainage,fields=environment(t,d),sites=a.sites.map(s=>({...s,structure:fabricate({...s,structure:structure(s)})}));
 const basinInventory=pools(t,d,sites),flooded=new Set();for(const p of basinInventory)for(const tri of p.triangles)for(const [x,y,z] of tri)if(y<p.rim)flooded.add(Math.round(z/t.spacing)*t.size+Math.round(x/t.spacing));
 const reaches=channels(t,d,basinInventory);for(const r of reaches){flooded.add(r.from);flooded.add(r.to)}
 const graph=walkGraph(t,sites),entry=graph.links.findIndex((a,i)=>a.length>0&&!flooded.has(i));
 for(let i=0;i<graph.links.length;i++)graph.links[i]=flooded.has(i)?[]:graph.links[i].filter(j=>!flooded.has(j));graph.blocked=[...new Set([...graph.blocked,...flooded])].sort((a,b)=>a-b);
 const reachable=new Set();if(entry>=0){let q=[entry];reachable.add(entry);for(let i=0;i<q.length;i++)for(let j of graph.links[q[i]])if(!reachable.has(j)){reachable.add(j);q.push(j)}}
 const reserved=[];const overlap=(n,f)=>n.x0<f[2]&&n.x1>f[0]&&n.z0<f[3]&&n.z1>f[1];
 const access=sites.map(s=>{let [x0,z0,x1,z1]=s.foundation.footprint;let candidates=[...reachable].filter(i=>{let x=i%t.size*t.spacing,z=Math.floor(i/t.size)*t.spacing;return x>=x0-t.spacing&&x<=x1+t.spacing&&z>=z0-t.spacing&&z<=z1+t.spacing});candidates.sort((a,b)=>Math.abs(t.heights[a]-s.foundation.top)-Math.abs(t.heights[b]-s.foundation.top)||a-b);let connection=candidates.map(i=>entrance(t,s,i)).find(c=>c&&c.steps.every(n=>!sites.some(other=>other!==s&&overlap(n,other.foundation.footprint))&&!reserved.some(f=>overlap(n,f))))??null;if(connection)for(const n of connection.steps)reserved.push([n.x0,n.z0,n.x1,n.z1]);return {site:s.id,approach:connection?.cell??null,connection}});
 const paths=access.flatMap(a=>a.approach===null?[]:[{site:a.site,cells:route(graph,entry,a.approach)}]);
 const traffic=Array(t.heights.length).fill(0);for(const p of paths)for(const i of p.cells)traffic[i]++;
 const circulation={entry,graph,access,paths,traffic};
 const inhabited=sites.map((s,i)=>enclose(s,access[i],traffic[access[i].approach]??0));
 const shore=riparian(t,basinInventory);
 const vegetation=fields.flatMap((f,i)=>{let x=i%t.size*t.spacing,z=Math.floor(i/t.size)*t.spacing;if(graph.blocked.includes(i)||traffic[i]>0||sites.some(s=>{let [a,b,c,d]=s.foundation.footprint;return Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-d))<1.8})||Math.max(f.moisture,shore[i])<.18||((Math.imul(i+1,2654435761)^seed)>>>0)%(shore[i]>.35?5:13)!==0)return [];return [{id:'tree-'+i,cell:i,x,z,y:t.heights[i],potential:1.5+4*Math.max(f.moisture,shore[i]),form:plantForm(seed,i,Math.max(f.moisture,shore[i]))}]});
 const water=basinInventory.filter(p=>!p.surface.some(([x,y,z])=>reserved.some(f=>x>=f[0]&&x<=f[2]&&z>=f[1]&&z<=f[3])));
 const registry=[{id:'geology',owned:['terrain']},{id:'hydrology',owned:['drainage','pools','channels']},{id:'settlement',owned:['sites']},{id:'ecology',owned:['biomass','vegetation']},{id:'circulation',owned:['circulation']}];
 const schemas={terrain:v=>Number.isInteger(v.size)&&v.heights.length===v.size*v.size&&v.heights.every(Number.isFinite),drainage:v=>Array.isArray(v.down)&&Array.isArray(v.accum),channels:Array.isArray,pools:Array.isArray,sites:Array.isArray,vegetation:Array.isArray,circulation:v=>Array.isArray(v.access)&&Array.isArray(v.graph.links),biomass:v=>Array.isArray(v)&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=1)};
 const w=world(registry,schemas,{},[s=>{let e=s.entities.region;if(e?.terrain){let n=e.terrain.heights.length;if(e.drainage&&(e.drainage.down.length!==n||e.drainage.accum.length!==n))throw Error('drainage shape');if(e.biomass&&e.biomass.length!==n)throw Error('biomass shape')}}]);
 w.transact('ontology',[{kind:'create',id:'region'}]);const set=(actor,component,value)=>w.transact(actor,[{kind:'set',id:'region',component,value}]);
 set('geology','terrain',{seed,size:t.size,spacing:t.spacing,heights:t.heights});set('hydrology','drainage',d);set('hydrology','pools',water);set('hydrology','channels',reaches);set('settlement','sites',inhabited);set('ecology','biomass',fields.map(()=>0));set('ecology','vegetation',vegetation);set('circulation','circulation',circulation);
 return {snapshot:w.snapshot,history:w.history,step(){let snap=w.snapshot(),e=snap.entities.region,b=e.biomass,rain=.0003*Math.max(0,Math.sin(snap.tick*.09)),water=evolvePools(e.pools,rain,.0001),wet=riparian(t,water),local=fields.map((f,i)=>({...f,moisture:Math.max(f.moisture,wet[i])}));w.batch([{actor:'hydrology',ops:[{kind:'set',id:'region',component:'pools',value:water},{kind:'set',id:'region',component:'channels',value:channels(t,d,water)}]},{actor:'ecology',ops:[{kind:'set',id:'region',component:'biomass',value:succession(local,b,1)}]},{actor:'time',ops:[{kind:'tick',id:'clock',amount:1}]}]);return w.snapshot()}};
}
