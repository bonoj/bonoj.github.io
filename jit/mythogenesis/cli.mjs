import {createMythogenesis} from "./src/mythogenesis.mjs";
import {readFileSync} from "node:fs";
export const mythogenesis=createMythogenesis({
 loadModule:name=>import(new URL("./src/"+name+".mjs",import.meta.url)),
 loadManifest:id=>JSON.parse(readFileSync(new URL("./domains/"+id+".json",import.meta.url),"utf8"))
});
export async function dispatch(cmd,input,option){
 if(cmd==="run")return mythogenesis.run(input);
 if(cmd==="catalogue")return mythogenesis.run({op:cmd});
 if(cmd==="describe")return mythogenesis.run({op:cmd,universe:input});
 if(cmd==="generate")return mythogenesis.run({op:cmd,config:input,universe:option??"civilization",raw:true});
 return mythogenesis.run({op:cmd,world:input,option,other:cmd==="diff"?option:undefined,raw:true});
}
const [cmd,file,option]=process.argv.slice(2);
const load=p=>JSON.parse(readFileSync(p==="-"?0:p,"utf8"));
try{const result=await dispatch(cmd,cmd==="catalogue"?null:load(file),option?load(option):undefined);process.stdout.write(JSON.stringify(result,null,2)+"\n");if(result?.ok===false)process.exitCode=1;}catch(err){process.stderr.write(err.message+"\n");process.exitCode=1;}
