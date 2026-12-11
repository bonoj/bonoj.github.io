import {economicRegistry,relationshipPolicy} from "./relationship-policy.mjs";
// Actual links and remembered claims are independent. Only contact resolves availability.
export function epistemicRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),p=m.epistemic,q=relationshipPolicy(m),r=economicRegistry(m),fail=x=>{throw Error("epistemic "+x)};
 for(const k of ["ttl","grace","searchCost","searchReserve","period","relayCount","habitatCount","maxPeers"])if(!Number.isInteger(p[k])||p[k]<1)fail(k);
 if(p.relayCount>20||p.habitatCount>m.morphogenesis.maxEntities||p.searchReserve<p.searchCost||p.habitatCount<3||p.relayCount<3||p.maxPeers>=p.habitatCount)fail("bounds");
 const search=m.search!==false;
 // Seeded independent hash streams, rather than modular repetitions of a single chain.
 const h=(seed,...parts)=>{let n=2166136261;for(const c of JSON.stringify([seed,...parts]))n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b);return (n^(n>>>16))>>>0;};
 const entitiesOf=(s,t)=>Object.values(s.entities).filter(e=>e.type===t),incoming=q.incoming,known=(s,a)=>Object.values(s.knowledge).filter(x=>x.holder===a&&x.status!=="forgotten");
 const peers=(s,a)=>Object.values(s.relations).filter(x=>x.type==="exchange"&&(x.a===a||x.b===a)).sort((a,b)=>a.id.localeCompare(b.id));
 const cost=m.morphogenesis.rewireCost;
 r.genesis.graph=cfg=>{const seed=cfg.seed??1;if(!Number.isInteger(seed)||seed<0)fail("seed");const entities={},relations={},origins={},knowledge={},birthTicks={};
  const add=(id,type,attrs)=>{entities[id]={id,type,attrs};origins["entity:"+id]="genesis";for(const k of Object.keys(attrs))origins["attr:"+id+":"+k]="genesis";};
  const link=(type,a,b)=>{const id=type+":"+a+":"+b;relations[id]={id,type,a,b,value:1,since:0};origins["rel:"+id]="genesis";};
  add("G0","generator",{energy:p.searchReserve,rate:5+h(seed,"rate")%9,capacity:24});
  for(let i=0;i<p.relayCount;i++){const id="R"+i;add(id,"relay",{energy:0,rate:0,capacity:5+h(seed,"capacity",i)%5,records:i===0?4:0});link("feed","G0",id);if(i)link("sync","R"+(h(seed,"sync",i)%i),id);}
  for(let i=0;i<p.habitatCount;i++){const id="H"+i;add(id,"habitat",{energy:0,capacity:3+h(seed,"habcap",i)%4,cultures:i===0?3:0,active:1});link("conduit","R"+(h(seed,"supply",i)%p.relayCount),id);if(i){const candidates=Array.from({length:i},(_,j)=>j).sort((a,b)=>h(seed,"peer",i,a)-h(seed,"peer",i,b)||a-b);for(const j of candidates.slice(0,1+h(seed,"degree",i)%Math.min(i,p.maxPeers)))link("exchange","H"+j,id);}}
  return {tick:0,entities,relations,origins,knowledge,birthTicks};};
 const remember=(c,a,b,kind,observed,source,status="known")=>c.record("knowledge","knowledge",a+":"+b,{holder:a,supplier:b,kind,observed,learned:c.tick,source,status});
 const claim=(c,a,b)=>c.read("knowledge:"+a+":"+b,c.s.knowledge[a+":"+b]??null);
 const active=(c,a)=>c.s.entities[a]?.type==="habitat"&&c.attr(a,"active")===1;
 const fresh=(k,t)=>k&&k.status==="known"&&t-k.observed<=p.ttl;
 r.rules["know.observe"]=c=>{const {s,a,b,get,attr,require,tick}=c;require(active(c,a)&&get("conduit",b,a),"no direct contact");const v=attr(b,"energy");remember(c,a,b,"direct",tick,b,v>=cost?"known":"unavailable");};
 r.rules["know.report"]=c=>{const {s,a,b,proposal,get,require,tick}=c,peer=proposal.args.peer;require(active(c,a)&&(get("exchange",a,peer)||get("exchange",peer,a)),"no reporting channel");const k=claim(c,peer,b);require(fresh(k,tick),"no fresh report");const old=claim(c,a,b);require(!old||old.status==="forgotten"||old.observed<k.observed,"no new information");remember(c,a,b,"reported",k.observed,peer);};
 // A single address is sampled from a finite address space, including empty addresses.
 // The generator funds a search service, even when contact fails; no free rejected probes.
 const target=(a,t)=>"R"+((Number(a.slice(1))+Math.floor(t/p.period))%(p.relayCount+2));
 r.rules["know.probe"]=c=>{const {s,a,b,tick,attr,set,require,read}=c;require(search&&active(c,a)&&!incoming(s,a)&&tick%p.period===0&&b===target(a,tick)&&attr("G0","energy")>=p.searchCost,"probe unavailable");set("G0","energy",attr("G0","energy")-p.searchCost);const e=read("entity:"+b,s.entities[b]??null),ok=e?.type==="relay"&&attr(b,"energy")>=cost;remember(c,a,b,"probe",tick,b,ok?"known":"unavailable");return {status:ok?"found":"failed",cost:p.searchCost};};
 r.rules["know.connect"]=c=>{const {s,a,b,tick,attr,require,set,put,del,get}=c;require(active(c,a),"inactive");const k=claim(c,a,b);require(fresh(k,tick),"unknown supplier");const old=incoming(s,a);if(old){get("conduit",old.a,a);require(old.a!==b&&tick-old.since>=m.economics.minTenure&&attr(old.a,"energy")===0,"existing supply");}
  const stock=attr(b,"energy");if(stock<cost){remember(c,a,b,"contact",tick,b,"unavailable");return {status:"stale",cost:0};}
  if(old)del("conduit",old.a,a);set(b,"energy",stock-cost);put("conduit",b,a);remember(c,a,b,"contact",tick,b);return {status:"connected",cost};};
 r.rules["know.forget"]=c=>{const {s,a,require}=c;require(active(c,a),"inactive");for(const k of known(s,a)){claim(c,a,k.supplier);remember(c,a,k.supplier,"loss",k.observed,a,"forgotten");}};
 r.interventions.forget=(w,i)=>({a:i.a});
 r.phases["morph.adapt"]=c=>{if(c.config.adaptive===false)return;
  if(c.t%m.economics.maintenancePeriod===0)for(const x of Object.values(c.state().relations).filter(x=>x.type==="conduit"))c.run("economy.maintain",{a:x.a,b:x.b});
  if(c.t%p.period!==0)return;
  for(const e of q.consumers(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("know.observe",{a:e.id,b:old.a});}
  for(const e of q.consumers(c.state()))for(const edge of peers(c.state(),e.id)){const peer=edge.a===e.id?edge.b:edge.a;for(const k of known(c.state(),peer).filter(x=>fresh(x,c.t)).slice(0,p.maxPeers))c.run("know.report",{a:e.id,b:k.supplier,peer});}
  for(const e of q.consumers(c.state())){const a=e.id,old=incoming(c.state(),a);if(!old&&search)c.run("know.probe",{a,b:target(a,c.t)});
   const candidates=known(c.state(),a).filter(k=>fresh(k,c.t)&&k.supplier!==old?.a).sort((a,b)=>b.observed-a.observed||a.supplier.localeCompare(b.supplier));
   if(candidates.length)c.run("know.connect",{a,b:candidates[0].supplier});
   if(!incoming(c.state(),a)&&c.t-(c.state().birthTicks[a]??0)>=p.grace)c.run("morph.retire",{a});
  }
  for(const e of q.consumers(c.state())){const old=incoming(c.state(),e.id);if(old)c.run("morph.spawn",{a:e.id,b:old.a});}
 };return r;
}
