// M0011 noncanonical structured scene proposals.
function scenes(e,p){
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),same=(a,b)=>e.canon(a)===e.canon(b),copy=x=>JSON.parse(JSON.stringify(x));
 const assert=(x,m)=>{if(!x)throw Error(m)};
 function context(w,q){
  assert(q&&Array.isArray(q.actors)&&q.actors.length===2&&new Set(q.actors).size===2,"two distinct actors required");const s=w.snapshot,site=s.entities[q.site];assert(site?.type==="site","site required");const ends=Object.values(s.relations).filter(r=>r.type==="bounds"&&r.a===site.id).map(r=>r.b);const actors=q.actors.map(id=>{const a=s.entities[id];assert(a?.type==="person"&&a.attrs.alive,"living person required");const residence=Object.values(s.relations).find(r=>r.type==="resides"&&r.a===id);assert(residence&&ends.includes(residence.b),"actor not local to site");return {id,home:residence.b,dossier:p.project(w,{id,mode:"actor",genre:q.genre??"neutral"})}});
  const occurrences=Object.values(s.occurrences).filter(o=>o.site===site.id&&actors.every(a=>own(s.memories,a.id+"|"+o.id))).map(o=>o.id);
  const affordances=actors.map(a=>{let visit;try{e.transition(s,{id:"proposal-probe",tick:s.tick,rule:"siteVisit",args:{a:a.id,b:site.id}});visit={allowed:true}}catch(err){visit={allowed:false,reason:err.message}}return {actor:a.id,visit}});
  return {schema:"mythogenesis-scene-context/v0",world:w.digest,tick:s.tick,site:site.id,actors,sharedOccurrences:occurrences,affordances,encounter:{kind:"proposed conversation",location:"unspecified local contact",coPresenceSimulated:false},boundary:"Conversation and its physical arrangement are hypothetical; actor knowledge is bounded by dossier. A successful siteVisit changes a sandbox state only."};
 }
 function check(w,proposal){
  try{assert(proposal?.schema==="mythogenesis-scene/v0"&&proposal.world===w.digest&&proposal.tick===w.snapshot.tick&&proposal.canonical===false,"proposal identity or status");const ctx=context(w,proposal);assert(Array.isArray(proposal.beats)&&proposal.beats.length>0&&proposal.beats.length<=24,"beat count");let s=copy(w.snapshot);const by=new Map(ctx.actors.map(a=>[a.id,a.dossier]));const trace=[];const allowed={account:["holder","occurrence","interpretation","generation","learnedAt","teacher"],belief:["subject","key","value","observedAt","reportedBy"],heard:["holder","speaker","occurrence","interpretation","learnedAt"],stance:["holder","occurrence","position","original","tick"],testimony:["holder","originalSpeaker","teacher","occurrence","interpretation","hops","learnedAt"]};
   for(let i=0;i<proposal.beats.length;i++){const b=proposal.beats[i];assert(by.has(b.actor),"actor outside encounter");if(b.kind==="assert"){
     assert(Object.keys(b).every(k=>["kind","actor","claim","field","value"].includes(k)),"unvalidated assertion fields");const c=by.get(b.actor).claims.find(c=>c.id===b.claim);assert(c,"claim outside actor knowledge");
     if(c.kind==="fact"){assert(b.field==="value"&&same(b.value,c.value),"fact mismatch");}
     else{assert(allowed[c.kind]?.includes(b.field)&&own(c.value,b.field)&&same(c.value[b.field],b.value),"account or belief mismatch");}
     trace.push({beat:i,kind:b.kind,claim:c.id,sourceKind:c.kind,origin:c.ref.origin});
    }else if(b.kind==="action"){assert(Object.keys(b).every(k=>["kind","actor","action","site"].includes(k)),"unvalidated action fields");assert(b.action==="siteVisit"&&b.site===ctx.site,"action outside scene vocabulary");const r=e.transition(s,{id:"proposal:"+i,tick:s.tick,rule:"siteVisit",args:{a:b.actor,b:b.site}});s=r.state;trace.push({beat:i,kind:b.kind,event:r.event});}
    else throw Error("unsupported beat");
   }
   return {ok:true,canonical:false,world:w.digest,trace,sandboxChanged:!same(w.snapshot,s),sandboxDigest:e.hash(s),boundary:"Structured claims only; no free-text entailment, dialogue transmission, physical meeting or canonical commit."};
  }catch(err){return {ok:false,canonical:false,error:err.message}}
 }
 function propose(w,q){
  const ctx=context(w,q);assert(ctx.sharedOccurrences.length,"no shared remembered occurrence");const occ=ctx.sharedOccurrences[0];const beats=ctx.actors.map(a=>{const c=a.dossier.claims.find(c=>c.kind==="account"&&c.value.occurrence===occ);return {kind:"assert",actor:a.id,claim:c.id,field:"interpretation",value:c.value.interpretation}});
  return {schema:"mythogenesis-scene/v0",world:w.digest,tick:ctx.tick,canonical:false,site:q.site,actors:q.actors,genre:q.genre??"neutral",beats};
 }
 return {context,check,propose};
}
export {scenes};
