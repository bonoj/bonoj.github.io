// Semantic rule registry: independent of world vocabulary.
export function composePacks(...packs){const rules=Object.create(null);for(const pack of packs)for(const [key,rule] of Object.entries(pack)){if(typeof rule!=="function"||Object.hasOwn(rules,key))throw Error("invalid or duplicate rule "+key);rules[key]=rule;}return Object.freeze(rules);}
export function interpret(rules,rule,context){if(!Object.hasOwn(rules,rule))throw Error("unknown rule");return rules[rule](context);}

// Atomic transition, provenance and event envelope; domain semantics are injected.
export function createInterpreter({rules,assertState,prepare=x=>x,clone=x=>JSON.parse(JSON.stringify(x)),rid=(type,a,b)=>`${type}:${a}:${b}`}){
 return function transition(state,proposal){
  const s=clone(state), reads=[],effects=[],causes=new Set(),id=proposal.id,tick=proposal.tick;
  if(tick<s.tick||!Number.isInteger(tick))throw Error("time order");s.tick=tick;
  const read=(key,v)=>{reads.push({key,value:clone(v??null)});const o=s.origins[key];if(o&&o!=="genesis")causes.add(o);return v};
  const attr=(a,k)=>{if(!s.entities[a])throw Error("missing entity");return read(`attr:${a}:${k}`,s.entities[a].attrs[k])};
  const set=(a,k,v)=>{attr(a,k);s.entities[a].attrs[k]=v;s.origins[`attr:${a}:${k}`]=id;effects.push({op:"set",entity:a,key:k,value:v})};
  const get=(t,a,b)=>read("rel:"+rid(t,a,b),s.relations[rid(t,a,b)]);
  const put=(t,a,b,value=1)=>{get(t,a,b);const k=rid(t,a,b);s.relations[k]={id:k,type:t,a,b,value,since:s.relations[k]?.since??tick};s.origins["rel:"+k]=id;effects.push({op:"relation",id:k,value})};
  const del=(t,a,b)=>{if(!get(t,a,b))throw Error("missing relation");const k=rid(t,a,b);delete s.relations[k];s.origins["rel:"+k]=id;effects.push({op:"removeRelation",id:k})};
  const require=(x,m)=>{if(!x){const e=new Error(m);e.name="Inapplicable";throw e}};
 const {a,b,n=1}=proposal.args;
  const choose=options=>{const feasible=options.filter(x=>x.feasible).sort((a,b)=>b.score-a.score||a.action.localeCompare(b.action)||String(a.target??"").localeCompare(String(b.target??"")));require(feasible.length,"no feasible option");return {selected:feasible[0],options}};
  const create=(key,type,attrs)=>{require(!s.entities[key],"identity exists");s.entities[key]={id:key,type,attrs};s.origins["entity:"+key]=id;for(const k of Object.keys(attrs))s.origins["attr:"+key+":"+k]=id;effects.push({op:"create",entity:clone(s.entities[key])})};
  const record=(table,prefix,k,v)=>{s[table][k]=clone(v);s.origins[prefix+":"+k]=id;effects.push({op:prefix,id:k,value:clone(v)})};
 const context=prepare({s,proposal,id,tick,read,attr,set,get,put,del,require,a,b,n,effects,causes,clone,rid,choose,create,record});
 const decision=interpret(rules,proposal.rule,context);
  assertState(s);return {state:s,event:{id,tick,rule:proposal.rule,args:proposal.args,reads,effects,causes:[...causes].sort(),...(decision?{decision}: {})}};
 };
}

