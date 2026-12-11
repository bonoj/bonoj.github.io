import {bindUniverse} from "../src/substrate.mjs";
import {situatedRegistry,situatedPacket,verifySituatedPacket,rankInquiry,scoreActions} from "../src/situated.mjs";
import {readFileSync} from "node:fs";
export function situatedAudit(bindUniverse,situatedRegistry,situatedPacket,verifySituatedPacket,rankInquiry,scoreActions,manifest,rateCaps=[6,12],seeds=[800,801,802,803],policies=["restraint","rotate","targeted","choice-rotate","choice-targeted","parallel-rotate","parallel-targeted"]){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),results=[];let checks=0,packets=0;
 assert(rankInquiry([{supplier:"R0",margin:10000},{supplier:"R1",margin:0},{supplier:"R2",margin:0,currentAvailability:"known"}],3)[0].supplier==="R1","controlled uncertainty");
 for(const rateCap of rateCaps)for(const policy of policies){
 const m=copy(manifest);m.adjudication.policy=policy;m.inquiry.rateCap=rateCap;
 const c=bindUniverse(m,situatedRegistry(m));for(const seed of seeds){
 const cfg={seed,ticks:28},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"});
 const prefix=cut.events.filter(e=>e.tick<=3),pre=c.replay({...cut,events:prefix}),campaign=c.branch(cut,{mode:"historical",action:"campaign",tick:3,a:"H0",b:"R4"}),post=c.replay({...campaign,events:campaign.events.slice(0,prefix.length+1)}); const physical=s=>({entities:s.entities,relations:s.relations,birthTicks:s.birthTicks}); assert(c.canon(physical(pre))===c.canon(physical(post)),"matched misinformation");assert(c.canon(w)===c.canon(c.generate(cfg))&&[w,cut,campaign].every(x=>c.validate(x).ok),"repeat/replay");
 const metric=b=>{let generated=0,spent=0,investigated=0,foregone=0,mistaken=0,connected=0,abstained=0,propagation=0;const budgets={},actions=new Set(),total=s=>Object.values(s.entities).reduce((n,e)=>n+e.attrs.energy,0);
 for(const e of b.events){
 if(e.rule.endsWith(".energize")){const x=e.effects.find(x=>x.op==="set"&&x.key==="energy"),before=e.reads.find(y=>y.key==="attr:"+x.entity+":energy");generated+=x.value-before.value;}
 else if(e.rule.endsWith(".replicate")){spent++;if(e.rule==="habitat.replicate")propagation++;}
 else if(e.rule==="morph.spawn")spent+=m.morphogenesis.birthCost;
 else if(e.rule==="economy.maintain")spent+=e.decision.cost;
 if(["inquiry.sample","inquiry.abstain","know.decide"].includes(e.rule)){
 const d=e.decision,key=d.actor+":"+e.tick+(policy.startsWith("parallel-")?":"+Number(d.action==="investigate"):"");assert(!actions.has(key),"exclusive action");actions.add(key);assert(d.actionPlan.candidates.length===3,"three candidates");if(policy.startsWith("choice-"))assert(d.actionPlan.selected.action===d.action,"utility choice");
 assert(d.actor===e.args.a&&e.effects.some(x=>x.op==="receipt"&&x.value.action===d.action)&&d.options.every(o=>o.accounts.every(k=>k.endsWith(":"+d.actor))),"actor receipt");
 if(d.action==="investigate"){
 const before=e.reads.find(x=>x.key==="attr:"+d.actor+":energy").value,after=e.effects.find(x=>x.op==="set"&&x.entity===d.actor&&x.key==="energy").value;
 const stock=e.reads.find(x=>x.key==="attr:"+d.supplier+":energy").value;
 budgets[d.actor]=(budgets[d.actor]??0)+d.cost;
 assert(policy!=="restraint"&&before-after===m.inquiry.cost&&d.cost===m.inquiry.cost&&budgets[d.actor]<=m.inquiry.budget&&d.budgetRemaining===m.inquiry.budget-budgets[d.actor]&&d.status===(stock>=m.morphogenesis.rewireCost?"known":"unavailable"),"paid bounded inquiry");
 const old=e.reads.find(x=>x.key.startsWith("rel:conduit:"))?.value?.a;
 const targets=rankInquiry(d.options,m.epistemic.relayCount).filter(o=>o.supplier!==old);
 assert(targets.some(o=>o.supplier===d.supplier),"matched candidate set");
 if(policy.endsWith("rotate")){const start=(Number(d.actor.slice(1))+Math.floor(e.tick/m.inquiry.period))%m.epistemic.relayCount;assert(d.supplier==="R"+(old==="R"+start?(start+1)%m.epistemic.relayCount:start),"rotation");}
 if(policy.endsWith("targeted"))assert(d.supplier===targets[0].supplier,"target ranking");
 investigated++;spent+=d.cost;foregone+=Number(!!d.foregoneCommitment);
 }else if(d.action==="commit"){if(d.outcome==="connected"){connected++;spent+=m.morphogenesis.rewireCost;}else mistaken++;}
 else {assert(d.action==="abstain"&&d.selected===null,"abstention");abstained++;}
 checks++;
 }}
 assert(total(b.genesis)+generated-spent===total(b.snapshot),"conservation");
 assert(c.canon(budgets)===c.canon(b.snapshot.inquiryBudgets),"budget ledger");
 return {links:Object.values(b.snapshot.relations).filter(x=>x.type==="conduit").length,investigated,foregone,mistaken,connected,abstained,propagation,generated,spent,retained:total(b.snapshot)};
 };
 for(const a of Object.values(cut.snapshot.entities).filter(x=>x.type==="habitat")){const p=situatedPacket(cut,a.id,m.trust.prior);assert(verifySituatedPacket(cut,p,m.trust.prior).ok&&p.receipts.every(x=>x.receipt.actor===a.id),"packet");const bad=copy(p);bad.inquirySpent++;assert(!verifySituatedPacket(cut,bad,m.trust.prior).ok,"packet injection");packets++;}
 results.push({rateCap,policy,seed,base:metric(w),cut:metric(cut),campaign:metric(campaign),campaignDigest:campaign.digest,genesis:c.hash(w.genesis),digest:w.digest,cutDigest:cut.digest});
 }}
 for(const r of results)assert(results.filter(x=>x.seed===r.seed&&x.rateCap===r.rateCap).every(x=>x.genesis===r.genesis),"matched genesis");
 return {results,checks,packets};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("situated-choice.mjs"))console.log(JSON.stringify(situatedAudit(bindUniverse,situatedRegistry,situatedPacket,verifySituatedPacket,rankInquiry,scoreActions,JSON.parse(readFileSync(new URL("../domains/situated-commons.json",import.meta.url),"utf8"))),null,2));
