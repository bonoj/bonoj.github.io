// LND05. A finite site work order. Native MCH travel and operator receipts
// gate qualified LND03 earth operations or a qualified LND02 support bill.
// No rendering or wall clock advances authority.
import {mechanism,chain,operator,motion} from '../arbitraria-machinery/portable/v1/index.mjs';
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
import {recoverWaterStudy,runoff,waterOutcome} from './hydrology.mjs';
import {compileEarthPlan,evaluateEarthwork,resumeCommands,scenarioConfig,EARTH_POLICY,siteOutcome} from './earthwork.mjs';
import {independentControl,proposeSupport,SUPPORT_POLICY} from './support.mjs';
const EPS=1e-8,finite=x=>Number.isFinite(x),req=(x,m)=>{if(!x)throw Error(m)},sum=a=>a.reduce((s,x)=>s+x,0),clone=x=>JSON.parse(JSON.stringify(x)),fp=mechanism.fingerprint;
const KINDS=['footings','beamM','deckM2','postM','blocks','caps','shoes'];
export const ORDER_POLICY=Object.freeze({schema:1,waterLimit:.02,maxGrade:.25,speed:1.2,joulesPerMetre:1.5,capacityPackages:8,authority:'declared manual work units and bundled transport; not calibrated construction labor or real equipment capacity'});
export const ORDER_SCENARIOS=['observed','dry','storm','no-crew','no-permit','short-stock','short-work','interrupted','low-transport'];
function atWorld(v,root,h){return [root[0]+Math.cos(h)*v[0]+Math.sin(h)*v[2],root[1]+v[1],root[2]-Math.sin(h)*v[0]+Math.cos(h)*v[2]];}
function atLocal(v,root,h){const x=v[0]-root[0],z=v[2]-root[2];return [Math.cos(h)*x-Math.sin(h)*z,v[1]-root[1],Math.sin(h)*x+Math.cos(h)*z];}
function makeOrderRoute(s,c,source){
 const road=s.routes.find(r=>r.id===c.route);req(road,'admitted road identity');
 const end=c.cycle,start=Math.max(0,end-3.2/road.length),points=[];
 const count=Math.max(2,Math.ceil((end-start)*road.length/.4));
 for(let i=0;i<=count;i++){let p=motion.sampleRoute(road,start+(end-start)*i/count).position;points.push([p[0],s.elevation(p[0],p[2]),p[2]]);}
 // No invented shortcuts: the actual surveyed first approach segment.
 const path=c.access?.paths?.[0];if(path?.length>1)for(const p of path.slice(1))points.push([p[0],s.elevation(p[0],p[1]),p[1]]);
 const route=motion.makeRoute({id:source+':staging:'+c.id,from:source+':declared-staging',to:source+':named-tool-handoff',points});
 req(route&&route.length>0,'staging approach');return {...route,sourceRoute:road.id,speed:ORDER_POLICY.speed,joulesPerMetre:ORDER_POLICY.joulesPerMetre,capacity:ORDER_POLICY.capacityPackages};
}
function routeFacts(snapshot,route,extraWater=0){
 let maxWater=extraWater,maxGrade=0,maxError=0,maxPenetration=0,n=Math.max(1,Math.ceil(route.length/.25));for(let i=0;i<=n;i++){
  const g=motion.evaluateTerrainMotion({route,cycle:i/n,motion:'idle',elevation:snapshot.elevation}),feet=motion.footContactReceipt(g,snapshot.elevation);maxWater=Math.max(maxWater,snapshot.waterDepth(g.root[0],g.root[2]),snapshot.waterDepth(feet.left.center[0],feet.left.center[2]),snapshot.waterDepth(feet.right.center[0],feet.right.center[2]));
  maxError=Math.max(maxError,feet.left.error,feet.right.error);maxPenetration=Math.max(maxPenetration,feet.left.maxPenetration,feet.right.maxPenetration);
 }
 for(let i=1;i<route.points.length;i++){const a=route.points[i-1],b=route.points[i],d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(d>EPS)maxGrade=Math.max(maxGrade,Math.abs(a[1]-b[1])/d);}
 const reasons=[];if(maxWater>ORDER_POLICY.waterLimit)reasons.push('wet route or service access');if(maxGrade>ORDER_POLICY.maxGrade)reasons.push('route grade');if(maxError>.01||maxPenetration>.02)reasons.push('unsupported operator footing');
 return {samples:n+1,maxWater,maxGrade,maxError,maxPenetration,reasons};
}
function compile(spec){
 const {snapshot,candidate,source,mode}=spec,route=makeOrderRoute(snapshot,candidate,source),facts=routeFacts(snapshot,route,spec.accessWater??0),stationCycle=1,st=motion.evaluateTerrainMotion({route,cycle:stationCycle,motion:'idle',elevation:snapshot.elevation});
 const target=atWorld([-.24,1.12,.38],st.root,st.heading),actor={schema:1,id:source+':crew-operator',role:'artisan',route,admittedRoute:route.id,stationCycle,station:st.root,heading:st.heading,targets:{admit:target,unload:target},workface:source+':tool-berth',authority:'declared operator; not canonical population'};
 if(candidate.access?.hit>0)facts.reasons.push('surveyed approach occupied');
 const bill=mode==='support'?spec.support.bill:null,manifest=[{id:source+':tool-kit',type:'tool-kit',unit:'kit',quantity:1},...(!bill?[]:KINDS.filter(k=>bill[k]>EPS).map(k=>({id:source+':'+k,type:k,unit:k,quantity:bill[k]})))];
 req(manifest.length<=ORDER_POLICY.capacityPackages,'bundle package capacity');let id=source+':'+candidate.id+':'+mode,signature=fp({id,route,facts,actor,manifest,plan:spec.plan?.signature,support:spec.support.hash,water:spec.water?.receipt?.boundary+':'+spec.water?.receipt?.forcing});
 return {...spec,id,signature,route,facts,actor,manifest,bill,authority:ORDER_POLICY.authority};
}
export function recoverWorkStudy(world,frame,survey){
 const {study,variants}=recoverWaterStudy(world,frame,survey),cases={};
 for(const forcing of ['observed','dry','storm']){
  // The identical observed water model, no new historical water schedule.
  const water=runoff(frame,frame,study.patch,{boundary:'open',forcing:forcing==='observed'?'dry':forcing,steps:forcing==='observed'?0:120}).snapshots.at(-1),snapshot=frozenSnapshot(world,water.frame,144),out=waterOutcome(study,water.frame,variants.original.receipt),
   plan=compileEarthPlan(water.frame,snapshot,study.candidate,study.profile,study.rect,study.patch,'balanced'),support=proposeSupport(snapshot,study.candidate,study.profile,'direct','observed');
  cases[forcing]=compile({source:'actual:'+forcing,mode:'earth',snapshot,original:frame,frame:water.frame,water,study,candidate:study.candidate,profile:study.profile,plan,support,accessWater:out.accessMax});
 }
 const control=independentControl(study.profile),support=proposeSupport(control.snapshot,control.candidate,control.profile,'pier','dry-control');
 req(support.eligible,'qualified independent support control');cases.control=compile({source:'independent:dry',mode:'support',snapshot:control.snapshot,candidate:control.candidate,profile:control.profile,support,accessWater:0});
 return cases;
}
export function orderConfig(order,scenario){
 req(ORDER_SCENARIOS.includes(scenario),'scenario');const work=order.mode==='support'?order.bill.work:180;
 return {scenario,permission:scenario!=='observed'&&scenario!=='no-permit',crew:scenario!=='no-crew'&&scenario!=='observed',soilKnown:scenario!=='observed',work:scenario==='short-work'?Math.min(2,work):work,transport:scenario==='low-transport'?order.route.length*ORDER_POLICY.joulesPerMetre*.3:order.route.length*ORDER_POLICY.joulesPerMetre+2,stock:order.manifest.map((l,i)=>({...l,quantity:scenario==='short-stock'&&i===order.manifest.length-1?0:l.quantity}))};
}
export function standardSchedule(order,scenario){
 const events=[],add=(kind,fields={})=>events.push({id:'event:'+String(events.length).padStart(3,'0'),order:order.signature,kind,...fields});
 add('reserve');add('dispatch');add('advance',{seconds:1});
 if(scenario==='interrupted'){add('close');add('advance',{seconds:10});add('receive');add('open');}
 add('advance',{seconds:Math.ceil(order.route.length/ORDER_POLICY.speed)+2});add('receive');
 if(order.mode==='support'){add('work',{units:order.bill.work*.5});if(scenario==='interrupted'){add('close');add('work',{units:order.bill.work});add('open');}add('work',{units:order.bill.work});}
 else for(let i=0;i<Math.max(4,order.plan.hardClearNodes+2);i++){if(scenario==='interrupted'&&i===1){add('close');add('work',{units:180});add('open');}add('work',{units:180});}
 add('commission');return events;
}
function approvedReach(order,config,id,kind,at,cycle,present=true,actorId=order.actor.id){
 return operator.validateOperatorAction(order.actor,{id,kind,at,actorId,routeId:order.actor.admittedRoute,cycle,present:present&&config.crew,permits:config.permission?[kind]:[]},order.snapshot.elevation);
}
export function evaluateOrder(order,config,events,{count=events.length}={}){
 req(Number.isInteger(count)&&count>=0&&count<=events.length&&finite(config.work)&&config.work>=0&&finite(config.transport)&&config.transport>=0,'finite order inputs');
 req(config.stock.length===order.manifest.length&&new Set(config.stock.map(l=>l.id)).size===config.stock.length&&config.stock.every((l,i)=>l.id===order.manifest[i].id&&l.type===order.manifest[i].type&&finite(l.quantity)&&l.quantity>=0),'manifest identity');
 let time=0,routeOpen=true,routeCommands=[{at:0,open:true}],phase='requested',distance=0,transportSpent=0,dispatchedAt=null,received=false,workSpent=0,installed=false,earthCommands=[],earth=null,history=[],seen=new Set(),lastReach=null;
 let lots=config.stock.map(l=>({...l,source:l.quantity,reserved:0,transit:0,site:0,installed:0}));const ec={...scenarioConfig('permitted'),name:'declared site work',permission:config.permission,soilKnown:config.soilKnown,wetLimit:EARTH_POLICY.dryWorkWaterLimit,work:config.work,workGrantLimit:0,importLimit:0,exportLimit:0};
 if(order.mode==='earth')earth=evaluateEarthwork(order.plan,order.frame,{config:ec,commands:[]});
 const state=()=>({time,phase,routeOpen,distance,transportSpent,received,workSpent,installed,lots:clone(lots),earthRevision:earth?.receipt.revision??null});
 let revision=fp({order:order.signature,state:state()});
 function travelNow(){if(dispatchedAt===null||received)return;const r=chain.travel(order.route,{dispatchedAt,energyAvailableJ:config.transport},time,routeCommands);distance=r.distance;transportSpent=r.energySpent;}
 function moveLots(from,to){for(const l of lots){l[to]+=l[from];l[from]=0;}}
 for(const e of events.slice(0,count)){
  let reasons=[],accepted=0,reach=null,earthEvent=null;const before=revision,prior=phase;
  if(!e||typeof e.id!=='string'||!e.id)reasons.push('invalid event ID');else if(seen.has(e.id))reasons.push('duplicate event ID');else seen.add(e.id);
  if(e?.order!==order.signature)reasons.push('wrong order');if(e?.expectedRevision!==undefined&&e.expectedRevision!==revision)reasons.push('stale revision');
  const authority=()=>{if(!config.permission)reasons.push('permission denied');if(!config.crew)reasons.push('crew absent');};
  const access=()=>{reasons.push(...order.facts.reasons);if(!routeOpen)reasons.push('route closed');};
  if(!reasons.length)switch(e.kind){
   case 'reserve':authority();if(phase!=='requested')reasons.push('not requested');if(lots.some((l,i)=>l.source+EPS<order.manifest[i].quantity))reasons.push('insufficient typed stock');
    if(!reasons.length){for(let i=0;i<lots.length;i++){const l=lots[i],qty=order.manifest[i].quantity;l.source-=qty;l.reserved+=qty;}phase='reserved';accepted=1;}break;
   case 'dispatch':authority();access();if(phase!=='reserved')reasons.push('not reserved');if(!reasons.length){moveLots('reserved','transit');dispatchedAt=time;phase='in transit';accepted=1;}break;
   case 'close':case 'open':{const on=e.kind==='open';if(routeOpen===on){reasons.push('route already '+e.kind);break;}travelNow();routeOpen=on;if(routeCommands.at(-1).at===time)routeCommands[routeCommands.length-1]={at:time,open:on};else routeCommands.push({at:time,open:on});accepted=1;break;}
   case 'advance':if(!finite(e.seconds)||e.seconds<=0||time+e.seconds>3600)reasons.push('invalid clock increment');else{time+=e.seconds;travelNow();accepted=e.seconds;}break;
   case 'receive':authority();access();if(phase!=='in transit')reasons.push('not in transit');if(distance<order.route.length-EPS)reasons.push(transportSpent>=config.transport-EPS?'transport reserve depleted':'cargo not arrived');
    if(!reasons.length){reach=approvedReach(order,config,e.id,'unload',time,e.cycle??order.actor.stationCycle,e.present??true,e.actorId??order.actor.id);if(!reach.accepted)reasons.push(reach.reason);}
    if(!reasons.length){moveLots('transit','site');received=true;phase='delivered';accepted=1;lastReach=reach;}break;
   case 'work':authority();access();if(!received||!['delivered','working'].includes(phase))reasons.push('cargo not received or order finished');if(!finite(e.units)||e.units<=0)reasons.push('invalid work units');if(workSpent>=config.work-EPS)reasons.push('work reserve depleted');
    if(!reasons.length){reach=approvedReach(order,config,e.id,'admit',time,e.cycle??order.actor.stationCycle,e.present??true,e.actorId??order.actor.id);if(!reach.accepted)reasons.push(reach.reason);}
    if(!reasons.length){
     if(order.mode==='earth'){
      const cmds=resumeCommands(order.plan,order.frame,earth.receipt,{imports:false,exports:false});if(!cmds.length)reasons.push('no remaining qualified earth operation');
      else{const cmd={...cmds[0],id:'earth:'+e.id,expectedRevision:earth.receipt.revision};const cost=cmd.kind==='cut'?EARTH_POLICY.cutWork:EARTH_POLICY.fillWork;cmd.volume=Math.min(cmd.volume,e.units/cost);earthCommands.push(cmd);earth=evaluateEarthwork(order.plan,order.frame,{config:ec,commands:earthCommands});earthEvent=earth.receipt.events.at(-1);accepted=earthEvent.work;workSpent=earth.receipt.work.spent;reasons.push(...earthEvent.reasons);}
     }else{if(!order.support.eligible)reasons.push(...order.support.reasons);else{accepted=Math.min(e.units,config.work-workSpent,order.bill.work-workSpent);workSpent+=accepted;if(accepted<=EPS)reasons.push('support work already complete');}}
     if(accepted>EPS){phase='working';lastReach=reach;}
    }break;
   case 'commission':authority();access();if(!received)reasons.push('cargo not received');if(installed)reasons.push('already commissioned');
    if(order.mode==='earth'){reasons.push(...order.support.reasons,'actual support not commissioned by earthwork alone');}
    else{if(!order.support.eligible)reasons.push(...order.support.reasons);if(workSpent+EPS<order.bill.work)reasons.push('support work incomplete');if(lots.some((l,i)=>l.type!=='tool-kit'&&l.site+EPS<order.manifest[i].quantity))reasons.push('support stock not at site');}
    if(!reasons.length){for(const l of lots)if(l.type!=='tool-kit'){l.installed+=l.site;l.site=0;}installed=true;phase='commissioned';accepted=1;}break;
   default:reasons.push('unknown operation');
  }
  const after=fp({order:order.signature,state:state()});revision=after;
  history.push({id:e?.id??null,kind:e?.kind,accepted,status:accepted>EPS?'accepted':'rejected',reasons:[...new Set(reasons)],before,after,phaseBefore:prior,phaseAfter:phase,time,distance,transportSpent,workSpent,reach,earthEvent});
 }
 const stockBalance=Math.max(0,...lots.map(l=>Math.abs(l.quantity-l.source-l.reserved-l.transit-l.site-l.installed))),workBalance=config.work-workSpent,transportBalance=config.transport-transportSpent;
 req(stockBalance<1e-7&&workBalance>=-EPS&&transportBalance>=-EPS&&lots.every(l=>['source','reserved','transit','site','installed'].every(k=>l[k]>=-EPS)),'work order balance');
 const afterSupport=order.mode==='earth'?(earth.receipt.changedNodes?siteOutcome(order.study,earth.frame,earth.receipt).support:{directEligible:order.support.eligible,reasons:order.support.reasons,naturalRelief:order.support.geometry.natural.relief,accessGrade:order.support.geometry.ramp.grade,authority:'actual sampled water and unknown substrate, derived geometry only'}):null;
 const installedSupport=installed?{proposal:order.support.hash,level:order.support.geometry.level,contact:order.support.geometry.contact,stockMount:order.support.geometry.contact.rear.position,authority:'independent paid support fixture'}:null;
 const actorCycle=dispatchedAt===null?0:received?order.actor.stationCycle:distance/order.route.length,pose=motion.evaluateTerrainMotion({route:order.route,cycle:actorCycle,motion:received?'idle':'gait',elevation:order.snapshot.elevation}),grounding=motion.footContactReceipt(pose,order.snapshot.elevation);
 const view={visible:config.crew,cycle:actorCycle,motion:received?'idle':dispatchedAt!==null&&distance<order.route.length&&routeOpen?'gait':'idle',action:phase==='in transit'?'haul':lastReach?'reach':'look',target:lastReach&&received?atLocal(lastReach.target,pose.root,pose.heading):null,root:pose.root,grounding,actorId:order.actor.id};
 return {schema:1,order:order.signature,source:order.source,mode:order.mode,scenario:config.scenario,revision,phase,time,distance,routeLength:order.route.length,routeOpen,transportSpent,transportRemaining:transportBalance,workSpent,workRemaining:workBalance,stockBalance,received,installed,lots,history,lastReach,earth,afterSupport,installedSupport,view,routeFacts:order.facts,authority:ORDER_POLICY.authority,canonicalChanges:false};
}