// Explicit dependency graph; ties resolved by stable identifier, never registration order.
export function orderContributions(items){const map=new Map();for(const x of items){if(!x.id||map.has(x.id)||typeof x.run!=="function")throw Error("invalid or duplicate contribution "+x.id);map.set(x.id,x);}for(const x of items)for(const d of x.after??[])if(!map.has(d))throw Error("missing dependency "+d);const done=new Set(),out=[];while(out.length<items.length){const ready=[...map.values()].filter(x=>!done.has(x.id)&&(x.after??[]).every(d=>done.has(d))).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);if(!ready.length)throw Error("cyclic contributions");const x=ready[0];out.push(x);done.add(x.id);}return Object.freeze(out);}
export function composeConstraints(items){const ordered=orderContributions(items);return state=>{for(const x of ordered)x.run(state);return true;};}
export function composeSchedule(items){const ordered=orderContributions(items);return context=>{for(const x of ordered)x.run(context);};}

// World lifecycle: domain supplies genesis, scheduler context, fingerprint and intervention translation.
export function createWorldCompiler({version:VERSION,schema="mythogenesis-world/v0",genesis:makeGenesis,transition,assertState,schedule,prepareSchedule=()=>({}),fingerprint,genesisIntervention,historicalIntervention,defaultTicks=100,maxTicks=300}){
 const clone=x=>JSON.parse(JSON.stringify(x)),canon=x=>JSON.stringify(x,function(k,v){return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v});
  function hash(x){let h=2166136261;for(const c of typeof x==="string"?x:canon(x)){h=Math.imul(h^c.charCodeAt(0),16777619)}return (h>>>0).toString(16).padStart(8,"0")}
 const horizon=config=>config.ticks??defaultTicks;
 const genesis=config=>{const g=makeGenesis(config);assertState(g);return g;};
 function simulate(config,initial,prior=[],start=1){
  let state=clone(initial),events=clone(prior),rejected={};const seed=config.seed??1,end=horizon(config);if(!Number.isInteger(end)||end<1||end>maxTicks)throw Error("ticks");
   const run=(rule,args,tick)=>{const p={id:`E${events.length+1}`,tick,rule,args};try{const r=transition(state,p);state=r.state;events.push(r.event);return true}catch(e){if(e.name!=="Inapplicable")throw e;rejected[rule]=(rejected[rule]??0)+1;return false}};
  const extra=prepareSchedule(config,state);
  for(let t=start;t<=end;t++)schedule({...extra,config,seed,t,state:()=>state,events:()=>events,run:(rule,args,tick=t)=>run(rule,args,tick)});
  return {state,events,rejected};
 }
  const counts=s=>Object.values(s.relations).reduce((a,r)=>(a[r.type]=(a[r.type]??0)+1,a),{});
 function bundle(config,g,state,events,parent=null,rejected={}){const manifest={schema,version:VERSION,config,parent};const core={manifest,genesis:g,events,snapshot:state};const relations=counts(state),rules=events.reduce((a,e)=>(a[e.rule]=(a[e.rule]??0)+1,a),{});return {...core,digest:hash(core),diagnostics:{rejected,entities:Object.keys(state.entities).length,relations,events:events.length,fingerprint:hash(fingerprint?fingerprint(state,events,{relations,rules}):{relations,rules})}}}
  function generate(config={}){const g=genesis(config),r=simulate(config,g);return bundle(config,g,r.state,r.events,null,r.rejected)}
  function replay(w){let s=clone(w.genesis);assertState(s);for(let i=0;i<w.events.length;i++){const e=w.events[i];if(e.id!==`E${i+1}`)throw Error("event identity");const r=transition(s,e);if(canon(r.event)!==canon(e))throw Error("ledger mismatch "+e.id);s=r.state}return s}
  function validate(w){try{if(w.manifest.version!==VERSION)throw Error("ruleset version mismatch");const s=replay(w);if(canon(s)!==canon(w.snapshot))throw Error("snapshot mismatch");const {manifest,genesis,events,snapshot}=w;if(hash({manifest,genesis,events,snapshot})!==w.digest)throw Error("digest mismatch");return {ok:true}}catch(e){return {ok:false,error:e.message}}}
 function branch(w,i){
  if(w.manifest.version!==VERSION)throw Error("ruleset version mismatch");
  if(i.mode==="genesis"){if(!genesisIntervention)throw Error("genesis intervention unsupported");const cfg=genesisIntervention(w,i),g=genesis(cfg),r=simulate(cfg,g);return bundle(cfg,g,r.state,r.events,{digest:w.digest,intervention:i},r.rejected);}
  if(i.mode!=="historical")throw Error("mode");
  if(!Number.isInteger(i.tick)||i.tick<1||i.tick>=horizon(w.manifest.config))throw Error("fork tick");
  if(!historicalIntervention)throw Error("historical intervention unsupported");
  const prefix=w.events.filter(e=>e.tick<=i.tick),s=replay({...w,events:prefix}),proposal=historicalIntervention(w,i,s);
  const r=transition(s,{id:`E${prefix.length+1}`,tick:i.tick,rule:proposal.rule,args:proposal.args}),z=simulate(w.manifest.config,r.state,[...prefix,r.event],i.tick+1);
  return bundle(w.manifest.config,w.genesis,z.state,z.events,{digest:w.digest,tick:i.tick,intervention:i},z.rejected);
 }
 return {generate,replay,validate,branch,genesis,canon,hash,transition};
}

