import {trustRegistry,resolveTrust,trustPacket} from "./trust.mjs";
const copy=x=>JSON.parse(JSON.stringify(x));
export function creditFlags(policy){const [kind,mode]=policy.split("-");if(!["fixed","probability","delivery","inquiry","all"].includes(kind)||!["cumulative","recent"].includes(mode))throw Error("credit policy");return {learnProbability:kind==="probability"||kind==="all",learnDelivery:kind==="delivery"||kind==="all",learnInquiry:kind==="inquiry"||kind==="all",recent:mode==="recent"};}
export function aggregateFeedback(samples,tick,window){const out={};for(const x of samples??[]){if(x.tick>tick||window!==null&&tick-x.tick>window)continue;for(const [k,v] of Object.entries(x.delta))out[k]=(out[k]??0)+v;}return out;}
export function evidenceClass(o){return o?.currentAvailability==="known"?"verified-yes":o?.currentAvailability==="unavailable"?"verified-no":(!o||o.unknown)?"unknown":o.margin>=2000?"positive":o.margin<=-2000?"negative":"mixed";}
export function forecast(o,counts,weight,learned){const base=o?.currentAvailability==="known"?9000:o?.currentAvailability==="unavailable"?1000:o?Math.max(500,Math.min(9500,5000+Math.floor(o.margin/2))):5000;
 return learned?Math.floor((base*weight+10000*(counts?.yes??0))/(weight+(counts?.yes??0)+(counts?.no??0))):base;}
export function creditActions(options,context,lookup){const c=context,rows=[],cost=Math.ceil(c.cost*100/Math.max(1,c.energy));const eligible=c.tick%c.period===0&&c.tick>=c.quarantine&&c.used+c.cost<=c.budget&&c.energy>=c.cost;
 const commitScores=new Map(),deliveryEstimates=new Map();
 for(const o of options){const cls=evidenceClass(o),p=forecast(o.unknown?null:o,lookup("prob:"+cls),c.priorWeight,c.learnProbability),d=lookup("delivery:"+o.supplier),expected=c.learnDelivery?Math.floor((c.priorDelivery*c.deliveryValue*c.priorWeight+(d?.units??0)*c.deliveryValue)/(c.priorWeight+(d?.count??0))):c.priorDelivery*c.deliveryValue;
 deliveryEstimates.set(o.supplier,expected);
 const immediate=Math.floor((p*c.benefit-(10000-p)*c.failureCost)/10000),delayed=Math.floor(p*expected*c.discount/100000000);
 const feasible=!o.unknown;const row={action:"commit",target:o.supplier,evidenceClass:cls,probability:p,immediate,delayed,score:immediate+delayed,feasible};rows.push(row);if(feasible)commitScores.set(o.supplier,row.score);}
 for(const o of options){const row=rows.find(x=>x.action==="commit"&&x.target===o.supplier),p=row.probability,other=Math.max(0,...[...commitScores].filter(([k])=>k!==o.supplier).map(([,v])=>v));const expectedIfYes=c.benefit+Math.floor(deliveryEstimates.get(o.supplier)*c.discount/10000);
 const prior=Math.floor((p*Math.max(other,expectedIfYes)+(10000-p)*other)/10000);
 const d=lookup("inquiry:"+row.evidenceClass),future=c.learnInquiry?Math.floor((prior*c.priorWeight+(d?.reward??0))/(c.priorWeight+(d?.count??0))):prior;
 const immediate=-cost,delayed=Math.floor(future*c.discount/10000)-c.delayCost;
 rows.push({action:"investigate",target:o.supplier,evidenceClass:row.evidenceClass,probability:p,immediate,delayed,score:immediate+delayed,feasible:eligible});}
 rows.push({action:"abstain",target:null,immediate:0,delayed:0,score:0,feasible:true});
 const selected=rows.filter(x=>x.feasible).sort((a,b)=>b.score-a.score||["abstain","commit","investigate"].indexOf(a.action)-["abstain","commit","investigate"].indexOf(b.action)||String(a.target).localeCompare(String(b.target)))[0];
 return {candidates:rows,selected,energy:c.energy,budgetRemaining:c.budget-c.used};}
