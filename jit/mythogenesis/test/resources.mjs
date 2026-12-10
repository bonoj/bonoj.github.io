import * as e from "../src/engine.mjs";
import * as old from "../src/v0.2.0.mjs";
function audit(e,old,start,count){const rows=[];for(let seed=start;seed<start+count;seed++){const config={seed,places:4,ticks:100},a=old.generate(config),b=e.generate(config),v=e.validate(b);const rules={},choices={};for(const ev of b.events){rules[ev.rule]=(rules[ev.rule]??0)+1;if(ev.decision){const k=ev.rule+":"+ev.decision.selected.action;choices[k]=(choices[k]??0)+1}}const unrest=w=>Object.values(w.snapshot.entities).filter(x=>x.type==="place").reduce((n,x)=>n+x.attrs.unrest,0);rows.push({seed,valid:v.ok,error:v.error,oldDigest:a.digest,digest:b.digest,oldEvents:a.events.length,events:b.events.length,oldUnrest:unrest(a),unrest:unrest(b),rules,choices});}return rows}
export {audit};
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("resources.mjs"))console.log(JSON.stringify(audit(e,old,Number(process.argv[2]??0),Number(process.argv[3]??12)),null,2));