// Read-only inspection of the binary relational substrate. Domain selectors return record arrays.
export function createInspection({canon=x=>JSON.stringify(x,function(k,v){return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v}),queryPacks=[],tables}={}){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const selectors=composePacks(...queryPacks),reserved=new Set(["why","neighbors","timeline","significance"]);
 for(const k of Object.keys(selectors))if(reserved.has(k))throw Error("reserved selector "+k);
  function query(w,q){const s=w.snapshot,limit=Math.min(200,Math.max(1,q.limit??30));let records=[];if(q.type==="why"){const by=new Map(w.events.map(e=>[e.id,e]));let todo=[s.origins[q.key]??q.key],seen=new Set();while(todo.length&&records.length<limit){const id=todo.shift();if(seen.has(id))continue;seen.add(id);const e=by.get(id);if(e){records.push(e);todo.push(...e.causes)}}return {records,truncated:todo.length>0}}if(q.type==="neighbors")records=Object.values(s.relations).filter(r=>r.a===q.id||r.b===q.id);else if(q.type==="timeline")records=w.events.filter(e=>Object.values(e.args).includes(q.id));else if(q.type==="significance"){const entity=s.entities[q.id];if(!entity)throw Error("unknown entity");const relations=Object.values(s.relations).filter(r=>r.a===q.id||r.b===q.id),history=w.events.filter(e=>Object.values(e.args).includes(q.id)||e.effects.some(x=>x.entity?.id===q.id));return {entity,relations,history:history.slice(q.offset??0,(q.offset??0)+limit).map(e=>({id:e.id,tick:e.tick,rule:e.rule,args:e.args,causes:e.causes,effects:e.effects})),total:history.length};}else if(Object.hasOwn(selectors,q.type))records=selectors[q.type](w,q);else throw Error("selector");return {records:records.slice(q.offset??0,(q.offset??0)+limit),total:records.length}}
 function diff(a,b){const delta=(x,y)=>({added:Object.keys(y).filter(k=>!(k in x)),removed:Object.keys(x).filter(k=>!(k in y)),changed:Object.keys(x).filter(k=>k in y&&canon(x[k])!==canon(y[k]))});const keys=tables??[...new Set([...Object.keys(a.snapshot),...Object.keys(b.snapshot)])].filter(k=>k!=="origins"&&[a.snapshot[k],b.snapshot[k]].every(v=>v===undefined||v!==null&&typeof v==="object"&&!Array.isArray(v))).sort();return Object.fromEntries(keys.map(k=>[k,delta(a.snapshot[k]??{},b.snapshot[k]??{})]));}
 // Richer evidence packet is separate from legacy selectors. Exact identity matching, not text entailment.
 function packet(w,{id,limit=24}){
  if(!Number.isInteger(limit)||limit<1||limit>100)throw Error("limit");
  const s=w.snapshot,root=s.entities[id];if(!root)throw Error("unknown entity");
  const allLinks=Object.values(s.relations).filter(r=>r.a===id||r.b===id),links=allLinks.slice(0,limit),relIds=new Set(allLinks.map(r=>r.id)),attrs=Object.entries(root.attrs),claims=[];
  const fact=(key,value)=>claims.push({key,value:copy(value),origin:s.origins[key]??null});
  fact("entity:"+id,{id,type:root.type});for(const [k,v] of attrs.slice(0,limit))fact("attr:"+id+":"+k,v);for(const r of links)fact("rel:"+r.id,r);
  const relevant=e=>Object.values(e.args).includes(id)||e.effects.some(x=>x.entity===id||x.entity?.id===id||(["relation","removeRelation"].includes(x.op)&&relIds.has(x.id)));
  const history=w.events.filter(relevant),selected=history.slice(-limit);
  const eventMap=new Map(w.events.map(e=>[e.id,e])),refs=[...new Set([...claims.map(c=>c.origin),...selected.map(e=>e.id)].filter(x=>x&&x!=="genesis"))];
  const ancestry=[],seen=new Set();let todo=refs.slice();while(todo.length&&ancestry.length<limit){const k=todo.shift();if(seen.has(k))continue;seen.add(k);const e=eventMap.get(k);if(e){ancestry.push(copy(e));todo.push(...e.causes);}}
  return {schema:"mythogenesis-inspection/v0",world:w.digest,version:w.manifest.version,query:{id,limit},claims,history:copy(selected),ancestry,coverage:{attributes:attrs.length,relations:allLinks.length,history:history.length,includedAttributes:Math.min(attrs.length,limit),includedRelations:links.length,includedHistory:selected.length,ancestryTruncated:todo.length>0},boundary:"Canonical omniscient facts; no actor knowledge, genre realization or textual entailment. Ancestry is bounded; origin references may be outside included events."};
 }
 function verifyPacket(w,p){try{if(canon(packet(w,p.query))!==canon(p))throw Error("packet mismatch");const ids=new Set(w.events.map(e=>e.id));for(const c of p.claims)if(c.origin!=="genesis"&&!ids.has(c.origin))throw Error("unresolved origin "+c.key);return {ok:true,claims:p.claims.length};}catch(e){return {ok:false,error:e.message};}}
 return {query,diff,packet,verifyPacket};
}

