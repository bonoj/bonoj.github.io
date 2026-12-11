import {bindUniverse} from "../src/substrate.mjs";
import {valuationRegistry,valuationPacket,verifyValuationPacket,forecast,evidenceClass,valueActions} from "../src/valuation.mjs";
import {readFileSync} from "node:fs";
export function valuationAudit(bindUniverse,valuationRegistry,valuationPacket,verifyValuationPacket,forecast,evidenceClass,valueActions,manifest,seeds=[900,901,902,903,904,905]){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),results=[];let actions=0,settlements=0,packets=0,probabilityChecks=0;
 const v=manifest.inquiry;
 assert(forecast(null,{yes:3,no:0},3,true)===7500&&forecast(null,{yes:0,no:3},3,true)===2500&&forecast(null,{yes:3,no:0},3,false)===5000,"controlled calibration");
 const plan=valueActions([{supplier:"R0",unknown:true,margin:0},{supplier:"R1",margin:10000}],{...v,learned:false,energy:0,used:0,quarantine:0,tick:4},()=>null);
 assert(plan.candidates.length===5&&plan.selected.action==="commit"&&plan.selected.target==="R1"&&plan.candidates.filter(x=>x.action==="investigate").every(x=>!x.feasible),"controlled feasible options");
 const abstain=valueActions([{supplier:"R0",unknown:true,margin:0}],{...v,learned:true,energy:0,used:0,quarantine:0,tick:4},()=>null);
 assert(abstain.selected.action==="abstain","controlled abstention");
 for(const policy of ["fixed","learned"]){const m=copy(manifest);m.adjudication.policy=policy;const c=bindUniverse(m,valuationRegistry(m));
 for(const seed of seeds){const cfg={seed,ticks:36},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"}),shift=c.branch(cut,{mode:"historical",action:"scarcity",tick:12,rate:v.shiftRate}),campaign=c.branch(shift,{mode:"historical",action:"campaign",tick:13,a:"H0",b:"R4"});
 assert([w,cut,shift,campaign].every(x=>c.validate(x).ok)&&c.canon(w)===c.canon(c.generate(cfg)),"replay");
 const prefix=cut.events.filter(e=>e.tick<=12);assert(c.canon(prefix)===c.canon(shift.events.slice(0,prefix.length))&&shift.events[prefix.length].rule==="value.scarcity","matched rate intervention");
 const pre=c.replay({...cut,events:prefix}),post=c.replay({...shift,events:shift.events.slice(0,prefix.length+1)});assert(pre.entities.G0.attrs.rate>v.shiftRate&&post.entities.G0.attrs.rate===v.shiftRate,"actual scarcity change");pre.entities.G0.attrs.rate=v.shiftRate;assert(c.canon(pre.entities)===c.canon(post.entities)&&c.canon(pre.relations)===c.canon(post.relations),"rate-only change");
 const cp=shift.events.filter(e=>e.tick<=13),before=c.replay({...shift,events:cp}),after=c.replay({...campaign,events:campaign.events.slice(0,cp.length+1)});assert(c.canon(before.entities)===c.canon(after.entities)&&c.canon(before.relations)===c.canon(after.relations),"information-only change");
 const metric=b=>{let generated=0,spent=0,investigated=0,mistaken=0,connected=0,abstained=0,propagation=0,changed=0,brier=0,fixedBrier=0,forecasts=0,deliveredUnits=0,settledCommit=0,settledInquiry=0,inquiryReward=0,commitDelivery=0;const budgets={},seen=new Set(),outcomes={},ledger={},deliveries={},connections={},pending={},values={};const total=s=>Object.values(s.entities).reduce((n,e)=>n+e.attrs.energy,0);
 for(const e of b.events){
 if(e.rule.endsWith(".energize")){const x=e.effects.find(x=>x.op==="set"&&x.key==="energy"),r=e.reads.find(y=>y.key==="attr:"+x.entity+":energy");generated+=x.value-r.value;}
 else if(e.rule.endsWith(".replicate")){spent++;if(e.rule==="habitat.replicate")propagation++;}
 else if(e.rule==="morph.spawn")spent+=m.morphogenesis.birthCost;else if(e.rule==="economy.maintain")spent+=e.decision.cost;
 if(e.rule==="habitat.deliver"){const k=e.args.b+":"+e.args.a;deliveries[k]=(deliveries[k]??0)+1;deliveredUnits++;assert(e.effects.some(x=>x.op==="delivered"&&x.id===k&&x.value===deliveries[k]),"delivery witness");}
 if(["inquiry.sample","know.decide","inquiry.abstain"].includes(e.rule)){
 const d=e.decision,a=d.actor,key=a+":"+e.tick,row=d.actionPlan.selected;assert(!seen.has(key)&&a===e.args.a&&row.action===d.action&&row.target===d.selected,"exclusive selected action");seen.add(key);
 const old=e.reads.find(x=>x.key.startsWith("rel:conduit:"))?.value?.a;
 const targets=Array.from({length:m.epistemic.relayCount},(_,i)=>"R"+i).filter(x=>x!==old);
 assert(d.options.length===targets.length&&d.actionPlan.candidates.length===2*targets.length+1&&targets.every(x=>d.actionPlan.candidates.some(y=>y.action==="commit"&&y.target===x)&&d.actionPlan.candidates.some(y=>y.action==="investigate"&&y.target===x)),"exhaustive candidate enumeration");
 assert(d.options.every(x=>x.accounts.every(k=>k.endsWith(":"+a)))&&d.actionPlan.candidates.every(x=>x.score===x.immediate+x.delayed),"local evidence and utility components");
 const lookup=k=>values[a+":"+k]??null,ctx={...v,learned:policy==="learned",energy:d.actionPlan.energy,used:v.budget-d.actionPlan.budgetRemaining,quarantine:e.reads.find(x=>x.key==="quarantine:"+a)?.value??0,tick:e.tick};
 assert(c.canon(valueActions(d.options,ctx,lookup))===c.canon(d.actionPlan),"pre-outcome score reconstruction");
 const fixed=valueActions(d.options,{...ctx,learned:false},()=>null).selected;assert(c.canon(fixed)===c.canon(d.fixedSelection),"matched fixed counterfactual");
 changed+=Number(fixed.action!==row.action||fixed.target!==row.target);
 if(d.action!=="abstain"){
 const o=d.options.find(x=>x.supplier===d.selected),actual=Number(e.reads.find(x=>x.key==="attr:"+d.selected+":energy").value>=m.morphogenesis.rewireCost),cls=evidenceClass(o),k=a+":prob:"+cls,prior=values[k];
 assert(row.probability===forecast(o.unknown?null:o,prior,v.priorWeight,policy==="learned")&&d.calibration.actual===actual&&d.calibration.key==="prob:"+cls,"prequential prediction");
 const allowed=new Set([a,old,d.selected]);assert(e.reads.filter(x=>/^attr:R\d+:energy$/.test(x.key)).every(x=>allowed.has(x.key.split(":")[1])),"no other supplier stocks");
 values[k]={actor:a,key:"prob:"+cls,yes:(prior?.yes??0)+actual,no:(prior?.no??0)+1-actual};assert(c.canon(e.effects.find(x=>x.op==="valuation"&&x.id===k).value)===c.canon(values[k]),"calibration accounting");
 brier+=(row.probability-10000*actual)**2;fixedBrier+=(forecast(o.unknown?null:o,null,v.priorWeight,false)-10000*actual)**2;forecasts++;probabilityChecks++;
 const pair=a+":"+d.selected;if(d.action==="investigate"){investigated++;spent+=d.cost;budgets[a]=(budgets[a]??0)+d.cost;assert(budgets[a]<=v.budget&&d.cost===v.cost,"budget");const debit=e.effects.find(x=>x.op==="set"&&x.entity===a&&x.key==="energy");assert(debit.value===d.actionPlan.energy-v.cost,"actor debit");}
 else if(d.outcome==="connected"){connected++;spent+=d.cost;connections[pair]=(connections[pair]??0)+1;}else mistaken++;
 const q=e.effects.find(x=>x.op==="pendingValue");pending[e.id]=copy(q.value);assert(q.id===e.id&&q.value.baseline===(deliveries[pair]??0)&&q.value.connections===(connections[pair]??0)&&q.value.due===e.tick+v.delayHorizon*(d.action==="investigate"?2:1),"delayed baseline");
 }else{abstained++;assert(d.selected===null,"abstain");}
 actions++;
 }
 if(e.rule==="value.settle"){const d=e.decision,q=pending[d.origin],key=d.actor+":"+d.target;assert(q&&!q.settled&&q.actor===d.actor&&q.due===e.tick&&e.causes.includes(q.origin),"settle exactly once with provenance");const units=(deliveries[key]??0)-q.baseline,contacts=(connections[key]??0)-q.connections;assert(d.units===units&&d.contacts===contacts&&d.reward===units*v.deliveryValue+(contacts>0?v.benefit:0),"realized delayed reward");
 if(q.action==="commit"){settledCommit++;commitDelivery+=units;if(q.ok){const k=d.actor+":delivery:"+d.target,prior=values[k];values[k]={actor:d.actor,key:"delivery:"+d.target,units:(prior?.units??0)+units,count:(prior?.count??0)+1};}}
 else{settledInquiry++;inquiryReward+=d.reward;const k=d.actor+":inquiry:"+q.evidenceClass,prior=values[k];values[k]={actor:d.actor,key:"inquiry:"+q.evidenceClass,reward:(prior?.reward??0)+d.reward,count:(prior?.count??0)+1};}
 q.settled=true;settlements++;
 }}
 assert(total(b.genesis)+generated-spent===total(b.snapshot)&&c.canon(budgets)===c.canon(b.snapshot.inquiryBudgets),"conservation/budget");
 assert(c.canon(values)===c.canon(b.snapshot.valuation)&&c.canon(deliveries)===c.canon(b.snapshot.delivered),"learned ledger");
 return {links:Object.values(b.snapshot.relations).filter(x=>x.type==="conduit").length,investigated,mistaken,connected,abstained,propagation,changed,brier,fixedBrier,forecasts,deliveredUnits,settledCommit,settledInquiry,commitDelivery,inquiryReward,generated,spent,retained:total(b.snapshot)};
 };
 for(const b of [shift,campaign])for(const a of Object.values(b.snapshot.entities).filter(x=>x.type==="habitat")){const p=valuationPacket(b,a.id,m.trust.prior);assert(verifyValuationPacket(b,p,m.trust.prior).ok&&[...p.valuation,...p.pending,...p.settlements].every(x=>x.actor===a.id),"local packet");const bad=copy(p);bad.valuation.push({actor:"foreign"});assert(!verifyValuationPacket(b,bad,m.trust.prior).ok,"packet injection");packets++;}
 results.push({seed,policy,genesis:c.hash(w.genesis),base:metric(w),cut:metric(cut),shift:metric(shift),campaign:metric(campaign),digest:w.digest,cutDigest:cut.digest,shiftDigest:shift.digest,campaignDigest:campaign.digest});
 }}
 for(const x of results)assert(results.filter(y=>y.seed===x.seed).every(y=>y.genesis===x.genesis),"matched genesis");
 return {results,actions,settlements,packets,probabilityChecks};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("valuation.mjs"))console.log(JSON.stringify(valuationAudit(bindUniverse,valuationRegistry,valuationPacket,verifyValuationPacket,forecast,evidenceClass,valueActions,JSON.parse(readFileSync(new URL("../domains/valuation-commons.json",import.meta.url),"utf8"))),null,2));
