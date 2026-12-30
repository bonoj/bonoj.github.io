// MCH04 — fictional admitted press workface, typed fixture lot custody, exact
// accepted mechanical work and event-based load/unload at safe retraction.
// No calibrated material physics or canonical inventory.
import {compileAssembly,driveState,AssemblyError,fingerprint} from './mechanism.mjs';
import {makeExtendedFixture,compileLinkage,evaluateLinkage} from './linkage.mjs';
import {compilePowerModel,advancePowerInterval,observePower,sliderOffset,DEFAULT_SOURCE} from './power.mjs';
import {compileCondition,initialCondition,limitInterval,recordExposure,repairCondition,conditionReceipt} from './condition.mjs';
const TAU=2*Math.PI,EPS=1e-9,require=(v,code,detail)=>{if(!v)throw new AssemblyError(code,detail);},copy=x=>JSON.parse(JSON.stringify(x));
export const RECIPE=Object.freeze({id:'fixture:fibre-press',inputType:'fibre',input:4,outputType:'tile',output:3,residueType:'trim',residue:1,requiredWorkJ:12,forceN:35,unit:'integer material quanta (declared fictional equivalence)'});
const integer=(v,lo,hi,key)=>{require(Number.isInteger(v)&&v>=lo&&v<=hi,'process-parameter',key);return v;};
export function buildProcessFixture({mode='compound-crank',coupled=true,radius=.45}={}){
 require(['crank','compound-crank'].includes(mode),'workface','actual connected slider-crank assembly required');
 const {spec,linkage}=makeExtendedFixture({mode,coupled,radius});spec.id+=':press';spec.components.find(c=>c.type==='base').params.width+=2.5;
 const assembly=compileAssembly(spec),plan=compileLinkage(assembly,linkage),workface=compileWorkface(assembly,plan);
 return {spec,assembly,linkage,plan,workface};
}
export function compileWorkface(assembly,linkage){
 require(linkage?.assembly===assembly.signature&&linkage?.guide?.axis[0]===1,'workface-link','qualified positive-X guide required');
 const r=linkage.radius,center=linkage.guide.center,extension=.62,window=[-.05,r-.03],safe=-.55*r;
 require(safe<window[0]&&window[0]<window[1]&&window[1]<r,'workface-window','load/retraction zones must be distinct');
 const contactX=center[0]+window[0]+extension,stopX=center[0]+r+extension+.12,tipMax=center[0]+r+extension,tipMin=center[0]-r+extension;
 const base=assembly.components.find(x=>x.type==='base').geometry;
 const chamber={contactX,stopX,y:center[1],z:center[2],width:.36,height:.36,baseTop:base.top,foot:[(contactX+stopX)/2,base.top,center[2]],stopClearance:stopX-tipMax};
 const racks={feed:{center:[contactX-.52,base.top,center[2]+.62],width:1.10,depth:.70},output:{center:[stopX+.37,base.top,center[2]+.62],width:1.04,depth:.70}};
 for(const rack of Object.values(racks))require(Math.abs(rack.center[0])+rack.width/2<=base.width/2+EPS&&Math.abs(rack.center[2])+rack.depth/2<=base.depth/2+EPS,'workface-support','stock rack outside plinth');
 require(Math.abs(chamber.foot[0])+.38<=base.width/2&&Math.abs(chamber.foot[2])+.36<=base.depth/2&&chamber.stopClearance>.08&&tipMin<contactX,'workface-clearance','invalid press bounds');
 const data={schema:1,id:'fixture:press-workface',assembly:assembly.signature,linkage:linkage.signature,tool:{id:'ram',mount:'carriage',extension,face:[.36,.36],tipMin,tipMax},window,safe,chamber,racks,authority:'illustrative workface geometry'};
 return {...data,signature:fingerprint(data)};
}
export function compileProcess(assembly,linkage,workface,{source=DEFAULT_SOURCE,feedType='fibre',feedUnits=12,feedCapacity=feedUnits,outputCapacity=9,residueCapacity=8,blocked=false,recipe=RECIPE,namespace='',operatorId=null,condition=null}={}){
 require(workface?.assembly===assembly.signature&&workface.linkage===linkage.signature,'workface-authority','workface mismatch');
 require(recipe&&typeof recipe.id==='string'&&typeof recipe.inputType==='string'&&typeof recipe.outputType==='string'&&typeof recipe.residueType==='string','process-recipe','typed recipe required');integer(recipe.input,1,12,'recipe input');integer(recipe.output,1,12,'recipe output');integer(recipe.residue,0,12,'recipe residue');require(recipe.input===recipe.output+recipe.residue&&Number.isFinite(recipe.requiredWorkJ)&&recipe.requiredWorkJ>0&&Number.isFinite(recipe.forceN)&&recipe.forceN>0,'process-recipe','conserved units and finite work');require([recipe.inputType,'stone'].includes(feedType),'process-feed','unknown fixture ingredient');integer(feedUnits,0,24,'feed quanta');integer(feedCapacity,feedUnits,24,'feed capacity');require(typeof namespace==='string'&&/^[a-zA-Z0-9:_-]*$/.test(namespace),'process-namespace','invalid identity namespace');integer(outputCapacity,0,24,'output capacity');integer(residueCapacity,0,24,'residue capacity');require(typeof blocked==='boolean','process-parameter','blocked boolean');
 const idle=compilePowerModel(assembly,linkage,{source,load:{kind:'none'}}),engaged=compilePowerModel(assembly,linkage,{source,load:{kind:'linear-window',magnitude:recipe.forceN,window:workface.window}});
 require(operatorId===null||typeof operatorId==='string'&&operatorId.length>0,'operator-id','stable host identity or null');
 const data={schema:1,assembly:assembly.signature,linkage:linkage.signature,workface:workface.signature,recipe:copy(recipe),namespace,operatorId,feedType,feedUnits,feedCapacity,outputCapacity,residueCapacity,blocked,idle,engaged,source:idle.source,authority:'finite typed fixture custody'};
 if(condition!==null)data.condition=compileCondition(condition);
 return {...data,signature:fingerprint(data)};
}
function allowedShift(model,plan,angle){return model.idle.connected?sliderOffset(plan.radius,plan.rodLength,angle*model.idle.ratio+model.idle.offset):null;}
function timeToSafe(model,plan,workface,angle,rpm){
 if(!model.idle.connected||Math.abs(rpm)<EPS)return Infinity;
 const θ=angle*model.idle.ratio+model.idle.offset,wrap=θ-TAU*Math.floor(θ/TAU),r=plan.radius,L=plan.rodLength,x=L+workface.safe;
 const α=Math.acos(Math.max(-1,Math.min(1,(x*x+r*r-L*L)/(2*x*r)))),β=TAU-α,ω=rpm*TAU/60*model.idle.ratio;
 if(wrap>=α-EPS&&wrap<=β+EPS)return 0;
 const d=ω>0?(wrap<α?α-wrap:TAU-wrap+α):(wrap>β?wrap-β:wrap+TAU-β);
 return Math.max(0,d/Math.abs(ω));
}
export function evaluateProcess(assembly,plan,workface,model,{time=0,commands=[{at:0,rpm:36,on:true,jam:false}],external=[],operatorActions=[],repairActions=[]}={}){
 require(model.assembly===assembly.signature&&model.linkage===plan.signature&&model.workface===workface.signature,'process-authority','fixture identity mismatch');driveState(commands,time);
 for(const c of commands)require(c.jam===undefined||typeof c.jam==='boolean','power-command','jam boolean');
 const ns=model.namespace?model.namespace+':':'',feed=Array.from({length:model.feedUnits},(_,i)=>({id:ns+'feed:'+i,type:model.feedType})),products=[],residue=[],events=[],segments=[],externalReceipts=[],operatorReceipts=[],seen=new Set(feed.map(x=>x.id)),externalSeen=new Set();let arrivedUnits=0,dispatchedUnits=0,active=null,batches=0,angle=0,remaining=model.source.capacityJ,work=0,idleLoss=0,transmissionLoss=0,motionSeconds=0,depletionTime=remaining===0?0:null;
 const health=initialCondition(model.condition,ns),rec=model.recipe,shift=()=>allowedShift(model,plan,angle),safe=()=>shift()!==null&&shift()<=workface.safe+EPS;
 const waiting=()=>health?.failed?'condition failed':model.blocked?'workface closed':!model.idle.connected?'disconnected':model.feedType!==rec.inputType?'wrong feed type':feed.length<rec.input?'insufficient feed':products.length+rec.output>model.outputCapacity||residue.length+rec.residue>model.residueCapacity?'output capacity full':'awaiting safe retraction';
 function settle(t,kind=null){
  if(health?.failed)return {accepted:false,reason:'condition failed'};
  if(model.operatorId&&kind===null)return {accepted:false,reason:'operator action required'};
  if(model.blocked)return {accepted:false,reason:'workface closed'};
  if(!safe())return {accepted:false,reason:'tool not safely retracted'};
  let did=false;
  if((kind===null||kind==='unload')&&active?.status==='awaiting-unload'){
   require(active.progressJ>=rec.requiredWorkJ-EPS,'process-work','unfunded output');const id=active.id;
   const out=Array.from({length:rec.output},(_,i)=>({id:id+':'+rec.outputType+':'+i,type:rec.outputType,origin:active.inputs.map(x=>x.id)})),waste=Array.from({length:rec.residue},(_,i)=>({id:id+':'+rec.residueType+':'+i,type:rec.residueType,origin:active.inputs.map(x=>x.id)}));
   for(const item of [...out,...waste]){require(!seen.has(item.id),'custody-id','duplicate output '+item.id);seen.add(item.id);}products.push(...out);residue.push(...waste);events.push({type:'unload',at:t,lot:id,inputs:active.inputs.map(x=>x.id),outputs:out.map(x=>x.id),residue:waste.map(x=>x.id),workJ:active.progressJ,stroke:shift(),sourceRemainingJ:remaining});batches++;active=null;did=true;
  }else if(kind==='unload')return {accepted:false,reason:active?'work not complete':'no lot to unload'};
  if((kind===null||kind==='admit')&&!active&&waiting()==='awaiting safe retraction'){
   const inputs=feed.splice(0,rec.input);active={id:ns+'batch:'+batches,status:'processing',inputs,progressJ:0,capacityReserved:{product:rec.output,residue:rec.residue}};
   events.push({type:'admit',at:t,lot:active.id,inputs:inputs.map(x=>x.id),stroke:shift(),sourceRemainingJ:remaining});did=true;
  }else if(kind==='admit')return {accepted:false,reason:active?'workface occupied':waiting()};
  return {accepted:did,reason:did?'custody changed':'no eligible custody change'};
 }
 function apply(s,start,end,kind){recordExposure(health,s,start);angle=s.endAngle;remaining=s.sourceAfterJ;work+=s.workJ;idleLoss+=s.idleLossJ;transmissionLoss+=s.transmissionLossJ;motionSeconds+=s.acceptedSeconds;if(remaining===0&&depletionTime===null)depletionTime=start+s.acceptedSeconds;segments.push({start,end,kind,lot:active?.id??null,...s});}
 const advance=(power,cmd,duration)=>limitInterval(health,(d,locked=false)=>advancePowerInterval(power,{angle,remaining,command:locked?{...cmd,on:false}:cmd,duration:d}),duration);
 require(Array.isArray(external),'process-external','external custody events array');for(const e of external){require(e&&typeof e.id==='string'&&!externalSeen.has(e.id)&&Number.isFinite(e.at)&&e.at>=0&&e.at<=3600&&['arrival','dispatch'].includes(e.kind),'process-external','invalid external event');externalSeen.add(e.id);}
 const ext=external.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));let extIndex=0;
 require(Array.isArray(operatorActions),'operator-actions','actions array');require(model.operatorId||operatorActions.length===0,'operator-actions','manual operator model required');const ids=new Set();for(const a of operatorActions){require(a&&typeof a.id==='string'&&!ids.has(a.id)&&Number.isFinite(a.at)&&a.at>=0&&a.at<=3600&&['admit','unload'].includes(a.kind),'operator-actions','invalid or duplicate action');ids.add(a.id);}const actions=operatorActions.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));let actionIndex=0;
 require(Array.isArray(repairActions)&&(health||repairActions.length===0),'repair-actions','condition model required');const repairIds=new Set();for(const a of repairActions){require(a&&typeof a.id==='string'&&!repairIds.has(a.id)&&Number.isFinite(a.at)&&a.at>=0&&a.at<=3600&&a.kind==='repair','repair-actions','invalid repair action');repairIds.add(a.id);}const repairs=repairActions.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));let repairIndex=0;
 function boundary(t){while(repairIndex<repairs.length&&repairs[repairIndex].at===t)repairCondition(health,repairs[repairIndex++],commands,t);settle(t);while(extIndex<ext.length&&ext[extIndex].at===t){const e=ext[extIndex++];if(e.kind==='arrival'){
  require(Array.isArray(e.items)&&e.items.length>0&&feed.length+e.items.length<=model.feedCapacity,'arrival-capacity',e.id);
  for(const item of e.items){require(typeof item.id==='string'&&item.type===rec.inputType&&!seen.has(item.id),'arrival-custody',e.id);seen.add(item.id);feed.push(copy(item));}
  arrivedUnits+=e.items.length;externalReceipts.push({type:'arrival',id:e.id,at:t,items:copy(e.items)});events.push({type:'arrival',at:t,lot:e.id,items:e.items.map(x=>x.id)});
 }else{require(Array.isArray(e.ids)&&e.ids.length>0&&new Set(e.ids).size===e.ids.length,'dispatch-custody',e.id);const items=e.ids.map(id=>products.find(x=>x.id===id));require(items.every(Boolean),'dispatch-custody',e.id+' output not owned');for(const item of items)products.splice(products.findIndex(x=>x.id===item.id),1);dispatchedUnits+=items.length;externalReceipts.push({type:'dispatch',id:e.id,at:t,items:copy(items)});events.push({type:'dispatch',at:t,lot:e.id,items:e.ids.slice()});}settle(t);}
  while(actionIndex<actions.length&&actions[actionIndex].at===t){const a=actions[actionIndex++],valid=a.authority==='host-operator-validator'&&a.actorId===model.operatorId&&a.accepted===true&&Number.isFinite(a.reachError)&&a.reachError<=.01;const result=valid?settle(t,a.kind):{accepted:false,reason:a.reason??'unverified operator action'};operatorReceipts.push({id:a.id,at:t,kind:a.kind,actorId:a.actorId,hostAccepted:valid,custodyAccepted:result.accepted,reason:result.reason,host:a});}
 }
 let guard=0;
 const boundaries=[...new Set([0,time,...commands.filter(c=>c.at<=time).map(c=>c.at),...ext.filter(e=>e.at<=time).map(e=>e.at),...actions.filter(e=>e.at<=time).map(e=>e.at),...repairs.filter(e=>e.at<=time).map(e=>e.at)])].sort((a,b)=>a-b);boundary(0);
 for(let i=0;i<boundaries.length-1;i++){
  const start=boundaries[i],original=commands.filter(c=>c.at<=start).at(-1),cmd=model.blocked?{...original,on:false}:original,end=boundaries[i+1];let t=start;
  while(t<end-EPS){require(++guard<10000,'process-loop','too many event transitions');settle(t);const duration=end-t;
   if(active?.status==='processing'){
    const full=advance(model.engaged,cmd,duration),needed=rec.requiredWorkJ-active.progressJ;
    if(full.workJ>=needed&&needed>EPS){
     let lo=0,hi=duration;for(let k=0;k<64;k++){const mid=(lo+hi)/2,v=advance(model.engaged,cmd,mid);if(v.workJ<needed)lo=mid;else hi=mid;}
     require(hi>0,'process-loop','zero-duration completion');const accepted=advance(model.engaged,cmd,hi);apply(accepted,t,t+hi,'workface');active.progressJ+=accepted.workJ;require(active.progressJ>=rec.requiredWorkJ-EPS,'process-work','completion undershoot');active.status='awaiting-unload';events.push({type:'work-complete',at:t+hi,lot:active.id,workJ:active.progressJ,stroke:shift(),sourceRemainingJ:remaining});t+=hi;
    }else {apply(full,t,end,'workface');active.progressJ+=full.workJ;if(active.progressJ>=rec.requiredWorkJ-EPS){active.status='awaiting-unload';events.push({type:'work-complete',at:end,lot:active.id,workJ:active.progressJ,stroke:shift(),sourceRemainingJ:remaining});}t=end;}
   }else{
    const canLoad=!model.operatorId&&(active?.status==='awaiting-unload'||waiting()==='awaiting safe retraction');
    const full=advance(model.idle,cmd,duration);
    const next=canLoad?timeToSafe(model,plan,workface,angle,cmd.rpm):Infinity;
    if(next>EPS&&next<duration-EPS&&next<=full.acceptedSeconds+EPS){
     const step=advance(model.idle,cmd,next);apply(step,t,t+next,'retract');t+=next;
    }else{apply(full,t,end,active?'retract':'idle');t=end;}
   }
  }
  boundary(end);
 }
 settle(time);
 const current=commands.filter(c=>c.at<=time).at(-1),command=model.blocked||health?.failed?{...current,on:false}:current,power=observePower(assembly,active?.status==='processing'?model.engaged:model.idle,{time,angle,remaining,work,idleLoss,transmissionLoss,motionSeconds,depletionTime,segments,command}),link=evaluateLinkage(plan,power.observation);
 const count={feed:feed.length,workface:active?.inputs.length??0,product:products.length,residue:residue.length},total=count.feed+count.workface+count.product+count.residue,spentWork=batches*rec.requiredWorkJ+(active?.progressJ??0);
 require(total===model.feedUnits+arrivedUnits-dispatchedUnits&&products.length<=model.outputCapacity&&residue.length<=model.residueCapacity,'process-custody','material invariant violated');require(Math.abs(spentWork-work)<1e-7,'process-work','unallocated productive work');
 const tip=[link.carriage[0]+workface.tool.extension,link.carriage[1],link.carriage[2]],contact=!!active&&active.status==='processing'&&link.stroke>=workface.window[0]-EPS&&link.stroke<=workface.window[1]+EPS&&link.velocity>0,front=Math.max(workface.chamber.contactX,tip[0]);
 require(tip[0]<=workface.chamber.stopX-.08+EPS,'workface-tool','ram intersects stop');
 if(health?.failed)power.reason='condition failed';const condition=conditionReceipt(health);
 const status=health?.failed?'condition failed':model.blocked?'workface closed':active?(active.status==='awaiting-unload'&&model.operatorId?'awaiting operator unload':active.status):(model.operatorId&&waiting()==='awaiting safe retraction'?'awaiting operator admission':waiting());
 return {schema:1,model:model.signature,time,authority:model.authority,workface:workface.signature,recipe:rec,status,stock:{initial:model.feedUnits,arrivedUnits,dispatchedUnits,feedCapacity:model.feedCapacity,feedType:model.feedType,counts:count,feed,active,products,residue,outputCapacity:model.outputCapacity,residueCapacity:model.residueCapacity,balance:total-model.feedUnits-arrivedUnits+dispatchedUnits,workBalanceJ:work-spentWork},events,externalReceipts,operatorReceipts,...(condition?{condition}:{}),batches,power,link,tool:{tip,engaged:contact,blankFront:front,blankLength:Math.max(0,workface.chamber.stopX-front),safe:safe()},hash:fingerprint({model:model.signature,time,counts:count,active,events,operatorReceipts,energy:power.energy,angle,...(condition?{condition}: {})})};
}
