export function tracker(){
const slots=[];let rejected=0;
function reset(){slots.length=0;rejected=0;}
function update(raw,now,aspect=1){
 const dist=(a,b)=>Math.hypot((a.x-b.x)*aspect,a.y-b.y);
 const valid=p=>p&&Number.isFinite(p.x+p.y)&&(p.visibility??1)>=.65&&(p.presence??1)>=.6&&p.x>-.12&&p.x<1.12&&p.y>-.12&&p.y<1.12;
 const span=valid(raw[11])&&valid(raw[12])?Math.max(.08,dist(raw[11],raw[12])):.22;
 return Array.from({length:33},(_,i)=>{
 let p=raw[i],s=slots[i],wrist=i===15||i===16,good=valid(p);
 if(wrist){let elbow=raw[i===15?13:14],shoulder=raw[i===15?11:12];good=good&&valid(elbow)&&valid(shoulder)&&dist(p,elbow)<span*2.2;}
 if(!good){if(s){s.pending=null;s.valid=false;if(now-s.time>220)slots[i]=null;}return null;}
 if(!s){slots[i]={...p,time:now,valid:false,pending:{...p,time:now}};return null;}
 let dt=Math.max(.016,Math.min(.2,(now-s.time)/1000)),jump=dist(p,s),gate=Math.max(.065,span*.65)+dt*1.6;
 if(!s.valid||wrist&&jump>gate){if(!s.pending||now-s.pending.time>230||dist(p,s.pending)>Math.max(.065,span*.6)){s.pending={...p,time:now};s.valid=false;rejected++;return null;}
 s.x=p.x;s.y=p.y;s.z=p.z;s.time=now;s.valid=true;s.pending=null;return {...s};}
 let speed=jump/dt,cutoff=2.1+Math.min(7,speed*3),alpha=1-Math.exp(-2*Math.PI*cutoff*dt);
 s.x+=(p.x-s.x)*alpha;s.y+=(p.y-s.y)*alpha;s.z=p.z;s.visibility=p.visibility;s.presence=p.presence;s.time=now;s.pending=null;s.valid=true;return {...s};
 });
}
return {update,reset,get rejected(){return rejected}};
}
