// M0054: journaled transactions for reviewed civilization rules.
// Internal mutation is confined to compiler-owned state. Public transition remains persistent.
export function createJournalInterpreter({rules,assertState,prepare=x=>x,clone=x=>JSON.parse(JSON.stringify(x)),rid=(type,a,b)=>`${type}:${a}:${b}`}){
 let stats={attempts:0,accepted:0,rejected:0,ruleMs:0,validationMs:0,rollbackMs:0};
 function transition(raw,proposal){
  stats.attempts++;const journal=[],reads=[],effects=[],causes=new Set(),id=proposal.id,tick=proposal.tick;
  if(tick<raw.tick||!Number.isInteger(tick))throw Error("time order");
  const proxies=new Map();
  const write=(obj,key,value,remove=false)=>{journal.push([obj,key,Object.hasOwn(obj,key),obj[key],remove?Object.keys(obj):null]);if(remove)delete obj[key];else obj[key]=value;};
  const s=new Proxy(raw,{get(obj,key){const table=obj[key];if(!table||typeof table!=="object")return table;if(!proxies.has(key))proxies.set(key,new Proxy(table,{set(o,k,v){write(o,k,v);return true},deleteProperty(o,k){write(o,k,undefined,true);return true}}));return proxies.get(key)},set(obj,key,value){write(obj,key,value);return true}});
  const read=(key,v)=>{reads.push({key,value:clone(v??null)});const o=s.origins[key];if(o&&o!=="genesis")causes.add(o);return v};
  const attr=(a,k)=>{if(!s.entities[a])throw Error("missing entity");return read(`attr:${a}:${k}`,s.entities[a].attrs[k])};
  const set=(a,k,v)=>{attr(a,k);write(raw.entities[a].attrs,k,v);s.origins[`attr:${a}:${k}`]=id;effects.push({op:"set",entity:a,key:k,value:v})};
  const get=(t,a,b)=>read("rel:"+rid(t,a,b),s.relations[rid(t,a,b)]);
  const put=(t,a,b,value=1)=>{get(t,a,b);const k=rid(t,a,b);s.relations[k]={id:k,type:t,a,b,value,since:s.relations[k]?.since??tick};s.origins["rel:"+k]=id;effects.push({op:"relation",id:k,value})};
  const del=(t,a,b)=>{if(!get(t,a,b))throw Error("missing relation");const k=rid(t,a,b);delete s.relations[k];s.origins["rel:"+k]=id;effects.push({op:"removeRelation",id:k})};
  const require=(x,m)=>{if(!x){const e=new Error(m);e.name="Inapplicable";throw e}};
  const {a,b,n=1}=proposal.args;
  const choose=options=>{const feasible=options.filter(x=>x.feasible).sort((a,b)=>b.score-a.score||a.action.localeCompare(b.action)||String(a.target??"").localeCompare(String(b.target??"")));require(feasible.length,"no feasible option");return {selected:feasible[0],options}};
  const create=(key,type,attrs)=>{require(!s.entities[key],"identity exists");s.entities[key]={id:key,type,attrs};s.origins["entity:"+key]=id;for(const k of Object.keys(attrs))s.origins["attr:"+key+":"+k]=id;effects.push({op:"create",entity:clone(s.entities[key])})};
  const record=(table,prefix,k,v)=>{s[table][k]=clone(v);s.origins[prefix+":"+k]=id;effects.push({op:prefix,id:k,value:clone(v)})};
  try{const start=Date.now();s.tick=tick;const context=prepare({s,proposal,id,tick,read,attr,set,get,put,del,require,a,b,n,effects,causes,clone,rid,choose,create,record});if(!Object.hasOwn(rules,proposal.rule))throw Error("unknown rule");const decision=rules[proposal.rule](context);stats.ruleMs+=Date.now()-start;const check=Date.now();assertState(raw);stats.validationMs+=Date.now()-check;stats.accepted++;return {state:raw,event:{id,tick,rule:proposal.rule,args:proposal.args,reads,effects,causes:[...causes].sort(),...(decision?{decision}: {})}};}
  catch(e){const start=Date.now();for(let i=journal.length-1;i>=0;i--){const [o,k,had,v,order]=journal[i];if(had)o[k]=v;else delete o[k];if(order){const entries=order.map(key=>[key,o[key]]);for(const key of Object.keys(o))delete o[key];for(const [key,value] of entries)o[key]=value;}}stats.rollbackMs+=Date.now()-start;stats.rejected++;throw e;}
 }
 transition.stats=()=>({...stats});
 return transition;
}
