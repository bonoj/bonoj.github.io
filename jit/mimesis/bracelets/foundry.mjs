// M0017 — orbital bracelet foundry. Domain state independent of rendering.
export const palette=[['Lime','#a8d529'],['Lavender','#bfa3e6'],['Orange','#ff9c22'],['Black','#292b34'],['Rose','#f99cae'],['Coral','#ff796b'],['Peach','#ffcfb3'],['Gold','#f8d52f'],['Lemon','#e6ef87'],['Mint','#a6dfcb'],['Teal','#13b6bc'],['Sky','#6ebee8'],['Blue','#3e80dc'],['Ice','#c1e4f2'],['White','#f7f4e9']];
export function createFoundry(seed=121){
 let time=0, next=0, shots=[], chains=[], events=[], tick=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const v=(x=0,y=0,z=0)=>[x,y,z], len=a=>Math.hypot(...a), sub=(a,b)=>a.map((x,i)=>x-b[i]);
 function makeChain(){let id=chains.length, phase=id*2.39996323;let c={id,phase,tilt:.28+(id%5)*.29,axis:id*1.11,radius:1.05+(id%4)*.55+Math.floor(id/4)*.16,speed:(id%2?-1:1)*(.27-.018*(id%4)),links:[],closed:false};chains.push(c);return c}
 function slot(c,i,t=time){let n=c.links.length, a=c.phase+t*c.speed+i*2*Math.PI/20, r=c.radius, x=r*Math.cos(a), y=r*Math.sin(a),z=y*Math.sin(c.tilt);y*=Math.cos(c.tilt);let ca=Math.cos(c.axis),sa=Math.sin(c.axis);return [x*ca-z*sa,y,x*sa+z*ca]}
 function choose(kind){let c=chains.find(c=>!c.closed);return c||makeChain()}
 function launch({kind='band',color=0,letter='A',position=[0,-3.7,5],direction=[0,3.7,-5],power=.65}={}){
 if(shots.length>=50||next>=600)return null;
 if(!['band','bead','letter'].includes(kind))throw Error('kind');let d=len(direction)||1, speed=4.8+Math.max(0,Math.min(1,power))*5.5;
 const shot={id:next++,kind,color:Math.max(0,Math.min(palette.length-1,color|0)),letter:String(letter).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,1)||'A',p:position.slice(),v:direction.map(x=>x/d*speed),age:0,spin:[rand()*4,rand()*4,rand()*4],state:'flight'};
 shots.push(shot);return shot}
 function capture(s){const c=choose(s.kind),i=c.links.length;s.state='linked';s.chain=c.id;s.index=i;s.from=s.p.slice();s.captured=time;c.links.push(s);if(c.links.length===20){c.closed=true;events.push({type:'closed',chain:c.id,time})}events.push({type:'capture',id:s.id,chain:c.id,index:i,time})}
 function step(dt){time+=dt;tick++;for(let i=shots.length-1;i>=0;i--){let s=shots[i];s.age+=dt;let r=len(s.p),a=16/(r*r+1.1);for(let k=0;k<3;k++){s.v[k]+=(-s.p[k]/Math.max(r,.001)*a-s.v[k]*.14)*dt;s.p[k]+=s.v[k]*dt}if(r<1.05||(s.age>1.6&&r<3.4)||s.age>6){capture(s);shots.splice(i,1)}}}
 function inspect(){let linked=chains.reduce((n,c)=>n+c.links.length,0);return {time,tick,launched:next,flying:shots.length,linked,bracelets:chains.filter(c=>c.closed).length,chains:chains.length,finite:shots.every(s=>s.p.every(Number.isFinite)),conserved:next===linked+shots.length}}
 function reset(){time=0;next=0;shots.length=0;chains.length=0;events.length=0;tick=0;seed=121}
 return {palette,shots,chains,events,launch,step,slot,inspect,reset,get time(){return time}};
}
