import {composePacks,createInterpreter} from "../src/substrate.mjs";
export function portability(composePacks,createInterpreter){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const topology={connect({put,require,a,b,s}){require(s.entities[a]?.type==="terminal"&&s.entities[b]?.type==="terminal","terminal endpoints");put("cable",a,b);}};
 const energy={transmit({get,attr,set,require,a,b,n}){require(get("cable",a,b)&&n>0&&attr(a,"charge")>=n,"no power");set(a,"charge",attr(a,"charge")-n);set(b,"charge",attr(b,"charge")+n);return {selected:{action:"transmit",n}};}};
 const rules=composePacks(topology,energy),state={tick:0,entities:{X:{id:"X",type:"terminal",attrs:{charge:5}},Y:{id:"Y",type:"terminal",attrs:{charge:0}}},relations:{},origins:{}};
 const assertState=s=>{assert(Object.values(s.entities).every(e=>Number.isInteger(e.attrs.charge)&&e.attrs.charge>=0),"charge invariant");assert(Object.values(s.entities).reduce((a,e)=>a+e.attrs.charge,0)===5,"conservation");};
 const transition=createInterpreter({rules,assertState});
 const a=transition(state,{id:"E1",tick:1,rule:"connect",args:{a:"X",b:"Y"}}),b=transition(a.state,{id:"E2",tick:2,rule:"transmit",args:{a:"X",b:"Y",n:3}});
 assert(b.state.entities.Y.attrs.charge===3&&b.event.causes.includes("E1")&&b.event.decision.selected.n===3,"composition/provenance");
 const before=JSON.stringify(b.state);let rejects=0;for(const [rule,n] of [["transmit",10],["transmit",0.5],["toString",1]])try{transition(b.state,{id:"bad",tick:3,rule,args:{a:"X",b:"Y",n}})}catch{rejects++}
 assert(rejects===3&&JSON.stringify(b.state)===before,"atomic invalid/unknown rule");let duplicate=false;try{composePacks(topology,topology)}catch{duplicate=true}assert(duplicate,"duplicate");
 return {events:[a.event,b.event],charge:[b.state.entities.X.attrs.charge,b.state.entities.Y.attrs.charge],rejects,duplicate};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("substrate.mjs"))console.log(JSON.stringify(portability(composePacks,createInterpreter),null,2));
