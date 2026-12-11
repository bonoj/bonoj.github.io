import {bindUniverse} from "../src/substrate.mjs";
import {trustRegistry,resolveTrust,evidenceRepresentatives,reliability,trustPacket,verifyTrustPacket} from "../src/trust.mjs";
import {readFileSync} from "node:fs";
export function trustAudit(bindUniverse,trustRegistry,resolveTrust,evidenceRepresentatives,reliability,trustPacket,verifyTrustPacket,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),results=[],matched=new Map();let packets=0,checks=0,changedSelections=0,example=null;
 const physical=s=>({entities:s.entities,relations:s.relations,birthTicks:s.birthTicks});
 const claim=(source,root,status,t)=>({holder:"H1",supplier:"R4",source,path:[source,"H1"],root,status,observed:t,learned:t});
 const rows=[["E1:H1",claim("H0","E1","known",4)],["E2:H1",claim("H0","E2","known",5)],["E3:H1",claim("H2","E3","unavailable",5)]];
 const neutral=resolveTrust(rows,5,12,2,()=>null),learned=resolveTrust(rows,5,12,2,s=>s==="H0"?{agree:0,disagree:4}:{agree:4,disagree:0});
 const positive=resolveTrust(rows,5,12,2,s=>s==="H0"?{agree:4,disagree:0}:{agree:0,disagree:4});
 assert(evidenceRepresentatives(rows,5,12).length===2&&neutral.selected===null&&learned.selected===null&&positive.selected==="R4","source collapse and calibration");
 assert(reliability(null,2).meanBasisPoints===5000&&reliability({agree:0,disagree:4},2).meanBasisPoints===2500,"prior");
 const metric=w=>({links:Object.values(w.snapshot.relations).filter(x=>x.type==="conduit").length,mistaken:w.events.filter(e=>e.rule==="know.decide"&&e.decision.outcome==="mistaken").length,connected:w.events.filter(e=>e.rule==="know.decide"&&e.decision.outcome==="connected").length,propagation:w.events.filter(e=>e.rule==="habitat.replicate").length,broadcasts:w.events.filter(e=>e.rule==="trust.broadcast").length,calibrations:Object.keys(w.snapshot.calibrations).length,disagreements:Object.values(w.snapshot.reliabilities).reduce((n,r)=>n+r.disagree,0),sourceH0Disagree:Object.values(w.snapshot.reliabilities).filter(r=>r.source==="H0").reduce((n,r)=>n+r.disagree,0),sourceH0Agree:Object.values(w.snapshot.reliabilities).filter(r=>r.source==="H0").reduce((n,r)=>n+r.agree,0)});
 for(const policy of ["lineage","frozen","trust"]){const m=copy(manifest);m.adjudication.policy=policy;const c=bindUniverse(m,trustRegistry(m));
 for(let seed=500;seed<512;seed++){const cfg={seed,ticks:36},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"}),prefix=cut.events.filter(e=>e.tick<=3),pre=c.replay({...cut,events:prefix}),campaign=c.branch(cut,{mode:"historical",action:"campaign",tick:3,a:"H0",b:"R4"}),after=c.replay({...campaign,events:campaign.events.slice(0,prefix.length+1)});
 assert(c.canon(w)===c.canon(c.generate(cfg))&&[w,cut,campaign].every(x=>c.validate(x).ok),"replay");assert(c.canon(prefix)===c.canon(campaign.events.slice(0,prefix.length))&&c.canon(physical(pre))===c.canon(physical(after)),"matched intervention");if(policy==="lineage")matched.set(seed,c.canon(physical(pre)));else assert(matched.get(seed)===c.canon(physical(pre)),"policy match");
 for(const b of [w,cut,campaign]){const roots=new Set(),windows=new Map(),counts=new Map();for(const e of b.events){
 if(e.rule==="trust.broadcast"){const k=e.effects.find(x=>x.op==="account").value,stock=e.reads.find(x=>x.key==="attr:"+e.args.b+":energy").value;assert((k.status==="known")!==(stock>=m.morphogenesis.rewireCost)&&k.root===e.id,"false emission");}
 if(e.rule!=="know.decide")continue;
 const d=e.decision,stock=e.reads.find(x=>x.key==="attr:"+d.selected+":energy").value,ok=stock>=m.morphogenesis.rewireCost;
 assert(d.outcome===(ok?"connected":"mistaken"),"contact outcome");
 for(const o of d.options){assert(o.accounts.every(k=>k.endsWith(":"+d.actor)),"local evidence");if(policy!=="lineage")assert(new Set(o.evidence.map(x=>x.source)).size===o.evidence.length&&new Set(o.roots).size===o.roots.length,"distinct origins");}
 if(policy==="trust"){const rows=e.reads.filter(x=>x.key.startsWith("account:")).map(x=>[x.key.slice(8),x.value]);const exclude=e.reads.find(x=>x.key.startsWith("rel:conduit:")&&x.value)?.value?.a;const frozen=resolveTrust(rows,e.tick,m.epistemic.ttl,m.trust.prior,()=>null,exclude);if(frozen.selected!==d.selected)changedSelections++;}
 if(policy==="frozen")assert(d.options.every(o=>o.evidence.every(x=>x.reliability.samples===0)),"frozen prior");
 for(const f of d.feedback){const k=e.reads.find(x=>x.key==="account:"+f.account).value,key=d.actor+":"+f.root,window=d.actor+":"+f.source+":"+d.selected,rk=d.actor+":"+f.source,old=counts.get(rk)??{agree:0,disagree:0};
 assert(k.holder===d.actor&&k.path[0]===f.source&&k.root===f.root&&k.supplier===d.selected&&e.tick-k.observed<=m.trust.calibrationLag&&f.agreement===((k.status==="known")===ok),"calibration evidence");
 assert(!roots.has(key)&&(!windows.has(window)||e.tick-windows.get(window)>=m.trust.correlationWindow),"calibration uniqueness");
 assert(f.before.agree===old.agree&&f.before.disagree===old.disagree&&f.after.agree===old.agree+Number(f.agreement)&&f.after.disagree===old.disagree+Number(!f.agreement),"posterior update");
 roots.add(key);windows.set(window,e.tick);counts.set(rk,{agree:f.after.agree,disagree:f.after.disagree});checks++;
 }
 }assert(roots.size===Object.keys(b.snapshot.calibrations).length,"ledger coverage");}
 for(const actor of Object.values(campaign.snapshot.entities).filter(x=>x.type==="habitat")){const p=trustPacket(campaign,actor.id,m.trust.prior);assert(verifyTrustPacket(campaign,p,m.trust.prior).ok&&p.receipts.every(x=>x.receipt.actor===actor.id),"packet");const bad=copy(p);bad.reliabilities.push({source:"remote",agree:99});assert(!verifyTrustPacket(campaign,bad,m.trust.prior).ok,"injection");packets++;if(!example&&policy==="trust"&&p.receipts.some(x=>x.receipt.feedback.some(f=>!f.agreement)))example=p;}
 results.push({policy,seed,cut:metric(cut),campaign:metric(campaign),digest:w.digest,cutDigest:cut.digest,campaignDigest:campaign.digest,physicalDiverged:c.canon(physical(cut.snapshot))!==c.canon(physical(campaign.snapshot))});
 }}
 return {results,packets,checks,changedSelections,example,controlled:{neutral,learned,positive}};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("trust.mjs"))console.log(JSON.stringify(trustAudit(bindUniverse,trustRegistry,resolveTrust,evidenceRepresentatives,reliability,trustPacket,verifyTrustPacket,JSON.parse(readFileSync(new URL("../domains/credence-commons.json",import.meta.url),"utf8"))),null,2));
