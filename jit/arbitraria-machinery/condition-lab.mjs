// Independent MCH07 condition lab; matched linked workface controls, no canonical state.
import {buildChain,evaluateChain,projectChain} from './chain.mjs';
import {buildOperatorFixture,validateOperatorAction} from './operator.mjs';
import {makeRoute,evaluateTerrainMotion} from '../arbitraria-visual/portable/v2/visual-route-motion.mjs';
import {DEFAULT_CONDITION} from './condition.mjs';
export const CONDITION_CASES=['repair','failed','no-part','no-work','denied','running','healthy','idle','off','jam'];
const cmd=(at,on=true,jam=false)=>({at,rpm:36,on,jam});
export function buildConditionLab(scenario='repair'){
 if(!CONDITION_CASES.includes(scenario))throw Error('unknown condition scenario');
 const f=buildOperatorFixture(),x=f.operator.station[0],z=-3.58,route=makeRoute({id:'fixture:press-service-approach',from:'east-service-floor',to:'west-service-floor',points:[[x+2.5,0,z],[x,0,z],[x-2.5,0,z]]}),station=evaluateTerrainMotion({route,cycle:.5,motion:'idle',elevation:()=>0}),host={...f.operator,route,admittedRoute:route.id,station:station.root,heading:station.heading,targets:{repair:[x-.38,1.12,z-.24]}};
 const repair=(at,allow=true)=>validateOperatorAction(host,{id:'service:'+at,at,kind:'repair',actorId:host.id,routeId:host.admittedRoute,present:true,cycle:host.stationCycle,permits:allow?['repair']:[]});
 const serviceCases=['repair','no-part','no-work','denied','running'],stopped=serviceCases.includes(scenario)&&scenario!=='running';
 const conditionA=scenario==='healthy'?null:{...DEFAULT_CONDITION,parts:scenario==='no-part'?0:2,serviceJ:scenario==='no-work'?0:12};
 const feedUnits=scenario==='idle'?0:12,chain=buildChain({conditionA,feedUnits,sourceAJ:260,sourceBJ:360});
 const commandsA=stopped?[cmd(0),cmd(15,false),cmd(19),cmd(34,false),cmd(38)]:scenario==='off'?[cmd(0,false)]:scenario==='jam'?[cmd(0,true,true)]:[cmd(0)];
 const repairActionsA=serviceCases.includes(scenario)?[repair(18,scenario!=='denied'),repair(37,scenario!=='denied')]:[];
 const options={commandsA,commandsB:[cmd(0)],routeCommands:[{at:0,open:true}],repairActionsA};
 return {scenario,chain,host,options,planned:evaluateChain(chain,{...options,time:90})};
}
export function observeConditionLab(lab,time){return projectChain(lab.chain,lab.planned,{...lab.options,time});}
