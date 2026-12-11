import {bindUniverse} from "../src/substrate.mjs";
import {lineageRegistry,resolveLineage} from "../src/lineage.mjs";
import {decisionPacket,verifyDecisionPacket} from "../src/adjudication.mjs";
import {readFileSync} from "node:fs";
export function lineageAudit(bindUniverse,lineageRegistry,resolveLineage,decisionPacket,verifyDecisionPacket,manifest){
 const copy=x=>JSON.parse(JSON.stringify(x)),assert=(v,m)=>{if(!v)throw Error(m)},results=[],matched=new Map();let packets=0,echoes=0,example=null;
 const physical=s=>({entities:s.entities,relations:s.relations,birthTicks:s.birthTicks});
 const claim=(source,root,status)=>({holder:"H1",supplier:"R4",source,root,status,observed:3,learned:4,path:[source,"H1"]});
 const specimen=[["E1:H1",claim("H0","E0","known")],["E2:H1",claim("H2","E0","known")],["E3:H1",claim("R4","E3","unavailable")]];
 const control={vote:resolveLineage(specimen,4,12,"vote"),lineage:resolveLineage(specimen,4,12,"lineage")};assert(control.vote.selected==="R4"&&control.lineage.selected===null,"echo consensus");
 const metric=(w,root)=>({links:Object.values(w.snapshot.relations).filter(r=>r.type==="conduit").length,mistaken:w.events.filter(e=>e.rule==="know.decide"&&e.decision.outcome==="mistaken").length,connected:w.events.filter(e=>e.rule==="know.decide"&&e.decision.outcome==="connected").length,propagation:w.events.filter(e=>e.rule==="habitat.replicate").length,echoes:w.events.filter(e=>e.rule==="know.echo").length,injectedEchoes:root?w.events.filter(e=>e.rule==="know.echo"&&e.effects.some(x=>x.op==="account"&&x.value.root===root)).length:0,injectedDecisions:root?w.events.filter(e=>e.rule==="know.decide"&&e.decision.options.some(o=>o.supplier===e.decision.selected&&o.roots.includes(root))).length:0});
 for(const policy of ["vote","lineage"]){const m=copy(manifest);m.adjudication.policy=policy;const c=bindUniverse(m,lineageRegistry(m));
 for(let seed=400;seed<412;seed++){const cfg={seed,ticks:36},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"}),prefix=cut.events.filter(e=>e.tick<=3),pre=c.replay({...cut,events:prefix}),status=pre.entities.R4.attrs.energy>=m.morphogenesis.rewireCost?"unavailable":"known";
 const injected=c.branch(cut,{mode:"historical",action:"seedReport",tick:3,a:"H0",b:"R4",status}),root=injected.events[prefix.length].id,after=c.replay({...injected,events:injected.events.slice(0,prefix.length+1)});
 assert(c.canon(w)===c.canon(c.generate(cfg))&&[w,cut,injected].every(x=>c.validate(x).ok),"replay");assert(c.canon(prefix)===c.canon(injected.events.slice(0,prefix.length))&&c.canon(physical(pre))===c.canon(physical(after)),"physical intervention");
 const key=c.canon(physical(pre));if(policy==="vote")matched.set(seed,{key,status});else assert(matched.get(seed).key===key&&matched.get(seed).status===status,"matched policies");
 for(const x of [w,cut,injected]){const by=new Map(x.events.map(e=>[e.id,e]));for(const e of x.events.filter(e=>e.rule==="know.echo")){const v=e.effects.find(y=>y.op==="account").value,prior=e.reads.find(y=>y.key==="account:"+e.args.account).value;assert(v.root===prior.root&&v.observed===prior.observed&&v.status===prior.status&&v.path.length===new Set(v.path).size&&v.path.at(-1)===e.args.a&&e.causes.includes(e.args.account.split(":")[0]),"echo ancestry");assert(by.has(v.root),"root exists");echoes++;}
 for(const e of x.events.filter(e=>e.rule==="know.decide"))for(const o of e.decision.options){assert(o.accounts.every(k=>k.endsWith(":"+e.args.a)),"actor accounts");if(policy==="lineage")assert(o.support+o.opposition===o.roots.length,"one vote per root");}}
 for(const a of Object.values(injected.snapshot.entities).filter(e=>e.type==="habitat")){const p=decisionPacket(injected,a.id);assert(verifyDecisionPacket(injected,p).ok&&p.receipts.every(x=>x.receipt.actor===a.id),"packet");const bad=copy(p);bad.receipts.push({receipt:{actor:"remote"}});assert(!verifyDecisionPacket(injected,bad).ok,"foreign receipt");packets++;if(!example&&p.receipts.some(x=>x.receipt.options.some(o=>o.roots.includes(root))))example=p;}
 results.push({policy,seed,status,cut:metric(cut),injected:metric(injected,root),digest:w.digest,cutDigest:cut.digest,injectedDigest:injected.digest,physicalDiverged:c.canon(physical(cut.snapshot))!==c.canon(physical(injected.snapshot))});
 }}
 return {results,packets,echoes,control,example};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("lineage.mjs"))console.log(JSON.stringify(lineageAudit(bindUniverse,lineageRegistry,resolveLineage,decisionPacket,verifyDecisionPacket,JSON.parse(readFileSync(new URL("../domains/echo-commons.json",import.meta.url),"utf8"))),null,2));
