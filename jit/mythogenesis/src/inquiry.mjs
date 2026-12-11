import {trustRegistry,resolveTrust,evidenceRepresentatives,trustPacket} from "./trust.mjs";
// Explicit inquiry and restraint; sampling records present availability, never historical veracity.
export function inquiryRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),p=m.epistemic,u=m.trust,v=m.inquiry,policy=m.adjudication.policy;
 if(!["lineage","trust","restraint","sample-only","verify"].includes(policy))throw Error("inquiry policy");
 for(const k of ["cost","period","verificationTTL"])if(!Number.isInteger(v[k])||v[k]<1)throw Error("inquiry "+k);
 if(!Number.isInteger(v.marginBasisPoints)||v.marginBasisPoints<0||v.marginBasisPoints>10000||v.period%p.period)throw Error("inquiry margin/period");
 const sampling=policy==="verify"||policy==="sample-only";
 const r=trustRegistry({...m,adjudication:{...m.adjudication,policy:policy==="lineage"?"lineage":"trust"}});
 const g=r.genesis.graph;r.genesis.graph=cfg=>({...g(cfg),verifications:{}});
 const incoming=(s,a)=>Object.values(s.relations).find(x=>x.type==="conduit"&&x.b===a),accounts=(s,a)=>Object.entries(s.accounts).filter(([id,k])=>k.holder===a&&!k.forgotten);
 const active=(s,a)=>s.entities[a]?.type==="habitat"&&s.entities[a].attrs.active===1;
 const eligible=(s,a,t)=>{const old=incoming(s,a);return active(s,a)&&(!old||t-old.since>=m.economics.minTenure&&s.entities[old.a].attrs.energy===0);};
 const target=(a,t)=>"R"+((Number(a.slice(1))+Math.floor(t/v.period))%p.relayCount);
 const receipt=(c,data)=>{const value={actor:c.a,tick:c.tick,policy,...data};c.record("receipts","receipt",c.id,value);return value;};
 const observe=(c,b,ok,kind)=>{const k={holder:c.a,supplier:b,kind,source:b,observed:c.tick,learned:c.tick,status:ok?"known":"unavailable"};c.record("knowledge","knowledge",c.a+":"+b,k);c.record("accounts","account",c.id+":"+c.a,{...k,root:c.id,path:[c.a],forgotten:false});};
 const evaluate=c=>{const {s,a,tick,attr,get,require}=c;require(active(s,a),"inactive");attr(a,"active");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"current supply");}
 const rows=accounts(s,a).map(([id,k])=>[id,c.read("account:"+id,k)]),d=resolveTrust(rows,tick,p.ttl,u.prior,source=>c.read("reliability:"+a+":"+source,s.reliabilities[a+":"+source]??null),old?.a);
 const options=d.options.map(o=>{const sample=c.read("verification:"+a+":"+o.supplier,s.verifications[a+":"+o.supplier]??null),current=sample&&tick-sample.tick<=v.verificationTTL?sample.status:null;return {...o,margin:Math.floor(10000*(o.support-o.opposition)/(o.support+o.opposition||1)),currentAvailability:current,verification:current?sample.origin:null};});
 const selected=options.find(o=>(sampling&&o.currentAvailability==="known")||(o.currentAvailability!=="unavailable"&&o.status==="known"&&o.margin>=v.marginBasisPoints))?.supplier??null;return {old,rows,options,selected};};
 r.rules["inquiry.sample"]=c=>{const {s,a,b,tick,attr,set,require}=c;require(sampling&&eligible(s,a,tick)&&tick%v.period===0&&b===target(a,tick),"sample unavailable");require(tick>=c.read("quarantine:"+a,s.quarantines[a]??0),"quarantine");require(attr("G0","energy")>=v.cost,"unfunded");set("G0","energy",attr("G0","energy")-v.cost);const ok=attr(b,"energy")>=m.morphogenesis.rewireCost;
 const rows=accounts(s,a),key=a+":"+b,record={actor:a,supplier:b,tick,status:ok?"known":"unavailable",origin:c.id};c.record("verifications","verification",key,record);const feedback=[];
 for(const [id,k] of (policy==="verify"?evidenceRepresentatives(rows,tick,u.calibrationLag):[]).filter(x=>x[1].supplier===b)){const claim=c.read("account:"+id,k),source=claim.path[0],rk=a+":"+source,ck=a+":"+claim.root,window=a+":"+source+":"+b;const prior=c.read("calibration:"+ck,s.calibrations[ck]??null),last=c.read("calibrationWindow:"+window,s.calibrationWindows[window]??null);if(prior||last!==null&&tick-last<u.correlationWindow)continue;const before=c.read("reliability:"+rk,s.reliabilities[rk]??null),agree=(claim.status==="known")===ok,after={actor:a,source,agree:(before?.agree??0)+Number(agree),disagree:(before?.disagree??0)+Number(!agree)};c.record("reliabilities","reliability",rk,after);c.record("calibrations","calibration",ck,{actor:a,source,supplier:b,root:claim.root,account:id,observed:claim.observed,tick,agreement:agree,method:"verification"});c.record("calibrationWindows","calibrationWindow",window,tick);feedback.push({source,root:claim.root,agreement:agree});}
 observe(c,b,ok,"verification");return {actor:a,supplier:b,status:record.status,cost:v.cost,feedback};};
 r.rules["inquiry.abstain"]=c=>{c.require(policy==="restraint"||sampling,"policy");const d=evaluate(c);c.require(!d.selected,"action available");return receipt(c,{options:d.options,selected:null,outcome:"abstained",cost:0,feedback:[]});};
 if(policy==="lineage"||policy==="trust")return r;
 r.rules["know.decide"]=c=>{const {attr,require,set,put,del}=c,d=evaluate(c),b=d.selected;require(b,"abstention required");const stock=attr(b,"energy"),cost=m.morphogenesis.rewireCost,ok=stock>=cost;if(ok){if(d.old)del("conduit",d.old.a,c.a);set(b,"energy",stock-cost);put("conduit",b,c.a);}observe(c,b,ok,"contact");return receipt(c,{options:d.options,selected:b,outcome:ok?"connected":"mistaken",cost:ok?cost:0,feedback:[]});};
 const phase=r.phases["morph.adapt"];r.phases["morph.adapt"]=c=>phase({...c,run:(rule,args,...rest)=>{if(rule!=="know.decide")return c.run(rule,args,...rest);if(!eligible(c.state(),args.a,c.t))return c.run(rule,args,...rest);if(sampling&&c.t%v.period===0)c.run("inquiry.sample",{a:args.a,b:target(args.a,c.t)});const result=c.run(rule,args,...rest);if(!result)c.run("inquiry.abstain",{a:args.a});return result;}});
 return r;
}
export function inquiryPacket(w,id,prior=2,limit=24){const p=trustPacket(w,id,prior,limit);return {...p,verifications:Object.values(w.snapshot.verifications??{}).filter(x=>x.actor===id).map(x=>JSON.parse(JSON.stringify(x))),interpretation:"Historical accounts are claims; verification records describe availability at the sampled time only."};}
export function verifyInquiryPacket(w,p,prior=2){try{return {ok:p.reliabilityPrior===prior&&JSON.stringify(inquiryPacket(w,p.actor,prior,p.receiptLimit))===JSON.stringify(p)}}catch{return {ok:false}}}
