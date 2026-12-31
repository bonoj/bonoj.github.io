// L01A: deterministic causal time. Pure ESM; no render/frame clock in state.
export const QUANTA=120,seconds=q=>q/QUANTA,ticks=s=>Math.ceil(s*QUANTA-1e-10);
const req=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),integer=n=>Number.isSafeInteger(n)&&n>=0,cmp=(a,b)=>a.at-b.at||a.priority-b.priority||a.id.localeCompare(b.id,'en');
export function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
export function makeCalendar({daySeconds=600,startMinute=480,startDay=0}={}){req(Number.isFinite(daySeconds)&&daySeconds>0&&Number.isFinite(startMinute)&&startMinute>=0&&startMinute<1440&&Number.isSafeInteger(startDay),'invalid calendar calibration');const dayTicks=ticks(daySeconds),offset=Math.round(dayTicks*startMinute/1440);return {daySeconds,dayTicks,offset,startMinute,startDay,validUntil:dayTicks-offset};}
export function calendarAt(c,t){const q=c.offset+t,d=Math.floor(q/c.dayTicks),p=q/c.dayTicks-d;return {day:c.startDay+d,minute:p*1440,phase:p,solarDegree:p*360,dayBoundary:c.validUntil};}
export function createScheduler({initial,handlers,verify=()=>true,horizon,checkpoint=null}){
 req(integer(horizon)&&horizon>0&&handlers&&typeof verify==='function','scheduler configuration');let state=copy(checkpoint?.state??initial),now=checkpoint?.now??0,queue=copy(checkpoint?.queue??[]),history=copy(checkpoint?.history??[]),counter=checkpoint?.counter??0,seen=new Set(history.map(e=>e.id)),current=null,halted=checkpoint?.halted??null,blocked=checkpoint?.blocked??null;
 req(integer(now)&&now<=horizon&&integer(counter)&&new Set(queue.map(e=>e.id)).size===queue.length&&history.every((e,i)=>!i||cmp(history[i-1],e)<=0),'checkpoint temporal identity');
 function schedule(at,priority,kind,payload={},id=null){req(integer(at)&&at>=now&&at<=horizon&&Number.isSafeInteger(priority)&&Object.hasOwn(handlers,kind),'invalid event '+kind+' at '+at);const event={at,priority,kind,payload:copy(payload),id:id??'event:'+String(++counter).padStart(8,'0')+':'+kind};req(!seen.has(event.id)&&!queue.some(e=>e.id===event.id)&&current?.id!==event.id,'duplicate temporal event '+event.id);if(current&&at===current.at)req(cmp(current,event)<=0,'same-time causal priority regression '+kind);queue.push(event);queue.sort(cmp);return event.id;}
 function cancel(kind,actor){const before=queue.length;queue=queue.filter(e=>!(e.kind===kind&&e.payload.actor===actor));req(before-queue.length===1,'exact pending event cancellation '+kind+' '+actor);}
 function advanceTo(target,budget=256){req(integer(target)&&target>=now&&Number.isSafeInteger(budget)&&budget>0,'nonmonotonic requested time');target=Math.min(target,horizon);if(halted||blocked)return {now,target,behind:now<target,halted,blocked,handled:0};let handled=0;
 while(queue.length&&queue[0].at<=target&&handled<budget){const before={state:copy(state),queue:copy(queue),counter,now,halted,blocked};const e=queue.shift();now=e.at;current=e;try{const result=handlers[e.kind](state,e,{schedule,cancel,now,halt:reason=>{halted=reason;},suspend:reason=>{blocked=reason;},horizon});verify(state,now);history.push({...e,result:copy(result??null)});seen.add(e.id);handled++;}catch(err){state=before.state;queue=before.queue;counter=before.counter;now=before.now;halted=before.halted;blocked=before.blocked;current=null;throw err;}current=null;if(halted||blocked)break;}
 if(!halted&&!blocked&&(!queue.length||queue[0].at>target))now=target;
 return {now,target,behind:now<target,halted,blocked,handled};}
 function checkpointState(){return copy({schema:1,now,horizon,state,queue,history,counter,halted,blocked});}
 function read(){return copy(state);}
 function inspect(){return {now,horizon,halted,blocked,pending:queue.length,events:history.length,next:queue[0]?{at:queue[0].at,kind:queue[0].kind}:null};}
 verify(state,now);return {schedule,advanceTo,checkpoint:checkpointState,read,inspect,resume(){req(blocked,'no active causal gate');blocked=null;}};
}
// Piecewise wall-time transform. Preserve fractional requested quanta across
// speed switches; do not round/dt-clamp each render. A caller can explicitly
// rebase to committed time on pause, discarding only unrequested/science-free wall demand.
export function createWallClock({wall=0,world=0,rate=1}={}){
 let wallBase=wall,worldBase=world,scale=rate,last=wall;req(Number.isFinite(wall)&&integer(world)&&Number.isFinite(rate)&&rate>=0&&rate<=64,'wall clock init');
 const exact=w=>{req(Number.isFinite(w)&&w>=last,'wall monotonicity');last=w;return worldBase+(w-wallBase)*scale*QUANTA/1000;};
 function request(w){return Math.floor(exact(w)+1e-9);}
 function setRate(v,w){req(Number.isFinite(v)&&v>=0&&v<=64,'invalid time rate');worldBase=exact(w);wallBase=w;scale=v;return Math.floor(worldBase+1e-9);}
 function rebase(t,w,v=scale){req(integer(t)&&Number.isFinite(w)&&w>=last&&Number.isFinite(v)&&v>=0&&v<=64,'invalid rebase');worldBase=t;wallBase=last=w;scale=v;}
 return {request,setRate,rebase,get rate(){return scale;}};
}
// Integrate an acceleration/settling envelope over a path leg. Position and
// velocity are continuous at the ends; total nominal route time is preserved.
export function legPhase(elapsed,duration,ramp){const d=Math.max(1,duration),r=Math.min(ramp,d/2),t=Math.max(0,Math.min(d,elapsed));if(!r)return {progress:t/d,weight:t>0&&t<d?1:0};let area,weight;if(t<r){area=t*t/(2*r);weight=t/r;}else if(t<=d-r){area=t-r/2;weight=1;}else{area=d-r-(d-t)*(d-t)/(2*r);weight=(d-t)/r;}return {progress:Math.max(0,Math.min(1,area/(d-r))),weight:Math.max(0,Math.min(1,weight))};}
