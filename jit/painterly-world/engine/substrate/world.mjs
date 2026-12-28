// Authoritative JSON state; no renderer dependency.
const copy=x=>JSON.parse(JSON.stringify(x));
function json(x,seen=new Set()){if(x===null||typeof x==='string'||typeof x==='boolean'||Number.isFinite(x))return true;if(!x||typeof x!=='object'||seen.has(x)||(!Array.isArray(x)&&Object.getPrototypeOf(x)!==Object.prototype))return false;seen.add(x);let ok=Object.values(x).every(v=>json(v,seen));seen.delete(x);return ok;}
export function world(registry, schemas, relations, validators=[]){
 const owners=new Map();
 for(const s of registry)for(const c of s.owned){if(owners.has(c))throw Error("duplicate owner "+c);owners.set(c,s.id)}
 let state={revision:0,tick:0,entities:{},relations:{}}, history=[];
 const safe=k=>typeof k==="string"&&/^[a-zA-Z0-9_-]+$/.test(k)&&!["__proto__","constructor","prototype"].includes(k);
 function batch(groups,expected=state.revision){
  if(expected!==state.revision)throw Error("stale revision");
  if(!Array.isArray(groups)||!groups.length||!json(groups))throw Error('invalid JSON groups');
  const next=copy(state);
  for(const {actor,ops} of groups){if(typeof actor!=='string'||!Array.isArray(ops)||!ops.length)throw Error('invalid group');for(const op of ops){
   if(!safe(op.id))throw Error("invalid id");
   if(op.kind==="create"){if(actor!=="ontology"||Object.hasOwn(next.entities,op.id))throw Error("create denied");next.entities[op.id]={};}
   else if(op.kind==="set"){if(!safe(op.component)||owners.get(op.component)!==actor||!Object.hasOwn(next.entities,op.id)||!schemas[op.component]?.(op.value))throw Error("invalid component write");next.entities[op.id][op.component]=copy(op.value);}
   else if(op.kind==="relate"){let rule=relations[op.type];if(!Object.hasOwn(relations,op.type)||rule.owner!==actor||Object.hasOwn(next.relations,op.id)||!Object.hasOwn(next.entities,op.from)||!Object.hasOwn(next.entities,op.to)||!rule.valid(next.entities[op.from],next.entities[op.to]))throw Error("invalid relation");next.relations[op.id]={type:op.type,from:op.from,to:op.to};}
   else if(op.kind==="unrelate"){let rel=next.relations[op.id];if(!Object.hasOwn(next.relations,op.id)||relations[rel.type].owner!==actor)throw Error("unrelate denied");delete next.relations[op.id];}
   else if(op.kind==="delete"){if(actor!=="ontology"||!Object.hasOwn(next.entities,op.id)||Object.values(next.relations).some(r=>r.from===op.id||r.to===op.id))throw Error("delete denied");delete next.entities[op.id];}
   else if(op.kind==="tick"){if(actor!=="time"||!Number.isSafeInteger(op.amount)||op.amount<=0)throw Error("invalid tick");if(!Number.isSafeInteger(next.tick+op.amount))throw Error('tick overflow');next.tick+=op.amount;}
   else throw Error("unknown operation");
  }
  }
  for(const rel of Object.values(next.relations))if(!relations[rel.type].valid(next.entities[rel.from],next.entities[rel.to]))throw Error('relation invariant');
  for(const v of validators)v(next);
  next.revision++;history.push(groups.length===1?{actor:groups[0].actor,ops:copy(groups[0].ops),expected}:{groups:copy(groups),expected});state=next;return copy(state);
 }
 function transact(actor,ops,expected=state.revision){return batch([{actor,ops}],expected)}
 return {transact,batch,snapshot:()=>copy(state),history:()=>copy(history)};
}
