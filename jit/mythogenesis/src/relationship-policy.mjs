import {adaptiveRegistry} from "./morphogenesis.mjs";
// Reusable relationship policy: checked ports, bounded visibility and costly persistence.
// Local candidates are current supplier and suppliers of directly connected peers.
export function relationshipPolicy(m){
 const p=JSON.parse(JSON.stringify(m.economics)),fail=x=>{throw Error("relationship policy: "+x)},types=new Map(m.types.map(x=>[x.id,x])),relations=new Map(m.relations.map(x=>[x.id,x]));
 for(const k of ["maintenanceCost","maintenancePeriod","minTenure","improvement","maxCandidates"])if(!Number.isInteger(p[k])||p[k]<1)fail(k);
 for(const t of [p.supplierType,p.consumerType])if(types.get(t)?.attributes[p.stock]!=="integer")fail("stock port");
 if(types.get(p.consumerType)?.attributes[p.active]!=="integer")fail("active port");
 const endpoints=(r,a,b)=>relations.get(r)?.roles[0].type===a&&relations.get(r)?.roles[1].type===b;
 if(!endpoints(p.relation,p.supplierType,p.consumerType)||!endpoints(p.peerRelation,p.consumerType,p.consumerType))fail("relation ports");
 const incoming=(s,id)=>Object.values(s.relations).find(r=>r.type===p.relation&&r.b===id);
 const consumers=s=>Object.values(s.entities).filter(e=>e.type===p.consumerType&&e.attrs[p.active]===1);
 const visible=(s,id,readEdge)=>{const own=incoming(s,id),seen=new Set();if(own){readEdge?.(own);seen.add(own.a);}
  for(const r of Object.values(s.relations).filter(r=>r.type===p.peerRelation&&(r.a===id||r.b===id)).sort((a,b)=>a.id.localeCompare(b.id))){readEdge?.(r);const peer=r.a===id?r.b:r.a,link=incoming(s,peer);if(link){readEdge?.(link);seen.add(link.a);}}
  return [...seen].filter(x=>x!==own?.a).sort().slice(0,p.maxCandidates);};
 const optionSet=(s,id,t,cost,readStock,readEdge)=>{const old=incoming(s,id),stock=old?readStock(old.a):0;if(old)readEdge?.(old);const eligible=!old||t-old.since>=p.minTenure;
  return visible(s,id,readEdge).map(target=>{const v=readStock(target);return {action:"connect",target,score:v-cost,feasible:eligible&&v>=cost&&(!old||v-cost>=stock+p.improvement)};});};
 const maintain=c=>{const {s,a,b,attr,require,get,set,del,tick}=c;const link=get(p.relation,a,b);require(link&&tick%p.maintenancePeriod===0,"maintenance unavailable");const stock=attr(a,p.stock);if(stock<p.maintenanceCost){del(p.relation,a,b);return {status:"lapsed",cost:0};}set(a,p.stock,stock-p.maintenanceCost);return {status:"paid",cost:p.maintenanceCost};};
 const rewire=(cost)=>c=>{const {s,a,b,attr,require,get,set,del,put,choose,tick}=c;require(s.entities[a]?.type===p.consumerType&&attr(a,p.active)===1,"inactive");const options=optionSet(s,a,tick,cost,id=>attr(id,p.stock),r=>get(r.type,r.a,r.b));const decision=choose(options);require(decision.selected.target===b,"not selected");const old=incoming(s,a);if(old)del(p.relation,old.a,a);set(b,p.stock,attr(b,p.stock)-cost);put(p.relation,b,a);return decision;};
 return {p,incoming,consumers,optionSet,maintain,rewire};
}
export function economicRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),r=adaptiveRegistry(m),q=relationshipPolicy(m),p=q.p;
 // This adapter deliberately retains M0022 birth and retirement semantics.
 if(p.supplierType!=="relay"||p.consumerType!=="habitat"||p.relation!=="conduit"||p.peerRelation!=="exchange"||p.stock!=="energy"||p.active!=="active")throw Error("adaptive adapter vocabulary");
 const legacy=r.phases["morph.adapt"],oldRewire=r.rules["morph.rewire"],newRewire=q.rewire(m.morphogenesis.rewireCost);
 r.rules["economy.maintain"]=q.maintain;
 // Policy is selected by a genesis config flag, recorded in the event args, so replay does not depend on scheduler context.
 r.rules["morph.rewire"]=c=>c.proposal.args.economic===true?newRewire(c):oldRewire(c);
 r.phases["morph.adapt"]=c=>{
  if(c.config.economic===false)return legacy(c);
  if(c.config.adaptive===false)return;
  if(c.t%p.maintenancePeriod===0)for(const link of Object.values(c.state().relations).filter(x=>x.type===p.relation))c.run("economy.maintain",{a:link.a,b:link.b});
  if(c.t%m.morphogenesis.period!==0)return;
  for(const e of q.consumers(c.state())){const old=q.incoming(c.state(),e.id),options=q.optionSet(c.state(),e.id,c.t,m.morphogenesis.rewireCost,id=>c.state().entities[id].attrs[p.stock]).filter(x=>x.feasible).sort((a,b)=>b.score-a.score||a.target.localeCompare(b.target));if(options.length)c.run("morph.rewire",{a:e.id,b:options[0].target,economic:true});else{if(old)c.run("morph.abandon",{a:e.id});c.run("morph.retire",{a:e.id});}}
  for(const e of q.consumers(c.state())){const old=q.incoming(c.state(),e.id);if(old)c.run("morph.spawn",{a:e.id,b:old.a});}
 };return r;
}
