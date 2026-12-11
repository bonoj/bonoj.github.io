import {consequencesRegistry,actorPacket} from "./consequences.mjs";
// Resolve claims, not world state. Latest claim per immediate source prevents repeated reports counting as votes.
export function resolveAccounts(accounts,t,ttl,policy,exclude){
 const latest=new Map();
 for(const [id,k] of accounts){if(k.forgotten||t-k.observed>ttl||k.observed>t||k.supplier===exclude)continue;const key=k.supplier+":"+k.source,old=latest.get(key);if(!old||k.learned>old[1].learned||k.learned===old[1].learned&&Number(id.split(":")[0].slice(1))>Number(old[0].split(":")[0].slice(1)))latest.set(key,[id,k]);}
 const groups=new Map();for(const x of latest.values()){const b=x[1].supplier;if(!groups.has(b))groups.set(b,[]);groups.get(b).push(x);}
 const options=[];for(const [supplier,rows] of groups){const ordered=rows.slice().sort((a,b)=>{const rank=k=>policy==="direct"&&k.kind!=="reported"?1:0;return rank(b[1])-rank(a[1])||b[1].observed-a[1].observed||b[1].learned-a[1].learned||Number(b[0].split(":")[0].slice(1))-Number(a[0].split(":")[0].slice(1));});
  const winner=ordered[0],positive=rows.filter(x=>x[1].status==="known").length,negative=rows.length-positive;
  const status=policy==="vote"?(positive>negative?"known":positive<negative?"unavailable":"uncertain"):winner[1].status;
  options.push({supplier,status,observed:Math.max(...rows.map(x=>x[1].observed)),support:positive,opposition:negative,accounts:ordered.map(x=>x[0])});}
 options.sort((a,b)=>b.observed-a.observed||a.supplier.localeCompare(b.supplier));return {policy,options,selected:options.find(x=>x.status==="known")?.supplier??null};
}
export function adjudicationRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),r=consequencesRegistry(m),p=m.epistemic,policy=m.adjudication.policy;
 if(!["direct","recent","vote"].includes(policy)||!Number.isInteger(m.adjudication.receiptLimit)||m.adjudication.receiptLimit<1)throw Error("adjudication policy");
 const g=r.genesis.graph;r.genesis.graph=cfg=>({...g(cfg),receipts:{}});
 const incoming=(s,a)=>Object.values(s.relations).find(x=>x.type==="conduit"&&x.b===a);
 const accounts=(s,a)=>Object.entries(s.accounts).filter(([id,k])=>k.holder===a);
 const active=s=>Object.values(s.entities).filter(e=>e.type==="habitat"&&e.attrs.active);
 const save=(c,k)=>c.record("accounts","account",c.id+":"+k.holder,{...k,forgotten:false});
 const receipt=(c,decision,outcome)=>{const value={actor:c.a,tick:c.tick,policy,options:decision.options,selected:decision.selected,outcome};c.record("receipts","receipt",c.id,value);return value;};
 r.rules["know.interrupt"]=c=>{c.require(c.s.entities[c.a]?.type==="habitat"&&c.attr(c.a,"active")===1,"inactive");c.record("quarantines","quarantine",c.a,c.tick+p.quarantine);};
 r.interventions.interrupt=(w,i)=>({a:i.a});
 r.rules["know.decide"]=c=>{const {s,a,tick,attr,require,get,set,put,del}=c;require(s.entities[a]?.type==="habitat"&&attr(a,"active")===1,"inactive");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"current supply");}
  const rows=accounts(s,a).map(([id,k])=>[id,c.read("account:"+id,k)]),decision=resolveAccounts(rows,tick,p.ttl,policy,old?.a);const b=decision.selected;require(b,"no available claim");
  // Contact is the first read of the selected supplier's actual stock.
  const stock=attr(b,"energy"),cost=m.morphogenesis.rewireCost,ok=stock>=cost;
  const k={holder:a,supplier:b,kind:"contact",source:b,observed:tick,learned:tick,status:ok?"known":"unavailable"};
  if(ok){if(old)del("conduit",old.a,a);set(b,"energy",stock-cost);put("conduit",b,a);}
  c.record("knowledge","knowledge",a+":"+b,k);save(c,k);return receipt(c,decision,ok?"connected":"mistaken");
 };
 // Reject non-actor data in receipts by constructing only from accounts and contact outcome.
 r.phases["morph.adapt"]=c=>{if(c.config.adaptive===false)return;
  if(c.t%m.economics.maintenancePeriod===0)for(const x of Object.values(c.state().relations).filter(x=>x.type==="conduit"))c.run("economy.maintain",{a:x.a,b:x.b});
  if(c.t%p.period!==0)return;
  for(const e of active(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("know.observe",{a:e.id,b:old.a});}
  for(const e of active(c.state()))for(const edge of Object.values(c.state().relations).filter(x=>x.type==="exchange"&&(x.a===e.id||x.b===e.id)).sort((a,b)=>a.id.localeCompare(b.id))){const peer=edge.a===e.id?edge.b:edge.a;for(const k of Object.values(c.state().knowledge).filter(x=>x.holder===peer&&x.status==="known"&&c.t-x.observed<=p.ttl).slice(0,p.maxPeers))c.run("know.report",{a:e.id,b:k.supplier,peer});}
  for(const e of active(c.state())){c.run("know.decide",{a:e.id});if(!incoming(c.state(),e.id)&&c.t-(c.state().birthTicks[e.id]??0)>=p.grace)c.run("morph.retire",{a:e.id});}
  for(const e of active(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("morph.spawn",{a:e.id,b:old.a});}
 };return r;
}
export function decisionPacket(w,id,limit=24){
 if(!Number.isInteger(limit)||limit<1||limit>100)throw Error("receipt limit");
 const p=actorPacket(w,id),receipts=Object.entries(w.snapshot.receipts??{}).filter(([k,v])=>v.actor===id).slice(-limit).map(([k,v])=>({receipt:JSON.parse(JSON.stringify(v)),origin:w.snapshot.origins["receipt:"+k]}));
 // Receipts are an actor's retained decision memory, separate from current beliefs.
 return {...p,receiptLimit:limit,receipts};
}
export function verifyDecisionPacket(w,p){try{return {ok:JSON.stringify(decisionPacket(w,p.actor,p.receiptLimit))===JSON.stringify(p)}}catch{return {ok:false}}}
