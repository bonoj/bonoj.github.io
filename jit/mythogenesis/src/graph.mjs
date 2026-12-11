// M0021: compose independently parameterized mechanism instances over explicit graphs.
import {checkedMechanisms} from "./mechanisms.mjs";
export function graphRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),fail=x=>{throw Error("graph binding: "+x)},own=(o,k)=>Object.hasOwn(o,k);
 const reg={identity:m.implementationSet,rules:Object.create(null),constraints:Object.create(null),phases:Object.create(null),genesis:{},interventions:{}};
 const instances=new Map(),ports=new Map(),edgeOwners=new Set(),writers=new Map();
 const port=(type,key)=>type+"."+key;
 const claim=(key,id,role,capacity)=>{if(!ports.has(key))ports.set(key,[]);ports.get(key).push({id,role,capacity});};
 const register=(table,id,fn)=>{if(own(table,id))fail("duplicate implementation "+id);table[id]=fn;};
 for(const x of m.instances){
  if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(x.id)||instances.has(x.id))fail("instance identity");instances.set(x.id,x);
  const b=x.mechanisms,S=b.supply,P=b.propagation,impl=checkedMechanisms({...m,mechanisms:b});
  if(S.sourceType===S.targetType||S.relation===P.relation)fail("ambiguous instance");
  for(const key of [S.relation,P.relation]){if(edgeOwners.has(key))fail("relation ownership "+key);edgeOwners.add(key);}
  claim(port(S.sourceType,S.sourceStock),x.id,"stock",S.sourceCapacity);claim(port(S.targetType,S.targetStock),x.id,"stock",S.targetCapacity);claim(port(P.consumerType,P.quantity),x.id,"quantity",P.limit);
  // Capacity/rate ports are read-only; do not permit another instance to write them.
  for(const k of [port(S.sourceType,S.sourceCapacity),port(S.targetType,S.targetCapacity),port(S.sourceType,S.rate)]){if(!writers.has(k))writers.set(k,new Set());writers.get(k).add(x.id);}
  for(const [key,fn] of Object.entries(impl.rules))register(reg.rules,x.id+"."+key,fn);
  for(const [key,fn] of Object.entries(impl.constraints))register(reg.constraints,x.id+"."+key,fn);
  for(const [key,fn] of Object.entries(impl.phases))register(reg.phases,x.id+"."+key,c=>fn({...c,run:(rule,...args)=>c.run(x.id+"."+rule,...args)}));
 }
 const declared=new Map();for(const p of m.sharedPorts??[]){if(declared.has(p.port))fail("duplicate shared port");declared.set(p.port,p);}
 for(const [k,owners] of ports){if(writers.has(k))fail("mutable parameter "+k);if(owners.length===1)continue;
  const d=declared.get(k);if(!d||owners.some(o=>o.role!=="stock")||new Set(owners.map(o=>o.capacity)).size!==1||JSON.stringify(owners.map(o=>o.id).sort())!==JSON.stringify([...d.instances].sort()))fail("undeclared or incompatible shared port "+k);
  declared.delete(k);
 }
 if(declared.size)fail("unused shared port");
 // Explicit graph and per-seed edge choice are data, not executable manifest content.
 const graph=m.graph,ids=new Set(),types=new Map(m.types.map(t=>[t.id,t])),relationTypes=new Map(m.relations.map(r=>[r.id,r]));
 for(const e of graph.entities){if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(e.id)||ids.has(e.id)||!types.has(e.type))fail("graph entity");ids.add(e.id);for(const [k,v] of Object.entries(e.attrs)){if(v&&typeof v==="object"){if(!Number.isInteger(v.base)||!Number.isInteger(v.mod)||v.mod<1)fail("seed expression");}else if(!Number.isInteger(v))fail("graph attribute");}}
 const byId=new Map(graph.entities.map(e=>[e.id,e])),edges=new Set();
 for(const r of graph.relations){const d=relationTypes.get(r.type),id=r.type+":"+r.a+":"+r.b;if(edges.has(id)||!d||byId.get(r.a)?.type!==d.roles[0].type||byId.get(r.b)?.type!==d.roles[1].type)fail("graph edge "+id);edges.add(id);if(r.when&&(!Number.isInteger(r.when.mod)||r.when.mod<1||!Number.isInteger(r.when.equals)||r.when.equals<0||r.when.equals>=r.when.mod))fail("edge condition");}
 reg.genesis.graph=config=>{const seed=config.seed??1;if(!Number.isInteger(seed)||seed<0)fail("seed");const entities={},relations={},origins={};
  for(const e of graph.entities){const attrs=Object.fromEntries(Object.entries(e.attrs).map(([k,v])=>[k,typeof v==="object"?v.base+seed%v.mod:v]));entities[e.id]={id:e.id,type:e.type,attrs};origins["entity:"+e.id]="genesis";for(const k of Object.keys(attrs))origins["attr:"+e.id+":"+k]="genesis";}
  for(const r of graph.relations){if(r.when&&seed%r.when.mod!==r.when.equals)continue;const id=r.type+":"+r.a+":"+r.b;relations[id]={id,type:r.type,a:r.a,b:r.b,value:1,since:0};origins["rel:"+id]="genesis";}
  return {tick:0,entities,relations,origins};};
 reg.interventions.sever=(w,i)=>({a:i.a,b:i.b});
 return reg;
}
