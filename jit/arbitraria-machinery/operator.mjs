// MCH06 — host-owned, fictional operator and named custody proposals.
// Pure reach/permit validator consumes exact ACT06 pose math; a rendered gesture
// grants no authority. Actual workface placement in A007 is a separate audit.
import {makeRoute,evaluateTerrainMotion,footContactReceipt} from '../arbitraria-visual/portable/v2/visual-route-motion.mjs';
import {actionState,composeActorAction} from '../arbitraria-visual/portable/v2/visual-actions.mjs';
import {twoBone} from '../arbitraria-visual/portable/v2/visual-actor.mjs';
import {buildProcessFixture,compileProcess,evaluateProcess} from './process.mjs';
import {DEFAULT_SOURCE} from './power.mjs';
import {AssemblyError,fingerprint} from './mechanism.mjs';
const EPS=1e-9,require=(c,code,detail)=>{if(!c)throw new AssemblyError(code,detail);},gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const localToWorld=(v,root,h)=>[root[0]+Math.cos(h)*v[0]+Math.sin(h)*v[2],root[1]+v[1],root[2]-Math.sin(h)*v[0]+Math.cos(h)*v[2]];
const worldToLocal=(p,root,h)=>{const x=p[0]-root[0],z=p[2]-root[2];return [Math.cos(h)*x-Math.sin(h)*z,p[1]-root[1],Math.sin(h)*x+Math.cos(h)*z];};
export const SCENARIOS=Object.freeze(['authorized','denied','absent','out-of-reach','unload-denied','depart','resume','manual']);
export const OPERATOR_ID='fixture:operator-01';
export const flatGround=()=>0;
export function buildOperatorFixture({source=DEFAULT_SOURCE,feedUnits=12,radius=.45}={}){
 const f=buildProcessFixture({mode:'compound-crank',radius}),x=f.workface.racks.feed.center[0],z=3.58;
 // The independent fixture has a clear grounded approach along the front of the
 // workbench, outside the plinth. This is not a canonical A007 route.
 const route=makeRoute({id:'fixture:press-approach',from:'west-floor',to:'east-floor',points:[[x-2.5,0,z],[x,0,z],[x+2.5,0,z]]}),cycle=.5,elevation=flatGround;
 const station=evaluateTerrainMotion({route,cycle,motion:'idle',elevation});
 const targets={admit:localToWorld([-.24,1.12,.38],station.root,station.heading),unload:localToWorld([-.13,1.20,.40],station.root,station.heading)};
 const operator={schema:1,id:OPERATOR_ID,role:'artisan',route,stationCycle:cycle,targets,admittedRoute:route.id,station:station.root,heading:station.heading,workface:f.workface.id,authority:'host-owned illustrative operator'};
 const model=compileProcess(f.assembly,f.plan,f.workface,{source,feedUnits,operatorId:operator.id});
 return {...f,operator,model,signature:fingerprint({model:model.signature,operator})};
}
function poseFor(config,kind,cycle,elevation,phase=.5){
 const ground=evaluateTerrainMotion({route:config.route,cycle,motion:'idle',elevation}),base=ground.pose,r=base.arms.right,goal=[.27,base.pelvisY-.055,.045-(base.idle?0:.20*Math.sin(2*Math.PI*base.phase))],clean={...base,arms:{...base.arms,right:twoBone(r.origin,goal,r.upper,r.lower,[.25,-1,-.45])}};
 const target=worldToLocal(config.targets[kind],ground.root,ground.heading),action=actionState('reach',phase,target),pose=composeActorAction(clean,action);
 const hand=localToWorld(pose.arms.left.end,ground.root,ground.heading);return {root:ground.root,heading:ground.heading,grounding:footContactReceipt(ground,elevation),target:config.targets[kind],localTarget:target,hand,reachError:gap(hand,config.targets[kind]),action,pose};
}
export function validateOperatorAction(config,proposal,elevation=flatGround){
 require(proposal&&typeof proposal.id==='string'&&Number.isFinite(proposal.at)&&proposal.at>=0&&['admit','unload','repair'].includes(proposal.kind)&&Array.isArray(config.targets[proposal.kind]),'operator-proposal','valid action id/time/name required');
 const visible=proposal.present===true,cycle=proposal.cycle??config.stationCycle,permitted=Array.isArray(proposal.permits)&&proposal.permits.includes(proposal.kind),identity=proposal.actorId===config.id,routeOK=proposal.routeId===config.admittedRoute;
 let pose=null,reason='authorized reach';if(visible&&Number.isFinite(cycle)&&cycle>=0&&cycle<=2)pose=poseFor(config,proposal.kind,cycle,elevation);
 if(!identity)reason='wrong host identity';else if(!visible)reason='operator absent';else if(!routeOK||!pose)reason='route not admitted';else if(!permitted)reason='permission denied';else if(pose.reachError>.01)reason='out of reach';else if(Math.max(pose.grounding.left.error,pose.grounding.right.error)>.01)reason='unsupported footing';
 const accepted=reason==='authorized reach';
 return {schema:1,authority:'host-operator-validator',id:proposal.id,at:proposal.at,kind:proposal.kind,actorId:proposal.actorId,present:visible,cycle,routeId:proposal.routeId,permitted,accepted,reason,reachError:pose?.reachError??null,hand:pose?.hand??null,target:config.targets[proposal.kind],root:pose?.root??null,heading:pose?.heading??null,grounding:pose?.grounding??null};
}
export function scenarioProposals(config,scenario){
 require(SCENARIOS.includes(scenario),'operator-scenario',scenario);if(scenario==='manual')return [];
 const seq=[[3,'admit'],[9,'unload'],[9.1,'admit'],[16,'unload'],[16.1,'admit'],[23,'unload']];
 return seq.map(([at,kind],i)=>({id:'action:'+String(i).padStart(2,'0'),at,kind,actorId:config.id,routeId:config.admittedRoute,cycle:scenario==='out-of-reach'?.12:config.stationCycle,present:scenario==='absent'?false:scenario==='depart'&&i>0?false:scenario==='resume'&&(i===1||i===2)?false:true,permits:scenario==='denied'?[]:scenario==='unload-denied'?['admit']:['admit','unload']}));
}
export function evaluateOperatorFixture(fixture,{time=0,scenario='authorized',proposals=null,commands=[{at:0,rpm:36,on:true,jam:false}]}={}){
 const config=fixture.operator,all=(proposals??scenarioProposals(config,scenario)).slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)),actions=all.map(p=>validateOperatorAction(config,p));
 const process=evaluateProcess(fixture.assembly,fixture.plan,fixture.workface,fixture.model,{time,commands,operatorActions:actions});
 // Presentation only: gesture centered on the explicit proposal, not evidence of
 // accepted labor. Authorization and contact are tested separately by the host.
 const nearby=all.filter(p=>Math.abs(p.at-time)<=.6).sort((a,b)=>Math.abs(a.at-time)-Math.abs(b.at-time)||a.id.localeCompare(b.id))[0],last=all.filter(p=>p.at<=time).at(-1);
 const visible=nearby?nearby.present:scenario==='absent'?false:scenario==='depart'&&time>6?false:scenario==='resume'&&time>6&&time<15.4?false:true,cycle=nearby?.cycle??(scenario==='out-of-reach'?.12:config.stationCycle),kind=nearby?.kind??last?.kind??'admit',phase=nearby?Math.max(0,Math.min(1,.5+(time-nearby.at)/1.2)):0;
 const pose=visible?poseFor(config,kind,cycle,flatGround,phase):null;
 const view={visible,cycle,kind,phase,root:pose?.root??null,heading:pose?.heading??null,localTarget:pose?.localTarget??null,expectedHand:pose?.hand??null,target:config.targets[kind],proposal:nearby?.id??null,hostId:config.id};
 return {schema:1,time,scenario,authority:'fixture host validates named custody proposals',actions,process,view,hash:fingerprint({process:process.hash,view,scenario})};
}
