import {bindUniverse} from "../src/substrate.mjs";
import {graphRegistry} from "../src/graph.mjs";
import {readFileSync} from "node:fs";
export function graphAudit(bindUniverse,graphRegistry,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),c=bindUniverse(manifest,graphRegistry(manifest)),results=[];
 for(let seed=0;seed<12;seed++){const cfg={seed,ticks:24},w=c.generate(cfg),repeat=c.generate(cfg),cut=c.branch(w,{mode:"historical",action:"disconnect",tick:5,a:"G0",b:"R1"}),local=c.branch(w,{mode:"historical",action:"isolate",tick:5,a:"R1",b:"H1"});
  assert(c.canon(w)===c.canon(repeat)&&[w,cut,local].every(x=>c.validate(x).ok),"repeat/replay");const prefix=w.events.filter(e=>e.tick<=5);for(const b of [cut,local])assert(c.canon(prefix)===c.canon(b.events.slice(0,prefix.length)),"prefix");
  const by=new Map(w.events.map(e=>[e.id,e])),ancestry=e=>{const seen=new Set(),todo=[...e.causes];while(todo.length){const id=todo.pop();if(seen.has(id))continue;seen.add(id);todo.push(...(by.get(id)?.causes??[]));}return [...seen].map(id=>by.get(id));};
  const propagated=w.events.filter(e=>e.rule==="habitat.replicate"),coupled=propagated.filter(e=>ancestry(e).some(a=>a?.rule==="grid.deliver")).length;assert(coupled>0&&coupled===propagated.length,"cross-instance ancestry");
  const count=x=>x.events.filter(e=>e.rule==="habitat.replicate"&&e.args.b==="H1").length;assert(count(cut)<count(w)&&count(local)<count(w),"structural intervention");
  assert(!cut.snapshot.relations["feed:G0:R1"]&&!local.snapshot.relations["conduit:R1:H1"],"edge removed");
  assert(Boolean(w.genesis.relations["exchange:H0:H3"])===(seed%2===1),"seed topology");
  for(const id of ["R1","H1"])assert(c.verifyPacket(w,c.packet(w,{id,limit:8})).ok,"packet");
  results.push({seed,digest:w.digest,events:w.events.length,coupled,prefix:prefix.length,base:count(w),upstreamCut:count(cut),localCut:count(local),shortcut:seed%2===1,cutDigest:cut.digest,localDigest:local.digest});
 }
 const invalid=[];for(const [label,mutate] of [["undeclared shared stock",m=>m.sharedPorts=[]],["wrong shared owners",m=>m.sharedPorts[0].instances=["grid"]],["unused shared port",m=>m.sharedPorts.push({port:"relay.records",instances:["grid","habitat"]})],["duplicate instance",m=>m.instances.push(m.instances[0])],["duplicate edge",m=>m.graph.relations.push(m.graph.relations[0])],["wrong endpoint",m=>m.graph.relations[0].b="H0"],["bad seed condition",m=>m.graph.relations.at(-1).when.equals=3],["unknown phase dependency",m=>m.phases[0].after=["missing"]]]){const m=copy(manifest);mutate(m);let rejected=false;try{bindUniverse(m,graphRegistry(m))}catch{rejected=true}assert(rejected,label);invalid.push(label);}
 const reordered=copy(manifest);reordered.instances.reverse();const r=bindUniverse(reordered,graphRegistry(reordered)),w=c.generate({seed:3,ticks:24}),v=r.generate({seed:3,ticks:24});assert(c.canon(w.events)===c.canon(v.events)&&c.canon(w.snapshot)===c.canon(v.snapshot),"instance ordering");
 return {results,invalid,manifestDigest:c.manifestDigest,packet:c.packet(w,{id:"H1",limit:8})};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("graph.mjs"))console.log(JSON.stringify(graphAudit(bindUniverse,graphRegistry,JSON.parse(readFileSync(new URL("../domains/relay-commons.json",import.meta.url),"utf8"))),null,2));
