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
