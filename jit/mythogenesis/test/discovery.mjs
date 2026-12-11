import {bindUniverse} from "../src/substrate.mjs";
import {discoveryRegistry} from "../src/discovery.mjs";
import {readFileSync} from "node:fs";
export function discoveryAudit(bindUniverse,discoveryRegistry,manifest){
 const copy=x=>JSON.parse(JSON.stringify(x)),assert=(v,m)=>{if(!v)throw Error(m)},build=m=>bindUniverse(m,discoveryRegistry(m)),results=[];
 function metrics(w){
  const total=s=>Object.values(s.entities).reduce((n,e)=>n+e.attrs.energy,0);
  let generated=0,spent=0,probe=0,repair=0,maintenance=0,construction=0,switching=0,replication=0,retained=total(w.snapshot);
  for(const e of w.events){
   if(e.rule.endsWith(".energize")){const set=e.effects.find(x=>x.op==="set"&&x.key==="energy"),before=e.reads.find(x=>x.key==="attr:"+set.entity+":energy");generated+=set.value-before.value;}
   else if(e.rule.endsWith(".replicate"))replication++;
   else if(e.rule==="economy.maintain")maintenance+=e.decision.cost;
   else if(e.rule==="search.probe")probe+=e.decision.cost;
   else if(e.rule==="search.connect")repair+=e.decision.cost;
   else if(e.rule==="morph.spawn")construction+=manifest.morphogenesis.birthCost;
   else if(e.rule==="morph.rewire")switching+=manifest.morphogenesis.rewireCost;
  }
  spent=replication+maintenance+probe+repair+construction+switching;
  assert(total(w.genesis)+generated-spent===retained,"energy balance");
  const links=Object.values(w.snapshot.relations).filter(r=>r.type==="conduit");
  return {links:links.length,active:Object.values(w.snapshot.entities).filter(e=>e.type==="habitat"&&e.attrs.active).length,propagation:w.events.filter(e=>e.rule==="habitat.replicate").length,rewire:w.events.filter(e=>e.rule==="morph.rewire").length,probes:w.events.filter(e=>e.rule==="search.probe").length,repairs:w.events.filter(e=>e.rule==="search.connect").length,generated,spent,retained,probe,repair,maintenance,construction,switching,replication};
 }
 for(let mask=0;mask<9;mask++){
  const m=copy(manifest);m.factors={maintenance:mask===8||!!(mask&1),hysteresis:mask===8||!!(mask&2),local:mask===8||!!(mask&4),search:mask===8};const c=build(m);
  for(let seed=12;seed<24;seed++){const cfg={seed,ticks:36},w=c.generate(cfg),i={mode:"historical",action:"isolate",tick:2,a:"R1",b:"H1"},b=c.branch(w,i);
   assert(c.validate(w).ok&&c.validate(b).ok,"replay");const prefix=w.events.filter(e=>e.tick<=2);assert(c.canon(prefix)===c.canon(b.events.slice(0,prefix.length)),"prefix");
   for(const x of [w,b])for(const e of x.events.filter(e=>e.rule==="search.connect")){assert(e.causes.some(id=>x.events.find(v=>v.id===id)?.rule==="search.probe"),"discovery provenance");}
   if(mask===8){assert(c.canon(w)===c.canon(c.generate(cfg)),"repeat");assert(c.verifyPacket(b,c.packet(b,{id:"H1",limit:8})).ok,"packet");}
   results.push({mask,seed,base:metrics(w),cut:metrics(b),digest:w.digest,branch:b.digest,recovery:b.events.find(e=>e.tick>2&&(e.rule==="morph.rewire"||e.rule==="search.connect")&&e.args.a==="H1")?.tick??null});
  }
 }
 const invalid=[];for(const [label,mutate] of [["zero probe cost",m=>m.discovery.cost=0],["zero reach",m=>m.discovery.reach=0],["invalid factor",m=>m.factors={maintenance:"yes"}]]){const m=copy(manifest);mutate(m);let rejected=false;try{build(m)}catch{rejected=true}assert(rejected,label);invalid.push(label);}
 const specimen=copy(manifest);specimen.factors={maintenance:true,hysteresis:true,local:true,search:true};const c=build(specimen),w=c.generate({seed:12,ticks:36}),b=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:"R1",b:"H1"});return {results,invalid,example:b.events.find(e=>e.rule==="search.connect")??null};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("discovery.mjs"))console.log(JSON.stringify(discoveryAudit(bindUniverse,discoveryRegistry,JSON.parse(readFileSync(new URL("../domains/rediscovery-commons.json",import.meta.url),"utf8"))),null,2));
