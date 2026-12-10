// Mythogenesis M0004 — dependency-free headless engine
function engine(){
 const VERSION="0.1.0", clone=x=>JSON.parse(JSON.stringify(x)), canon=x=>JSON.stringify(x, function(k,v){return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v});
 function hash(x){let h=2166136261;for(const c of typeof x==="string"?x:canon(x)){h=Math.imul(h^c.charCodeAt(0),16777619)}return (h>>>0).toString(16).padStart(8,"0")}
 const rand=(seed,...keys)=>parseInt(hash([seed,...keys]),16)/4294967296;
 const rid=(type,a,b)=>`${type}:${a}:${b}`;
 const domain={route:["place","place"],supply:["place","place"],debt:["place","place"],member:["person","institution"],jurisdiction:["institution","place"],alliance:["institution","institution"],rivalry:["institution","institution"],parent:["person","person"],resides:["person","place"]};
 function genesis(config){
  const {seed=1,places=8}=config;if(!Number.isInteger(places)||places<3||places>24)throw Error("places outside 3..24");
  const s={tick:0,entities:{},relations:{},beliefs:{},origins:{}};
  const add=(id,type,attrs)=>s.entities[id]={id,type,attrs};
  const rel=(type,a,b,value=1)=>{const id=rid(type,a,b);s.relations[id]={id,type,a,b,value,since:0}};
  for(let i=0;i<places;i++){const id=`P${i}`,pop=8+Math.floor(rand(seed,"pop",i)*16),cap=4+Math.floor(rand(seed,"cap",i)*29);add(id,"place",{pop,capacity:config.capacity?.[id]??cap,food:pop*2,unrest:0});add(`I${i}`,"institution",{treasury:12,goal:"stability"});rel("jurisdiction",`I${i}`,id);for(let j=0;j<2;j++){let p=`A${i}.${j}`;add(p,"person",{born:-20-j*9,alive:true,goal:j?"security":"influence"});rel("resides",p,id);rel("member",p,`I${i}`)}}
  for(let i=0;i<places;i++)for(let j=i+1;j<places;j++)if(j===i+1||rand(seed,"route",i,j)<.25)rel("route",`P${i}`,`P${j}`);
  for(const id of Object.keys(s.entities))s.origins["entity:"+id]="genesis";for(const e of Object.values(s.entities))for(const k of Object.keys(e.attrs))s.origins[`attr:${e.id}:${k}`]="genesis";for(const id of Object.keys(s.relations))s.origins["rel:"+id]="genesis";
  assertState(s);return s;
 }
 function assertState(s){
  for(const e of Object.values(s.entities)){if(e.type==="place"){for(const k of ["pop","capacity","food","unrest"])if(!Number.isInteger(e.attrs[k])||e.attrs[k]<0)throw Error("invalid place "+e.id+" "+k)}if(e.type==="institution"&&(!Number.isInteger(e.attrs.treasury)||e.attrs.treasury<0))throw Error("treasury");if(e.type==="person"&&(!Number.isInteger(e.attrs.born)||e.attrs.born>s.tick))throw Error("birth")}
  const residences={};for(const r of Object.values(s.relations)){const d=domain[r.type];if(!d||s.entities[r.a]?.type!==d[0]||s.entities[r.b]?.type!==d[1]||r.a===r.b||r.since>s.tick||!Number.isInteger(r.value)||r.value<=0)throw Error("invalid relation "+r.id);if(r.type==="resides"){if(residences[r.a])throw Error("multiple residence");residences[r.a]=r.b}if(r.type==="parent"&&s.entities[r.a].attrs.born>=s.entities[r.b].attrs.born)throw Error("parent chronology")}
  for(const [id,b] of Object.entries(s.beliefs))if(!s.entities[b.holder]||!s.entities[b.subject]||b.tick>s.tick)throw Error("invalid belief "+id);
  return true;
 }
 function transition(state,proposal){
  const s=clone(state), reads=[],effects=[],causes=new Set(),id=proposal.id,tick=proposal.tick;
  if(tick<s.tick||!Number.isInteger(tick))throw Error("time order");s.tick=tick;
  const read=(key,v)=>{reads.push({key,value:clone(v??null)});const o=s.origins[key];if(o&&o!=="genesis")causes.add(o);return v};
  const attr=(a,k)=>{if(!s.entities[a])throw Error("missing entity");return read(`attr:${a}:${k}`,s.entities[a].attrs[k])};
  const set=(a,k,v)=>{attr(a,k);s.entities[a].attrs[k]=v;s.origins[`attr:${a}:${k}`]=id;effects.push({op:"set",entity:a,key:k,value:v})};
  const get=(t,a,b)=>read("rel:"+rid(t,a,b),s.relations[rid(t,a,b)]);
  const put=(t,a,b,value=1)=>{get(t,a,b);const k=rid(t,a,b);s.relations[k]={id:k,type:t,a,b,value,since:s.relations[k]?.since??tick};s.origins["rel:"+k]=id;effects.push({op:"relation",id:k,value})};
  const del=(t,a,b)=>{if(!get(t,a,b))throw Error("missing relation");const k=rid(t,a,b);delete s.relations[k];s.origins["rel:"+k]=id;effects.push({op:"removeRelation",id:k})};
  const require=(x,m)=>{if(!x)throw Error(m)};
  const {a,b,n=1}=proposal.args;const place=a=>require(s.entities[a]?.type==="place","place required");
  const routed=(a,b)=>get("route",a,b)||get("route",b,a);
  switch(proposal.rule){
   case "produce":place(a);set(a,"food",attr(a,"food")+attr(a,"capacity"));break;
   case "consume":place(a);{let food=attr(a,"food"),pop=attr(a,"pop"),used=Math.min(food,pop);set(a,"food",food-used);set(a,"unrest",Math.max(0,attr(a,"unrest")+(used<pop?pop-used:-2)));}break;
   case "exchange":place(a);place(b);require(routed(a,b),"no route");require(Number.isInteger(n)&&n>0&&attr(a,"food")>=attr(a,"pop")+n,"no surplus");require(attr(b,"food")<attr(b,"pop")*2,"no demand");set(a,"food",attr(a,"food")-n);set(b,"food",attr(b,"food")+n);put("supply",b,a,(get("supply",b,a)?.value??0)+n);put("debt",b,a,(get("debt",b,a)?.value??0)+n);break;
   case "repay":place(a);place(b);{const d=get("debt",a,b);require(d&&attr(a,"food")>=attr(a,"pop")*2+n&&n>0&&n<=d.value,"cannot repay");set(a,"food",attr(a,"food")-n);set(b,"food",attr(b,"food")+n);if(n===d.value)del("debt",a,b);else put("debt",a,b,d.value-n);}break;
   case "pact":{const pa=a.replace("I","P"),pb=b.replace("I","P");require(get("jurisdiction",a,pa)&&get("jurisdiction",b,pb),"jurisdiction");require((get("supply",pa,pb)?.value??0)>=8||(get("supply",pb,pa)?.value??0)>=8,"no shared trade");require(!get("alliance",a,b)&&!get("rivalry",a,b),"existing stance");require(attr(a,"treasury")>=2&&attr(b,"treasury")>=2,"cost");set(a,"treasury",attr(a,"treasury")-2);set(b,"treasury",attr(b,"treasury")-2);put("alliance",a,b);}break;
   case "rupture":{const pa=a.replace("I","P"),pb=b.replace("I","P");require(get("alliance",a,b),"no alliance");require((get("debt",pa,pb)?.value??0)>=25||(get("debt",pb,pa)?.value??0)>=25,"no pressure");del("alliance",a,b);put("rivalry",a,b);}break;
   case "migration":place(a);place(b);require(routed(a,b),"no route");require(attr(a,"unrest")>=5&&attr(a,"pop")>2&&attr(b,"food")>=attr(b,"pop")*2,"migration pressure");set(a,"pop",attr(a,"pop")-1);set(b,"pop",attr(b,"pop")+1);break;
   case "birth":{require(s.entities[a]?.type==="person"&&attr(a,"alive")&&tick-attr(a,"born")>=18,"parent");require(!s.entities[b],"duplicate person");const r=Object.values(s.relations).find(r=>r.type==="resides"&&r.a===a);require(r&&get("resides",a,r.b),"residence");s.entities[b]={id:b,type:"person",attrs:{born:tick,alive:true,goal:"security"}};s.origins["entity:"+b]=id;for(const k of Object.keys(s.entities[b].attrs))s.origins[`attr:${b}:${k}`]=id;effects.push({op:"create",entity:clone(s.entities[b])});put("parent",a,b);put("resides",b,r.b);}break;
   case "death":require(attr(a,"alive")&&tick-attr(a,"born")>=65,"not eligible");set(a,"alive",false);break;
   case "observe":{require(s.entities[a]?.type==="person"&&attr(a,"alive"),"observer");require(get("resides",a,b),"not local");const k=`${a}:${b}:unrest`;const value=attr(b,"unrest");s.beliefs[k]={holder:a,subject:b,key:"unrest",value,tick,source:id};s.origins["belief:"+k]=id;effects.push({op:"belief",id:k,value});}break;
   case "capacity":place(a);require(Number.isInteger(n)&&n>=0,"capacity");set(a,"capacity",n);break;
   default:throw Error("unknown rule");
  }
  assertState(s);return {state:s,event:{id,tick,rule:proposal.rule,args:proposal.args,reads,effects,causes:[...causes].sort()}};
 }
 function simulate(config,initial,prior=[],start=1){
  let state=clone(initial),events=clone(prior);const seed=config.seed??1,end=config.ticks??100;if(!Number.isInteger(end)||end<1||end>300)throw Error("ticks");
  const run=(rule,args,tick)=>{const p={id:`E${events.length+1}`,tick,rule,args};try{const r=transition(state,p);state=r.state;events.push(r.event);return true}catch(e){return false}};
  const places=Object.keys(state.entities).filter(k=>state.entities[k].type==="place").sort();
  for(let t=start;t<=end;t++){
   for(const a of places)run("produce",{a},t);
   for(const b of places){const buyers=places.filter(a=>a!==b&&state.entities[a].attrs.food>state.entities[a].attrs.pop&& (state.relations[rid("route",a,b)]||state.relations[rid("route",b,a)])).sort((a,c)=>rand(seed,t,b,a)-rand(seed,t,b,c));for(const a of buyers){const av=state.entities[a].attrs,bv=state.entities[b].attrs;const n=Math.min(av.food-av.pop,Math.max(0,bv.pop*2-bv.food),5);if(n>0)run("exchange",{a,b,n},t)}}
   for(const a of places)run("consume",{a},t);
   for(const r of Object.values(state.relations).sort((a,b)=>a.id.localeCompare(b.id))){if(r.type==="debt"&&rand(seed,t,r.id,"pay")<.4)run("repay",{a:r.a,b:r.b,n:Math.min(3,r.value)},t);if(r.type==="supply"){const a=r.a.replace("P","I"),b=r.b.replace("P","I"),pair=[a,b].sort();if(rand(seed,t,r.id,"pact")<.25)run("pact",{a:pair[0],b:pair[1]},t);if(rand(seed,t,r.id,"rupture")<.25)run("rupture",{a:pair[0],b:pair[1]},t)}}
   for(const a of places){const b=places[Math.floor(rand(seed,t,a,"migration")*places.length)];if(a!==b)run("migration",{a,b},t)}
   for(const a of Object.keys(state.entities).filter(k=>state.entities[k].type==="person").sort()){const e=state.entities[a];if(!e.attrs.alive)continue;if(t-e.attrs.born>=65){run("death",{a},t);continue}if(rand(seed,t,a,"birth")<.006)run("birth",{a,b:`${a}@${t}`},t);if(rand(seed,t,a,"observe")<.12){const r=Object.values(state.relations).find(r=>r.type==="resides"&&r.a===a);if(r)run("observe",{a,b:r.b},t)}}
  }
  return {state,events};
 }
 const counts=s=>Object.values(s.relations).reduce((a,r)=>(a[r.type]=(a[r.type]??0)+1,a),{});
 function bundle(config,g,state,events,parent=null){const manifest={schema:"mythogenesis-world/v0",version:VERSION,config,parent};const core={manifest,genesis:g,events,snapshot:state};return {...core,digest:hash(core),diagnostics:{entities:Object.keys(state.entities).length,relations:counts(state),events:events.length,fingerprint:hash({relations:counts(state),places:Object.values(state.entities).filter(e=>e.type==="place").map(e=>[e.attrs.pop,e.attrs.capacity,e.attrs.unrest]).sort(),rules:events.reduce((a,e)=>(a[e.rule]=(a[e.rule]??0)+1,a),{})})}}}
 function generate(config={}){const g=genesis(config),r=simulate(config,g);return bundle(config,g,r.state,r.events)}
 function replay(w){let s=clone(w.genesis);assertState(s);for(const e of w.events){const r=transition(s,e);if(canon(r.event)!==canon(e))throw Error("ledger mismatch "+e.id);s=r.state}return s}
 function validate(w){try{const s=replay(w);if(canon(s)!==canon(w.snapshot))throw Error("snapshot mismatch");const {manifest,genesis,events,snapshot}=w;if(hash({manifest,genesis,events,snapshot})!==w.digest)throw Error("digest mismatch");return {ok:true}}catch(e){return {ok:false,error:e.message}}}
 function branch(w,i){if(i.mode==="genesis"){return generate({...w.manifest.config,capacity:{...w.manifest.config.capacity,[i.a]:i.n}})}if(i.mode!=="historical")throw Error("mode");if(!Number.isInteger(i.tick)||i.tick<1||i.tick>=(w.manifest.config.ticks??100))throw Error("fork tick");const prefix=w.events.filter(e=>e.tick<=i.tick),s=replay({...w,events:prefix});const r=transition(s,{id:`E${prefix.length+1}`,tick:i.tick,rule:"capacity",args:{a:i.a,n:i.n}});const z=simulate(w.manifest.config,r.state,[...prefix,r.event],i.tick+1);return bundle(w.manifest.config,w.genesis,z.state,z.events,{digest:w.digest,tick:i.tick,intervention:i})}
 function query(w,q){const s=w.snapshot,limit=Math.min(200,Math.max(1,q.limit??30));let records=[];if(q.type==="why"){const by=new Map(w.events.map(e=>[e.id,e]));let todo=[s.origins[q.key]??q.key],seen=new Set();while(todo.length&&records.length<limit){const id=todo.shift();if(seen.has(id))continue;seen.add(id);const e=by.get(id);if(e){records.push(e);todo.push(...e.causes)}}return {records,truncated:todo.length>0}}if(q.type==="neighbors")records=Object.values(s.relations).filter(r=>r.a===q.id||r.b===q.id);else if(q.type==="timeline")records=w.events.filter(e=>Object.values(e.args).includes(q.id));else if(q.type==="tensions")records=Object.values(s.relations).filter(r=>["debt","rivalry"].includes(r.type));else if(q.type==="actor")records=Object.values(s.beliefs).filter(b=>b.holder===q.id);else throw Error("selector");return {records:records.slice(q.offset??0,(q.offset??0)+limit),total:records.length}}
 function diff(a,b){const delta=(x,y)=>({added:Object.keys(y).filter(k=>!(k in x)),removed:Object.keys(x).filter(k=>!(k in y)),changed:Object.keys(x).filter(k=>k in y&&canon(x[k])!==canon(y[k]))});return {entities:delta(a.snapshot.entities,b.snapshot.entities),relations:delta(a.snapshot.relations,b.snapshot.relations),beliefs:delta(a.snapshot.beliefs,b.snapshot.beliefs)}}
 const names=(w,seed)=>Object.fromEntries(Object.keys(w.snapshot.entities).map(id=>[id,`Entity-${hash([seed,id])}`]));
 return {generate,replay,validate,branch,query,diff,names,canon,hash,transition,genesis};
}
export const {generate,replay,validate,branch,query,diff,names,canon,hash,transition,genesis}=engine();
export const exportWorld=world=>JSON.stringify(world,null,2);
