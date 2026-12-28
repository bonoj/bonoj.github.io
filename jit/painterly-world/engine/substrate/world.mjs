// Authoritative JSON state; no renderer dependency.
const copy=x=>JSON.parse(JSON.stringify(x));
export function world(registry, schemas, relations, validators=[]){
 const owners=new Map();
 for(const s of registry)for(const c of s.owned){if(owners.has(c))throw Error("duplicate owner "+c);owners.set(c,s.id)}
 let state={revision:0,tick:0,entities:{},relations:{}}, history=[];
 const safe=k=>typeof k==="string"&&/^[a-zA-Z0-9_-]+$/.test(k)&&!["__proto__","constructor","prototype"].includes(k);
 function transact(actor,ops,expected=state.revision){
  if(expected!==state.revision)throw Error("stale revision");
  const next=copy(state);
  for(const op of ops){
   if(!safe(op.id))throw Error("invalid id");
   if(op.kind==="create"){if(actor!=="ontology"||Object.hasOwn(next.entities,op.id))throw Error("create denied");next.entities[op.id]={};}
   else if(op.kind==="set"){if(!safe(op.component)||owners.get(op.component)!==actor||!Object.hasOwn(next.entities,op.id)||!schemas[op.component]?.(op.value))throw Error("invalid component write");next.entities[op.id][op.component]=copy(op.value);}
   else if(op.kind==="relate"){let rule=relations[op.type];if(!Object.hasOwn(relations,op.type)||rule.owner!==actor||Object.hasOwn(next.relations,op.id)||!Object.hasOwn(next.entities,op.from)||!Object.hasOwn(next.entities,op.to)||!rule.valid(next.entities[op.from],next.entities[op.to]))throw Error("invalid relation");next.relations[op.id]={type:op.type,from:op.from,to:op.to};}
   else if(op.kind==="tick"){if(actor!=="time"||!Number.isSafeInteger(op.amount)||op.amount<=0)throw Error("invalid tick");next.tick+=op.amount;}
   else throw Error("unknown operation");
  }
  for(const v of validators)v(next);
  next.revision++;history.push({actor,ops:copy(ops),expected});state=next;return copy(state);
 }
 return {transact,snapshot:()=>copy(state),history:()=>copy(history)};
}
