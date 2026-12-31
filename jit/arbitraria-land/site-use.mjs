// LND06: paid support receipt -> admitted single native workface -> finite cargo/actor/production.
// Uses LND05 authority and MCH portable v1; no new mechanism or canonical history.
import {mechanism,process,power,condition,operator,motion,chain} from '../arbitraria-machinery/portable/v1/index.mjs';
import {recoverWorkStudy,orderConfig,standardSchedule,evaluateOrder} from './site-work.mjs';
import {sampleSupportSurface,SUPPORT_POLICY} from './support.mjs';
const EPS=1e-8,fp=mechanism.fingerprint,req=(v,m)=>{if(!v)throw Error(m)},dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),close=(a,b)=>Math.abs(a-b)<1e-7;
export const USE_CASES=['productive','interrupted','actual','unpaid','wet-route','no-permit','no-feed','low-transport','no-repair','low-power','occupied','stale'];
export const USE_POLICY=Object.freeze({duration:70,step:.25,speed:1.2,transportPerM:1.5,feed:12,sourceJ:300,partCount:2,serviceJ:12,waterLimit:.02});
const cmd=(at,on)=>({at,rpm:36,on,jam:false});
function localWorld(v,root,h){return [root[0]+Math.cos(h)*v[0]+Math.sin(h)*v[2],root[1]+v[1],root[2]-Math.sin(h)*v[0]+Math.cos(h)*v[2]];}
function worldLocal(v,root,h){const x=v[0]-root[0],z=v[2]-root[2];return [Math.cos(h)*x-Math.sin(h)*z,v[1]-root[1],Math.sin(h)*x+Math.cos(h)*z];}
export function recoverUseStudy(world,frame,survey,persisted){
 const cases=recoverWorkStudy(world,frame,survey),paid=evaluateOrder(cases.control,orderConfig(cases.control,'dry'),standardSchedule(cases.control,'dry')),unpaid=evaluateOrder(cases.control,orderConfig(cases.control,'short-work'),standardSchedule(cases.control,'short-work')),actual=evaluateOrder(cases.dry,orderConfig(cases.dry,'dry'),standardSchedule(cases.dry,'dry'));
 const recorded=persisted.rows.find(x=>x.site==='control'&&x.scenario==='dry').result;
 req(persisted.status==='passed'&&recorded.installed&&recorded.lots.length===paid.lots.length&&close(recorded.workSpent,paid.workSpent)&&recorded.lots.every((l,i)=>l.id===paid.lots[i].id&&close(l.installed,paid.lots[i].installed)&&close(l.site,paid.lots[i].site))&&close(recorded.installedSupport.level,paid.installedSupport.level),'LND05 exact paid bill comparator');
 req(!actual.installed&&!actual.afterSupport.directEligible&&!unpaid.installed,'negative controls');
 return {cases,paid,unpaid,actual,recordedRevision:recorded.revision};
}
function makeCargoRoute(proposal){const points=proposal.geometry.contact.route.points.slice(0,3),route=motion.makeRoute({id:'paid-support:inbound',from:'declared roadside source',to:'admitted deck handoff',points});req(route,'paid route');return {...route,speed:USE_POLICY.speed,joulesPerMetre:USE_POLICY.transportPerM,capacity:12};}
function inspectRoute(route,surface,water){let maxWater=0,maxError=0,maxPenetration=0,n=Math.ceil(route.length/.25),samples=[];for(let i=0;i<=n;i++){const g=motion.evaluateTerrainMotion({route,cycle:i/n,motion:'idle',elevation:(x,z)=>surface(x,z).height}),f=motion.footContactReceipt(g,(x,z)=>surface(x,z).height);maxError=Math.max(maxError,f.left.error,f.right.error);maxPenetration=Math.max(maxPenetration,f.left.maxPenetration,f.right.maxPenetration);maxWater=Math.max(maxWater,water(g.root[0],g.root[2]),water(f.left.center[0],f.left.center[2]),water(f.right.center[0],f.right.center[2]));samples.push({position:g.root,kind:surface(g.root[0],g.root[2]).kind});}return {count:n+1,maxWater,maxError,maxPenetration,samples};}
export function compileWorkfaceHost(study,scenario){
 req(USE_CASES.includes(scenario),'use scenario');
 const input=USE_POLICY.feed,actual=scenario==='actual',order=actual?study.cases.dry:study.cases.control,paid=actual?study.actual:scenario==='unpaid'?study.unpaid:study.paid,proposal=order.support;
 const reqRevision=scenario==='stale'?'declared-prior-support':paid.revision,occupancy=scenario==='occupied'?[{id:'declared-stockpile',x0:-.6,x1:.6,z0:-.6,z1:.6}]:[];
 const reasons=[];if(!paid.installed)reasons.push('no paid commissioned support');if(actual)reasons.push(...study.actual.afterSupport.reasons);if(reqRevision!==paid.revision)reasons.push('stale support revision');
 const pad=proposal.geometry.pad,footprint={x0:pad.x-pad.width/2,x1:pad.x+pad.width/2,z0:pad.z-pad.depth/2,z1:pad.z+pad.depth/2};if(occupancy.some(o=>o.x0<footprint.x1&&o.x1>footprint.x0&&o.z0<footprint.z1&&o.z1>footprint.z0))reasons.push('declared overlapping occupancy');
 if(reasons.length)return {schema:1,admitted:false,scenario,reasons,order,paid,proposal,input,authority:'no installation or cargo authority'};
 req(paid.installedSupport.proposal===proposal.hash&&paid.order===order.signature&&paid.installedSupport.contact.unsupported===0&&close(paid.installedSupport.level,proposal.geometry.level)&&paid.lots.filter(l=>l.type!=='tool-kit').every(l=>close(l.installed,l.quantity)),'paid support/custody identity');
 const g=proposal.geometry,p=g.pad,f=process.buildProcessFixture({mode:order.profile.mode}),base=f.assembly.components.find(c=>c.type==='base').geometry;
 req(f.assembly.signature===order.profile.assembly&&f.workface.signature===order.profile.workface,'exact surveyed machine fingerprint');
 req(p.angle===0&&p.x===0&&p.z===0,'independent control origin only');
 const surface=(x,z)=>sampleSupportSurface(order.snapshot,proposal,x,z),elevation=(x,z)=>surface(x,z).height,offset=[p.x,g.level,p.z];
 let probes=0,maxContact=0;for(let i=0;i<=Math.ceil(base.width/.5);i++)for(let j=0;j<=Math.ceil(base.depth/.5);j++){const x=p.x-base.width/2+base.width*i/Math.ceil(base.width/.5),z=p.z-base.depth/2+base.depth*j/Math.ceil(base.depth/.5),q=surface(x,z);req(q.kind==='deck'&&order.snapshot.waterDepth(x,z)<=USE_POLICY.waterLimit,'unsupported/wet machine footprint');maxContact=Math.max(maxContact,Math.abs(q.height-offset[1]));probes++;}
 req(maxContact<.01&&!order.snapshot.buildings.length&&!order.snapshot.obstacles.length,'support/occupancy');
 const route=makeCargoRoute(proposal),reverse=motion.makeRoute({id:'paid-support:outbound',from:route.to,to:route.from,points:route.points.slice().reverse()}),returnRoute={...reverse,speed:route.speed,joulesPerMetre:route.joulesPerMetre,capacity:route.capacity},water=(x,z)=>order.snapshot.waterDepth(x,z),routeReceipt=inspectRoute(route,surface,water);
 req(routeReceipt.maxError<.01&&routeReceipt.maxPenetration<.02&&routeReceipt.maxWater<=.02,'actual support approach');
 const accessWater=(x,z)=>scenario==='wet-route'&&surface(x,z).kind!=='deck'?Math.max(.08,water(x,z)):water(x,z),operationalAccess=inspectRoute(route,surface,accessWater);
 // Existing qualified front service envelope on deck, with named control
 // sockets at a compact supported stand outside the machine plinth.
 const x=f.workface.racks.feed.center[0],z=order.profile.frontZ,y=g.level,serviceRoute=motion.makeRoute({id:'paid-support:operator-approach',from:'deck east',to:'deck west',points:[[x+2.5,y,z],[x,y,z],[x-2.5,y,z]]}),station=motion.evaluateTerrainMotion({route:serviceRoute,cycle:.5,motion:'idle',elevation});
 const targets={admit:localWorld([-.05,1.12,.34],station.root,station.heading),unload:localWorld([.07,1.20,.35],station.root,station.heading),repair:localWorld([-.10,1.07,.38],station.root,station.heading)};
 const berth=[targets.admit[0],y,(targets.admit[2]+targets.unload[2])/2],standHalf=.12;
 for(const dx of [-standHalf,standHalf])for(const dz of [-standHalf,standHalf]){const a=berth[0]+dx,b=berth[2]+dz;req(surface(a,b).kind==='deck'&&Math.abs(b)>base.depth/2,'control stand must sit beside plinth on paid deck');}
 const serviceReceipt=inspectRoute(serviceRoute,surface,water);req(serviceReceipt.maxError<.01&&serviceReceipt.maxPenetration<.02&&serviceReceipt.samples.every(q=>q.kind==='deck'),'operator must stand on paid support');
 const actor={id:'paid-support:artisan',route:serviceRoute,admittedRoute:serviceRoute.id,stationCycle:.5,station:station.root,heading:station.heading,targets,workface:f.workface.id,role:'artisan'};
 const model=process.compileProcess(f.assembly,f.plan,f.workface,{source:{...power.DEFAULT_SOURCE,capacityJ:scenario==='low-power'?35:USE_POLICY.sourceJ},feedUnits:0,feedCapacity:12,outputCapacity:9,residueCapacity:8,namespace:'paid-support:press',operatorId:actor.id,condition:{...condition.DEFAULT_CONDITION,parts:2,serviceJ:12,hostId:actor.id}});
 const revision=fp({support:proposal.hash,paid:paid.revision,fixture:f.assembly.signature,model:model.signature,route:route.id,actor:actor.id});
 return {schema:1,admitted:true,scenario,reasons:[],order,paid,proposal,fixture:f,model,actor,berth,standHalf,route,returnRoute,surface,elevation,offset,revision,recordedRevision:study.recordedRevision,placement:{base,probes,maxContact,level:g.level,route:routeReceipt,operationalAccess,operator:serviceReceipt,load:proposal.geometry.grid.totalLoad},input,authority:'paid independent support; native single workface'};
}
const action=(host,id,kind,at,permit)=>operator.validateOperatorAction(host.actor,{id,kind,at,actorId:host.actor.id,routeId:host.actor.admittedRoute,cycle:host.actor.stationCycle,present:true,permits:permit?[kind]:[]},host.elevation);
function sampleProcess(h,time,s){return process.evaluateProcess(h.fixture.assembly,h.fixture.plan,h.fixture.workface,h.model,{time,commands:s.commands,external:s.external,operatorActions:s.actions,repairActions:s.repairs});}
export function planUse(host){
 if(!host.admitted)return {host,source:USE_POLICY.feed,options:null};
 const scenario=host.scenario,source=scenario==='no-feed'?0:USE_POLICY.feed,open=host.placement.operationalAccess.maxWater<=USE_POLICY.waterLimit,routeCommands=scenario==='interrupted'?[{at:0,open:true},{at:2,open:false},{at:12,open:true}]:[{at:0,open}],transport=scenario==='low-transport'?host.route.length*host.route.joulesPerMetre*.30:host.route.length*host.route.joulesPerMetre+2,outTransport=host.returnRoute.length*host.returnRoute.joulesPerMetre+2,
 inbound=source>0&&open?{dispatchedAt:0,energyAvailableJ:transport}:null,inboundEnd=inbound?chain.travel(host.route,inbound,USE_POLICY.duration,routeCommands):null,arrival=inboundEnd?.arrival??null,items=Array.from({length:source},(_,i)=>({id:'staging:fibre:'+i,type:'fibre'}));
 const s={commands:[cmd(0,false)],external:[],actions:[],repairs:[]};if(arrival!==null){s.external.push({id:'cargo:inbound',kind:'arrival',at:arrival,items});s.commands.push(cmd(arrival,true));}
 let outgoing=null,stoppedAt=null,attemptedRepair=false;
 const allowed=t=>scenario!=='no-permit'&&open&&chain.routeStatus(routeCommands,t);
 // Explicit deterministic authoring schedule generated by observing native
 // safe retraction; no UI-driven action or fabricated production times.
 for(let i=0;i<=Math.round(USE_POLICY.duration/USE_POLICY.step);i++){
  const t=i*USE_POLICY.step;if(arrival===null||t<arrival+EPS)continue;let state=sampleProcess(host,t,s);
  if(state.condition.failed){
   if(stoppedAt===null){s.commands.push(cmd(t,false));stoppedAt=t;attemptedRepair=false;}
   else if(t-stoppedAt>=host.model.condition.stoppedSeconds+EPS&&!attemptedRepair){
    const permit=allowed(t)&&scenario!=='no-repair';s.repairs.push(action(host,'repair:'+i,'repair',t,permit));attemptedRepair=true;state=sampleProcess(host,t,s);
    if(!state.condition.failed){s.commands.push(cmd(t+USE_POLICY.step,true));stoppedAt=null;}
   }
  }else if(state.tool.safe&&(state.stock.active?.status==='awaiting-unload'||(!state.stock.active&&state.stock.counts.feed>=state.recipe.input))){
   const kind=state.stock.active?'unload':'admit';s.actions.push(action(host,'operator:'+i,kind,t,allowed(t)));state=sampleProcess(host,t,s);
  }
  // One actual output consignment; later product remains visibly in rack.
  if(!outgoing&&state.stock.products.length>=3&&allowed(t)&&t+USE_POLICY.step<USE_POLICY.duration){
   const at=t+USE_POLICY.step,ids=state.stock.products.slice(0,3).map(x=>x.id);s.external.push({id:'cargo:outbound',kind:'dispatch',at,ids});outgoing={dispatchedAt:at,energyAvailableJ:outTransport,ids};
  }
 }
 return {host,source,items,inbound,inboundEnd,arrival,outgoing,routeCommands,transport,outTransport,options:s};
}
export function observeUse(plan,time){
 req(Number.isFinite(time)&&time>=0&&time<=USE_POLICY.duration,'clock');const h=plan.host,source=plan.source;
 if(!h.admitted)return {schema:1,scenario:h.scenario,time,admitted:false,reasons:h.reasons,source,transit:0,delivered:0,counts:{feed:0,workface:0,product:0,residue:0},total:source,balance:0,canonicalChanges:false};
 const inbound=plan.inbound?chain.travel(h.route,plan.inbound,time,plan.routeCommands):null,outbound=plan.outgoing&&time>=plan.outgoing.dispatchedAt?chain.travel(h.returnRoute,plan.outgoing,time,plan.routeCommands):null,s=sampleProcess(h,time,plan.options),sourceQty=plan.inbound?0:source,inTransit=inbound&&inbound.arrival===null?source:0,outQty=outbound?plan.outgoing.ids.length:0,outTransit=outbound&&outbound.arrival===null?outQty:0,delivered=outbound&&outbound.arrival!==null?outQty:0,total=sourceQty+inTransit+outTransit+delivered+Object.values(s.stock.counts).reduce((a,b)=>a+b,0);
 req(total===source&&s.stock.balance===0&&Math.abs(s.stock.workBalanceJ)<1e-7,'end to end material/work conservation');
 const inboundEnergy=inbound?.energySpent??0,outEnergy=outbound?.energySpent??0;
 const lastAction=[...plan.options.actions,...plan.options.repairs].filter(x=>x.at<=time).sort((a,b)=>a.at-b.at).at(-1),reach=lastAction?.accepted&&time-lastAction.at<=.6?lastAction:null;
 const actor={visible:true,kind:reach?'reach':'look',target:reach?worldLocal(reach.target,reach.root,reach.heading):null,cycle:h.actor.stationCycle,reach};
 const cargo=inTransit>0?{kind:'inbound',cycle:inbound.distance/h.route.length,route:h.route,items:plan.items.map(x=>x.id)}:outTransit>0?{kind:'outbound',cycle:outbound.distance/h.returnRoute.length,route:h.returnRoute,items:plan.outgoing.ids}:null;
 return {schema:1,scenario:h.scenario,time,admitted:true,revision:h.revision,counts:s.stock.counts,source:sourceQty,transit:inTransit+outTransit,inTransit,outTransit,delivered,total,balance:total-source,transport:{inboundEnergy,outEnergy,remaining:plan.transport+plan.outTransport-inboundEnergy-outEnergy,inbound,outbound},process:s,actor,cargo,canonicalChanges:false};
}
