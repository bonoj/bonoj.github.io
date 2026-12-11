import {bindUniverse} from "../src/substrate.mjs";
import {registryFor} from "../src/network.mjs";
import {readFileSync} from "node:fs";
export function transferAudit(bindUniverse,registryFor,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),c=bindUniverse(manifest,registryFor(manifest)),results=[];
 const variation=copy(manifest);variation.mechanisms.decay.period=2;const faster=bindUniverse(variation,registryFor(variation));
 for(let seed=0;seed<12;seed++){
  const cfg={seed,ticks:24},w=c.generate(cfg),repeat=c.generate(cfg),dry=c.branch(w,{mode:"genesis",action:"dry",n:0}),isolated=c.branch(w,{mode:"historical",action:"isolate",tick:5,a:"M0",b:"C1"}),rapid=faster.generate(cfg);
  assert(c.canon(w)===c.canon(repeat)&&[w,dry,isolated].every(x=>c.validate(x).ok)&&faster.validate(rapid).ok,"replay");
  const prefix=w.events.filter(e=>e.tick<=5);assert(c.canon(prefix)===c.canon(isolated.events.slice(0,prefix.length)),"prefix");
  const by=new Map(w.events.map(e=>[e.id,e])),coupled=w.events.filter(e=>e.rule==="replicate"&&e.causes.some(id=>by.get(id)?.rule==="deliver")).length;assert(coupled>0,"coupled");
  const count=(x,id)=>x.events.filter(e=>e.rule==="replicate"&&(!id||e.args.b===id)).length;
  assert(count(dry)===0&&count(isolated,"C1")<count(w,"C1"),"intervention");
  const packet=c.packet(w,{id:"C1",limit:8});assert(c.verifyPacket(w,packet).ok,"packet");
  assert(c.canon(w.events)!==c.canon(rapid.events),"parameter sensitivity");
  results.push({seed,digest:w.digest,events:w.events.length,coupled,prefix:prefix.length,base:count(w,"C1"),isolated:count(isolated,"C1"),dry:count(dry),fastDecayEvents:rapid.events.length,fastDecayCopies:count(rapid),baseCopies:count(w),fastDecayDigest:rapid.digest,isolatedDigest:isolated.digest,dryDigest:dry.digest});
 }
 const invalid=[];for(const [label,mutate] of [["disconnected cost port",m=>m.mechanisms.propagation.costStock="spores"],["wrong relation port",m=>m.mechanisms.supply.relation="symbiosis"],["unknown stock",m=>m.mechanisms.supply.sourceStock="void"],["zero lot",m=>m.mechanisms.supply.lot=0],["excess initial stock",m=>m.genesisTemplate.initialQuantity=99],["offset mismatch",m=>m.genesisTemplate.targetPrefix="Z"]]){const m=copy(manifest);mutate(m);let rejected=false;try{registryFor(m)}catch{rejected=true}assert(rejected,label);invalid.push(label);}
 return {results,invalid,manifestDigest:c.manifestDigest,packet:c.packet(c.generate({seed:3,ticks:24}),{id:"C1",limit:8})};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("transfer.mjs"))console.log(JSON.stringify(transferAudit(bindUniverse,registryFor,JSON.parse(readFileSync(new URL("../domains/lichen-caravan.json",import.meta.url),"utf8"))),null,2));
