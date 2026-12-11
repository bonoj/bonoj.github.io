import {economicRegistry,relationshipPolicy} from "./relationship-policy.mjs";
// Policy factors are manifest-bound; discovery is a paid, sequential contact, not global best-stock selection.
export function discoveryRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),p=m.economics,d=m.discovery,r=economicRegistry(m),q=relationshipPolicy(m);
 for(const k of ["cost","period","reach"])if(!Number.isInteger(d[k])||d[k]<1)throw Error("discovery "+k);
 const factor=m.factors??{maintenance:true,hysteresis:true,local:true,search:true};
 for(const k of ["maintenance","hysteresis","local","search"])if(typeof factor[k]!=="boolean")throw Error("factor "+k);
 const genesis=r.genesis.graph;r.genesis.graph=cfg=>({...genesis(cfg),discoveries:{}});
 const relayIds=s=>Object.values(s.entities).filter(e=>e.type===p.supplierType).map(e=>e.id).sort();
 const incoming=q.incoming;
 const probeTarget=(s,a,t)=>{const ids=relayIds(s);if(!ids.length)return null;const offset=Number(a.replace(/^\D+/,""))||0;return ids[(Math.floor(t/d.period)+offset)%ids.length];};
 const options=(s,a,t,readStock,readEdge)=>{const old=incoming(s,a);if(old)readEdge?.(old);const stock=old?readStock(old.a):0,cost=m.morphogenesis.rewireCost;
  if(factor.local&&factor.hysteresis)return q.optionSet(s,a,t,cost,readStock,readEdge);
  let targets;if(factor.local){targets=q.optionSet(s,a,t,cost,readStock,readEdge).map(x=>x.target);}else targets=relayIds(s).filter(x=>x!==old?.a);
  return targets.map(target=>{const v=readStock(target);return {action:"connect",target,score:v-cost,feasible:v>=cost&&(!old||(factor.hysteresis?t-old.since>=p.minTenure&&v-cost>=stock+p.improvement:stock===0))};});};
 r.rules["morph.rewire"]=c=>{const {s,a,b,attr,require,get,set,del,put,choose,tick}=c;require(s.entities[a]?.type===p.consumerType&&attr(a,p.active)===1,"inactive");const decision=choose(options(s,a,tick,id=>attr(id,p.stock),x=>get(x.type,x.a,x.b)));require(decision.selected.target===b,"not selected");const old=incoming(s,a);if(old)del(p.relation,old.a,a);set(b,p.stock,attr(b,p.stock)-m.morphogenesis.rewireCost);put(p.relation,b,a);return decision;};
 // The supplier pays for responding to a deterministic single-contact probe.
 // A depleted supplier cannot answer; no stock of an uncontacted supplier is consulted.
 r.rules["search.probe"]=c=>{const {s,a,b,tick,attr,require,set,record,read}=c;require(factor.search&&tick%d.period===0&&s.entities[a]?.type===p.consumerType&&attr(a,p.active)===1&&!incoming(s,a)&&b===probeTarget(s,a,tick),"probe unavailable");const key=a+":"+b;read("discovery:"+key,s.discoveries[key]??null);require(attr(b,p.stock)>=d.cost,"response unavailable");set(b,p.stock,attr(b,p.stock)-d.cost);record("discoveries","discovery",key,{a,b,tick});return {status:"discovered",cost:d.cost};};
 r.rules["search.connect"]=c=>{const {s,a,b,tick,attr,require,get,set,put,read}=c,key=a+":"+b,known=read("discovery:"+key,s.discoveries[key]??null);require(factor.search&&s.entities[a]?.type===p.consumerType&&attr(a,p.active)===1&&!incoming(s,a)&&known&&tick-known.tick<=d.reach*d.period&&attr(b,p.stock)>=m.morphogenesis.rewireCost,"repair unavailable");set(b,p.stock,attr(b,p.stock)-m.morphogenesis.rewireCost);put(p.relation,b,a);return {status:"repaired",cost:m.morphogenesis.rewireCost};};
 r.phases["morph.adapt"]=c=>{if(c.config.adaptive===false)return;
  if(factor.maintenance&&c.t%p.maintenancePeriod===0)for(const x of Object.values(c.state().relations).filter(r=>r.type===p.relation))c.run("economy.maintain",{a:x.a,b:x.b});
  if(c.t%m.morphogenesis.period!==0)return;
  for(const e of q.consumers(c.state())){let old=incoming(c.state(),e.id);const opts=options(c.state(),e.id,c.t,id=>c.state().entities[id].attrs[p.stock]).filter(x=>x.feasible).sort((a,b)=>b.score-a.score||a.target.localeCompare(b.target));
   if(opts.length)c.run("morph.rewire",{a:e.id,b:opts[0].target});else{if(old)c.run("morph.abandon",{a:e.id});
    if(factor.search&&!incoming(c.state(),e.id)&&c.t%d.period===0){const target=probeTarget(c.state(),e.id,c.t);if(target)c.run("search.probe",{a:e.id,b:target});const known=Object.values(c.state().discoveries).filter(x=>x.a===e.id&&c.t-x.tick<=d.reach*d.period).sort((a,b)=>b.tick-a.tick||a.b.localeCompare(b.b));if(known.length)c.run("search.connect",{a:e.id,b:known[0].b});}
    // Disconnected active habitats have a finite retirement grace to allow search.
    if(!factor.search||c.t>=m.morphogenesis.retirementAge+d.period*relayIds(c.state()).length)c.run("morph.retire",{a:e.id});}}
  for(const e of q.consumers(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("morph.spawn",{a:e.id,b:old.a});}
 };return r;
}