export function creditRegistry(input){
 const m=copy(input),p=m.epistemic,u=m.trust,v=m.inquiry,policy=m.adjudication.policy,flags=creditFlags(policy);
 if(!Number.isInteger(v.recencyWindow)||v.recencyWindow<1)throw Error("recency window");
 for(const k of ["priorWeight","delayHorizon","deliveryValue","priorDelivery","shiftRate","cost","period","budget","rateCap","benefit","failureCost","delayCost","discount","verificationTTL"])if(!Number.isSafeInteger(v[k])||v[k]<1)throw Error("valuation "+k);
 if(v.discount>10000||v.delayHorizon!==p.period||v.period!==p.period||v.shiftRate>v.rateCap)throw Error("valuation bounds");
 const r=trustRegistry({...m,adjudication:{...m.adjudication,policy:"trust"}}),g=r.genesis.graph;
 r.genesis.graph=cfg=>{const s=g(cfg);s.entities.G0.attrs.rate=Math.min(s.entities.G0.attrs.rate,v.rateCap);return {...s,verifications:{},inquiryBudgets:{},valuation:{},pendingValue:{},delivered:{},connections:{},settlements:{},feedbackHistory:{},creditInterventions:{}};};
 const incoming=(s,a)=>Object.values(s.relations).find(x=>x.type==="conduit"&&x.b===a);
 const active=(s,a)=>s.entities[a]?.type==="habitat"&&s.entities[a].attrs.active===1;
 const eligible=(s,a,t)=>{const old=incoming(s,a);return active(s,a)&&(!old||t-old.since>=m.economics.minTenure&&s.entities[old.a].attrs.energy===0);};
 const getValue=(c,k)=>c.read("valuation:"+c.a+":"+k,c.s.valuation[c.a+":"+k]??null);
 const putValue=(c,k,value)=>{const id=c.a+":"+k,old=c.read("valuation:"+id,c.s.valuation[id]??null),history=c.read("feedbackHistory:"+id,c.s.feedbackHistory[id]??[]);const delta=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,v-(old?.[k]??0)]));c.record("valuation","valuation",id,{actor:c.a,key:k,...value});c.record("feedbackHistory","feedbackHistory",id,[...history,{tick:c.tick,origin:c.id,delta}]);};
 const estimate=(c,k)=>aggregateFeedback(c.read("feedbackHistory:"+c.a+":"+k,c.s.feedbackHistory[c.a+":"+k]??[]),c.tick,flags.recent?v.recencyWindow:null);
 const treatment=c=>{const x=c.read("creditIntervention:"+c.a,c.s.creditInterventions[c.a]??null);return x?.tick===c.tick?x:null;};
 const observe=(c,b,ok,kind)=>{const k={holder:c.a,supplier:b,kind,source:b,observed:c.tick,learned:c.tick,status:ok?"known":"unavailable"};c.record("knowledge","knowledge",c.a+":"+b,k);c.record("accounts","account",c.id+":"+c.a,{...k,root:c.id,path:[c.a],forgotten:false});};
 const receipt=(c,data)=>{const value={actor:c.a,tick:c.tick,policy,...data};c.record("receipts","receipt",c.id,value);return value;};
 const evaluate=c=>{const {s,a,tick,attr,get,require}=c;require(active(s,a),"inactive");attr(a,"active");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"current supply");}
 const rows=Object.entries(s.accounts).filter(([id,k])=>k.holder===a&&!k.forgotten).map(([id,k])=>[id,c.read("account:"+id,k)]);
 const d=resolveTrust(rows,tick,p.ttl,u.prior,source=>c.read("reliability:"+a+":"+source,s.reliabilities[a+":"+source]??null),old?.a),map=new Map(d.options.map(o=>[o.supplier,o]));
 const options=Array.from({length:p.relayCount},(_,i)=>"R"+i).filter(b=>b!==old?.a).map(b=>{const o=map.get(b),sample=c.read("verification:"+a+":"+b,s.verifications[a+":"+b]??null),current=sample&&tick-sample.tick<=v.verificationTTL?sample.status:null;return {...(o??{supplier:b,unknown:true,accounts:[],roots:[],evidence:[]}),margin:o?Math.floor(10000*(o.support-o.opposition)/(o.support+o.opposition||1)):0,currentAvailability:current,verification:current?sample.origin:null,unknown:!o&&!current};});
 const plan=creditActions(options,{...v,...flags,energy:attr(a,"energy"),used:c.read("inquiryBudget:"+a,s.inquiryBudgets[a]??0),quarantine:c.read("quarantine:"+a,s.quarantines[a]??0),tick},k=>estimate(c,k));
 const fixedPlan=creditActions(options,{...v,...creditFlags("fixed-cumulative"),energy:plan.energy,used:v.budget-plan.budgetRemaining,quarantine:s.quarantines[a]??0,tick},()=>null);
 return {old,options,plan,fixedSelection:fixedPlan.selected};};
 const calibrate=(c,row,ok)=>{const k="prob:"+row.evidenceClass,before=getValue(c,k);putValue(c,k,{yes:(before?.yes??0)+Number(ok),no:(before?.no??0)+Number(!ok)});return {key:k,probability:row.probability,actual:Number(ok)};};
 const start=(c,row,ok)=>{const key=c.a+":"+row.target,baseline=c.read("delivered:"+key,c.s.delivered[key]??0),connections=c.read("connections:"+key,c.s.connections[key]??0);
 c.record("pendingValue","pendingValue",c.id,{actor:c.a,target:row.target,action:row.action,evidenceClass:row.evidenceClass,origin:c.id,tick:c.tick,due:c.tick+v.delayHorizon*(row.action==="investigate"?2:1),baseline,connections,ok,settled:false});};
 r.rules["inquiry.sample"]=c=>{const d=evaluate(c),row=d.plan.selected,t=treatment(c); c.require(row.action==="investigate"&&t?.mode!=="skip","not selected");c.require(!t||row.target===t.target,"treatment target mismatch");const b=row.target,used=v.budget-d.plan.budgetRemaining;
 c.set(c.a,"energy",d.plan.energy-v.cost);c.record("inquiryBudgets","inquiryBudget",c.a,used+v.cost);
 if(t?.mode==="blind")return receipt(c,{action:"investigate",selected:b,options:d.options,actionPlan:d.plan,fixedSelection:d.fixedSelection,outcome:"withheld",cost:v.cost});
 const ok=c.attr(b,"energy")>=m.morphogenesis.rewireCost;const calibration=calibrate(c,row,ok);
 c.record("verifications","verification",c.a+":"+b,{actor:c.a,supplier:b,tick:c.tick,status:ok?"known":"unavailable",origin:c.id});observe(c,b,ok,"verification");start(c,row,ok);
 return receipt(c,{action:row.action,selected:b,options:d.options,actionPlan:d.plan,fixedSelection:d.fixedSelection,outcome:"investigated",status:ok?"known":"unavailable",cost:v.cost,calibration});};
 r.rules["know.decide"]=c=>{const d=evaluate(c),row=d.plan.selected;c.require(row.action==="commit"&&!treatment(c),"not selected");const b=row.target,stock=c.attr(b,"energy"),cost=m.morphogenesis.rewireCost,ok=stock>=cost;
 const calibration=calibrate(c,row,ok);if(ok){if(d.old)c.del("conduit",d.old.a,c.a);c.set(b,"energy",stock-cost);c.put("conduit",b,c.a);const k=c.a+":"+b;c.record("connections","connections",k,c.read("connections:"+k,c.s.connections[k]??0)+1);}
 observe(c,b,ok,"contact");start(c,row,ok);return receipt(c,{action:row.action,selected:b,options:d.options,actionPlan:d.plan,fixedSelection:d.fixedSelection,outcome:ok?"connected":"mistaken",cost:ok?cost:0,calibration});};
 r.rules["inquiry.abstain"]=c=>{const d=evaluate(c),t=treatment(c);c.require(d.plan.selected.action==="abstain"||t?.mode==="skip"&&d.plan.selected.action==="investigate"&&d.plan.selected.target===t.target,"not selected");return receipt(c,{action:"abstain",selected:null,options:d.options,actionPlan:d.plan,fixedSelection:d.fixedSelection,outcome:t?"withheld":"abstained",cost:0});};
 const delivery=r.rules["habitat.deliver"];r.rules["habitat.deliver"]=c=>{delivery(c);const k=c.b+":"+c.a,before=c.read("delivered:"+k,c.s.delivered[k]??0);c.record("delivered","delivered",k,before+m.instances.find(x=>x.id==="habitat").mechanisms.supply.lot);};
 r.rules["value.settle"]=c=>{const origin=c.proposal.args.origin,pending=c.read("pendingValue:"+origin,c.s.pendingValue[origin]??null);c.require(pending&&pending.actor===c.a&&!pending.settled&&pending.due===c.tick,"not due");const k=c.a+":"+pending.target,units=c.read("delivered:"+k,c.s.delivered[k]??0)-pending.baseline;
 const contacts=c.read("connections:"+k,c.s.connections[k]??0)-pending.connections;
 const reward=units*v.deliveryValue+(contacts>0?v.benefit:0);const result={actor:c.a,target:pending.target,action:pending.action,origin:pending.origin,tick:c.tick,units,contacts,reward,ok:pending.ok};
 if(pending.action==="commit"&&pending.ok){const key="delivery:"+pending.target,before=getValue(c,key);putValue(c,key,{units:(before?.units??0)+units,count:(before?.count??0)+1});}
 if(pending.action==="investigate"){const key="inquiry:"+pending.evidenceClass,before=getValue(c,key);putValue(c,key,{reward:(before?.reward??0)+reward,count:(before?.count??0)+1});}
 c.record("settlements","settlement",pending.origin,result);c.record("pendingValue","pendingValue",origin,{...pending,settled:true});return result;};
 r.rules["value.scarcity"]=c=>{c.require(c.a==="G0"&&Number.isInteger(c.n)&&c.n>=1&&c.n<=v.rateCap,"rate");c.set(c.a,"rate",c.n);return {rate:c.n};};r.interventions.scarcity=(w,i)=>({a:"G0",n:i.rate});
 r.rules["credit.intervene"]=c=>{const {target,mode}=c.proposal.args;c.require(active(c.s,c.a)&&["blind","skip"].includes(mode)&&/^R[0-9]+$/.test(target)&&c.s.entities[target]?.type==="relay","credit intervention");c.record("creditInterventions","creditIntervention",c.a,{actor:c.a,target,mode,tick:c.tick+1});};
 r.interventions.credit=(w,i)=>({a:i.a,target:i.target,mode:i.treatment});
 const phase=r.phases["morph.adapt"];r.phases["morph.adapt"]=c=>{for(const x of Object.values(c.state().pendingValue))if(!x.settled&&x.due===c.t)c.run("value.settle",{a:x.actor,origin:x.origin});return phase({...c,run:(rule,args,...rest)=>{if(rule!=="know.decide"||!eligible(c.state(),args.a,c.t))return c.run(rule,args,...rest);if(c.run("inquiry.sample",{a:args.a}))return true;if(c.run(rule,args,...rest))return true;return c.run("inquiry.abstain",{a:args.a});}});};
 return r;
}
export function creditPacket(w,id,prior=2,limit=24){const p=trustPacket(w,id,prior,limit),s=w.snapshot;return {...p,inquirySpent:s.inquiryBudgets[id]??0,verifications:Object.values(s.verifications).filter(x=>x.actor===id),valuation:Object.values(s.valuation).filter(x=>x.actor===id),feedbackHistory:Object.entries(s.feedbackHistory).filter(([k])=>k.startsWith(id+":")).map(([key,samples])=>({key,samples})),pending:Object.values(s.pendingValue).filter(x=>x.actor===id&&!x.settled),settlements:Object.values(s.settlements).filter(x=>x.actor===id).slice(-limit)};}
export function verifyCreditPacket(w,p,prior=2){try{return {ok:p.reliabilityPrior===prior&&JSON.stringify(creditPacket(w,p.actor,prior,p.receiptLimit))===JSON.stringify(p)}}catch{return {ok:false}}}
