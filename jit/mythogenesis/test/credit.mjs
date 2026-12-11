import {bindUniverse} from "../src/substrate.mjs";
import {creditRegistry,creditPacket,verifyCreditPacket,creditFlags,aggregateFeedback,creditActions,forecast} from "../src/credit.mjs";
import {readFileSync} from "node:fs";
export function creditAudit(bindUniverse,creditRegistry,creditPacket,verifyCreditPacket,creditFlags,aggregateFeedback,creditActions,forecast,manifest,seeds=[1000,1001,1002,1003],policies=["fixed-cumulative","probability-cumulative","delivery-cumulative","inquiry-cumulative","all-cumulative","probability-recent","delivery-recent","inquiry-recent","all-recent"]){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),results=[],contrasts=[];let actions=0,feedbackChecks=0,packets=0,settlements=0,branches=0;
 const v=manifest.inquiry,physical=s=>({entities:s.entities,relations:s.relations,birthTicks:s.birthTicks});
 assert(aggregateFeedback([{tick:4,delta:{yes:1}},{tick:12,delta:{no:1}}],16,8).yes===undefined&&aggregateFeedback([{tick:4,delta:{yes:1}},{tick:12,delta:{no:1}}],16,null).yes===1,"recency fixture");
 for(const policy of policies){const m=copy(manifest);m.adjudication.policy=policy;const flags=creditFlags(policy),c=bindUniverse(m,creditRegistry(m));
 for(const seed of seeds){const cfg={seed,ticks:36},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"}),shift=c.branch(cut,{mode:"historical",action:"scarcity",tick:12,rate:v.shiftRate});
 assert([w,cut,shift].every(x=>c.validate(x).ok)&&c.canon(w)===c.canon(c.generate(cfg)),"repeat/replay");
 const prefix=cut.events.filter(e=>e.tick<=12),pre=c.replay({...cut,events:prefix}),post=c.replay({...shift,events:shift.events.slice(0,prefix.length+1)});assert(pre.entities.G0.attrs.rate>v.shiftRate&&post.entities.G0.attrs.rate===v.shiftRate,"actual shift");pre.entities.G0.attrs.rate=v.shiftRate;assert(c.canon(physical(pre))===c.canon(physical(post)),"rate-only intervention");
 const metric=b=>{let generated=0,spent=0,investigated=0,mistaken=0,connected=0,abstained=0,propagation=0,changed=0,brier=0,fixedBrier=0,forecasts=0,postBrier=0,postFixedBrier=0,postForecasts=0,delivered=0;const hist={},totals={},pending={},budgets={},seen=new Set();const total=s=>Object.values(s.entities).reduce((n,e)=>n+e.attrs.energy,0);
 for(const e of b.events){
 if(e.rule.endsWith(".energize")){const x=e.effects.find(x=>x.op==="set"&&x.key==="energy"),r=e.reads.find(y=>y.key==="attr:"+x.entity+":energy");generated+=x.value-r.value;}
 else if(e.rule.endsWith(".replicate")){spent++;if(e.rule==="habitat.replicate")propagation++;}else if(e.rule==="morph.spawn")spent+=m.morphogenesis.birthCost;else if(e.rule==="economy.maintain")spent+=e.decision.cost;
 if(e.rule==="habitat.deliver")delivered++;
 if(["inquiry.sample","know.decide","inquiry.abstain"].includes(e.rule)){
 const d=e.decision,a=d.actor,row=d.actionPlan.selected,key=a+":"+e.tick;assert(!seen.has(key)&&d.options.every(o=>o.accounts.every(k=>k.endsWith(":"+a))),"exclusive local action");seen.add(key);
 const ctx={...v,...flags,energy:d.actionPlan.energy,used:v.budget-d.actionPlan.budgetRemaining,quarantine:e.reads.find(x=>x.key==="quarantine:"+a)?.value??0,tick:e.tick};
 const lookup=k=>aggregateFeedback(hist[a+":"+k],e.tick,flags.recent?v.recencyWindow:null);
 assert(c.canon(creditActions(d.options,ctx,lookup))===c.canon(d.actionPlan),"reconstructed pre-outcome decision");
 const fixed=creditActions(d.options,{...ctx,...creditFlags("fixed-cumulative")},()=>null).selected;assert(c.canon(fixed)===c.canon(d.fixedSelection),"fixed counterfactual");
 changed+=Number(fixed.action!==row.action||fixed.target!==row.target);
 assert(row.action===d.action&&row.target===d.selected,"selected action");
 if(d.action==="investigate"){investigated++;spent+=d.cost;budgets[a]=(budgets[a]??0)+d.cost;assert(budgets[a]<=v.budget&&d.cost===v.cost,"budget");}
 else if(d.action==="commit"){if(d.outcome==="connected"){connected++;spent+=d.cost;}else mistaken++;}
 else abstained++;
 if(d.calibration){const o=d.options.find(x=>x.supplier===d.selected),actual=Number(e.reads.find(x=>x.key==="attr:"+d.selected+":energy").value>=m.morphogenesis.rewireCost);assert(actual===d.calibration.actual,"contact outcome");
 const old=e.reads.find(x=>x.key.startsWith("rel:conduit:"))?.value?.a;assert(e.reads.filter(x=>/^attr:R\d+:energy$/.test(x.key)).every(x=>[old,d.selected].includes(x.key.split(":")[1])),"no remote stock leakage");
 const x=(row.probability-10000*actual)**2,y=(forecast(o.unknown?null:o,null,v.priorWeight,false)-10000*actual)**2;brier+=x;fixedBrier+=y;forecasts++;if(e.tick>12){postBrier+=x;postFixedBrier+=y;postForecasts++;}}
 actions++;}
 if(e.rule==="value.settle"){const d=e.decision,q=pending[d.origin];assert(q&&!q.settled&&q.due===e.tick&&e.causes.includes(q.origin),"settlement provenance");settlements++;}
 for(const x of e.effects){if(x.op==="pendingValue")pending[x.id]=copy(x.value);if(x.op==="feedbackHistory"){const prior=hist[x.id]??[],sample=x.value.at(-1);assert(sample.origin===e.id&&sample.tick===e.tick&&c.canon(x.value.slice(0,-1))===c.canon(prior),"append-only feedback");const paired=e.effects.find(y=>y.op==="valuation"&&y.id===x.id),old=totals[x.id]??{};assert(paired&&Object.entries(sample.delta).every(([k,v])=>paired.value[k]===(old[k]??0)+v),"feedback delta");totals[x.id]=paired.value;hist[x.id]=x.value;feedbackChecks++;}}
 }
 assert(total(b.genesis)+generated-spent===total(b.snapshot)&&c.canon(budgets)===c.canon(b.snapshot.inquiryBudgets),"conservation/budget");assert(c.canon(hist)===c.canon(b.snapshot.feedbackHistory)&&c.canon(totals)===c.canon(b.snapshot.valuation),"feedback ledger");
 const censored=Object.values(pending).filter(x=>!x.settled);assert(censored.every(x=>x.due>cfg.ticks),"only horizon-censored outcomes");
 return {links:Object.values(b.snapshot.relations).filter(x=>x.type==="conduit").length,investigated,mistaken,connected,abstained,propagation,changed,brier,fixedBrier,forecasts,postBrier,postFixedBrier,postForecasts,delivered,censoredCommit:censored.filter(x=>x.action==="commit").length,censoredInquiry:censored.filter(x=>x.action==="investigate").length,spent,retained:total(b.snapshot)};};
 for(const a of Object.values(shift.snapshot.entities).filter(x=>x.type==="habitat")){const p=creditPacket(shift,a.id,m.trust.prior);assert(verifyCreditPacket(shift,p,m.trust.prior).ok&&p.feedbackHistory.every(x=>x.key.startsWith(a.id+":")),"packet");const bad=copy(p);bad.feedbackHistory.push({key:"foreign:prob:positive",samples:[]});assert(!verifyCreditPacket(shift,bad,m.trust.prior).ok,"packet injection");packets++;}
 results.push({seed,policy,genesis:c.hash(w.genesis),base:metric(w),cut:metric(cut),shift:metric(shift),digest:w.digest,cutDigest:cut.digest,shiftDigest:shift.digest});
 if(["all-cumulative","all-recent"].includes(policy)){
 const e=shift.events.find(e=>e.rule==="inquiry.sample"&&e.tick>12&&e.tick+2*v.delayHorizon<=cfg.ticks);
 if(!e){contrasts.push({seed,policy,censored:true,reason:"no complete post-shift inquiry window"});continue;}
 const a=e.decision.actor,target=e.decision.selected,due=e.tick+2*v.delayHorizon,arms={observed:shift};
 for(const treatment of ["blind","skip"]){const x=c.branch(shift,{mode:"historical",action:"credit",tick:e.tick-1,a,target,treatment});assert(c.validate(x).ok,"counterfactual replay");branches++;
 const z=x.events.find(z=>z.tick===e.tick&&z.decision?.actor===a&&["inquiry.sample","know.decide","inquiry.abstain"].includes(z.rule));assert(z?.decision.outcome==="withheld"&&c.canon(z.decision.actionPlan)===c.canon(e.decision.actionPlan),"same intended action");
 const before=c.replay({...shift,events:shift.events.slice(0,shift.events.indexOf(e))}),alt=c.replay({...x,events:x.events.slice(0,x.events.indexOf(z))});assert(c.canon(physical(before))===c.canon(physical(alt)),"matched pre-action physical state");
 assert(z.decision.cost===(treatment==="blind"?v.cost:0)&&!z.effects.some(y=>["account","verification","valuation","feedbackHistory","pendingValue"].includes(y.op)),"withhold observation and calibration");
 const after=c.replay({...shift,events:shift.events.slice(0,shift.events.indexOf(e)+1)}),altAfter=c.replay({...x,events:x.events.slice(0,x.events.indexOf(z)+1)});if(treatment==="skip")altAfter.entities[a].attrs.energy-=v.cost;assert(c.canon(physical(after))===c.canon(physical(altAfter)),"isolated immediate cost");
 arms[treatment]=x;}
 const measure=b=>{const es=b.events.filter(x=>x.tick>e.tick&&x.tick<=due),state=c.replay({...b,events:b.events.filter(x=>x.tick<=due)});return {units:es.filter(x=>x.rule==="habitat.deliver"&&x.args.b===a).length,targetUnits:es.filter(x=>x.rule==="habitat.deliver"&&x.args.b===a&&x.args.a===target).length,connections:es.filter(x=>x.rule==="know.decide"&&x.decision.actor===a&&x.decision.outcome==="connected").length,active:state.entities[a].attrs.active,energy:state.entities[a].attrs.energy};};
 contrasts.push({seed,policy,actor:a,target,tick:e.tick,due,origin:e.id,censored:false,observed:measure(arms.observed),blind:measure(arms.blind),skip:measure(arms.skip),blindDigest:arms.blind.digest,skipDigest:arms.skip.digest});
 }
 }}
 for(const x of results)assert(results.filter(y=>y.seed===x.seed).every(y=>y.genesis===x.genesis),"matched genesis");
 return {results,contrasts,actions,feedbackChecks,packets,settlements,branches};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("credit.mjs"))console.log(JSON.stringify(creditAudit(bindUniverse,creditRegistry,creditPacket,verifyCreditPacket,creditFlags,aggregateFeedback,creditActions,forecast,JSON.parse(readFileSync(new URL("../domains/credit-commons.json",import.meta.url),"utf8"))),null,2));
