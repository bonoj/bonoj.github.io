// MCH07: declared illustrative wear units, not calibrated engineering.
// Condition reads accepted motion/work; repair is a distinct host-approved
// service transaction, with finite replacement-part and service-energy custody.
import {AssemblyError,fingerprint} from './mechanism.mjs';
const EPS=1e-9,TAU=2*Math.PI,need=(v,c,d)=>{if(!v)throw new AssemblyError(c,d);};
export const DEFAULT_CONDITION=Object.freeze({limit:40,wearPerTurn:.65,wearPerJ:2,repairJ:6,stoppedSeconds:2,parts:1,serviceJ:6,hostId:'fixture:operator-01'});
export function compileCondition(input){
 if(input==null)return null;const c={...DEFAULT_CONDITION,...input};
 for(const k of ['limit','wearPerTurn','wearPerJ','repairJ','stoppedSeconds','serviceJ'])need(Number.isFinite(c[k])&&c[k]>=0,'condition-config',k);
 need(c.limit>0&&c.repairJ>0&&c.stoppedSeconds>0&&(c.wearPerTurn+c.wearPerJ)>0&&Number.isInteger(c.parts)&&c.parts>=0&&c.parts<=24&&typeof c.hostId==='string'&&c.hostId.length>0,'condition-config','finite state and stable host');
 return {...c,signature:fingerprint(c)};
}
export function initialCondition(model,namespace){
 if(!model)return null;
 return {schema:1,policy:model,wear:0,failed:false,totalWear:0,turns:0,workJ:0,parts:Array.from({length:model.parts},(_,i)=>namespace+'service-part:'+i),installed:[],installedPart:null,retiredParts:[],serviceRemainingJ:model.serviceJ,serviceSpentJ:0,failures:[],repairs:[],events:[]};
}
export function exposure(s,policy){return Math.abs(s.endAngle-s.startAngle)/TAU*policy.wearPerTurn+s.workJ*policy.wearPerJ;}
export function limitInterval(state,advance,duration){
 if(!state)return advance(duration);if(state.failed)return advance(duration,true);
 const full=advance(duration),headroom=state.policy.limit-state.wear;
 if(exposure(full,state.policy)<headroom)return full;
 let lo=0,hi=duration;for(let k=0;k<64;k++){const mid=(lo+hi)/2;if(exposure(advance(mid),state.policy)<headroom)lo=mid;else hi=mid;}
 const stopped=advance(hi);return {...stopped,stalledSeconds:duration-stopped.acceptedSeconds,conditionTrip:true};
}
export function recordExposure(state,s,start){
 if(!state)return;const delta=exposure(s,state.policy);state.turns+=Math.abs(s.endAngle-s.startAngle)/TAU;state.workJ+=s.workJ;state.totalWear+=delta;state.wear=Math.min(state.policy.limit,state.wear+delta);
 if(!state.failed&&s.conditionTrip){state.failed=true;const event={kind:'condition-failed',at:start+s.acceptedSeconds,wear:state.wear,workJ:state.workJ,turns:state.turns,reason:'declared use exposure exhausted service life'};state.failures.push(event);state.events.push(event);}
}
export function repairCondition(state,receipt,commands,t){
 const c=state.policy,from=t-c.stoppedSeconds,cmd=commands.filter(x=>x.at<=from).at(-1),safe=from>=0&&cmd?.on===false&&commands.filter(x=>x.at>from&&x.at<=t).every(x=>!x.on);
 const valid=receipt.authority==='host-operator-validator'&&receipt.kind==='repair'&&receipt.actorId===c.hostId&&receipt.accepted===true&&Number.isFinite(receipt.reachError)&&receipt.reachError<=.01;
 let reason=!valid?(receipt.accepted===true?'unverified repair authority':receipt.reason??'unverified repair') :!state.failed?'condition still serviceable':!safe?'requires uninterrupted stopped service window':state.parts.length===0?'no replacement part':state.serviceRemainingJ+EPS<c.repairJ?'insufficient service work':'repair accepted';
 const accepted=reason==='repair accepted',before=state.wear;let part=null;
 if(accepted){part=state.parts.shift();if(state.installedPart!==null)state.retiredParts.push(state.installedPart);state.installedPart=part;state.installed.push({part,at:t,replacedConditionWear:before});state.serviceRemainingJ-=c.repairJ;state.serviceSpentJ+=c.repairJ;state.wear=0;state.failed=false;}
 const event={kind:'repair',id:receipt.id,at:t,hostAccepted:valid,accepted,reason,part,serviceWorkJ:accepted?c.repairJ:0,wearBefore:before,wearAfter:state.wear,host:receipt};state.repairs.push(event);state.events.push(event);return event;
}
export function conditionReceipt(s){
 if(!s)return null;const p=s.policy,partBalance=p.parts-s.parts.length-s.installed.length,serviceBalanceJ=p.serviceJ-s.serviceRemainingJ-s.serviceSpentJ;
 need(partBalance===0&&s.installed.length===(s.installedPart===null?0:1)+s.retiredParts.length&&Math.abs(serviceBalanceJ)<EPS&&s.wear>=0&&s.wear<=p.limit+EPS&&Math.abs(s.totalWear-(s.turns*p.wearPerTurn+s.workJ*p.wearPerJ))<1e-7&&Math.abs(s.totalWear-s.wear-s.installed.reduce((a,x)=>a+x.replacedConditionWear,0))<1e-7,'condition-conservation','condition custody or exposure mismatch');
 return {...s,health:1-s.wear/p.limit,partBalance,serviceBalanceJ};
}
