// Minimal common envelope. Domain payloads remain opaque to the substrate.
const copy=structuredClone;
const fail=m=>{throw Error(m)};
const id=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(x);
const own=(o,k)=>Object.hasOwn(o,k);
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
function json(x){if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return;if(Array.isArray(x)){for(const v of x)json(v);return}if(x&&Object.getPrototypeOf(x)===Object.prototype){for(const v of Object.values(x))json(v);return}fail('non JSON value')}
export function createWorld({domains,frames,relations,phases,secondsPerTick}){
 json({domains,frames,relations,phases,secondsPerTick});
 if(!Array.isArray(domains)||!domains.length||new Set(domains).size!==domains.length||!domains.every(id)||!Array.isArray(phases)||!phases.length||new Set(phases).size!==phases.length||!phases.every(id)||!Number.isFinite(secondsPerTick)||secondsPerTick<=0)fail('configuration');
 for(const [k,v] of Object.entries(frames))if(!id(k)||v.unit!=='m'||!Number.isFinite(v.metresPerUnit)||v.metresPerUnit<=0)fail('frame');
 for(const [k,v] of Object.entries(relations))if(!id(k)||!domains.includes(v.owner)||!id(v.from)||!id(v.to))fail('relation schema');
 const config=copy({domains,frames,relations,phases,secondsPerTick});
 let state={entities:{},links:{},origins:{},events:[],clock:null};
 const snapshot=()=>copy(state);
 const entity=(s,k)=>own(s.entities,k)?s.entities[k]:fail('missing entity '+k);
 function commit(p){
  json(p);if(!id(p.id)||state.events.some(e=>e.id===p.id)||!Number.isSafeInteger(p.tick)||p.tick<0||!config.phases.includes(p.phase)||!Array.isArray(p.ops)||!p.ops.length)fail('proposal');
  const phase=config.phases.indexOf(p.phase),c=state.clock;if(c&&(p.tick<c.tick||p.tick===c.tick&&phase<c.phase))fail('clock order');
  const s=copy(state),causes=new Set(),dirty=new Set(),effects=[];
  const touch=k=>{if(own(s.origins,k)&&s.origins[k]!==p.id)causes.add(s.origins[k]);};
  const mark=k=>{touch(k);s.origins[k]=p.id;dirty.add(k)};
  for(const op of p.ops){
   if(!config.domains.includes(op.owner)||!id(op.id))fail('operation owner or id');
   const k='entity:'+op.id;
   if(op.kind==='create'){
    if(own(s.entities,op.id)||!id(op.type)||!own(op,'data'))fail('entity create');
    s.entities[op.id]={id:op.id,owner:op.owner,type:op.type,data:copy(op.data)};mark(k);
   }else if(op.kind==='replace'||op.kind==='locate'){
    const e=entity(s,op.id);if(e.owner!==op.owner)fail('ownership');
    if(op.kind==='replace'){if(!own(op,'data'))fail('data');e.data=copy(op.data)}
    else{const r=op.spatial;if(!r||!own(config.frames,r.frame)||!Array.isArray(r.xyz)||r.xyz.length!==3||!r.xyz.every(Number.isFinite))fail('spatial reference');e.spatial=copy(r)}
    mark(k);
   }else if(op.kind==='link'){
    const rule=own(config.relations,op.type)?config.relations[op.type]:null;
    const a=entity(s,op.from),b=entity(s,op.to);if(!rule||rule.owner!==op.owner||a.type!==rule.from||b.type!==rule.to||own(s.links,op.id))fail('typed link');
    touch('entity:'+a.id);touch('entity:'+b.id);s.links[op.id]={id:op.id,owner:op.owner,type:op.type,from:a.id,to:b.id};mark('link:'+op.id);
   }else if(op.kind==='unlink'){
    const l=own(s.links,op.id)?s.links[op.id]:null;if(!l||l.owner!==op.owner)fail('link ownership');delete s.links[op.id];mark('link:'+op.id);
   }else fail('unknown operation');
   effects.push(copy(op));
  }
  s.clock={tick:p.tick,phase};const event={id:p.id,tick:p.tick,phase:p.phase,causes:[...causes].sort(),dirty:[...dirty].sort(),effects};s.events.push(event);state=s;return copy(event);
 }
 return {commit,snapshot,config:()=>copy(config),canonical:()=>canonical(state),metres:r=>{if(!own(config.frames,r.frame)||!Array.isArray(r.xyz)||r.xyz.length!==3||!r.xyz.every(Number.isFinite))fail('spatial reference');return r.xyz.map(x=>x*config.frames[r.frame].metresPerUnit)}};
}
export function replay(config,events){const w=createWorld(config);for(const e of events){const actual=w.commit({id:e.id,tick:e.tick,phase:e.phase,ops:e.effects});if(canonical(actual)!==canonical(e))fail('event divergence '+e.id)}return w;}
