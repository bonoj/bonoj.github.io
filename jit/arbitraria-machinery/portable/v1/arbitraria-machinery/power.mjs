// MCH03 — bounded, fictional quasi-static drive/work accounting.
// No real motor controls, inertial dynamics, thermal model, or material production.
import {AssemblyError,driveState,evaluateCoordinates,fingerprint} from './mechanism.mjs';
const TAU=2*Math.PI,EPS=1e-10,require=(v,code,detail)=>{if(!v)throw new AssemblyError(code,detail);};
const bound=(v,min,max,key)=>{require(Number.isFinite(v)&&v>=min&&v<=max,'power-parameter',key);return v;};
const clone=x=>JSON.parse(JSON.stringify(x));
export const DEFAULT_SOURCE=Object.freeze({id:'driver',capacityJ:180,maxPowerW:40,maxTorqueNm:12,idlePowerW:2.5});
export const EDGE_EFFICIENCY=Object.freeze({coaxial:.99,mesh:.94});
// A single connected source and one terminal; non-unique transfer routes are
// deliberately out of scope until an actual allocation model exists.
export function compilePowerModel(assembly,linkage,{source=DEFAULT_SOURCE,load={kind:'rotary',magnitude:5}}={}){
 const src={id:source.id??'driver',capacityJ:bound(source.capacityJ,0,10000,'source capacity J'),maxPowerW:bound(source.maxPowerW,0,1000,'source power W'),maxTorqueNm:bound(source.maxTorqueNm,0,1000,'source torque Nm'),idlePowerW:bound(source.idlePowerW,.1,100,'idle W')};
 const drivers=assembly.components.filter(c=>c.type==='drive');require(drivers.length===1&&drivers[0].id===src.id,'power-source','one actual rotary driver required');
 const terminal=assembly.components.find(c=>c.type==='load'||c.type==='crank');require(terminal&&assembly.components.filter(c=>c.type==='load'||c.type==='crank').length===1,'power-terminal','one actual terminal required');
 require(['none','rotary','linear','linear-window'].includes(load.kind),'power-load','unknown load kind');const magnitude=load.kind==='none'?0:bound(load.magnitude,0,1000,'load magnitude');if(load.kind==='linear'||load.kind==='linear-window')require(terminal.type==='crank'&&linkage?.assembly===assembly.signature&&linkage.crank===terminal.id,'power-load','linear load requires actual qualified linkage');
 const d=assembly.kin.nodes[src.id],out=assembly.kin.nodes[terminal.id],connected=d.root===out.root;
 let path=[],ratio=null,offset=null,efficiency=null;
 if(!connected){const group=assembly.kin.groups.find(g=>g.root===d.root);require(group.ids.length===1,'power-topology','only isolated disconnected driver is qualified');}
 if(connected){
  // Find the unique source→terminal path and reject cyclic/branched moving power
  // groups rather than silently allocating their work twice.
  const group=assembly.kin.groups.find(g=>g.root===d.root),edges=assembly.transfers.filter(e=>group.ids.includes(e.a)&&group.ids.includes(e.b));
  require(edges.length===group.ids.length-1,'power-topology','cycles require explicit allocation model');
  const graph=Object.fromEntries(group.ids.map(id=>[id,[]]));for(const e of edges){graph[e.a].push({edge:e,to:e.b});graph[e.b].push({edge:e,to:e.a});}
  const stack=[{id:src.id,path:[],seen:[src.id]}];while(stack.length){const u=stack.pop();if(u.id===terminal.id){path=u.path;break;}for(const x of graph[u.id])if(!u.seen.includes(x.to))stack.push({id:x.to,path:[...u.path,x.edge.id],seen:[...u.seen,x.to]});}
  require(path.length===edges.length&&path.length>0,'power-topology','only serial source→terminal path is qualified');
  ratio=out.factor/d.factor;offset=out.offset-ratio*d.offset;
  efficiency=path.reduce((p,id)=>{const e=assembly.relations.find(x=>x.id===id),eta=EDGE_EFFICIENCY[e?.kind];require(Number.isFinite(eta)&&eta>0&&eta<=1,'power-efficiency','unqualified transfer '+id);return p*eta;},1);
 }
 const window=load.kind==='linear-window'?load.window:null;if(window)require(Array.isArray(window)&&window.length===2&&Number.isFinite(window[0])&&Number.isFinite(window[1])&&window[0]>=-linkage.radius&&window[1]<=linkage.radius&&window[0]<window[1],'power-window','invalid contact window');if(load.kind==='linear-window')require(window,'power-window','contact window required');
 const model={schema:1,assembly:assembly.signature,source:src,terminal:terminal.id,load:{kind:load.kind,magnitude,unit:load.kind.startsWith('linear')?'N':load.kind==='rotary'?'N·m':'none',...(window?{window:window.slice()}: {})},connected,ratio,offset,efficiency,path,linkage:linkage?{signature:linkage.signature,radius:linkage.radius,rodLength:linkage.rodLength}:null,authority:'bounded quasi-static fixture'};
 return {...model,signature:fingerprint(model)};
}
const angleWrap=a=>a-TAU*Math.floor(a/TAU);
export function sliderOffset(radius,L,theta){const sin=Math.sin(theta);return radius*Math.cos(theta)+Math.sqrt(L*L-radius*radius*sin*sin)-L;}
export function sliderDerivative(radius,L,theta){const s=Math.sin(theta),c=Math.cos(theta);return -radius*s-radius*radius*s*c/Math.sqrt(L*L-radius*radius*s*s);}
export function sliderTravelCoordinate(radius,L,theta){const turns=Math.floor(theta/TAU),a=angleWrap(theta),x=sliderOffset(radius,L,a);return 4*radius*turns+(a<=Math.PI?radius-x:3*radius+x);}
// Cumulative positive carriage travel within a fixed workface window, for either angular direction.
export function windowTravel(radius,L,window,a,b){const [low,high]=window,w=high-low;const c=t=>Math.max(low,Math.min(high,sliderOffset(radius,L,t)));const plus=t=>Math.floor(t/TAU)*w+(angleWrap(t)<=Math.PI?0:c(t)-low);const minus=t=>Math.floor(t/TAU)*w+(angleWrap(t)<=Math.PI?high-c(t):w);return Math.max(0,b>=a?plus(b)-plus(a):minus(a)-minus(b));}
function outputAngle(model,input){return input*model.ratio+model.offset;}
function delivered(model,angle,omega,duration){
 if(!model.connected||model.load.kind==='none'||duration===0||omega===0)return 0;
 const a=outputAngle(model,angle),b=outputAngle(model,angle+omega*duration),m=model.load.magnitude;
 if(model.load.kind==='rotary')return m*Math.abs(b-a);
 const {radius:r,rodLength:L}=model.linkage;if(model.load.kind==='linear-window')return m*windowTravel(r,L,model.load.window,a,b);return m*Math.abs(sliderTravelCoordinate(r,L,b)-sliderTravelCoordinate(r,L,a));
}
function rate(model,inputAngle,omega){
 if(!model.connected||model.load.kind==='none')return {outputPowerW:0,outputTorqueNm:0,reflectedTorqueNm:0,sourcePowerW:omega?model.source.idlePowerW:0,loadVelocity:0};
 const ω=omega*model.ratio,theta=outputAngle(model,inputAngle),v=model.load.kind.startsWith('linear')?sliderDerivative(model.linkage.radius,model.linkage.rodLength,theta)*ω:ω;
 const contact=model.load.kind!=='linear-window'||(v>0&&sliderOffset(model.linkage.radius,model.linkage.rodLength,theta)>=model.load.window[0]-EPS&&sliderOffset(model.linkage.radius,model.linkage.rodLength,theta)<=model.load.window[1]+EPS);
 const outputTorque=contact?(model.load.kind.startsWith('linear')?model.load.magnitude*Math.abs(sliderDerivative(model.linkage.radius,model.linkage.rodLength,theta)):model.load.magnitude):0;
 const workRate=contact?model.load.magnitude*Math.abs(v):0,reflected=outputTorque*Math.abs(model.ratio)/model.efficiency;
 return {outputPowerW:workRate,outputTorqueNm:outputTorque,reflectedTorqueNm:reflected,sourcePowerW:omega?workRate/model.efficiency+model.source.idlePowerW:0,loadVelocity:v||0};
}
function ceiling(model,omega){
 let torque=0;if(model.connected&&model.load.kind!=='none'){let outputTorque=model.load.magnitude;if(model.load.kind.startsWith('linear')){const {radius:r,rodLength:L}=model.linkage;outputTorque*=r+r*r/(2*Math.sqrt(L*L-r*r));}torque=outputTorque*Math.abs(model.ratio)/model.efficiency;}
 return {torqueNm:torque,powerW:torque*Math.abs(omega)+(omega?model.source.idlePowerW:0)};
}
function eligibility(model,command,remaining){
 const omega=(command.on?command.rpm:0)*TAU/60,b=ceiling(model,omega);
 let reason='driving';if(!command.on||Math.abs(omega)<EPS)reason='off';else if(remaining<=EPS)reason='depleted';else if(command.jam===true&&model.connected)reason='jammed';else if(b.torqueNm>model.source.maxTorqueNm+EPS)reason='torque-limit';else if(b.powerW>model.source.maxPowerW+EPS)reason='power-limit';else if(!model.connected)reason='driver-only: disconnected';else if(model.load.kind==='none'||model.load.magnitude===0)reason='no-load';
 const active=['driving','driver-only: disconnected','no-load'].includes(reason);
 return {reason,active,omega:active?omega:0,requestedOmega:omega,bound:b};
}
// Shared interval advance: one accepted motion/work/energy receipt. Process
// controllers split intervals at real admission/unload/completion events, not render ticks.
export function advancePowerInterval(model,{angle,remaining,command,duration}){
 require(Number.isFinite(angle)&&Number.isFinite(remaining)&&remaining>=0&&remaining<=model.source.capacityJ+EPS&&Number.isFinite(duration)&&duration>=0&&duration<=3600,'power-interval','invalid starting state or duration');
 const availability=eligibility(model,command,remaining),beginAngle=angle,beginEnergy=remaining;let accepted=0,spent=0,output=0,idleLossJ=0,transmissionLossJ=0;
 if(availability.active){
  const ω=availability.omega,cost=t=>{const w=delivered(model,angle,ω,t);return (model.connected?w/model.efficiency:0)+model.source.idlePowerW*t;};
  const full=cost(duration);accepted=duration;let depletes=false;
  if(full>remaining){let lo=0,hi=duration;for(let k=0;k<70;k++){const mid=(lo+hi)/2;if(cost(mid)<=remaining)lo=mid;else hi=mid;}accepted=lo;depletes=true;}
  output=delivered(model,angle,ω,accepted);spent=depletes?remaining:Math.min(remaining,cost(accepted));remaining=Math.max(0,remaining-spent);angle+=ω*accepted;idleLossJ=model.source.idlePowerW*accepted;transmissionLossJ=model.connected?output*(1/model.efficiency-1):0;
  if(remaining<=EPS)remaining=0;
 }
 return {command:{rpm:command.rpm,on:command.on,jam:!!command.jam},reason:availability.reason,acceptedSeconds:accepted,stalledSeconds:duration-accepted,startAngle:beginAngle,endAngle:angle,sourceBeforeJ:beginEnergy,sourceAfterJ:remaining,drawJ:spent,workJ:output,lossJ:spent-output,idleLossJ,transmissionLossJ,bound:availability.bound};
}
export function observePower(assembly,model,{time,angle,remaining,work,idleLoss,transmissionLoss,motionSeconds,depletionTime,segments,command}){
 require(model?.assembly===assembly.signature,'power-authority','assembly signature mismatch');const E0=model.source.capacityJ,active=eligibility(model,command,remaining),instant=rate(model,angle,active.omega),draw=E0-remaining,loss=draw-work;
 require(remaining>=0&&remaining<=E0+EPS&&work>=0&&loss>=-1e-8,'power-budget','negative or unbalanced energy');
 const energy={initialJ:E0,remainingJ:remaining,drawJ:draw,workJ:work,lossJ:Math.max(0,loss),idleLossJ:idleLoss,transmissionLossJ:transmissionLoss,lossResidualJ:Math.max(0,loss)-idleLoss-transmissionLoss,balanceErrorJ:E0-remaining-work-Math.max(0,loss)};
 const reason=active.reason,base=evaluateCoordinates(assembly,{time,drives:{[model.source.id]:{angle,omega:active.omega,on:active.active,reason}}});
 const state={...base,authority:'finite-power-fixture',energy,work:{deliveredJ:work,terminal:model.terminal,load:model.load},hash:fingerprint({kinematic:base.hash,model:model.signature,energy,reason})};
 return {schema:1,model:model.signature,time,authority:model.authority,energy,reason,active:active.active,connected:model.connected,ratio:model.ratio,efficiency:model.efficiency,path:model.path,load:model.load,source:model.source,driverAngle:angle,commandedRPM:command.rpm,actualRPM:state.state[model.source.id].rpm,terminalRPM:state.state[model.terminal].rpm,instant:{...instant,boundPowerW:active.bound.powerW,boundTorqueNm:active.bound.torqueNm},depletionTime,motionSeconds,segments,observation:state};
}
export function evaluatePower(assembly,model,{time=0,commands=[{at:0,rpm:36,on:true,jam:false}]}={}){
 require(model?.assembly===assembly.signature,'power-authority','assembly signature mismatch');driveState(commands,time);for(const c of commands)require(c.jam===undefined||typeof c.jam==='boolean','power-command','jam boolean');
 const E0=model.source.capacityJ;let remaining=E0,angle=0,work=0,idleLoss=0,transmissionLoss=0,motionSeconds=0,depletionTime=remaining===0?0:null;const segments=[];
 for(let i=0;i<commands.length&&commands[i].at<time;i++){
  const cmd=commands[i],end=Math.min(time,commands[i+1]?.at??time),duration=end-cmd.at;if(duration<=0)continue;
  const s=advancePowerInterval(model,{angle,remaining,command:cmd,duration});angle=s.endAngle;remaining=s.sourceAfterJ;work+=s.workJ;idleLoss+=s.idleLossJ;transmissionLoss+=s.transmissionLossJ;motionSeconds+=s.acceptedSeconds;
  if(remaining===0&&depletionTime===null)depletionTime=cmd.at+s.acceptedSeconds;
  segments.push({start:cmd.at,end,...s});
 }
 const command=commands.filter(c=>c.at<=time).at(-1);return observePower(assembly,model,{time,angle,remaining,work,idleLoss,transmissionLoss,motionSeconds,depletionTime,segments,command});
}
