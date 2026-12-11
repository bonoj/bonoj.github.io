import {bindUniverse} from "../src/substrate.mjs";
import {agencyRegistry,agencyPacket,verifyAgencyPacket,rankInquiry} from "../src/agency.mjs";
import {readFileSync} from "node:fs";
export function agencyAudit(bindUniverse,agencyRegistry,agencyPacket,verifyAgencyPacket,rankInquiry,manifest,rateCaps=[6,12],seeds=[700,701,702,703,704,705]){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),results=[];let checks=0,packets=0;
 assert(rankInquiry([{supplier:"R0",margin:10000},{supplier:"R1",margin:0},{supplier:"R2",margin:0,currentAvailability:"known"}],3)[0].supplier==="R1","controlled uncertainty");
 for(const rateCap of rateCaps)for(const policy of ["restraint","rotate","targeted"]){
 const m=copy(manifest);m.adjudication.policy=policy;m.inquiry.rateCap=rateCap;
 const c=bindUniverse(m,agencyRegistry(m));for(const seed of seeds){
 const cfg={seed,ticks:28},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"});
 assert(c.canon(w)===c.canon(c.generate(cfg))&&[w,cut].every(x=>c.validate(x).ok),"repeat/replay");
 const metric=b=>{let generated=0,spent=0,investigated=0,foregone=0,mistaken=0,connected=0,abstained=0,propagation=0;const budgets={},actions=new Set(),total=s=>Object.values(s.entities).reduce((n,e)=>n+e.attrs.energy,0);
 for(const e of b.events){
 if(e.rule.endsWith(".energize")){const x=e.effects.find(x=>x.op==="set"&&x.key==="energy"),before=e.reads.find(y=>y.key==="attr:"+x.entity+":energy");generated+=x.value-before.value;}
 else if(e.rule.endsWith(".replicate")){spent++;if(e.rule==="habitat.replicate")propagation++;}
 else if(e.rule==="morph.spawn")spent+=m.morphogenesis.birthCost;
 else if(e.rule==="economy.maintain")spent+=e.decision.cost;
 if(["inquiry.sample","inquiry.abstain","know.decide"].includes(e.rule)){
 const d=e.decision,key=d.actor+":"+e.tick;assert(!actions.has(key),"exclusive action");actions.add(key);
 assert(d.actor===e.args.a&&e.effects.some(x=>x.op==="receipt"&&x.value.action===d.action)&&d.options.every(o=>o.accounts.every(k=>k.endsWith(":"+d.actor))),"actor receipt");
 if(d.action==="investigate"){
 const before=e.reads.find(x=>x.key==="attr:"+d.actor+":energy").value,after=e.effects.find(x=>x.op==="set"&&x.entity===d.actor&&x.key==="energy").value;
 const stock=e.reads.find(x=>x.key==="attr:"+d.supplier+":energy").value;
 budgets[d.actor]=(budgets[d.actor]??0)+d.cost;
 assert(policy!=="restraint"&&before-after===m.inquiry.cost&&d.cost===m.inquiry.cost&&budgets[d.actor]<=m.inquiry.budget&&d.budgetRemaining===m.inquiry.budget-budgets[d.actor]&&d.status===(stock>=m.morphogenesis.rewireCost?"known":"unavailable"),"paid bounded inquiry");
 if(policy==="rotate")assert(d.supplier==="R"+((Number(d.actor.slice(1))+Math.floor(e.tick/m.inquiry.period))%m.epistemic.relayCount),"rotation");
 if(policy==="targeted"){const old=e.reads.find(x=>x.key.startsWith("rel:conduit:"))?.value?.a;assert(d.supplier===rankInquiry(d.options,m.epistemic.relayCount).find(o=>o.supplier!==old).supplier,"target ranking");}
 investigated++;spent+=d.cost;foregone+=Number(!!d.foregoneCommitment);
 }else if(d.action==="commit"){if(d.outcome==="connected"){connected++;spent+=m.morphogenesis.rewireCost;}else mistaken++;}
 else {assert(d.action==="abstain"&&d.selected===null,"abstention");abstained++;}
 checks++;
 }}
 assert(total(b.genesis)+generated-spent===total(b.snapshot),"conservation");
 assert(c.canon(budgets)===c.canon(b.snapshot.inquiryBudgets),"budget ledger");
 return {links:Object.values(b.snapshot.relations).filter(x=>x.type==="conduit").length,investigated,foregone,mistaken,connected,abstained,propagation,generated,spent,retained:total(b.snapshot)};
 };
 for(const a of Object.values(cut.snapshot.entities).filter(x=>x.type==="habitat")){const p=agencyPacket(cut,a.id,m.trust.prior);assert(verifyAgencyPacket(cut,p,m.trust.prior).ok&&p.receipts.every(x=>x.receipt.actor===a.id),"packet");const bad=copy(p);bad.inquirySpent++;assert(!verifyAgencyPacket(cut,bad,m.trust.prior).ok,"packet injection");packets++;}
 results.push({rateCap,policy,seed,base:metric(w),cut:metric(cut),genesis:c.hash(w.genesis),digest:w.digest,cutDigest:cut.digest});
 }}
 for(const r of results)assert(results.filter(x=>x.seed===r.seed&&x.rateCap===r.rateCap).every(x=>x.genesis===r.genesis),"matched genesis");
 return {results,checks,packets};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("epistemic-agency.mjs"))console.log(JSON.stringify(agencyAudit(bindUniverse,agencyRegistry,agencyPacket,verifyAgencyPacket,rankInquiry,JSON.parse(readFileSync(new URL("../domains/agency-commons.json",import.meta.url),"utf8"))),null,2));
