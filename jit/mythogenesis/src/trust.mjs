import {lineageRegistry,resolveLineage} from "./lineage.mjs";
import {decisionPacket} from "./adjudication.mjs";
// Contact agreement is a predictive calibration signal, not proof about a past observation.
const originOf=k=>k.path?.[0];
const newer=(a,b)=>a[1].observed>b[1].observed||a[1].observed===b[1].observed&&(a[1].learned>b[1].learned||a[1].learned===b[1].learned&&Number(a[0].split(":")[0].slice(1))>Number(b[0].split(":")[0].slice(1)));
export function evidenceRepresentatives(accounts,t,ttl,exclude){
 const roots=new Map();for(const x of accounts){const [id,k]=x;if(k.forgotten||!k.root||!originOf(k)||k.observed>t||t-k.observed>ttl||k.supplier===exclude)continue;const key=k.supplier+":"+k.root,old=roots.get(key);if(!old||newer(x,old))roots.set(key,x);}
 // All recent observations by the same original observer of one supplier share one evidential vote.
 const sources=new Map();for(const x of roots.values()){const k=x[1],key=k.supplier+":"+originOf(k),old=sources.get(key);if(!old||newer(x,old))sources.set(key,x);}
 return [...sources.values()].sort((a,b)=>a[1].supplier.localeCompare(b[1].supplier)||originOf(a[1]).localeCompare(originOf(b[1])));
}
export function reliability(counts,prior){const agree=counts?.agree??0,disagree=counts?.disagree??0,alpha=prior+agree,beta=prior+disagree;return {agree,disagree,alpha,beta,samples:agree+disagree,meanBasisPoints:Math.floor(10000*alpha/(alpha+beta)),variance:alpha*beta/((alpha+beta)**2*(alpha+beta+1))};}
export function resolveTrust(accounts,t,ttl,prior,lookup,exclude){
 const groups=new Map();for(const [id,k] of evidenceRepresentatives(accounts,t,ttl,exclude)){const source=originOf(k),r=reliability(lookup(source),prior),age=t-k.observed,weight=r.meanBasisPoints*(ttl+1-age);if(!groups.has(k.supplier))groups.set(k.supplier,[]);groups.get(k.supplier).push({account:id,root:k.root,source,observed:k.observed,status:k.status,weight,reliability:r});}
 const options=[];for(const [supplier,rows] of groups){const support=rows.filter(x=>x.status==="known").reduce((n,x)=>n+x.weight,0),opposition=rows.filter(x=>x.status==="unavailable").reduce((n,x)=>n+x.weight,0);
 options.push({supplier,status:support>opposition?"known":support<opposition?"unavailable":"uncertain",observed:Math.max(...rows.map(x=>x.observed)),support,opposition,accounts:rows.map(x=>x.account),roots:rows.map(x=>x.root),evidence:rows});}
 options.sort((a,b)=>b.observed-a.observed||a.supplier.localeCompare(b.supplier));return {policy:"trust",options,selected:options.find(x=>x.status==="known")?.supplier??null};
}
export function trustRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),p=m.epistemic,u=m.trust,policy=m.adjudication.policy,fail=x=>{throw Error("trust "+x)};
 if(!["lineage","frozen","trust"].includes(policy))fail("policy");for(const k of ["prior","calibrationLag","correlationWindow","campaignPeriod"])if(!Number.isSafeInteger(u[k])||u[k]<1)fail(k);if(u.calibrationLag>p.ttl||u.campaignPeriod%p.period!==0)fail("window");
 const r=lineageRegistry({...m,adjudication:{...m.adjudication,policy:"lineage"}});
 const g=r.genesis.graph;r.genesis.graph=cfg=>({...g(cfg),reliabilities:{},calibrations:{},calibrationWindows:{},campaigns:{}});
 const incoming=(s,a)=>Object.values(s.relations).find(x=>x.type==="conduit"&&x.b===a),accounts=(s,a)=>Object.entries(s.accounts).filter(([id,k])=>k.holder===a&&!k.forgotten);
 const save=(c,k)=>c.record("accounts","account",c.id+":"+k.holder,{...k,root:c.id,path:[k.holder],forgotten:false});
 r.rules["trust.campaign"]=c=>{const {s,a,b,require,tick}=c;require(s.entities[a]?.type==="habitat"&&c.attr(a,"active")===1&&s.entities[b]?.type==="relay","invalid campaign");c.record("campaigns","campaign",a,{actor:a,supplier:b,start:tick});};
 r.interventions.campaign=(w,i)=>({a:i.a,b:i.b});
 // The exogenous campaign deliberately asserts the inverse of availability at emission.
 // Its private verification read never becomes a field in the actor's testimony.
 r.rules["trust.broadcast"]=c=>{const {s,a,b,tick,require,attr}=c,campaign=c.read("campaign:"+a,s.campaigns[a]??null);require(campaign&&campaign.supplier===b&&tick>campaign.start&&tick%u.campaignPeriod===0&&s.entities[a]?.type==="habitat"&&attr(a,"active")===1,"inactive campaign");const actual=attr(b,"energy")>=m.morphogenesis.rewireCost;
 save(c,{holder:a,supplier:b,kind:"reported",source:a,observed:tick,learned:tick,status:actual?"unavailable":"known"});return {status:"false-at-emission"};};
 r.rules["know.decide"]=c=>{const {s,a,tick,attr,require,get,set,put,del}=c;require(s.entities[a]?.type==="habitat"&&attr(a,"active")===1,"inactive");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"current supply");}
 const rows=accounts(s,a).map(([id,k])=>[id,c.read("account:"+id,k)]),lookup=source=>c.read("reliability:"+a+":"+source,s.reliabilities[a+":"+source]??null);
 const decision=policy!=="lineage"?resolveTrust(rows,tick,p.ttl,u.prior,policy==="frozen"?()=>null:lookup,old?.a):resolveLineage(rows,tick,p.ttl,"lineage",old?.a),b=decision.selected;require(b,"no available claim");
 // Only after selection is the candidate's actual stock inspected.
 const stock=attr(b,"energy"),cost=m.morphogenesis.rewireCost,ok=stock>=cost;
 const feedback=[];for(const [id,k] of evidenceRepresentatives(rows,tick,u.calibrationLag,old?.a).filter(x=>x[1].supplier===b)){
  const source=originOf(k),key=a+":"+k.root,window=a+":"+source+":"+b,previous=c.read("calibration:"+key,s.calibrations[key]??null),last=c.read("calibrationWindow:"+window,s.calibrationWindows[window]??null);
  if(previous||last!==null&&tick-last<u.correlationWindow)continue;
  const rk=a+":"+source,before=lookup(source),agree=(k.status==="known")===ok,after={actor:a,source,agree:(before?.agree??0)+Number(agree),disagree:(before?.disagree??0)+Number(!agree)};
  c.record("reliabilities","reliability",rk,after);c.record("calibrations","calibration",key,{actor:a,source,supplier:b,root:k.root,account:id,observed:k.observed,tick,agreement:agree});c.record("calibrationWindows","calibrationWindow",window,tick);
  feedback.push({source,root:k.root,account:id,agreement:agree,before:reliability(before,u.prior),after:reliability(after,u.prior)});
 }
 if(ok){if(old)del("conduit",old.a,a);set(b,"energy",stock-cost);put("conduit",b,a);}
 const k={holder:a,supplier:b,kind:"contact",source:b,observed:tick,learned:tick,status:ok?"known":"unavailable"};c.record("knowledge","knowledge",a+":"+b,k);save(c,k);
 const receipt={actor:a,tick,policy,options:decision.options,selected:b,outcome:ok?"connected":"mistaken",feedback};c.record("receipts","receipt",c.id,receipt);return receipt;
 };
 const phase=r.phases["morph.adapt"];r.phases["morph.adapt"]=c=>{if(c.config.adaptive!==false&&c.t%u.campaignPeriod===0)for(const x of Object.values(c.state().campaigns))c.run("trust.broadcast",{a:x.actor,b:x.supplier});return phase(c);};
 return r;
}
export function trustPacket(w,id,prior=2,limit=24){
 const p=decisionPacket(w,id,limit);return {...p,reliabilityPrior:prior,reliabilities:Object.entries(w.snapshot.reliabilities??{}).filter(([k,v])=>v.actor===id).map(([k,v])=>({source:v.source,...reliability(v,prior),origin:w.snapshot.origins["reliability:"+k]}))};
}
export function verifyTrustPacket(w,p,prior=2){try{return {ok:p.reliabilityPrior===prior&&JSON.stringify(trustPacket(w,p.actor,prior,p.receiptLimit))===JSON.stringify(p)}}catch{return {ok:false}}}
