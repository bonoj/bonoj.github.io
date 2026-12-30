// MCH04 — fictional admitted press workface, typed fixture lot custody, exact
// accepted mechanical work and event-based load/unload at safe retraction.
// No calibrated material physics or canonical inventory.
import {compileAssembly,driveState,AssemblyError,fingerprint} from './mechanism.mjs';
import {makeExtendedFixture,compileLinkage,evaluateLinkage} from './linkage.mjs';
import {compilePowerModel,advancePowerInterval,observePower,sliderOffset,DEFAULT_SOURCE} from './power.mjs';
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
export function compileProcess(assembly,linkage,workface,{source=DEFAULT_SOURCE,feedType='fibre',feedUnits=12,outputCapacity=9,residueCapacity=8,blocked=false}={}){
 require(workface?.assembly===assembly.signature&&workface.linkage===linkage.signature,'workface-authority','workface mismatch');
 require(['fibre','stone'].includes(feedType),'process-feed','unknown fixture ingredient');integer(feedUnits,0,24,'feed quanta');integer(outputCapacity,0,24,'output capacity');integer(residueCapacity,0,24,'residue capacity');require(typeof blocked==='boolean','process-parameter','blocked boolean');
 const idle=compilePowerModel(assembly,linkage,{source,load:{kind:'none'}}),engaged=compilePowerModel(assembly,linkage,{source,load:{kind:'linear-window',magnitude:RECIPE.forceN,window:workface.window}});
 const data={schema:1,assembly:assembly.signature,linkage:linkage.signature,workface:workface.signature,recipe:RECIPE,feedType,feedUnits,outputCapacity,residueCapacity,blocked,idle,engaged,source:idle.source,authority:'finite typed fixture custody'};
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
export function evaluateProcess(assembly,plan,workface,model,{time=0,commands=[{at:0,rpm:36,on:true,jam:false}]}={}){
 require(model.assembly===assembly.signature&&model.linkage===plan.signature&&model.workface===workface.signature,'process-authority','fixture identity mismatch');driveState(commands,time);
 for(const c of commands)require(c.jam===undefined||typeof c.jam==='boolean','power-command','jam boolean');
 const feed=Array.from({length:model.feedUnits},(_,i)=>({id:'feed:'+i,type:model.feedType})),products=[],residue=[],events=[],segments=[];let active=null,batches=0,angle=0,remaining=model.source.capacityJ,work=0,idleLoss=0,transmissionLoss=0,motionSeconds=0,depletionTime=remaining===0?0:null;
 const rec=model.recipe,shift=()=>allowedShift(model,plan,angle),safe=()=>shift()!==null&&shift()<=workface.safe+EPS;
 const waiting=()=>model.blocked?'workface closed':!model.idle.connected?'disconnected':model.feedType!==rec.inputType?'wrong feed type':feed.length<rec.input?'insufficient feed':products.length+rec.output>model.outputCapacity||residue.length+rec.residue>model.residueCapacity?'output capacity full':'awaiting safe retraction';
 function settle(t){
  if(model.blocked||!safe())return;
  if(active?.status==='awaiting-unload'){
   require(active.progressJ>=rec.requiredWorkJ-EPS,'process-work','unfunded output');const id=active.id;
   const out=Array.from({length:rec.output},(_,i)=>({id:id+':tile:'+i,type:rec.outputType,origin:active.inputs.map(x=>x.id)})),waste=Array.from({length:rec.residue},(_,i)=>({id:id+':trim:'+i,type:rec.residueType,origin:active.inputs.map(x=>x.id)}));
   products.push(...out);residue.push(...waste);events.push({type:'unload',at:t,lot:id,inputs:active.inputs.map(x=>x.id),outputs:out.map(x=>x.id),residue:waste.map(x=>x.id),workJ:active.progressJ,stroke:shift(),sourceRemainingJ:remaining});batches++;active=null;
  }
  if(!active&&waiting()==='awaiting safe retraction'){
   const inputs=feed.splice(0,rec.input);active={id:'batch:'+batches,status:'processing',inputs,progressJ:0,capacityReserved:{product:rec.output,residue:rec.residue}};
   events.push({type:'admit',at:t,lot:active.id,inputs:inputs.map(x=>x.id),stroke:shift(),sourceRemainingJ:remaining});
  }
 }
 function apply(s,start,end,kind){angle=s.endAngle;remaining=s.sourceAfterJ;work+=s.workJ;idleLoss+=s.idleLossJ;transmissionLoss+=s.transmissionLossJ;motionSeconds+=s.acceptedSeconds;if(remaining===0&&depletionTime===null)depletionTime=start+s.acceptedSeconds;segments.push({start,end,kind,lot:active?.id??null,...s});}
 let guard=0;
 for(let i=0;i<commands.length&&commands[i].at<time;i++){
  const original=commands[i],cmd=model.blocked?{...original,on:false}:original,end=Math.min(time,commands[i+1]?.at??time);let t=original.at;
  while(t<end-EPS){require(++guard<10000,'process-loop','too many event transitions');settle(t);const duration=end-t;
   if(active?.status==='processing'){
    const full=advancePowerInterval(model.engaged,{angle,remaining,command:cmd,duration}),needed=rec.requiredWorkJ-active.progressJ;
    if(full.workJ>=needed&&needed>EPS){
     let lo=0,hi=duration;for(let k=0;k<64;k++){const mid=(lo+hi)/2,v=advancePowerInterval(model.engaged,{angle,remaining,command:cmd,duration:mid});if(v.workJ<needed)lo=mid;else hi=mid;}
     require(hi>0,'process-loop','zero-duration completion');const accepted=advancePowerInterval(model.engaged,{angle,remaining,command:cmd,duration:hi});apply(accepted,t,t+hi,'workface');active.progressJ+=accepted.workJ;require(active.progressJ>=rec.requiredWorkJ-EPS,'process-work','completion undershoot');active.status='awaiting-unload';events.push({type:'work-complete',at:t+hi,lot:active.id,workJ:active.progressJ,stroke:shift(),sourceRemainingJ:remaining});t+=hi;
    }else {apply(full,t,end,'workface');active.progressJ+=full.workJ;if(active.progressJ>=rec.requiredWorkJ-EPS){active.status='awaiting-unload';events.push({type:'work-complete',at:end,lot:active.id,workJ:active.progressJ,stroke:shift(),sourceRemainingJ:remaining});}t=end;}
   }else{
    const canLoad=active?.status==='awaiting-unload'||waiting()==='awaiting safe retraction';
    const full=advancePowerInterval(model.idle,{angle,remaining,command:cmd,duration});
    const next=canLoad?timeToSafe(model,plan,workface,angle,cmd.rpm):Infinity;
    if(next>EPS&&next<duration-EPS&&next<=full.acceptedSeconds+EPS){
     const step=advancePowerInterval(model.idle,{angle,remaining,command:cmd,duration:next});apply(step,t,t+next,'retract');t+=next;
    }else{apply(full,t,end,active?'retract':'idle');t=end;}
   }
  }
  settle(end);
 }
 settle(time);
 const current=commands.filter(c=>c.at<=time).at(-1),command=model.blocked?{...current,on:false}:current,power=observePower(assembly,active?.status==='processing'?model.engaged:model.idle,{time,angle,remaining,work,idleLoss,transmissionLoss,motionSeconds,depletionTime,segments,command}),link=evaluateLinkage(plan,power.observation);
 const count={feed:feed.length,workface:active?.inputs.length??0,product:products.length,residue:residue.length},total=count.feed+count.workface+count.product+count.residue,spentWork=batches*rec.requiredWorkJ+(active?.progressJ??0);
 require(total===model.feedUnits&&products.length<=model.outputCapacity&&residue.length<=model.residueCapacity,'process-custody','material invariant violated');require(Math.abs(spentWork-work)<1e-7,'process-work','unallocated productive work');
 const tip=[link.carriage[0]+workface.tool.extension,link.carriage[1],link.carriage[2]],contact=!!active&&active.status==='processing'&&link.stroke>=workface.window[0]-EPS&&link.stroke<=workface.window[1]+EPS&&link.velocity>0,front=Math.max(workface.chamber.contactX,tip[0]);
 require(tip[0]<=workface.chamber.stopX-.08+EPS,'workface-tool','ram intersects stop');
 const status=model.blocked?'workface closed':active?active.status:waiting();
 return {schema:1,model:model.signature,time,authority:model.authority,workface:workface.signature,recipe:rec,status,stock:{initial:model.feedUnits,feedType:model.feedType,counts:count,feed,active,products,residue,outputCapacity:model.outputCapacity,residueCapacity:model.residueCapacity,balance:total-model.feedUnits,workBalanceJ:work-spentWork},events,batches,power,link,tool:{tip,engaged:contact,blankFront:front,blankLength:Math.max(0,workface.chamber.stopX-front),safe:safe()},hash:fingerprint({model:model.signature,time,counts:count,active,events,energy:power.energy,angle})};
}
