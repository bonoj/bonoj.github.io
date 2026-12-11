import {trustRegistry,resolveTrust,trustPacket} from "./trust.mjs";
export function rankInquiry(options,count){const map=new Map(options.map(o=>[o.supplier,o]));return Array.from({length:count},(_,i)=>{const supplier="R"+i,o=map.get(supplier);return {supplier,score:o?.currentAvailability? -1:o?10000-Math.abs(o.margin):10000};}).sort((a,b)=>b.score-a.score||a.supplier.localeCompare(b.supplier));}
// Integer utility units; uncertainty is a heuristic probability proxy, not calibrated truth.
export function scoreActions(options,target,commit,c){
 const probability=o=>o?.currentAvailability==="known"?9000:o?.currentAvailability==="unavailable"?1000:o?Math.max(500,Math.min(9500,5000+Math.floor(o.margin/2))):5000;
 const p=probability(options.find(o=>o.supplier===target)),q=probability(options.find(o=>o.supplier===commit));
 const utility=x=>Math.floor((x*c.benefit-(10000-x)*c.failureCost)/10000);
 const immediate=commit?utility(q):0;
 const scarcity=Math.ceil(c.cost*100/Math.max(1,c.energy));
 const future=Math.floor((p*Math.max(0,utility(9000))+(10000-p)*Math.max(0,immediate))/10000);
 const gain=Math.floor(future*c.discount/10000)-scarcity-c.delayCost;
 const candidates=[{action:"abstain",target:null,score:0,feasible:true},{action:"commit",target:commit,probability:q,score:immediate,feasible:!!commit},{action:"investigate",target,probability:p,score:gain,energyCost:scarcity,delayCost:c.delayCost,feasible:c.sampling&&c.tick%c.period===0&&c.tick>=c.quarantine&&c.used+c.cost<=c.budget&&c.energy>=c.cost}];
 const selected=candidates.filter(x=>x.feasible).sort((a,b)=>b.score-a.score||["abstain","commit","investigate"].indexOf(a.action)-["abstain","commit","investigate"].indexOf(b.action))[0];
 return {candidates,selected,energy:c.energy,budgetRemaining:c.budget-c.used};
}
// Explicit inquiry and restraint; sampling records present availability, never historical veracity.
export function situatedRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),p=m.epistemic,u=m.trust,v=m.inquiry,policy=m.adjudication.policy;
 if(!["restraint","rotate","targeted","choice-rotate","choice-targeted","parallel-rotate","parallel-targeted"].includes(policy))throw Error("inquiry policy");
 for(const k of ["cost","period","verificationTTL"])if(!Number.isInteger(v[k])||v[k]<1)throw Error("inquiry "+k);
 if(!Number.isInteger(v.marginBasisPoints)||v.marginBasisPoints<0||v.marginBasisPoints>10000||v.period%p.period)throw Error("inquiry margin/period");
 const sampling=policy!=="restraint",choice=policy.startsWith("choice-"),parallel=policy.startsWith("parallel-"),rotate=policy.endsWith("rotate");
 for(const k of ["benefit","failureCost","delayCost","discount"])if(!Number.isInteger(v[k])||v[k]<0)throw Error("utility "+k);
 if(v.discount>10000||v.benefit===0)throw Error("utility bounds");
 if(!Number.isInteger(v.budget)||v.budget<1||!Number.isInteger(v.rateCap)||v.rateCap<1)throw Error("agency budget/rate");
 const r=trustRegistry({...m,adjudication:{...m.adjudication,policy:"trust"}});
 const g=r.genesis.graph;r.genesis.graph=cfg=>{const state=g(cfg);state.entities.G0.attrs.rate=Math.min(state.entities.G0.attrs.rate,v.rateCap);return {...state,verifications:{},inquiryBudgets:{}};};
 const incoming=(s,a)=>Object.values(s.relations).find(x=>x.type==="conduit"&&x.b===a),accounts=(s,a)=>Object.entries(s.accounts).filter(([id,k])=>k.holder===a&&!k.forgotten);
 const active=(s,a)=>s.entities[a]?.type==="habitat"&&s.entities[a].attrs.active===1;
 const eligible=(s,a,t)=>{const old=incoming(s,a);return active(s,a)&&(!old||t-old.since>=m.economics.minTenure&&s.entities[old.a].attrs.energy===0);};
 const rotating=(a,t)=>"R"+((Number(a.slice(1))+Math.floor(t/v.period))%p.relayCount);
 const target=(c,d)=>{const ranked=rankInquiry(d.options,p.relayCount).filter(o=>o.supplier!==d.old?.a);if(rotate){const start=Number(rotating(c.a,c.tick).slice(1));return ranked.slice().sort((a,b)=>(Number(a.supplier.slice(1))-start+p.relayCount)%p.relayCount-(Number(b.supplier.slice(1))-start+p.relayCount)%p.relayCount)[0].supplier;}return ranked[0].supplier;};
 const receipt=(c,data)=>{const value={actor:c.a,tick:c.tick,policy,...data};c.record("receipts","receipt",c.id,value);return value;};
 const observe=(c,b,ok,kind)=>{const k={holder:c.a,supplier:b,kind,source:b,observed:c.tick,learned:c.tick,status:ok?"known":"unavailable"};c.record("knowledge","knowledge",c.a+":"+b,k);c.record("accounts","account",c.id+":"+c.a,{...k,root:c.id,path:[c.a],forgotten:false});};
 const evaluate=c=>{const {s,a,tick,attr,get,require}=c;require(active(s,a),"inactive");attr(a,"active");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"current supply");}
 const rows=accounts(s,a).map(([id,k])=>[id,c.read("account:"+id,k)]),d=resolveTrust(rows,tick,p.ttl,u.prior,source=>c.read("reliability:"+a+":"+source,s.reliabilities[a+":"+source]??null),old?.a);
 const options=d.options.map(o=>{const sample=c.read("verification:"+a+":"+o.supplier,s.verifications[a+":"+o.supplier]??null),current=sample&&tick-sample.tick<=v.verificationTTL?sample.status:null;return {...o,margin:Math.floor(10000*(o.support-o.opposition)/(o.support+o.opposition||1)),currentAvailability:current,verification:current?sample.origin:null};});
 const selected=options.find(o=>(sampling&&o.currentAvailability==="known")||(o.currentAvailability!=="unavailable"&&o.status==="known"&&o.margin>=v.marginBasisPoints))?.supplier??null;return {old,rows,options,selected};};
 const actions=(c,d)=>{const energy=c.attr(c.a,"energy"),used=c.read("inquiryBudget:"+c.a,c.s.inquiryBudgets[c.a]??0),quarantine=c.read("quarantine:"+c.a,c.s.quarantines[c.a]??0),b=target(c,d);return scoreActions(d.options,b,d.selected,{energy,used,quarantine,tick:c.tick,sampling,...v});};
 r.rules["inquiry.sample"]=c=>{const {s,a,tick,attr,set,require}=c;let b;require(sampling&&eligible(s,a,tick)&&tick%v.period===0,"sample unavailable");const d=evaluate(c),plan=actions(c,d);b=target(c,d);require(!choice||plan.selected.action==="investigate","other action preferred");require(tick>=c.read("quarantine:"+a,s.quarantines[a]??0),"quarantine");const used=c.read("inquiryBudget:"+a,s.inquiryBudgets[a]??0);require(used+v.cost<=v.budget&&attr(a,"energy")>=v.cost,"unfunded");set(a,"energy",attr(a,"energy")-v.cost);c.record("inquiryBudgets","inquiryBudget",a,used+v.cost);const ok=attr(b,"energy")>=m.morphogenesis.rewireCost;
 const key=a+":"+b,record={actor:a,supplier:b,tick,status:ok?"known":"unavailable",origin:c.id};c.record("verifications","verification",key,record);const feedback=[];

 observe(c,b,ok,"verification");return receipt(c,{action:"investigate",actionPlan:plan,options:d.options,selected:b,foregoneCommitment:d.selected,supplier:b,status:record.status,outcome:"investigated",cost:v.cost,budgetRemaining:v.budget-used-v.cost,feedback});};
 r.rules["inquiry.abstain"]=c=>{c.require(policy==="restraint"||sampling,"policy");const d=evaluate(c),plan=actions(c,d);c.require(choice?plan.selected.action==="abstain":!d.selected,"action available");return receipt(c,{options:d.options,actionPlan:plan,selected:null,action:"abstain",outcome:"abstained",cost:0,feedback:[]});};
 
 r.rules["know.decide"]=c=>{const {attr,require,set,put,del}=c,d=evaluate(c),plan=actions(c,d),b=d.selected;require(b&&(!choice||plan.selected.action==="commit"),"abstention or investigation required");const stock=attr(b,"energy"),cost=m.morphogenesis.rewireCost,ok=stock>=cost;if(ok){if(d.old)del("conduit",d.old.a,c.a);set(b,"energy",stock-cost);put("conduit",b,c.a);}observe(c,b,ok,"contact");return receipt(c,{options:d.options,actionPlan:plan,selected:b,action:"commit",outcome:ok?"connected":"mistaken",cost:ok?cost:0,feedback:[]});};
 const phase=r.phases["morph.adapt"];r.phases["morph.adapt"]=c=>phase({...c,run:(rule,args,...rest)=>{if(rule!=="know.decide")return c.run(rule,args,...rest);if(!eligible(c.state(),args.a,c.t))return c.run(rule,args,...rest);if(sampling&&c.t%v.period===0&&c.run("inquiry.sample",{a:args.a})&&!parallel)return true;const result=c.run(rule,args,...rest);if(!result)c.run("inquiry.abstain",{a:args.a});return result;}});
 return r;
}
export function situatedPacket(w,id,prior=2,limit=24){const p=trustPacket(w,id,prior,limit);return {...p,inquirySpent:w.snapshot.inquiryBudgets?.[id]??0,verifications:Object.values(w.snapshot.verifications??{}).filter(x=>x.actor===id).map(x=>JSON.parse(JSON.stringify(x))),interpretation:"Historical accounts are claims; verification records describe availability at the sampled time only."};}
export function verifySituatedPacket(w,p,prior=2){try{return {ok:p.reliabilityPrior===prior&&JSON.stringify(situatedPacket(w,p.actor,prior,p.receiptLimit))===JSON.stringify(p)}}catch{return {ok:false}}}
