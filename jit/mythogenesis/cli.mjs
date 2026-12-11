import {createInspection} from "./src/substrate.mjs";
import * as e from "./src/engine.mjs";
import * as p from "./src/projection.mjs";
import {scenes} from "./src/scenes.mjs";
import {readFileSync} from "node:fs";
function dispatch(e,p,cmd,input,option){
 const sc=scenes(e,p), inspection=createInspection({canon:e.canon});
 switch(cmd){
  case "generate":return e.generate(input);
  case "validate":return e.validate(input);
  case "replay":return e.replay(input);
  case "inspect":return inspection.packet(input,option);
  case "verifyInspection":return inspection.verifyPacket(input,option);
  case "query":return e.query(input,option);
  case "branch":return e.branch(input,option);
  case "diff":return e.diff(input,option);
  case "project":return p.project(input,option);
  case "verifyProjection":return p.verify(input,option);
  case "sceneContext":return sc.context(input,option);
  case "proposeScene":return sc.propose(input,option);
  case "checkScene":return sc.check(input,option);
  case "names":return e.names(input,option);
  default:throw Error("usage: cli.mjs generate|validate|replay|query|inspect|verifyInspection|branch|diff|names|project|verifyProjection|sceneContext|proposeScene|checkScene <JSON file or -> [JSON option file]");
 }
}
const [cmd,file,option]=process.argv.slice(2);
const load=p=>JSON.parse(readFileSync(p==="-"?0:p,"utf8"));
try{const result=dispatch(e,p,cmd,load(file),option?load(option):undefined);process.stdout.write(JSON.stringify(result,null,2)+"\n");if(["validate","verifyProjection","verifyInspection","checkScene"].includes(cmd)&&!result.ok)process.exitCode=1;}catch(err){process.stderr.write(err.message+"\n");process.exitCode=1;}
