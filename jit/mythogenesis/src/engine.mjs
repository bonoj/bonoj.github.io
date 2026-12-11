import {composePacks,createInterpreter,composeConstraints,composeSchedule,createWorldCompiler} from "./substrate.mjs";
import {politics,culture,sites,economy,institutions,population,civilizationConstraints,civilizationPhases,prepareCivilization} from "./packs.mjs";
// Mythogenesis M0012 — dependency-free headless engine
function engine(){
 const assertState=composeConstraints(civilizationConstraints), schedule=composeSchedule(civilizationPhases);
 const rules=composePacks(politics,culture,sites,economy,institutions,population);
 const VERSION="0.9.0", clone=x=>JSON.parse(JSON.stringify(x)), canon=x=>JSON.stringify(x, function(k,v){return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v});
 function hash(x){let h=2166136261;for(const c of typeof x==="string"?x:canon(x)){h=Math.imul(h^c.charCodeAt(0),16777619)}return (h>>>0).toString(16).padStart(8,"0")}
 const rand=(seed,...keys)=>{let h=parseInt(hash([seed,...keys]),16);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return (h>>>0)/4294967296};
 const rid=(type,a,b)=>`${type}:${a}:${b}`;
 const RESOURCES={
  food:{stock:"food",capacity:"capacity",supply:"supply",debt:"debt",recent:"dependence",reserve:{attr:"pop",mult:1},target:{attr:"pop",mult:2},lot:5,infra:true},
  material:{stock:"material",capacity:"materialCapacity",supply:"materialSupply",debt:"materialDebt",reserve:{constant:4},target:{constant:6},lot:3,infra:false}
 };
 const amount=(a,expr)=>expr.constant??a[expr.attr]*expr.mult;
 const resource=k=>{const r=RESOURCES[k];if(!r)throw Error("unknown resource "+k);return r};
 function makeGenesis(config){
  const {seed=1,places=8}=config;if(!Number.isInteger(places)||places<3||places>24)throw Error("places outside 3..24");
  const s={tick:0,entities:{},relations:{},beliefs:{},origins:{},commitments:{},memories:{},occurrences:{},encounters:{},heard:{},stances:{},testimony:{},disclosures:{},petitions:{},charters:{},reviews:{}};
  const add=(id,type,attrs)=>s.entities[id]={id,type,attrs};
  const rel=(type,a,b,value=1)=>{const id=rid(type,a,b);s.relations[id]={id,type,a,b,value,since:0}};
  for(let i=0;i<places;i++){const id=`P${i}`,pop=8+Math.floor(rand(seed,"pop",i)*16),cap=4+Math.floor(rand(seed,"cap",i)*29);add(id,"place",{pop,capacity:config.capacity?.[id]??cap,food:pop*2,unrest:0,hunger:0,material:8,materialCapacity:config.materialCapacity?.[id]??Math.floor(rand(seed,"materialCapacity",i)*4),infrastructure:4});add(`I${i}`,"institution",{treasury:12,goal:"stability",active:true,priorities:{security:1+Math.floor(rand(seed,"security",i)*4),growth:1+Math.floor(rand(seed,"growth",i)*4),autonomy:1+Math.floor(rand(seed,"autonomy",i)*4)}});rel("jurisdiction",`I${i}`,id);for(let j=0;j<2;j++){let p=`A${i}.${j}`;add(p,"person",{born:-20-j*9,alive:true,goal:j?"security":"influence"});rel("resides",p,id);rel("member",p,`I${i}`)}}
  for(let i=0;i<places;i++)for(let j=i+1;j<places;j++)if(j===i+1||rand(seed,"route",i,j)<.25)rel("route",`P${i}`,`P${j}`);
  // Sites arise from geography; none has a predetermined sacred or political identity.
  if(config.sites!==false){for(const r of Object.values(s.relations).filter(r=>r.type==="route")){const id="S:"+r.a+":"+r.b;add(id,"site",{mode:"open",traffic:0,incidents:0,rites:0,lastTransfer:-100});rel("bounds",id,r.a);rel("bounds",id,r.b);}}
  for(const id of Object.keys(s.entities))s.origins["entity:"+id]="genesis";for(const e of Object.values(s.entities))for(const k of Object.keys(e.attrs))s.origins[`attr:${e.id}:${k}`]="genesis";for(const id of Object.keys(s.relations))s.origins["rel:"+id]="genesis";
  return s;
 }
 const transition=createInterpreter({rules,assertState,clone,rid,prepare:context=>prepareCivilization(context,{hash,resource})});
 const siteEndsFor=(s,k)=>Object.values(s.relations).filter(r=>r.type==="bounds"&&r.a===k).map(r=>r.b);
 const {generate,replay,validate,branch,genesis}=createWorldCompiler({
  version:VERSION,genesis:makeGenesis,transition,assertState,schedule,
  prepareSchedule:(config,state)=>({places:Object.keys(state.entities).filter(k=>state.entities[k].type==="place").sort(),resource,amount,rid,rand,siteEndsFor}),
  fingerprint:(state,events,{relations,rules})=>({relations,places:Object.values(state.entities).filter(e=>e.type==="place").map(e=>[e.attrs.pop,e.attrs.capacity,e.attrs.unrest]).sort(),rules}),
  genesisIntervention:(w,i)=>{if(!w.genesis.entities[i.a]||w.genesis.entities[i.a].type!=="place")throw Error("genesis target");const k=i.resource==="material"?"materialCapacity":"capacity";return {...w.manifest.config,[k]:{...w.manifest.config[k],[i.a]:i.n}};},
  historicalIntervention:(w,i)=>i.action==="reopen"?{rule:"siteReopen",args:{a:i.a}}:{rule:i.resource==="material"?"materialCapacity":"capacity",args:{a:i.a,n:i.n}}
 });
 function query(w,q){const s=w.snapshot,limit=Math.min(200,Math.max(1,q.limit??30));let records=[];if(q.type==="why"){const by=new Map(w.events.map(e=>[e.id,e]));let todo=[s.origins[q.key]??q.key],seen=new Set();while(todo.length&&records.length<limit){const id=todo.shift();if(seen.has(id))continue;seen.add(id);const e=by.get(id);if(e){records.push(e);todo.push(...e.causes)}}return {records,truncated:todo.length>0}}if(q.type==="neighbors")records=Object.values(s.relations).filter(r=>r.a===q.id||r.b===q.id);else if(q.type==="timeline")records=w.events.filter(e=>Object.values(e.args).includes(q.id));else if(q.type==="tensions")records=Object.values(s.relations).filter(r=>["debt","materialDebt","rivalry","breach","commitment"].includes(r.type));else if(q.type==="significance"){const entity=s.entities[q.id];if(!entity)throw Error("unknown entity");const relations=Object.values(s.relations).filter(r=>r.a===q.id||r.b===q.id),history=w.events.filter(e=>Object.values(e.args).includes(q.id)||e.effects.some(x=>x.entity?.id===q.id));return {entity,relations,history:history.slice(q.offset??0,(q.offset??0)+limit).map(e=>({id:e.id,tick:e.tick,rule:e.rule,args:e.args,causes:e.causes,effects:e.effects})),total:history.length};}else if(q.type==="memory"){records=Object.values(s.memories).filter(m=>(!q.holder||m.holder===q.holder)&&(!q.site||s.occurrences[m.occurrence].site===q.site)).map(m=>({...m,fact:s.occurrences[m.occurrence]}));}else if(q.type==="petitions")records=Object.values(s.petitions).filter(v=>!q.site||v.site===q.site);else if(q.type==="reviews")records=Object.values(s.reviews).filter(v=>!q.site||v.site===q.site);else if(q.type==="charters")records=Object.values(s.charters).filter(v=>!q.site||v.site===q.site);else if(q.type==="stances")records=Object.values(s.stances).filter(v=>!q.holder||v.holder===q.holder);else if(q.type==="testimony")records=Object.values(s.testimony).filter(v=>!q.holder||v.holder===q.holder);else if(q.type==="heard")records=Object.values(s.heard).filter(h=>!q.holder||h.holder===q.holder);else if(q.type==="encounters")records=Object.values(s.encounters).filter(c=>!q.id||c.a===q.id||c.b===q.id||c.site===q.id);else if(q.type==="commitments")records=Object.values(s.commitments).filter(c=>!q.id||c.debtor===q.id||c.creditor===q.id);else if(q.type==="actor")records=Object.values(s.beliefs).filter(b=>b.holder===q.id);else throw Error("selector");return {records:records.slice(q.offset??0,(q.offset??0)+limit),total:records.length}}
 function diff(a,b){const delta=(x,y)=>({added:Object.keys(y).filter(k=>!(k in x)),removed:Object.keys(x).filter(k=>!(k in y)),changed:Object.keys(x).filter(k=>k in y&&canon(x[k])!==canon(y[k]))});return {entities:delta(a.snapshot.entities,b.snapshot.entities),relations:delta(a.snapshot.relations,b.snapshot.relations),beliefs:delta(a.snapshot.beliefs,b.snapshot.beliefs),commitments:delta(a.snapshot.commitments,b.snapshot.commitments),memories:delta(a.snapshot.memories,b.snapshot.memories),occurrences:delta(a.snapshot.occurrences,b.snapshot.occurrences),heard:delta(a.snapshot.heard,b.snapshot.heard),encounters:delta(a.snapshot.encounters,b.snapshot.encounters),stances:delta(a.snapshot.stances,b.snapshot.stances),testimony:delta(a.snapshot.testimony,b.snapshot.testimony),disclosures:delta(a.snapshot.disclosures,b.snapshot.disclosures),petitions:delta(a.snapshot.petitions,b.snapshot.petitions),charters:delta(a.snapshot.charters,b.snapshot.charters),reviews:delta(a.snapshot.reviews,b.snapshot.reviews)}}
 const names=(w,seed)=>Object.fromEntries(Object.keys(w.snapshot.entities).map(id=>[id,`Entity-${hash([seed,id])}`]));
 return {generate,replay,validate,branch,query,diff,names,canon,hash,transition,genesis};
}
export const {generate,replay,validate,branch,query,diff,names,canon,hash,transition,genesis}=engine();
export const exportWorld=world=>JSON.stringify(world,null,2);
