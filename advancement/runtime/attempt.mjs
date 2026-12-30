import {validChecks} from "./advance.mjs";
// Durable attempt protocol. The supplied store must commit and verify each write before resolving.
export async function attempt({id,task,revision,source,store,execute,accept,now=()=>new Date().toISOString()}){
 const staged={id,task,revision,status:"staged",started:now(),sourcePaths:Object.keys(source)};
 await store.stage(staged,source);
 let outcome;
 try{const evidence=await execute();const checks=await accept(evidence);outcome={...staged,status:validChecks(checks)?"passed":"failed",evidence,checks};}
 catch(e){outcome={...staged,status:"failed",error:{name:e?.name??"Error",message:String(e?.message??e)},checks:[]};}
 outcome.ended=now();
 await store.record(outcome);
 return outcome;
}
export function recover(attempts,task,revision){const current=attempts.filter(a=>a.task===task&&a.revision===revision);return current.map(a=>({id:a.id,action:a.status==="staged"?"resume staged source":a.status==="passed"?"verify evidence before advancing":"preserve failure; start new attempt"}));}
export function canAdvance(outcome){return outcome.status==="passed"&&validChecks(outcome.checks);}
