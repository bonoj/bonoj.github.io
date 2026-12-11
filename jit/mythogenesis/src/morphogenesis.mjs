import {graphRegistry} from "./graph.mjs";
// Bounded adaptive topology atop the heterogeneous registry. Retired identities persist as tombstones.
export function adaptiveRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),p=m.morphogenesis,r=graphRegistry(m);
 for(const k of ["birthCost","birthThreshold","maxEntities","rewireCost","retirementAge","period","newCapacity"])if(!Number.isInteger(p[k])||p[k]<1)throw Error("morph parameter "+k);
 const habitats=s=>Object.values(s.entities).filter(e=>e.type==="habitat"),relays=s=>Object.values(s.entities).filter(e=>e.type==="relay");
 const incoming=(s,id)=>Object.values(s.relations).filter(r=>r.type==="conduit"&&r.b===id),incident=(s,id)=>Object.values(s.relations).filter(r=>r.a===id||r.b===id);
 const g=r.genesis.graph;r.genesis.graph=cfg=>({...g(cfg),birthTicks:{}});
 r.constraints["morph.topology"]=s=>{if(habitats(s).length>p.maxEntities)throw Error("entity bound");for(const e of habitats(s)){if(![0,1].includes(e.attrs.active)||incoming(s,e.id).length>1)throw Error("topology invariant");if(!e.attrs.active&&(incident(s,e.id).length||e.attrs.cultures!==0||e.attrs.energy!==0))throw Error("retired topology");}};
 const active=(c,a)=>c.s.entities[a]?.type==="habitat"&&c.attr(a,"active")===1;
 r.rules["morph.spawn"]=c=>{const {s,a,b,attr,set,require,create,put,get,record,tick,read}=c;require(active(c,a)&&s.entities[b]?.type==="relay"&&attr(a,"cultures")>=p.birthThreshold&&get("conduit",b,a)&&attr(b,"energy")>=p.birthCost&&habitats(s).length<p.maxEntities,"birth unavailable");let i=0;while(s.entities["H"+i])i++;const id="H"+i;read("entity:"+a,s.entities[a]);set(b,"energy",attr(b,"energy")-p.birthCost);create(id,"habitat",{energy:0,capacity:p.newCapacity,cultures:1,active:1});record("birthTicks","birthTick",id,tick);put("conduit",b,id);put("exchange",a,id);};
 r.rules["morph.rewire"]=c=>{const {s,a,b,attr,set,require,get,put,del,choose}=c;require(active(c,a)&&s.entities[b]?.type==="relay","rewire target");const old=incoming(s,a)[0];if(old)get("conduit",old.a,a);require(!old||attr(old.a,"energy")===0,"existing supply viable");const options=relays(s).map(e=>{const stock=attr(e.id,"energy");return {action:"connect",target:e.id,score:stock,feasible:e.id!==old?.a&&stock>=p.rewireCost};});const decision=choose(options);require(decision.selected.target===b,"not selected");if(old)del("conduit",old.a,a);set(b,"energy",attr(b,"energy")-p.rewireCost);put("conduit",b,a);return decision;};
 r.rules["morph.abandon"]=c=>{const {s,a,attr,get,del,require}=c;require(active(c,a),"inactive");const old=incoming(s,a)[0];require(old&&get("conduit",old.a,a)&&attr(old.a,"energy")===0&&attr(a,"energy")===0&&attr(a,"cultures")===0,"abandon unavailable");del("conduit",old.a,a);};
 r.rules["morph.retire"]=c=>{const {s,a,attr,require,del,set,tick,read}=c;require(active(c,a)&&attr(a,"cultures")===0&&attr(a,"energy")===0,"not depleted");const born=read("birthTick:"+a,s.birthTicks[a]??0);require(tick-born>=p.retirementAge&&!incoming(s,a).length,"retirement unavailable");for(const e of incident(s,a))del(e.type,e.a,e.b);set(a,"active",0);};
 r.phases["morph.adapt"]=c=>{if(c.config.adaptive===false||c.t%p.period!==0)return;
  for(const e of habitats(c.state())){if(!e.attrs.active)continue;const old=incoming(c.state(),e.id)[0];if(old&&c.state().entities[old.a].attrs.energy>0)continue;const choices=relays(c.state()).filter(x=>x.id!==old?.a&&x.attrs.energy>=p.rewireCost).sort((a,b)=>b.attrs.energy-a.attrs.energy||(a.id<b.id?-1:a.id>b.id?1:0));if(choices.length)c.run("morph.rewire",{a:e.id,b:choices[0].id});else{if(old)c.run("morph.abandon",{a:e.id});c.run("morph.retire",{a:e.id});}}
  for(const e of habitats(c.state())){const old=incoming(c.state(),e.id)[0];if(old)c.run("morph.spawn",{a:e.id,b:old.a});}
 };return r;
}
