import {createMythogenesis} from "../src/mythogenesis.mjs";
import {readFileSync} from "node:fs";
export async function audit(api,ids){
 const rows=[],assert=(v,m)=>{if(!v)throw Error(m)};
 const cat=await api.run({op:"catalogue"});
 for(const d of [...cat.civilizations,...cat.domains].filter(d=>!ids||ids.includes(d.id))){
 const steps=[{id:"w",op:"generate",universe:d.id,config:{seed:52,places:3,ticks:8}},{id:"v",op:"validate",world:{$ref:"w"}},{id:"s",op:"summary",world:{$ref:"w"}}];
 const res=await api.run({steps,return:["w","v","s"]});assert(res.ok,d.id+" "+JSON.stringify(res.receipts));
 const w=res.results.w,world=w.world,actor=Object.values(world.snapshot.entities).find(e=>["person","habitat"].includes(e.type))??Object.values(world.snapshot.entities)[0];
 const p=await api.run({op:"inspect",world:w,option:{id:actor.id,limit:8}});assert((await api.run({op:"verifyInspection",world:w,option:p})).ok,d.id+" inspect");
 if(d.actorProjection||!d.implementationSet){const option={id:actor.id,mode:"actor",limit:8};const p=await api.run({op:"project",world:w,option});assert((await api.run({op:"verifyProjection",world:w,option:{packet:p}})).ok,d.id+" project");}
 assert((await api.run({op:"validate",world:world})).ok,d.id+" raw");
 rows.push({id:d.id,digest:world.digest,events:world.events.length,actor:actor.id});
 }return rows;
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("unified.mjs")){const api=createMythogenesis({loadModule:n=>import(new URL("../src/"+n+".mjs",import.meta.url)),loadManifest:n=>JSON.parse(readFileSync(new URL("../domains/"+n+".json",import.meta.url),"utf8"))});console.log(JSON.stringify(await audit(api),null,2));}
