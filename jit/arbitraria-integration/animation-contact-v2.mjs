import {sampleAcceptedRoute} from './situated-contact-motion-turn-v2.mjs';
// ANIM01/02 shared, deterministic contact planner. The host supplies a causal root/path;
// character rigs consume contact targets, never translate independently.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>x*x*(3-2*x),TAU=2*Math.PI;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,v)=>a.map(x=>x*v),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u),angle=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
export const ANIMATION_PROFILES=Object.freeze({human:Object.freeze({stride:.94,lift:.13,groups:2,swingSteps:1}),herbivore:Object.freeze({stride:.60,lift:.11,groups:4,swingSteps:1.65}),trophic:Object.freeze({stride:.53,lift:.095,groups:4,swingSteps:1.65})});
export const CONTACT_PIPELINE='contact-pipeline-v2';
export function circuitPoint({origin,radius,heading,direction},distance){const t=direction*distance/radius,forward=Math.sin(t)*radius*direction,side=(1-Math.cos(t))*radius*direction;return {position:[origin[0]+Math.sin(heading)*forward+Math.cos(heading)*side,origin[1],origin[2]+Math.cos(heading)*forward-Math.sin(heading)*side],heading:heading+t};}
export function localCircuit({origin,heading,seed,start,end,tick}){
 const period=120*(18+seed%7),radius=.44+(seed%5)*.035,direction=seed%2?1:-1,count=Math.max(1,Math.floor((end-start)/period)),length=TAU*radius*count,elapsed=clamp((tick-start)/120,0,(end-start)/120),duration=(end-start)/120,ramp=Math.min(1.25,duration/3),speed=length/(duration-ramp);
 const integral=elapsed<ramp?elapsed*elapsed/(2*ramp):elapsed>duration-ramp?duration-ramp-(duration-elapsed)**2/(2*ramp):elapsed-ramp/2;
 const metres=clamp(integral*speed,0,length),velocity=speed*Math.min(1,elapsed/ramp,(duration-elapsed)/ramp),circuit={origin:[...origin],radius,heading,direction,length};return {...circuitPoint(circuit,metres),metres,speed:velocity,weight:velocity>0?1:0,circuit};
}
// The mapped representative path uses the real route, including lateral packing
// changes. Its own metric, not the cohort's center distance, drives its feet.
const turnCache=new Map();
export function contactPath(q,{fromOffset=[0,0],toOffset=fromOffset,scale=1,origin=null,tick=null}={}){
 if(q.authority==='local'&&q.behavior?.circuit){const c=q.behavior.circuit;return {id:q.behavior.id,length:c.length,distance:q.metres,scale,sample:d=>circuitPoint(c,clamp(d,0,c.length))};}
 if(q.authority==='travel'&&q.route?.legs.some(l=>l.turnTicks>0)&&tick!==null){const r=q.route,key=[r.id,...fromOffset,...toOffset,scale].join('|');let m=turnCache.get(key);if(!m){const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),mapped=t=>{const a=sampleAcceptedRoute(r,t),u=a.metres/r.length;return {...a,position:[a.position[0]+fromOffset[0]*(1-u)+toOffset[0]*u,a.position[1],a.position[2]+fromOffset[1]*(1-u)+toOffset[1]*u]};},ts=[],points=[],cum=[0];for(let t=r.depart;t<r.arrival;t+=6){ts.push(t);points.push(mapped(t));}ts.push(r.arrival);points.push(mapped(r.arrival));for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];cum.push(cum.at(-1)+Math.hypot(b.position[0]-a.position[0],b.position[2]-a.position[2])+.42*scale*Math.abs(delta(a.heading,b.heading)));}m={ts,points,cum};turnCache.set(key,m);if(turnCache.size>256)turnCache.delete(turnCache.keys().next().value);}
 const {ts,points,cum}=m,L=cum.at(-1),idx=(arr,v)=>{let a=0,b=arr.length-1;while(a+1<b){const m=(a+b)>>1;if(arr[m]<=v)a=m;else b=m;}return a;},t=clamp(tick,r.depart,r.arrival),ti=idx(ts,t),u=(t-ts[ti])/(ts[ti+1]-ts[ti]),distance=cum[ti]+(cum[ti+1]-cum[ti])*u;return {id:r.id,length:L,distance,scale,sample(d){const i=idx(cum,clamp(d,0,L)),f=clamp((d-cum[i])/Math.max(1e-12,cum[i+1]-cum[i]),0,1),a=points[i],b=points[i+1];return {position:mix(a.position,b.position,f),heading:angle(a.heading,b.heading,f)};}};}
 if(q.authority==='travel'&&q.route?.length>0){const r=q.route,pts=r.points.map((p,i)=>{const d=i===0?0:r.legs[i-1].metresBefore+r.legs[i-1].length,u=d/r.length;return [p[0]+fromOffset[0]*(1-u)+toOffset[0]*u,p[1],p[2]+fromOffset[1]*(1-u)+toOffset[1]*u];}),cum=[0],head=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];cum.push(cum.at(-1)+Math.hypot(b[0]-a[0],b[2]-a[2]));head.push(Math.atan2(b[0]-a[0],b[2]-a[2]));}
 const length=cum.at(-1);if(length<1e-7)return contactPath({...q,authority:'workface'},{origin,scale});
 const j=Math.min(r.legs.length-1,Math.max(0,q.segment??0)),leg=r.legs[j],u=clamp((q.metres-leg.metresBefore)/leg.length,0,1),distance=cum[j]+(cum[j+1]-cum[j])*u;
 return {id:r.id,length,distance,scale,sample(d){d=clamp(d,0,length);let i=0;while(i<cum.length-2&&d>cum[i+1])i++;const span=cum[i+1]-cum[i],f=span>1e-9?(d-cum[i])/span:0,p=mix(pts[i],pts[i+1],f),h=head[i],before=i===0?r.priorHeading:head[i-1],after=i===head.length-1?r.finalHeading:head[i+1],window=Math.min(.28,span*.35);return {position:p,heading:i===0&&window>0&&d-cum[i]<window?angle(before,h,smooth((d-cum[i])/window)):window>0&&cum[i+1]-d<window?angle(h,after,smooth(1-(cum[i+1]-d)/window)):h};}};
 }
 const p=origin??q.position;return {id:'rest',length:0,distance:0,scale,sample:()=>({position:p,heading:q.heading})};
}
function anchor(path,d,side,fore){const q=path.sample(d),h=q.heading;return {position:[q.position[0]+Math.cos(h)*side+Math.sin(h)*fore,q.position[1],q.position[2]-Math.sin(h)*side+Math.cos(h)*fore],heading:h};}
// Explicit alternating footfall sequence. A stance's target is a fixed
// world-space point, keyed by its touchdown, until the next swing begins.
export function planContacts({path,profile,feet}){
 const n=profile.groups,k=path.scale??1,L=path.length,d=clamp(path.distance,0,L),count=L>1e-7?Math.max(n,Math.ceil(L/(profile.stride*k/n)/n)*n):0,step=count?L/count:0,phase=count?d/step:0,duty=profile.swingSteps??1;
 const contacts={};for(const f of feet){const g=f.group,j=count?Math.min(count-1,g+n*Math.floor((phase-g)/n)):-n,begin=j*step,finish=Math.min(L,(j+duty)*step),swing=count>0&&j>=0&&d>0&&d<L&&d>=begin&&d<finish,u=swing?clamp((d-begin)/(finish-begin),0,1):0,land=i=>i<0?0:i>=count-n?L:n===4&&i<n?Math.min(L,(i+duty)*step):Math.min(L,(i+(n+duty)/2)*step),prior=swing?j-n:j,from=anchor(path,count?land(prior):0,f.side,f.fore),dest=swing?anchor(path,land(j),f.side,f.fore):from,t=swing?smooth(u):0,lift=swing?profile.lift*k*Math.sin(Math.PI*u):0;
 // At the exact beginning/end all support feet meet the stationary pose.
 const endpoint=d<=0||d>=L,at=endpoint?anchor(path,d,f.side,f.fore):null,point=at??{position:mix(from.position,dest.position,t),heading:angle(from.heading,dest.heading,t)};
 contacts[f.id]={...point,lift,stance:!swing||endpoint,contactId:path.id+':'+f.id+':'+(endpoint?(d>=L?'end':'start'):prior),phase:swing?u:0};}
 return {pipeline:CONTACT_PIPELINE,contacts,distance:d,length:L,stride:count?step*n:profile.stride*k,phase:count?(d/(step*n))%1:0,moving:count>0&&d>0&&d<L};
}
// ACT02's terrain sole sampling, now driven by persistent world contacts.
export function humanFootGoals(frame,root,heading,elevation,rig){const out={},local=v=>[Math.cos(heading)*v[0]-Math.sin(heading)*v[2],v[1],Math.sin(heading)*v[0]+Math.cos(heading)*v[2]];
 for(const [id,f] of Object.entries(frame.contacts)){const [x,,z]=f.position,y=elevation(x,z),d=.25,up=norm([-(elevation(x+d,z)-elevation(x-d,z))/(2*d),1,-(elevation(x,z+d)-elevation(x,z-d))/(2*d)]),forward0=[Math.sin(f.heading),0,Math.cos(f.heading)],forward=norm(sub(forward0,mul(up,dot(forward0,up)))),right=norm(cross(up,forward));let clearance=0;for(const a of [-.0675,.0675])for(const b of [-.1175,.1175]){const p=add([x,y,z],add(mul(right,a),mul(forward,b)));clearance=Math.max(clearance,elevation(p[0],p[2])-p[1]);}
 const center=[x,y+clearance+f.lift,z],ankle=add(center,sub(mul(up,rig.ankle),mul(forward,.066)));out[id]={target:local(sub(ankle,root)),stance:f.stance,phase:f.phase,lift:f.lift,axes:{right:local(right),up:local(up),forward:local(forward)},supportWorld:center,ankleWorld:ankle,worldAxes:{right,up,forward},terrainClearance:clearance,contactId:f.contactId};}return out;}
