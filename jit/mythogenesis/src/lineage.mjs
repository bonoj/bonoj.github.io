import {adjudicationRegistry,decisionPacket,verifyDecisionPacket} from "./adjudication.mjs";
// Deduplicate the same root even when it reaches the recipient via several peers.
// Distinct roots are not necessarily statistically independent observations.
export function resolveLineage(accounts,t,ttl,policy,exclude){
 const groups=new Map();for(const [id,k] of accounts){if(k.forgotten||!k.root||k.observed>t||t-k.observed>ttl||k.supplier===exclude)continue;if(!groups.has(k.supplier))groups.set(k.supplier,[]);groups.get(k.supplier).push([id,k]);}
 const options=[];for(const [supplier,rows] of groups){
  const latest=new Map();for(const x of rows){const k=x[1],key=policy==="lineage"?k.root:k.source,old=latest.get(key);if(!old||k.observed>old[1].observed||k.observed===old[1].observed&&k.learned>old[1].learned||k.observed===old[1].observed&&k.learned===old[1].learned&&x[0].localeCompare(old[0])>0)latest.set(key,x);}
  const votes=[...latest.values()],positive=votes.filter(x=>x[1].status==="known").length,negative=votes.length-positive;
  options.push({supplier,status:positive>negative?"known":positive<negative?"unavailable":"uncertain",observed:Math.max(...votes.map(x=>x[1].observed)),support:positive,opposition:negative,accounts:votes.map(x=>x[0]).sort(),roots:[...new Set(votes.map(x=>x[1].root))].sort()});
 }options.sort((a,b)=>b.observed-a.observed||a.supplier.localeCompare(b.supplier));return {policy,options,selected:options.find(x=>x.status==="known")?.supplier??null};
}
export function lineageRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),policy=m.adjudication.policy,p=m.epistemic;
 if(!["lineage","vote"].includes(policy))throw Error("lineage policy");
 const r=adjudicationRegistry({...m,adjudication:{...m.adjudication,policy:"vote"}}),incoming=(s,a)=>Object.values(s.relations).find(x=>x.type==="conduit"&&x.b===a),active=s=>Object.values(s.entities).filter(e=>e.type==="habitat"&&e.attrs.active),accounts=(s,a)=>Object.entries(s.accounts).filter(([id,k])=>k.holder===a&&!k.forgotten);
 const save=(c,k)=>{c.record("accounts","account",c.id+":"+k.holder,{...k,forgotten:false});};
 const root=(c,k)=>({...k,root:c.id,path:[k.holder]});
 for(const rule of ["know.observe","know.probe"]){const old=r.rules[rule];r.rules[rule]=c=>{const d=old(c),key=c.id+":"+c.a,k=c.s.accounts[key];save(c,root(c,k));return d;};}
 // Report preserves root observation time and truth value, never re-dates it.
 r.rules["know.echo"]=c=>{const {s,a,b,tick,require,get,proposal}=c,{account}=proposal.args;require(s.entities[a]?.attrs.active===1&&(get("exchange",a,b)||get("exchange",b,a)),"no channel");require(tick>=c.read("quarantine:"+a,s.quarantines[a]??0),"quarantine");const k=c.read("account:"+account,s.accounts[account]??null);require(k&&k.holder===b&&!k.forgotten&&tick-k.observed<=p.ttl&&!k.path.includes(a),"invalid echo");require(!accounts(s,a).some(([id,x])=>x.root===k.root&&x.source===b),"duplicate echo");save(c,{...k,holder:a,kind:"reported",source:b,learned:tick,path:[...k.path,a]});};
 // Synthetic root is explicitly labeled in the ledger and has no physical effects.
 r.rules["know.seedReport"]=c=>{const {s,a,b,tick,require,proposal}=c;require(s.entities[a]?.attrs.active===1&&s.entities[b]?.type==="relay"&&["known","unavailable"].includes(proposal.args.status),"invalid injected claim");save(c,root(c,{holder:a,supplier:b,kind:"injected",source:a,observed:tick,learned:tick,status:proposal.args.status}));};
 r.interventions.seedReport=(w,i)=>({a:i.a,b:i.b,status:i.status});
 // Legacy contradiction intervention also gets a distinct explicitly injected root.
 const conflict=r.rules["know.conflict"];r.rules["know.conflict"]=c=>{conflict(c);save(c,root(c,c.s.accounts[c.id+":"+c.a]));};
 r.rules["know.decide"]=c=>{const {s,a,tick,attr,require,get,set,put,del}=c;require(s.entities[a]?.attrs.active===1,"inactive");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"current supply");}
 const rows=accounts(s,a).map(([id,k])=>[id,c.read("account:"+id,k)]),decision=resolveLineage(rows,tick,p.ttl,policy,old?.a),b=decision.selected;require(b,"no available claim");const stock=attr(b,"energy"),cost=m.morphogenesis.rewireCost,ok=stock>=cost;
 if(ok){if(old)del("conduit",old.a,a);set(b,"energy",stock-cost);put("conduit",b,a);}
 const k={holder:a,supplier:b,kind:"contact",source:b,observed:tick,learned:tick,status:ok?"known":"unavailable"};c.record("knowledge","knowledge",a+":"+b,k);save(c,root(c,k));const receipt={actor:a,tick,policy,options:decision.options,selected:b,outcome:ok?"connected":"mistaken"};c.record("receipts","receipt",c.id,receipt);return receipt;};
 r.phases["morph.adapt"]=c=>{if(c.config.adaptive===false)return;
 if(c.t%m.economics.maintenancePeriod===0)for(const x of Object.values(c.state().relations).filter(x=>x.type==="conduit"))c.run("economy.maintain",{a:x.a,b:x.b});
 if(c.t%p.period!==0)return;
 for(const e of active(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("know.observe",{a:e.id,b:old.a});}
 // Freeze the reporting frontier for this cycle: at most one hop per observation period.
 const pending=[];for(const e of active(c.state()))for(const edge of Object.values(c.state().relations).filter(x=>x.type==="exchange"&&(x.a===e.id||x.b===e.id)).sort((a,b)=>a.id.localeCompare(b.id))){const peer=edge.a===e.id?edge.b:edge.a;const rows=accounts(c.state(),peer).filter(([id,k])=>k.root&&c.t-k.observed<=p.ttl&&!k.path.includes(e.id)).sort((a,b)=>b[1].observed-a[1].observed||b[1].learned-a[1].learned||a[0].localeCompare(b[0]));const seen=new Set();for(const [id,k] of rows){if(seen.has(k.root)||accounts(c.state(),e.id).some(([i,x])=>x.root===k.root&&x.source===peer))continue;seen.add(k.root);pending.push({a:e.id,b:peer,account:id});if(seen.size>=p.maxPeers)break;}}
 for(const args of pending)c.run("know.echo",args);
 for(const e of active(c.state())){c.run("know.decide",{a:e.id});if(!incoming(c.state(),e.id)&&c.t-(c.state().birthTicks[e.id]??0)>=p.grace)c.run("morph.retire",{a:e.id});}
 for(const e of active(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("morph.spawn",{a:e.id,b:old.a});}
 };return r;
}
