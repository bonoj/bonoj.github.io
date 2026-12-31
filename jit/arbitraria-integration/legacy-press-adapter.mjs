// Historical press compatibility only; the generic kernel never imports this.
import {process as mechanics} from '../arbitraria-machinery/portable/v1/index.mjs';
import {SUPPORT_POLICY,proposeSupport} from './kernel/support.mjs';
export function pressRequest(c,profile){
 const x=profile.controlX,w=c.pad.width/2,d=c.pad.depth/2,side=c.access?.side??1,r={x0:Math.min(-w,x-2.75,side<0?-w-1.14:-w),x1:Math.max(w,x+2.75,side>0?w+1.14:w),z0:-d-1.48,z1:d+.64},edge=side*(c.pad.width/2+.74),f=mechanics.buildProcessFixture({mode:profile.mode});
 return {id:profile.id,geometryQualified:profile.actual===true,load:f.assembly.components.length*3,loadAuthority:'unchanged legacy per component proxy',supportRect:r,access:{deckEntry:[Math.max(r.x0+.5,Math.min(r.x1-.5,x)),r.z1],servicePoints:[[x,profile.frontZ],[edge,profile.frontZ],[edge,profile.serviceZ],[x,profile.serviceZ]]}};
}
export function pressConditions(snapshot,scenario){
 const actual=scenario==='observed',waterAt=actual?(x,z)=>snapshot.waterDepth(x,z):scenario==='wet-control'?(x,z)=>Math.max(.08,snapshot.waterDepth(x,z)):(x,z)=>0,capacity=actual||scenario==='unknown-control'?null:scenario==='weak-control'?SUPPORT_POLICY.weakCapacityPerM2:SUPPORT_POLICY.adequateCapacityPerM2,budget=scenario==='poor-control'?{footings:1,beamM:1,deckM2:1,postM:1,blocks:1,work:1}:scenario.endsWith('control')?{footings:1000,beamM:1000,deckM2:1000,postM:1000,blocks:1000,work:1000}:null;
 return {scenario,actual,waterAt,capacity,budget,authority:actual?'actual sampled water; no verified substrate bearing capacity':'counterfactual declared water/substrate/budget; not actual land'};
}
export const legacyPressProposal=(snapshot,c,profile,method,scenario='observed')=>proposeSupport(snapshot,c,pressRequest(c,profile),method,pressConditions(snapshot,scenario));
