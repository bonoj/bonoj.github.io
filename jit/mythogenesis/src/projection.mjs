// M0010 read-only semantic dossiers; canonical simulation unchanged.
function projection(){
 const copy=x=>JSON.parse(JSON.stringify(x));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const key=(t,a,b)=>`${t}:${a}:${b}`;
 const important=new Set(["siteClaim","siteCustody","sitePolicy","sitePermit","siteMemorial","siteVisit","transferCustody","siteReopen","witness","inheritMemory","archiveMemory","learnArchive","birth","death","pact","rupture","council","dissolve","succession","commitmentReview","contact","exchangeAccounts","transmitTestimony","reconsider","petition","charterReview"]);
 const genres={neutral:{site:"passage",place:"settlement",institution:"institution",person:"person",object:"marker",custody:"custody",bounds:"connects"},fantasy:{site:"border crossing",place:"domain",institution:"ruling house",person:"inhabitant",object:"commemorative stone",custody:"wardenship",bounds:"connects"},space:{site:"transit checkpoint",place:"habitat",institution:"governing authority",person:"resident",object:"commemorative beacon",custody:"operational control",bounds:"connects"}};
 function project(w,q){
  const s=w.snapshot,root=s.entities[q.id];if(!root)throw Error("unknown entity");
  const mode=q.mode??"omniscient",genre=q.genre??"neutral",g=genres[genre];if(!g||!["omniscient","actor"].includes(mode))throw Error("projection mode");
  if(mode==="actor"&&root.type!=="person"&&root.type!=="institution")throw Error("actor required");
  const limit=q.limit??24;if(!Number.isInteger(limit)||limit<1||limit>100)throw Error("limit");
  const claims=[],ids=new Set([root.id]),seen=new Set(), events=new Map(w.events.map(x=>[x.id,x]));
  const add=(kind,k,value,ref)=>{const id=kind+"|"+k;if(seen.has(id))return;seen.add(id);claims.push({id,kind,key:k,value:copy(value),ref});};
  const fact=(k,v)=>add("fact",k,v,{origin:s.origins[k]??null});
  const links=Object.values(s.relations).filter(r=>r.a===root.id||r.b===root.id);
  if(mode==="omniscient"){
   fact("entity:"+root.id,{id:root.id,type:root.type});for(const [k,v] of Object.entries(root.attrs))fact("attr:"+root.id+":"+k,v);
   for(const r of links){fact("rel:"+r.id,r);ids.add(r.a);ids.add(r.b)}
   // Include only direct endpoint roles and object ownership, not every fact about neighbors.
   if(root.type==="site")for(const r of Object.values(s.relations))if(r.type==="owns"&&ids.has(r.b)){fact("rel:"+r.id,r);ids.add(r.a)}
  }else{
   // Deliberately conservative: actor knows its own identity, attributes, recorded accounts,
   // and direct residence/membership/parent/vow/visit. No omniscient rival facts.
   fact("entity:"+root.id,{id:root.id,type:root.type});for(const [k,v] of Object.entries(root.attrs))fact("attr:"+root.id+":"+k,v);
   for(const r of links.filter(r=>["resides","member","parent","visit","inheritedVow","jurisdiction"].includes(r.type))){fact("rel:"+r.id,r);ids.add(r.a);ids.add(r.b)}
  }
  const memories=Object.entries(s.memories).filter(([k,m])=>mode==="actor"?m.holder===root.id:m.holder===root.id||s.occurrences[m.occurrence]?.site===root.id);
  for(const [k,m] of memories){add("account","memory:"+k,m,{origin:s.origins["memory:"+k]});ids.add(m.holder);if(m.teacher)ids.add(m.teacher);if(mode==="omniscient"){const o=s.occurrences[m.occurrence];fact("occurrence:"+o.id,o);ids.add(o.keeper);ids.add(o.excluded);ids.add(o.site)}}
  for(const [k,h] of Object.entries(s.heard??{}))if(mode==="actor"?h.holder===root.id:h.holder===root.id||s.occurrences[h.occurrence]?.site===root.id){add("heard","heard:"+k,h,{origin:s.origins["heard:"+k]});ids.add(h.speaker);ids.add(h.holder);}
  for(const [table,kind] of [["stances","stance"],["testimony","testimony"]])for(const [k,v] of Object.entries(s[table]??{}))if(mode==="actor"?v.holder===root.id:v.holder===root.id||s.occurrences[v.occurrence]?.site===root.id){add(kind,kind+":"+k,v,{origin:s.origins[kind+":"+k]});if(v.originalSpeaker)ids.add(v.originalSpeaker);if(v.teacher)ids.add(v.teacher);ids.add(v.holder);}
  for(const [k,v] of Object.entries(s.petitions??{}))if(mode==="actor"?v.holder===root.id:v.site===root.id||v.holder===root.id){add("petition","petition:"+k,v,{origin:s.origins["petition:"+k]});ids.add(v.holder);ids.add(v.site);}
  if(mode==="omniscient")for(const [table,kind] of [["charters","charter"],["reviews","review"]])for(const [k,v] of Object.entries(s[table]??{}))if(v.site===root.id||v.issuer===root.id){add(kind,kind+":"+k,v,{origin:s.origins[kind+":"+k]});ids.add(v.site);ids.add(v.issuer);}
  if(mode==="actor")for(const [k,b] of Object.entries(s.beliefs))if(b.holder===root.id)add("belief","belief:"+k,b,{origin:s.origins["belief:"+k]});
  const history=mode==="omniscient"?w.events.filter(e=>(important.has(e.rule)||s.occurrences[e.id])&&(Object.values(e.args).includes(root.id)||e.effects.some(x=>x.entity?.id===root.id||x.entity===root.id||x.value?.site===root.id))):[];
  // Preserve oldest and newest salient events if budget is exceeded.
  const selected=history.length<=limit?history:history.slice(0,Math.ceil(limit/2)).concat(Math.floor(limit/2)?history.slice(-Math.floor(limit/2)):[]);
  for(const ev of selected)add("event",ev.id,{id:ev.id,tick:ev.tick,rule:ev.rule,args:ev.args,causes:ev.causes},{origin:ev.id});
  const roles=Object.fromEntries([...ids].sort().filter(id=>s.entities[id]).map(id=>[id,{type:s.entities[id].type,label:g[s.entities[id].type]+" "+id}]));
  return {schema:"mythogenesis-dossier/v0",world:w.digest,version:w.manifest.version,query:{id:q.id,mode,genre,limit},roles,claims,coverage:{salientEvents:history.length,includedEvents:selected.length,omittedEvents:history.length-selected.length},interpretationBoundary:"Accounts are recorded perspectives, not facts. Genre labels are noncanonical glosses; physical design and invented narrative are outside this packet."};
 }
 function verify(w,p){
  try{if(p.world!==w.digest||p.version!==w.manifest.version)throw Error("world identity");const expected=project(w,p.query);if(!eq(expected,p))throw Error("packet mismatch");const ev=new Set(w.events.map(x=>x.id));for(const c of p.claims)if(c.ref.origin!=="genesis"&&!ev.has(c.ref.origin))throw Error("unresolved origin "+c.id);return {ok:true,claims:p.claims.length}}catch(err){return {ok:false,error:err.message}}
 }
 return {project,verify};
}
export const {project,verify}=projection();
