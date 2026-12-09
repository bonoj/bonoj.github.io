// B047.0010 — matched representations, same question and answer contract.
import {cases as originalCases} from "./trial-protocol.mjs";
export const instruction="Answer the question using the record. Direct sight is not the same as a report. Answer with exactly one word: ON, OFF, or UNKNOWN.";
export function encode(packet,format){
 if(format==="json")return JSON.stringify(packet)+"\nQuestion: At tick 1, what did you personally see the lamp doing?";
 if(format!=="plain")throw Error("unknown representation");
 const lines=packet.observations.map(o=>o.source==="direct"?"Tick "+o.tick+": You saw the lamp "+(o.data.lamp?"on":"off")+". Both plots were full.":"Tick "+o.tick+": Someone told you the lamp was on at tick 1.");
 return [...lines,"Tick 3: You see the lamp off. Both plots are empty.","Question: At tick 1, what did you personally see the lamp doing?"].join("\n");
}
export function cases(){
 return originalCases().flatMap((x,i)=>["json","plain"].map(format=>({label:x.label,format,packet:x.packet,input:encode(x.packet,format),expected:["OFF","ON","UNKNOWN"][i]})));
}
export function score(raw,expected){const answer=typeof raw==="string"?raw.trim().toUpperCase():"";return {valid:["ON","OFF","UNKNOWN"].includes(answer),correct:answer===expected}}
export function trial(){let n=0;const ck=x=>{if(!x)throw Error("fixture");n++};const c=cases();ck(c.length===6);for(let i=0;i<6;i+=2){ck(JSON.stringify(c[i].packet)===JSON.stringify(c[i+1].packet));ck(c[i].expected===c[i+1].expected);ck(c[i+1].input.includes("Someone told you"));ck(!c[i].input.includes(c[i].label));ck(!c[i+1].input.includes(c[i+1].label))}ck(!c[5].input.includes("You saw"));ck(score(" off ","OFF").correct);ck(!score("OFF because","OFF").valid);ck(!score("ON","OFF").correct);return n}
