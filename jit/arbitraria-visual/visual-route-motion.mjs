// ACT02: actual route sampling is unmodified. Smooth facing and pacing are
// renderer-side projections of the out/back path, never a new route authority.
import {HUMAN_RIG,gaitSample,evaluateActorPose} from './visual-actor.mjs?v=act02';
export function makeRoute({id,from,to,points}){
 if(!id||points.length<2)return null;const cumulative=[0];
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];cumulative.push(cumulative.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));}
 const length=cumulative.at(-1);return length>0?{id:String(id),from,to,points,cumulative,length}:null;
}
export function sampleRoute(route,cycle){
 const phase=((cycle%2)+2)%2,forward=phase<=1,s=route.length*(forward?phase:2-phase);
 let i=1;while(i<route.cumulative.length-1&&route.cumulative[i]<s)i++;
 const a=route.points[i-1],b=route.points[i],span=route.cumulative[i]-route.cumulative[i-1],u=span?clamp((s-route.cumulative[i-1])/span,0,1):0;
 const position=a.map((v,k)=>v+(b[k]-v)*u),heading=Math.atan2(b[0]-a[0],b[2]-a[2])+(forward?0:Math.PI);
 return {position,heading,metres:s,segment:i-1,phase,forward};
}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=(v,m)=>((v%m)+m)%m,smooth=x=>x*x*(3-2*x),TAU=2*Math.PI;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function angleDelta(from,to){const d=Math.atan2(Math.sin(to-from),Math.cos(to-from));return Math.abs(Math.abs(d)-Math.PI)<1e-8?Math.PI:d;}
const angleLerp=(a,b,t)=>a+angleDelta(a,b)*t,cache=new WeakMap();
function segmentAt(segments,s){let lo=0,hi=segments.length-1;while(lo<hi){const m=(lo+hi)>>1;if(s>=segments[m].end)lo=m+1;else hi=m;}return lo;}
function buildMotion(route){
 const L=route.length,total=2*L,segments=[];for(let i=1;i<route.points.length;i++){const a=route.points[i-1],b=route.points[i],start=route.cumulative[i-1],end=route.cumulative[i];if(end-start<1e-8)continue;segments.push({start,end,heading:Math.atan2(b[0]-a[0],b[2]-a[2])});}
 const outbound=[...segments];for(let i=outbound.length-1;i>=0;i--){const p=outbound[i];segments.push({start:total-p.end,end:total-p.start,heading:p.heading+Math.PI});}
 const events=segments.map((cur,i)=>{const prev=segments[(i+segments.length-1)%segments.length],delta=angleDelta(prev.heading,cur.heading),window=Math.min(.85,.45*(prev.end-prev.start),.45*(cur.end-cur.start));return {at:cur.start,from:prev.heading,to:cur.heading,delta,window};});
 function facing(distance){const s=wrap(distance,total),i=segmentAt(segments,s),seg=segments[i],before=events[i],after=events[(i+1)%segments.length],from=s-seg.start,to=seg.end-s;let event=null,progress=0,weight=0,heading=seg.heading;if(before.window>0&&from<=before.window){event=before;progress=.5+.5*from/before.window;weight=1-smooth(from/before.window);}else if(after.window>0&&to<=after.window){event=after;progress=.5-.5*to/after.window;weight=1-smooth(to/after.window);}if(event)heading=angleLerp(event.from,event.to,smooth(clamp(progress,0,1)));const speedScale=event?1-.80*(Math.abs(event.delta)/Math.PI)*weight:1;return {heading:Math.atan2(Math.sin(heading),Math.cos(heading)),turnWeight:weight,turnDelta:event?.delta??0,progress,speedScale};}
 const offset=Math.min(.22*L,6.5),speed=s=>3*Math.min(facing(s).speedScale,facing(s+offset).speedScale);
 // A deterministic distance<->time map (not frame-wise Euler integration).
 // Lead and companion share a pace chosen to slow both near real turns.
 const n=Math.min(120000,Math.max(8,Math.ceil(total/.12))),ds=total/n,times=new Float64Array(n+1);let previous=speed(0),minSpeed=previous;for(let i=1;i<=n;i++){const v=speed(i*ds);times[i]=times[i-1]+ds*.5*(1/previous+1/v);previous=v;minSpeed=Math.min(minSpeed,v);}
 const period=times[n];function timeAt(s){s=wrap(s,total);const f=s/ds,j=Math.min(n-1,Math.floor(f));return times[j]+(times[j+1]-times[j])*(f-j);}
 function distanceAt(t){t=wrap(t,period);let lo=0,hi=n;while(lo+1<hi){const m=(lo+hi)>>1;if(times[m]<=t)lo=m;else hi=m;}return ds*(lo+(t-times[lo])/(times[lo+1]-times[lo]));}
 return {L,total,events,facing,speed,timeAt,distanceAt,period,minSpeed,samples:n};
}
export function routeMotion(route){let m=cache.get(route);if(!m){m=buildMotion(route);cache.set(route,m);}return m;}
export function advanceActorCycle(route,cycle,seconds,mode='terrain'){if(!route||!(route.length>0))return cycle;if(mode!=='terrain')return wrap(cycle+Math.max(0,seconds)*3/route.length,2);const m=routeMotion(route);return m.distanceAt(m.timeAt(cycle*route.length)+Math.max(0,seconds))/route.length;}
const localVector=(v,h)=>[Math.cos(h)*v[0]-Math.sin(h)*v[2],v[1],Math.sin(h)*v[0]+Math.cos(h)*v[2]];
const sampleHeight=(e,x,z,fallback)=>{const y=e(x,z);return Number.isFinite(y)?y:fallback;};
const soleHalfWidth=.0675,soleHalfLength=.1175,soleForward=.066,ankleHeight=.08;
function support(e,x,z,heading,fallback,lift=0){
 const y=sampleHeight(e,x,z,fallback),d=.25,sx=(sampleHeight(e,x+d,z,y)-sampleHeight(e,x-d,z,y))/(2*d),sz=(sampleHeight(e,x,z+d,y)-sampleHeight(e,x,z-d,y))/(2*d),up=norm([-sx,1,-sz]),horizontal=[Math.sin(heading),0,Math.cos(heading)],forward=norm(sub(horizontal,mul(up,dot(horizontal,up)))),right=norm(cross(up,forward));
 const center=[x,y,z];let clearance=0;for(const a of [-1,1])for(const b of [-1,1]){const p=add(center,add(mul(right,a*soleHalfWidth),mul(forward,b*soleHalfLength)));clearance=Math.max(clearance,sampleHeight(e,p[0],p[2],y)-p[1]);}
 center[1]+=clearance+lift;const ankle=add(center,sub(mul(up,ankleHeight),mul(forward,soleForward)));return {center,ankle,axes:{right,up,forward},clearance,lift,heading};
}
function footfall(route,m,distance,side,elevation,rig){
 const s=sampleRoute(route,distance/route.length),h=m.facing(distance).heading,x=s.position[0]+side*rig.hipX*Math.cos(h),z=s.position[2]-side*rig.hipX*Math.sin(h);
 return {x,z,heading:h,fallback:s.position[1]};
}
export function evaluateTerrainMotion({route,cycle,motion='gait',elevation,rig=HUMAN_RIG}){
 const sample=sampleRoute(route,cycle),m=routeMotion(route),travel=wrap(cycle*route.length,m.total),turn=m.facing(travel),heading=turn.heading,root=[sample.position[0],sampleHeight(elevation,sample.position[0],sample.position[2],sample.position[1]),sample.position[2]],gait=gaitSample(route.length,cycle,rig.preferredStride),idle=motion==='idle',feet={};
 for(const [name,side]of [['left',-1],['right',1]]){
  let p=idle?0:wrap(gait.phase+(side===1?.5:0),1),stance=idle||p<rig.stance,lift=0,goal;
  if(idle){goal={x:root[0]+side*rig.hipX*Math.cos(heading),z:root[2]-side*rig.hipX*Math.sin(heading),heading,fallback:root[1]};}
  else{const start=travel-p*gait.stride,at=start+rig.stance*gait.stride/2,a=footfall(route,m,at,side,elevation,rig);if(stance)goal=a;else{const q=clamp((p-rig.stance)/(1-rig.stance),0,1),u=smooth(q),b=footfall(route,m,at+gait.stride,side,elevation,rig);goal={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,heading:angleLerp(a.heading,b.heading,u),fallback:a.fallback+(b.fallback-a.fallback)*u};lift=rig.stepLift*Math.sin(Math.PI*q);}}
  const g=support(elevation,goal.x,goal.z,goal.heading,goal.fallback,lift);
  feet[name]={target:localVector(sub(g.ankle,root),heading),stance,phase:p,lift,axes:Object.fromEntries(Object.entries(g.axes).map(([k,v])=>[k,localVector(v,heading)])),supportWorld:g.center,ankleWorld:g.ankle,worldAxes:g.axes,terrainClearance:g.clearance};
 }
 const pose=evaluateActorPose({routeLength:route.length,cycle,motion,rig,footGoals:feet});return {sample,root,heading,turn,pace:m.speed(travel),pose,feet};
}
export function footContactReceipt(result,elevation){
 const out={};for(const name of ['left','right']){const f=result.feet[name],end=result.pose.legs[name].end,localRoot=result.root,h=result.heading,ankle=add(localRoot,[Math.cos(h)*end[0]+Math.sin(h)*end[2],end[1],-Math.sin(h)*end[0]+Math.cos(h)*end[2]]),axes=f.worldAxes,center=add(ankle,sub(mul(axes.forward,soleForward),mul(axes.up,ankleHeight)));
 let maxPenetration=0;for(const a of [-1,1])for(const b of [-1,1]){const p=add(center,add(mul(axes.right,a*soleHalfWidth),mul(axes.forward,b*soleHalfLength)));maxPenetration=Math.max(maxPenetration,sampleHeight(elevation,p[0],p[2],p[1])-p[1]);}
 out[name]={stance:f.stance,center,expected:f.supportWorld,error:Math.hypot(...sub(center,f.supportWorld)),maxPenetration,centerGap:center[1]-sampleHeight(elevation,center[0],center[2],center[1]),clearance:f.terrainClearance};}
 return out;
}
