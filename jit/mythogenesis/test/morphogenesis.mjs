import {bindUniverse} from "../src/substrate.mjs";
import {adaptiveRegistry} from "../src/morphogenesis.mjs";
import {readFileSync} from "node:fs";
export function morphAudit(bindUniverse,adaptiveRegistry,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),build=m=>bindUniverse(m,adaptiveRegistry(m)),c=build(manifest),results=[];
 const stress=copy(manifest);stress.graph.entities.find(e=>e.id==="G0").attrs.rate=0;const sc=build(stress);
 for(let seed=0;seed<12;seed++){const cfg={seed,ticks:36},w=c.generate(cfg),repeat=c.generate(cfg),fixed=c.generate({...cfg,adaptive:false}),branch=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:"R1",b:"H1"}),dark=sc.generate(cfg);
  assert(c.canon(w)===c.canon(repeat)&&[w,fixed,branch].every(x=>c.validate(x).ok)&&sc.validate(dark).ok,"repeat/replay");const prefix=w.events.filter(e=>e.tick<=2);assert(c.canon(prefix)===c.canon(branch.events.slice(0,prefix.length)),"prefix");
  const count=(x,k)=>x.events.filter(e=>e.rule==="morph."+k).length,created=w.events.filter(e=>e.rule==="morph.spawn").flatMap(e=>e.effects.filter(x=>x.op==="create").map(x=>x.entity.id));assert(created.length===3&&new Set(created).size===3&&created.every(id=>!w.genesis.entities[id]),"birth identities");assert(count(w,"rewire")>0&&count(fixed,"rewire")===0&&count(fixed,"spawn")===0,"control");assert(count(dark,"retire")===4&&count(dark,"abandon")===4,"retirement");
  for(const id of created){const p=c.packet(w,{id,limit:8});assert(c.verifyPacket(w,p).ok,"new entity packet");assert(w.events.some(e=>e.rule==="morph.spawn"&&e.effects.some(x=>x.op==="create"&&x.entity.id===id)&&e.id===w.snapshot.origins["entity:"+id]),"birth origin");}
  const rewires=w.events.filter(e=>e.rule==="morph.rewire");assert(rewires.every(e=>e.decision&&e.effects.some(x=>x.op==="relation")),"choice trace");
  assert(Object.values(dark.snapshot.entities).filter(e=>e.type==="habitat").every(e=>e.attrs.active===0&&!Object.values(dark.snapshot.relations).some(r=>r.a===e.id||r.b===e.id)),"tombstone");
  results.push({seed,digest:w.digest,events:w.events.length,fixedEvents:fixed.events.length,spawn:created.length,rewire:rewires.length,branchRewire:count(branch,"rewire"),retire:count(dark,"retire"),abandon:count(dark,"abandon"),prefix:prefix.length,branchDigest:branch.digest,stressDigest:dark.digest});
 }
 const invalid=[];for(const [label,mutate] of [["entity bound",m=>m.morphogenesis.maxEntities=2],["zero construction cost",m=>m.morphogenesis.birthCost=0],["invalid new capacity",m=>m.morphogenesis.newCapacity=0],["multiple incoming conduits",m=>m.graph.relations.push({type:"conduit",a:"R0",b:"H1"})]]){const m=copy(manifest);mutate(m);let rejected=false;try{build(m).generate({seed:0,ticks:36})}catch{rejected=true}assert(rejected,label);invalid.push(label);}
 const w=c.generate({seed:3,ticks:36});return {results,invalid,manifestDigest:c.manifestDigest,packet:c.packet(w,{id:"H4",limit:8}),birth:w.events.find(e=>e.rule==="morph.spawn"),rewire:w.events.find(e=>e.rule==="morph.rewire")};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("morphogenesis.mjs"))console.log(JSON.stringify(morphAudit(bindUniverse,adaptiveRegistry,JSON.parse(readFileSync(new URL("../domains/growing-commons.json",import.meta.url),"utf8"))),null,2));
