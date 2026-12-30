// MCH05 — two independently powered fixture processes, one finite transport
// resource and explicit exactly-once custody exchange. No canonical population or stock.
import {buildProcessFixture,compileProcess,evaluateProcess,RECIPE} from './process.mjs';
import {DEFAULT_SOURCE} from './power.mjs';
import {AssemblyError,fingerprint,driveState} from './mechanism.mjs';
const EPS=1e-8,require=(v,code,detail)=>{if(!v)throw new AssemblyError(code,detail);},copy=x=>JSON.parse(JSON.stringify(x)),add=(a,b)=>a.map((v,i)=>v+b[i]),distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
export const FINISH_RECIPE=Object.freeze({id:'fixture:tile-trimming',inputType:'tile',input:3,outputType:'finished',output:2,residueType:'shaving',residue:1,requiredWorkJ:9,forceN:25,unit:'integer material quanta (declared fictional equivalence)'});
export function makeTransferRoute(a,b,offsetA,offsetB){
 const from=add(a.workface.racks.output.center,offsetA),to=add(b.workface.racks.feed.center,offsetB),aBase=a.assembly.components.find(x=>x.type==='base').geometry,bBase=b.assembly.components.find(x=>x.type==='base').geometry;
 const x=Math.max(offsetA[0]+aBase.width/2,offsetB[0]+bBase.width/2)+.85,zA=offsetA[2]+aBase.depth/2+.38,zB=offsetB[2]+bBase.depth/2+.38;
 // Authored fixture corridor outside both plinths, with explicit rack endpoints.
 const points=[from,[from[0],from[1],zA],[x,from[1],zA],[x,to[1],zB],[to[0],to[1],zB],to],cumulative=[0];
 for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+distance(points[i-1],points[i]));
 return {id:'press-to-finisher',from:'press:output',to:'finisher:feed',points,cumulative,length:cumulative.at(-1),support:'declared elevated fixture transfer track',speed:2.5,capacity:3,joulesPerMetre:1.5};
}
export function sampleTransfer(route,d){d=Math.max(0,Math.min(route.length,d));let i=1;while(i<route.cumulative.length-1&&route.cumulative[i]<d)i++;const a=route.points[i-1],b=route.points[i],span=route.cumulative[i]-route.cumulative[i-1],u=span?(d-route.cumulative[i-1])/span:0;return {position:a.map((v,k)=>v+(b[k]-v)*u),heading:Math.atan2(b[0]-a[0],b[2]-a[2]),distance:d,segment:i-1};}
export function buildChain({feedUnits=12,sourceAJ=180,sourceBJ=180,transportJ=120,inputCapacity=3,outputCapacity=6,conditionA=null,conditionB=null}={}){
 require(Number.isFinite(transportJ)&&transportJ>=0&&transportJ<=1000,'transfer-energy','finite modeled transfer reserve');
 const a=buildProcessFixture({mode:'compound-crank'}),b=buildProcessFixture({mode:'crank'}),offsetA=[0,0,-4.5],offsetB=[0,0,4.5],route=makeTransferRoute(a,b,offsetA,offsetB);
 const modelA=compileProcess(a.assembly,a.plan,a.workface,{source:{...DEFAULT_SOURCE,capacityJ:sourceAJ},feedType:'fibre',feedUnits,outputCapacity:3,residueCapacity:8,namespace:'press',condition:conditionA});
 const modelB=compileProcess(b.assembly,b.plan,b.workface,{source:{...DEFAULT_SOURCE,capacityJ:sourceBJ},feedType:'tile',feedUnits:0,feedCapacity:inputCapacity,outputCapacity,residueCapacity:8,recipe:FINISH_RECIPE,namespace:'finisher',condition:conditionB});
 const identity={a:modelA.signature,b:modelB.signature,route,offsetA,offsetB,transportJ,authority:'fictional linked workfaces and material custody'};
 return {schema:1,a:{...a,model:modelA,offset:offsetA},b:{...b,model:modelB,offset:offsetB},route,transportJ,signature:fingerprint(identity),authority:identity.authority};
}
export function routeStatus(commands,t){require(Array.isArray(commands)&&commands.length>0&&commands[0].at===0,'route-clock','schedule starts at 0');let prev=-1;for(const c of commands){require(Number.isFinite(c.at)&&c.at>prev&&c.at>=0&&c.at<=3600&&typeof c.open==='boolean','route-clock','invalid route command');prev=c.at;}return commands.filter(c=>c.at<=t).at(-1).open;}
// Integrate open portions of a route schedule; spent energy is proportional
// to actual distance. A stranded lot stays in transit, never credited twice.
export function travel(route,lot,t,routeCommands){
 require(t>=lot.dispatchedAt-EPS,'transfer-clock','before dispatch');const maxDistance=Math.min(route.length,lot.energyAvailableJ/route.joulesPerMetre);let d=0,arrival=null,stranded=null;
 const bounds=[...new Set([lot.dispatchedAt,t,...routeCommands.filter(c=>c.at>lot.dispatchedAt&&c.at<t).map(c=>c.at)])].sort((a,b)=>a-b);
 for(let i=0;i<bounds.length-1;i++){const start=bounds[i],end=bounds[i+1];if(!routeStatus(routeCommands,start)||d>=maxDistance-EPS)continue;const span=(end-start)*route.speed;if(d+span>=maxDistance-EPS){const at=start+(maxDistance-d)/route.speed;d=maxDistance;if(d>=route.length-EPS)arrival=at;else stranded=at;break;}d+=span;}
 const arrived=d>=route.length-EPS&&maxDistance>=route.length-EPS,energySpent=d*route.joulesPerMetre;return {distance:d,energySpent,arrival:arrived?(arrival??t):null,stranded,reason:arrived?'arrived':d>=maxDistance-EPS?'transport reserve depleted':routeStatus(routeCommands,t)?'in transit':'route closed',sample:sampleTransfer(route,d)};
}
const local=(f,time,commands,external,repairActions=[])=>evaluateProcess(f.assembly,f.plan,f.workface,f.model,{time,commands,external,repairActions});
const available=(s,c)=>Math.max(0,c-s.stock.counts.feed);
export function evaluateChain(chain,{time=0,commandsA=[{at:0,rpm:36,on:true,jam:false}],commandsB=[{at:0,rpm:36,on:true,jam:false}],routeCommands=[{at:0,open:true}],repairActionsA=[],repairActionsB=[]}={}){
 require(Number.isFinite(time)&&time>=0&&time<=3600,'chain-clock','invalid fixture time');driveState(commandsA,time);driveState(commandsB,time);routeStatus(routeCommands,time);
 const externalA=[],externalB=[],events=[],delivered=[];let cursor=0,active=null,spentCompleted=0,guard=0,A,B;
 const states=t=>[local(chain.a,t,commandsA,externalA,repairActionsA),local(chain.b,t,commandsB,externalB,repairActionsB)];
 while(true){require(++guard<1000,'chain-loop','too many custody events');[A,B]=states(cursor);
  if(active){const v=travel(chain.route,active,cursor,routeCommands);if(v.arrival!==null){const at=cursor;require(available(B,chain.b.model.feedCapacity)>=active.items.length,'arrival-capacity','reserved destination full');externalB.push({id:active.id+':arrival',at,kind:'arrival',items:copy(active.items)});events.push({kind:'arrival',at,lot:active.id,ids:active.items.map(x=>x.id),distance:chain.route.length,transportJ:v.energySpent});spentCompleted+=v.energySpent;delivered.push({...active,at,distance:chain.route.length,spentJ:v.energySpent});active=null;continue;}}
  const reserve=chain.transportJ-spentCompleted;
  if(!active&&routeStatus(routeCommands,cursor)&&A.stock.products.length>=chain.route.capacity&&available(B,chain.b.model.feedCapacity)>=chain.route.capacity&&reserve>EPS){
   const items=copy(A.stock.products.slice(0,chain.route.capacity)),id='shipment:'+delivered.length;require(items.every(x=>x.type===FINISH_RECIPE.inputType),'chain-type','wrong transfer type');active={id,items,dispatchedAt:cursor,energyAvailableJ:reserve,destinationReservation:items.length};
   externalA.push({id:id+':dispatch',at:cursor,kind:'dispatch',ids:items.map(x=>x.id)});events.push({kind:'dispatch',at:cursor,lot:id,ids:items.map(x=>x.id),reservedDestination:items.length});continue;
  }
  if(cursor>=time-EPS){cursor=time;[A,B]=states(cursor);break;}
  // Determine the next numerical event from each local solver with already
  // committed custody history. Exogenous commands are supplied by the caller.
  // Do not fabricate a future lot or enqueue a dispatch before it exists.
  let next=time;
  for(const c of routeCommands)if(c.at>cursor+EPS)next=Math.min(next,c.at);
  if(active){const v=travel(chain.route,active,time,routeCommands);if(v.arrival!==null&&v.arrival>cursor+EPS)next=Math.min(next,v.arrival);}
  const [fa,fb]=states(time);
  for(const e of fa.events)if(e.type==='unload'&&e.at>cursor+EPS)next=Math.min(next,e.at);
  for(const e of fb.events)if(e.type==='admit'&&e.at>cursor+EPS)next=Math.min(next,e.at);
  require(next>cursor,'chain-loop','no advancing event');cursor=next;
 }
 return snapshotChain(chain,{time,routeCommands,A,B,active,delivered,spentCompleted,events,externalA,externalB,schedule:fingerprint({commandsA,commandsB,routeCommands,...(repairActionsA.length||repairActionsB.length?{repairActionsA,repairActionsB}:{})})});
}
function snapshotChain(chain,{time,routeCommands,A,B,active,delivered,spentCompleted,events,externalA,externalB,schedule}){
 const v=active?travel(chain.route,active,time,routeCommands):null,transit=active?{...active,...v}:null,spent=spentCompleted+(v?.energySpent??0),remaining=Math.max(0,chain.transportJ-spent);
 const counts={a:A.stock.counts,b:B.stock.counts,inTransit:active?.items.length??0},sum=Object.values(counts.a).reduce((n,x)=>n+x,0)+Object.values(counts.b).reduce((n,x)=>n+x,0)+counts.inTransit,initial=chain.a.model.feedUnits;
 const items=[...A.stock.feed,...(A.stock.active?.inputs??[]),...A.stock.products,...A.stock.residue,...B.stock.feed,...(B.stock.active?.inputs??[]),...B.stock.products,...B.stock.residue,...(active?.items??[])],ids=items.map(x=>x.id);
 require(sum===initial&&ids.length===new Set(ids).size,'chain-custody','material lost or duplicated');require(spent<=chain.transportJ+EPS,'chain-energy','transport energy overdraw');require(!active||B.stock.counts.feed+active.destinationReservation<=chain.b.model.feedCapacity,'chain-capacity','incoming reservation exceeds rack');
 require(A.stock.dispatchedUnits===delivered.reduce((s,x)=>s+x.items.length,0)+counts.inTransit&&B.stock.arrivedUnits===delivered.reduce((s,x)=>s+x.items.length,0),'chain-receipt','dispatch/arrival custody mismatch');
 const inputEnergy=chain.a.model.source.capacityJ+chain.b.model.source.capacityJ+chain.transportJ,totalRemaining=A.power.energy.remainingJ+B.power.energy.remainingJ+remaining,work=A.power.energy.workJ+B.power.energy.workJ+spent,loss=A.power.energy.lossJ+B.power.energy.lossJ,energyBalance=inputEnergy-totalRemaining-work-loss;
 require(Math.abs(energyBalance)<1e-7,'chain-energy','combined independent sources do not balance');
 const complete=!active&&counts.a.feed+counts.a.workface+counts.a.product+counts.b.feed+counts.b.workface===0;
 const status=complete?'chain complete':transit?transit.reason:!routeStatus(routeCommands,time)?'route closed':A.stock.products.length<chain.route.capacity?'awaiting press output':available(B,chain.b.model.feedCapacity)<chain.route.capacity?'destination full':remaining<=EPS?'transport reserve depleted':'ready';
 return {schema:1,chain:chain.signature,time,schedule,authority:chain.authority,a:A,b:B,route:chain.route,routeOpen:routeStatus(routeCommands,time),transport:{status,initialJ:chain.transportJ,spentJ:spent,remainingJ:remaining,active:transit,delivered},counts,events,externalA,externalB,materialBalance:sum-initial,energy:{initialJ:inputEnergy,remainingJ:totalRemaining,workJ:work,processWorkJ:A.power.energy.workJ+B.power.energy.workJ,transportWorkJ:spent,lossJ:loss,balanceErrorJ:energyBalance},hash:fingerprint({time,chain:chain.signature,counts,events,angleA:A.power.driverAngle,angleB:B.power.driverAngle,transit,spent,...(A.condition||B.condition?{conditionA:A.condition,conditionB:B.condition}:{})})};
}
export function projectChain(chain,planned,{time,commandsA=[{at:0,rpm:36,on:true,jam:false}],commandsB=[{at:0,rpm:36,on:true,jam:false}],routeCommands=[{at:0,open:true}],repairActionsA=[],repairActionsB=[]}={}){
 const schedule=fingerprint({commandsA,commandsB,routeCommands,...(repairActionsA.length||repairActionsB.length?{repairActionsA,repairActionsB}:{})});require(planned.chain===chain.signature&&planned.schedule===schedule&&Number.isFinite(time)&&time>=0&&time<=planned.time,'chain-plan','replay outside qualified plan or changed schedule');
 const externalA=planned.externalA.filter(e=>e.at<=time),externalB=planned.externalB.filter(e=>e.at<=time),events=planned.events.filter(e=>e.at<=time),A=local(chain.a,time,commandsA,externalA,repairActionsA),B=local(chain.b,time,commandsB,externalB,repairActionsB),delivered=planned.transport.delivered.filter(e=>e.at<=time),spentCompleted=delivered.reduce((sum,e)=>sum+e.spentJ,0);
 const shipments=[...planned.transport.delivered,...(planned.transport.active?[planned.transport.active]:[])];const pending=shipments.find(e=>e.dispatchedAt<=time&&!(e.at<=time));const active=pending?{id:pending.id,items:pending.items,dispatchedAt:pending.dispatchedAt,energyAvailableJ:pending.energyAvailableJ,destinationReservation:pending.destinationReservation}:null;
 return snapshotChain(chain,{time,routeCommands,A,B,active,delivered,spentCompleted,events,externalA,externalB,schedule});
}
