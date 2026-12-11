import {epistemicRegistry} from "./epistemic.mjs";
// Independent claims are retained, even when a subsequent observation disagrees.
// Actor packet is an allowlist, not a filtered omniscient packet.
export function actorPacket(w,id){
 const s=w.snapshot,e=s.entities[id];if(!e||e.type!=="habitat")throw Error("unknown actor");
 const copy=x=>JSON.parse(JSON.stringify(x)),origin=k=>s.origins[k]??null;
 const attrs=Object.fromEntries(Object.entries(e.attrs).map(([k,v])=>[k,{value:v,origin:origin("attr:"+id+":"+k)}]));
 const claims=Object.entries(s.knowledge).filter(([k,v])=>v.holder===id&&v.status!=="forgotten").map(([k,v])=>({claim:copy(v),origin:origin("knowledge:"+k)}));
 const reports=Object.entries(s.accounts??{}).filter(([k,v])=>v.holder===id&&!v.forgotten).map(([k,v])=>({claim:copy(v),origin:origin("account:"+k)}));
 const links=Object.values(s.relations).filter(r=>r.a===id||r.b===id).map(r=>({relation:copy(r),origin:origin("rel:"+r.id)}));
 return {schema:"mythogenesis-actor/v0",actor:id,tick:s.tick,attributes:attrs,links,claims,reports,interpretation:"Claims and reports are not physical facts. Origins identify ledger events but do not grant access to their raw contents."};
}
export function verifyActorPacket(w,p){try{const canon=x=>JSON.stringify(x);return {ok:canon(actorPacket(w,p.actor))===canon(p)};}catch{return {ok:false};}}
export function consequencesRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),r=epistemicRegistry(m),p=m.epistemic;
 if(!Number.isInteger(p.quarantine)||p.quarantine<1)throw Error("quarantine");
 const g=r.genesis.graph;r.genesis.graph=cfg=>({...g(cfg),accounts:{},quarantines:{}});
 const active=(c,a)=>c.s.entities[a]?.type==="habitat"&&c.attr(a,"active")===1;
 const block=(c,a)=>{const v=c.read("quarantine:"+a,c.s.quarantines[a]??0);c.require(c.tick>=v,"information quarantine");};
 const save=(c,k)=>c.record("accounts","account",c.id+":"+k.holder,{...k,forgotten:false});
 const oldReport=r.rules["know.report"];r.rules["know.report"]=c=>{block(c,c.a);oldReport(c);save(c,c.s.knowledge[c.a+":"+c.b]);};
 const oldObserve=r.rules["know.observe"];r.rules["know.observe"]=c=>{oldObserve(c);save(c,c.s.knowledge[c.a+":"+c.b]);};
 const oldProbe=r.rules["know.probe"];r.rules["know.probe"]=c=>{block(c,c.a);const d=oldProbe(c);save(c,c.s.knowledge[c.a+":"+c.b]);return d;};
 const oldForget=r.rules["know.forget"];r.rules["know.forget"]=c=>{oldForget(c);for(const [k,v] of Object.entries(c.s.accounts))if(v.holder===c.a&&!v.forgotten){c.read("account:"+k,v);c.record("accounts","account",k,{...v,forgotten:true});}};
 r.rules["know.quarantine"]=c=>{const {a,tick,require,record}=c;require(active(c,a),"inactive");oldForget(c); // same physical state; knowledge loss plus blocked inbound reports
 for(const [k,v] of Object.entries(c.s.accounts))if(v.holder===a&&!v.forgotten){c.read("account:"+k,v);record("accounts","account",k,{...v,forgotten:true});}
 record("quarantines","quarantine",a,tick+p.quarantine);};
 r.rules["know.conflict"]=c=>{const {a,b,tick,require,get,proposal}=c,peer=proposal.args.peer;require(active(c,a)&&c.s.entities[b]?.type==="relay"&&(get("exchange",a,peer)||get("exchange",peer,a)),"no report channel");const existing=c.read("knowledge:"+a+":"+b,c.s.knowledge[a+":"+b]??null);require(existing&&existing.status!=="forgotten","no prior claim");
 // Inject a contradictory report as an intervention, not as an observation of the supplier.
 save(c,{holder:a,supplier:b,kind:"reported",source:peer,observed:tick,learned:tick,status:existing.status==="known"?"unavailable":"known"});};
 r.interventions.quarantine=(w,i)=>({a:i.a});r.interventions.conflict=(w,i)=>({a:i.a,b:i.b,peer:i.peer});
 return r;
}
