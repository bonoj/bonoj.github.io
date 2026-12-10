import * as e from "./src/engine.mjs";
import * as p from "./src/projection.mjs";
import {readFileSync} from "node:fs";
function dispatch(e,p,cmd,input,option){
 switch(cmd){
  case "generate":return e.generate(input);
  case "validate":return e.validate(input);
  case "replay":return e.replay(input);
  case "query":return e.query(input,option);
  case "branch":return e.branch(input,option);
  case "diff":return e.diff(input,option);
  case "project":return p.project(input,option);
  case "verifyProjection":return p.verify(input,option);
  case "names":return e.names(input,option);
  default:throw Error("usage: cli.mjs generate|validate|replay|query|branch|diff|names|project|verifyProjection <JSON file or -> [JSON option file]");
 }
}
const [cmd,file,option]=process.argv.slice(2);
const load=p=>JSON.parse(readFileSync(p==="-"?0:p,"utf8"));
try{const result=dispatch(e,p,cmd,load(file),option?load(option):undefined);process.stdout.write(JSON.stringify(result,null,2)+"\n");if(["validate","verifyProjection"].includes(cmd)&&!result.ok)process.exitCode=1;}catch(err){process.stderr.write(err.message+"\n");process.exitCode=1;}
