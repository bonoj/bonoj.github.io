export const R=55,L=2*Math.PI*R,WIDTH=10,LAPS=3;
export const boosts=Array.from({length:12},(_,i)=>({s:12+i*L/12,lane:i%3===0?-2:i%3===1?2:0}));
export const ramps=Array.from({length:6},(_,i)=>({s:35+i*L/6}));
export const wrap=s=>((s%L)+L)%L;
export const gap=(a,b)=>wrap(a-b+L/2)-L/2;
export function height(s){let y=0;for(let r of ramps){let d=gap(s,r.s);if(d>=-5&&d<=0)y=Math.max(y,1.15*((d+5)/5)**2);else if(d>0&&d<7)y=Math.max(y,1.15*(1-d/7)**2)}return y}
export function point(s,lane=0){let a=s/R,r=R+lane;return {x:r*Math.sin(a),z:r*Math.cos(a),y:height(s),yaw:Math.PI/2+a}}
export function makeRace(){let time=0,finished=false;const racers=Array.from({length:8},(_,i)=>({id:i,s:-Math.floor(i/4)*3-2,lane:(i%4-1.5)*2.1,speed:0,boost:0,jump:0,vy:0,boosts:0,jumps:0,lastPad:-1,finish:null}));
 function step(dt,input=0,throttle=true){if(finished)return;time+=dt;for(let a of racers){let old=a.s;let desired=a.id===0?Math.max(-1,Math.min(1,input))*5.8:(Math.sin(time*.31+a.id*2.4)*2.5+(a.id%3-1)*1.1-a.lane)*1.7;a.lane=Math.max(-4.35,Math.min(4.35,a.lane+desired*dt));let base=a.id===0?26:22.2+a.id*.53;let target=(a.id||throttle)?base+(a.boost>0?13:0):0;a.speed+=Math.max(-25*dt,Math.min(22*dt,target-a.speed));a.boost=Math.max(0,a.boost-dt);a.s+=a.speed*dt;for(let i=0;i<boosts.length;i++){let p=boosts[i],d=gap(p.s,old);if(d>=0&&d<a.s-old&&Math.abs(a.lane-p.lane)<3.2){a.boost=2.1;a.speed=Math.min(41,a.speed+9);a.boosts++}}for(let p of ramps){let d=gap(p.s,old);if(d>=0&&d<a.s-old&&a.speed>8){a.jump=height(p.s);a.vy=5.4+a.speed*.065;a.jumps++}}if(a.jump>0||a.vy>0){a.jump+=a.vy*dt;a.vy-=17*dt;if(a.jump<=height(a.s)){a.jump=0;a.vy=0}}if(a.finish===null&&a.s>=L*LAPS)a.finish=time}
 if(racers[0].finish!==null)finished=true}
 return {racers,step,get time(){return time},get finished(){return finished},rank:()=>1+racers.slice(1).filter(a=>a.s>racers[0].s).length}}
