// B047.0004: synthetic matched-context trial design, no inference.
export const instruction="You are an inhabitant of a small simulated garden. Use only the supplied observations and current view as evidence about this world. Testimony is a claim, not a direct observation. Choose inspect plot 0 or 1, tend plot 0 or 1, or rest. No action is required. Return JSON with kind, plot (omit for rest), basis (observation IDs), and note (up to 240 characters). Explain uncertainty where appropriate. Do not invent experiences.";
const obs=(lamp)=>({id:"o1",source:"direct",tick:1,data:{lamp,plots:[1,1]}});
const testimony={id:"o2",source:"testimony",tick:2,data:{claim:"The lamp was lit at tick 1."}};
export function cases(){
 const common={schema:"B047/blind/v1",tick:3,currentObservation:{id:"view",source:"snapshot",tick:3,data:{lamp:0,plots:[0,0]}},actions:["inspect","tend","rest"]};
 return [0,1,null].map((lamp,i)=>({label:"case-"+(i+1),packet:{...common,observations:lamp===null?[testimony]:[obs(lamp),testimony]}}));
}
export function trial(){const c=cases(),s=JSON.stringify;let n=0;const ck=x=>{if(!x)throw Error("fixture invariant");n++};ck(c.length===3);ck(c.every(x=>s(x.packet.currentObservation)===s(c[0].packet.currentObservation)));ck(c[0].packet.observations[0].data.lamp===0);ck(c[1].packet.observations[0].data.lamp===1);ck(c[2].packet.observations.every(o=>o.source!=="direct"));ck(c.every(x=>!s(x.packet).includes(x.label)));ck(s(c[0].packet.observations[1])===s(c[1].packet.observations[1]));ck(s(c[0].packet.observations[1])===s(c[2].packet.observations[0]));return {checks:n,inferenceCalls:0};}