// Portable manifest binding. Implementations are explicitly supplied trusted functions, never evaluated from JSON.
export function bindUniverse(input,registry){
 const copy=x=>JSON.parse(JSON.stringify(x)),m=copy(input),fail=x=>{throw Error("manifest: "+x)},own=(o,k)=>Object.hasOwn(o,k);
 if(m.schema!=="mythogenesis-domain/v0"||typeof m.id!=="string"||!m.id||typeof m.version!=="string"||!m.version)fail("identity");
 const list=(a,label)=>{if(!Array.isArray(a))fail(label);const ids=new Set();for(const x of a){if(typeof x.id!=="string"||!x.id||ids.has(x.id)||["__proto__","constructor","prototype"].includes(x.id))fail("duplicate/invalid "+label);ids.add(x.id);}return ids;};
 if(typeof m.implementationSet!=="string"||!m.implementationSet||registry.identity!==m.implementationSet)fail("implementation set");
 const types=list(m.types,"types"),relations=list(m.relations,"relations"),ruleIds=list(m.rules,"rules");list(m.constraints,"constraints");list(m.phases,"phases");list(m.interventions,"interventions");
 for(const x of m.types){if(!x.attributes||typeof x.attributes!=="object"||Array.isArray(x.attributes))fail("attributes "+x.id);for(const v of Object.values(x.attributes))if(!["integer","number","string","boolean"].includes(v))fail("attribute kind");}
 for(const r of m.relations)if(!Array.isArray(r.roles)||r.roles.length!==2||r.roles.some(x=>typeof x.name!=="string"||!x.name||!types.has(x.type))||r.roles[0].name===r.roles[1].name)fail("relation roles "+r.id);
 const resolve=(kind,key)=>{if(typeof key!=="string"||!registry[kind]||!own(registry[kind],key)||typeof registry[kind][key]!=="function")fail("unbound "+kind+" "+key);return registry[kind][key];};
 const defs=Object.fromEntries(m.types.map(x=>[x.id,x])),relDefs=Object.fromEntries(m.relations.map(x=>[x.id,x]));
 for(const r of m.rules){for(const id of r.types??[])if(!types.has(id))fail("rule type "+id);for(const id of r.relations??[])if(!relations.has(id))fail("rule relation "+id);}
 for(const p of m.phases)for(const id of p.rules??[])if(!ruleIds.has(id))fail("phase rule "+id);
 const typeCheck=s=>{for(const [id,e] of Object.entries(s.entities)){if(id!==e.id||!own(defs,e.type))fail("entity type/identity");const d=defs[e.type];for(const [k,v] of Object.entries(d.attributes)){const x=e.attrs[k];if(v==="integer"?!Number.isInteger(x):v==="number"?typeof x!=="number"||!Number.isFinite(x):typeof x!==v)fail("attribute "+id+" "+k);}for(const k of Object.keys(e.attrs))if(!own(d.attributes,k))fail("undeclared attribute "+k);}
  for(const [id,r] of Object.entries(s.relations)){const d=own(relDefs,r.type)?relDefs[r.type]:null;if(!d||r.id!==id||id!==r.type+":"+r.a+":"+r.b||s.entities[r.a]?.type!==d.roles[0].type||s.entities[r.b]?.type!==d.roles[1].type||!Number.isInteger(r.since)||r.since>s.tick||!Number.isInteger(r.value)||r.value<=0)fail("relation "+id);}};
 const rulePack=Object.fromEntries(m.rules.map(r=>[r.id,resolve("rules",r.impl)]));
 const constraints=composeConstraints(m.constraints.map(x=>({id:x.id,after:x.after??[],run:resolve("constraints",x.impl)})));
 const assertState=s=>{typeCheck(s);constraints(s);};
 const phases=m.phases.map(x=>{const impl=resolve("phases",x.impl),allowed=new Set(x.rules??[]);return {id:x.id,after:x.after??[],run:c=>{const run=c.run;impl({...c,run:(id,...args)=>{if(!allowed.has(id))fail("undeclared phase rule "+id);return run(id,...args);}});}};});
 // Eagerly resolve phase implementations and dependency graph.
 for(const x of m.phases)resolve("phases",x.impl);
 const schedule=composeSchedule(phases),transition=createInterpreter({rules:composePacks(rulePack),assertState});
 const interventions=new Map(m.interventions.map(x=>{if(!["genesis","historical"].includes(x.mode))fail("intervention mode");if(x.mode==="historical"&&!ruleIds.has(x.rule))fail("intervention rule");return [x.id,{...x,run:resolve("interventions",x.impl)}];}));
 const select=(w,i,mode)=>{const x=interventions.get(i.action);if(!x||x.mode!==mode)fail("intervention "+i.action);return x;};
 const canonical=JSON.stringify(m,function(k,v){return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v;});let h=2166136261;for(const c of canonical)h=Math.imul(h^c.charCodeAt(0),16777619);const manifestDigest=(h>>>0).toString(16).padStart(8,"0");
 const compiler=createWorldCompiler({version:m.id+"/"+m.version+"+"+manifestDigest,genesis:resolve("genesis",m.genesis),transition,assertState,schedule,prepareSchedule:m.prepareSchedule?resolve("prepareSchedule",m.prepareSchedule):undefined,
 genesisIntervention:(w,i)=>select(w,i,"genesis").run(w,i),
 historicalIntervention:(w,i,s)=>{const x=select(w,i,"historical"),args=x.run(w,i,s);return {rule:x.rule,args};}});
 return {...compiler,branch:(w,i)=>{const v=compiler.validate(w);if(!v.ok)fail("invalid parent: "+v.error);return compiler.branch(w,i);},...createInspection({canon:compiler.canon}),manifest:copy(m),manifestDigest};
}
