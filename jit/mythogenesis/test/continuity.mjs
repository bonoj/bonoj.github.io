import * as base from "../src/engine.mjs";
import * as continuity from "../src/engine-continuity.mjs";
import {project,verify} from "../src/projection.mjs";
const assert=(x,m)=>{if(!x)throw Error(m)};
function metric(w){const s=w.snapshot;return {digest:w.digest,events:w.events.length,living:Object.values(s.entities).filter(e=>e.type==="person"&&e.attrs.alive).length,births:w.events.filter(e=>e.rule==="birth").length,recognitions:w.events.filter(e=>e.rule==="recognize").length,deaths:w.events.filter(e=>e.rule==="death").length,encounters:Object.keys(s.encounters).length,lateEncounters:w.events.filter(e=>e.rule==="contact"&&e.tick>60).length,livingMemories:Object.values(s.memories).filter(m=>s.entities[m.holder]?.type==="person"&&s.entities[m.holder].attrs.alive).length,maxGeneration:Math.max(0,...Object.values(s.memories).map(m=>m.generation)),petitions:Object.keys(s.petitions).length,charters:Object.keys(s.charters).length};}
export function continuityAudit(base,continuity,project,verify){
 const config={seed:53,places:3,ticks:120},old=base.generate(config),w=continuity.generate(config),again=continuity.generate(config);
 const baseline=metric(old),candidate=metric(w);
 assert(base.validate(old).ok&&continuity.validate(w).ok,"replay");
 assert(again.digest===w.digest,"repeat");assert(baseline.digest==="578d401e"&&candidate.digest==="70c02d7e","recorded histories");
 assert(candidate.living>0&&candidate.lateEncounters>0&&candidate.livingMemories>0,"inhabited horizon");
 const packets=Object.values(w.snapshot.entities).filter(e=>e.type==="person"&&e.attrs.alive).slice(0,4).map(e=>({id:e.id,verification:verify(w,project(w,{id:e.id,mode:"actor",limit:12}))}));
 assert(packets.every(e=>e.verification.ok),"packets");
 const branch=continuity.branch(w,{mode:"historical",action:"reopen",a:"S:P0:P1",tick:110}),prefix=w.events.filter(e=>e.tick<=110);
 assert(continuity.validate(branch).ok&&branch.digest==="c19e49a5"&&JSON.stringify(prefix)===JSON.stringify(branch.events.slice(0,prefix.length)),"branch");
 const initial=continuity.genesis(config);
 function reject(rule,args,tick){const before=continuity.canon(initial);try{continuity.transition(initial,{id:"TEST",rule,args,tick});return false}catch{return before===continuity.canon(initial);}}
 assert(reject("birth",{a:"A0.0",b:"bogus"},1),"invalid child");assert(reject("death",{a:"A0.0"},1),"early death");assert(reject("recognize",{a:"P0",b:"A0.0"},1),"duplicate recognition");
 return {config,baseline,candidate,packets,branch:branch.digest};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("continuity.mjs"))console.log(JSON.stringify(continuityAudit(base,continuity,project,verify),null,2));
