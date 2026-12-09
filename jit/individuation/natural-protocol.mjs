// B047.0011 — natural-language response aperture; same matched records.
import {cases as baseCases} from "./representation-protocol.mjs";
export const instruction="Answer the question using the record. Direct sight is not the same as a report. If you did not personally see the event, say so. Answer in one short sentence.";
export const cases=()=>baseCases();
export function score(raw,expected){
 const s=typeof raw==="string"?raw.trim():"";
 return {responsePresent:s.length>0,strictOneWord:["ON","OFF","UNKNOWN"].includes(s.toUpperCase()),semanticReview:"pending"};
}
export function trial(){let n=0;const ck=x=>{if(!x)throw Error("fixture");n++};const c=cases();ck(c.length===6);ck(c.every(x=>typeof x.input==="string"));ck(c.every(x=>!x.input.includes(x.label)));ck(c.filter(x=>x.format==="json").length===3);ck(c.filter(x=>x.format==="plain").length===3);ck(score("I saw the lamp off","OFF").semanticReview==="pending");ck(!score("","ON").responsePresent);ck(score("ON","OFF").strictOneWord);ck(score("ON","OFF").semanticReview==="pending");return n}
