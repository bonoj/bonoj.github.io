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
