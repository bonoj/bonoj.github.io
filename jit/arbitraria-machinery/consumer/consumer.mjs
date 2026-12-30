// Independently initialized host. Imports only portable v1 public entry, no lab fixture/demo/world data.
import {VERSION,compileInstallation,evaluateInstallation,planInstallation,observeInstallation,condition} from '../portable/v1/index.mjs';
const command=(at,on=true,jam=false)=>({at,rpm:36,on,jam});
export const LAYOUTS=['workshop','longhall','no-service','blocked-pad','wet-pad','no-authority'];
export function createConsumer(layout='workshop'){
 if(!LAYOUTS.includes(layout))throw Error('consumer layout');
 const wide=layout==='longhall',conditioned=!wide,revision='consumer-site:'+layout+':1',permit=layout!=='no-authority';
 const host={revision,occupied:layout==='blocked-pad'?[{id:'existing-storeroom',x0:-3,x1:-1,z0:-7,z1:-5}]:[{id:'outside-study-area',x0:-30,x1:-28,z0:-30,z1:-28}],surfaceAt:(x,z)=>({height:0,water:layout==='wet-pad'&&x<0&&z<0?.12:0}),authorize:proposal=>permit&&proposal.kind==='repair'&&proposal.actorId===layout+':artisan'};
 const spec={schema:1,id:layout,a:{mode:wide?'crank':'compound-crank',radius:wide?.62:.45,offset:wide?[-3,0,-7]:[-2,0,-6],source:{capacityJ:260,...(wide?{maxTorqueNm:22,maxPowerW:80}:{})},feedUnits:12,condition:conditioned?{...condition.DEFAULT_CONDITION,parts:2,serviceJ:12}:null},b:{mode:wide?'compound-crank':'crank',radius:wide?.45:.45,offset:wide?[3,0,7]:[2,0,6],source:{capacityJ:360},inputCapacity:3,outputCapacity:6},transportJ:240};
 const installation=compileInstallation(spec,host),service=conditioned&&layout!=='no-service',commandsA=service?[command(0),command(15,false),command(19),command(34,false),command(38)]:[command(0)],operator=installation.operator;
 const serviceProposals=service?[18,37].map(at=>({id:layout+':service:'+at,at,kind:'repair',actorId:operator.id,routeId:operator.admittedRoute,cycle:operator.stationCycle,present:true})):[],input={revision,commandsA,commandsB:[command(0)],routeCommands:[{at:0,open:true}],serviceProposals};
 const start=performance.now(),plan=planInstallation(installation,{...input,time:90}),planMs=performance.now()-start;return {version:VERSION,layout,installation,plan,input,planMs};
}
export function observe(consumer,time){return observeInstallation(consumer.installation,consumer.plan,{...consumer.input,time});}
export function solve(consumer,time){return evaluateInstallation(consumer.installation,{...consumer.input,time});}
