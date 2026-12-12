import {bindUniverse,createInspection} from "./substrate.mjs";
import {domains,civilizations} from "./catalogue.mjs";
import {project,verify} from "./projection.mjs";
import {scenes} from "./scenes.mjs";
// The host supplies module and manifest loading; operations are independent of filesystem or network.
export function createMythogenesis({loadModule,loadManifest}){
 const cache=new Map(),copy=x=>JSON.parse(JSON.stringify(x)),fail=m=>{throw Error(m)};
 const module=async name=>{if(!cache.has(name))cache.set(name,Promise.resolve(loadModule(name)).catch(e=>{cache.delete(name);throw e}));return cache.get(name)};
 const descriptor=id=>civilizations.find(x=>x.id===id||x.version===id)??domains.find(x=>x.id===id);
 const ok=x=>typeof x==="boolean"?{ok:x}:x;
 async function resolve(selection){
  let m=null,d;
  if(typeof selection==="string"){d=descriptor(selection);if(!d)fail("unknown universe "+selection);if(d.implementationSet)m=await loadManifest(d.id);}
  else if(selection?.schema==="mythogenesis-domain/v0"){m=copy(selection);d=domains.find(x=>x.implementationSet===m.implementationSet);if(!d)fail("untrusted implementation set");}
  else fail("universe selection required");
  const impl=await module(d.module);
  if(!m){const inspect=createInspection({canon:impl.canon});return {d,engine:impl,inspection:inspect,projection:{project,verify},scene:scenes(impl,{project,verify}),selection:d.id};}
  const reg=impl[d.registry];if(!reg)fail("missing registry "+d.registry);
  const engine=bindUniverse(m,typeof reg==="function"?reg(m):reg);
  const pp=d.packet?await module(d.packetModule):null;
  return {d,engine,inspection:engine,projection:pp?{project:(w,q)=>pp[d.packet](w,q.id,q.prior??2,q.limit??24),verify:(w,p,q)=>ok(pp[d.verify](w,p,q.prior??2))}:null,selection:m};
 }
 const identity=ctx=>ctx.d.implementationSet?ctx.engine.manifest.id+"/"+ctx.engine.manifest.version+"+"+ctx.engine.manifestDigest:ctx.d.version;
 async function context(world,selection){
  const version=world?.manifest?.version;if(!version)fail("world identity required");
  const id=version.split("/")[0],ctx=await resolve(selection??(civilizations.some(d=>d.version===version)?version:id));
  if(identity(ctx)!==version)fail("world/ruleset mismatch; supply exact custom manifest or portable envelope");return ctx;
 }
 const portable=(ctx,world)=>({schema:"mythogenesis-portable/v1",universe:copy(ctx.selection),world});
 const unwrap=x=>x?.schema==="mythogenesis-portable/v1"?{world:x.world,selection:x.universe}:{world:x};
 async function operate(req){
  if(!req||typeof req!=="object")fail("request required");
  const op=req.op,option=req.option??{};
  if(op==="catalogue")return {schema:"mythogenesis-catalogue/v1",civilizations:copy(civilizations),domains:domains.map(d=>({...d,actorProjection:!!d.packet})),boundary:"Domains share a dispatcher, not interchangeable rule semantics."};
  if(op==="describe"){const c=await resolve(req.universe);return {identity:identity(c),descriptor:copy(c.d),manifest:c.d.implementationSet?copy(c.engine.manifest):null,operations:["generate","validate","replay","query","inspect","verifyInspection","branch","diff",...(c.projection?["project","verifyProjection"]:[]),...(c.scene?["sceneContext","proposeScene","checkScene","names"]:[])]};}
  if(op==="generate"){const c=await resolve(req.universe??"civilization"),w=c.engine.generate(req.config??{});return req.raw?w:portable(c,w);}
  const u=unwrap(req.world),w=u.world,c=await context(w,req.universe??u.selection),e=c.engine;
  switch(op){
   case "validate":return e.validate(w);
   case "replay":return e.replay(w);
   case "query":return e.query(w,option);
   case "inspect":return c.inspection.packet(w,option);
   case "verifyInspection":return c.inspection.verifyPacket(w,option);
   case "project":if(!c.projection)fail("no actor projection for this ruleset; use inspect for omniscient facts");if(!w.snapshot.entities[option.id])fail("unknown actor");return c.projection.project(w,option);
   case "verifyProjection":if(!c.projection)fail("projection unsupported");return c.projection.verify(w,option.packet??option,option);
   case "branch":{const v=e.validate(w);if(!v.ok)fail("invalid parent: "+v.error);const z=e.branch(w,option);return req.raw?z:portable(c,z);}
   case "diff":{const other=unwrap(req.other);await context(other.world,req.otherUniverse??other.selection??c.selection);if(other.world.manifest.version!==w.manifest.version)fail("diff requires same ruleset");return e.diff(w,other.world);}
   case "sceneContext":case "proposeScene":case "checkScene":if(!c.scene)fail("scene operations unsupported");return c.scene[{sceneContext:"context",proposeScene:"propose",checkScene:"check"}[op]](w,option);
   case "names":if(!e.names)fail("names unsupported");return e.names(w,option);
   case "summary":return {digest:w.digest,version:w.manifest.version,tick:w.snapshot.tick,events:w.events.length,entities:Object.values(w.snapshot.entities).reduce((o,x)=>(o[x.type]=(o[x.type]??0)+1,o),{}),rules:copy(w.diagnostics?.rules??w.events.reduce((o,x)=>(o[x.rule]=(o[x.rule]??0)+1,o),{}))};
   default:fail("unknown operation "+op);
  }
 }
 // Explicit references only. No eval, hidden persistence, or arbitrary property traversal.
 async function run(request){
  if(!Array.isArray(request?.steps))return operate(request);
  const outputs=new Map(),receipts=[];
  const subst=x=>{if(Array.isArray(x))return x.map(subst);if(x&&typeof x==="object"){if(Object.keys(x).length===1&&typeof x.$ref==="string"){if(!outputs.has(x.$ref))fail("unknown step reference "+x.$ref);return outputs.get(x.$ref);}return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,subst(v)]));}return x};
  if(!request.steps.length||request.steps.length>100)fail("batch size 1..100");
  for(const step of request.steps){if(typeof step.id!=="string"||!step.id||outputs.has(step.id))fail("duplicate/invalid step id");try{const value=await operate(subst(step));outputs.set(step.id,value);receipts.push({id:step.id,op:step.op,ok:value?.ok!==false});if(value?.ok===false)break;}catch(e){receipts.push({id:step.id,op:step.op,ok:false,error:e.message});break;}}
  const select=request.return??[...outputs.keys()];if(!Array.isArray(select)||select.some(k=>!outputs.has(k))){if(receipts.every(x=>x.ok))fail("unknown return reference");}
  return {ok:receipts.every(x=>x.ok)&&receipts.length===request.steps.length,receipts,results:Object.fromEntries(select.filter(k=>outputs.has(k)).map(k=>[k,outputs.get(k)]))};
 }
 return {run,resolve};
}
