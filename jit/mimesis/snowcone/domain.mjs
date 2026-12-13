export function makeDomain(seed=23){
let state=seed>>>0; const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
const flakes=[], ledges=[]; let shaking=0, snow=true, credit=0;const piles=new Map();
for(let j=0;j<9;j++){let y=.26+j*.31,r=.87*(1-j/10);for(let k=0;k<9;k++){let a=k*Math.PI*2/9+j*.83;ledges.push({x:Math.cos(a)*r*.77+.07*Math.sin(j),z:Math.sin(a)*r*.77,y:y+.14,r:r*.36+.035});}}
function surface(l,x,z){let dx=x-l.x,dz=z-l.z,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx),best=-Infinity;for(let j=6;j<=12;j++){let t=j/12,rad=l.r*Math.pow(Math.sin(Math.PI*(.12+.88*t)),.85)*(1+.24*Math.cos(a*6));if(r<=rad)best=Math.max(best,l.y-.30+t*.30+.035*Math.cos(a*3)*Math.sin(Math.PI*t));}return best;}
const plateY=(x,z)=>.13+.15*Math.pow(Math.min(1,Math.max(Math.abs(x),Math.abs(z))/2.35),8);
function groundHeight(x,z){let key=Math.floor(x/.16)+','+Math.floor(z/.16),n=piles.get(key)||0;piles.set(key,n+1);return plateY(x,z)+.015+Math.min(.32,n*.005)+rand()*.035;}
function add(x,z,y,mode='air'){if(flakes.length>=6500)return; flakes.push({x,y,z,vx:0,vy:0,vz:0,a:rand()*6.28,b:rand()*6.28,s:.035+rand()*.065,mode,ledge:-1});}
function release(dust=false){shaking=.8;for(const p of flakes)if(p.mode==='tree'&&(dust||rand()<.55)){let a=Math.atan2(p.z,p.x);p.mode='shed';p.vx=Math.cos(a)*(.35+rand()*.65);p.vz=Math.sin(a)*(.35+rand()*.65);p.vy=.3+rand()*.4;p.ledge=-1;}}
function step(dt){shaking=Math.max(0,shaking-dt);if(snow){credit+=dt*105;while(credit>=1){credit--;let a=rand()*6.283,r=Math.sqrt(rand())*1.65;add(Math.cos(a)*r,Math.sin(a)*r,3.7+rand()*.5);}}
for(const p of flakes){if(p.mode==='tree'||p.mode==='ground')continue;let old=p.y;p.vy=Math.max(-1.5,p.vy-dt*2.3);p.x+=dt*(p.vx+.09*Math.sin(p.a+p.y*4));p.z+=dt*(p.vz+.07*Math.cos(p.b+p.y*3));p.y+=dt*p.vy;
if(p.mode==='air'){let best=-1,height=-Infinity;for(let i=0;i<ledges.length;i++){let l=ledges[i];if(old<l.y-.32||p.y>l.y+.04||Math.hypot(p.x-l.x,p.z-l.z)>l.r*1.24)continue;let sy=surface(l,p.x,p.z);if(old>=sy&&p.y<=sy&&sy>height){best=i;height=sy;}}if(best>=0){p.y=height+.018;p.mode='tree';p.ledge=best;continue;}}
if(p.y<=plateY(p.x,p.z)){p.x=Math.max(-2.12,Math.min(2.12,p.x));p.z=Math.max(-2.12,Math.min(2.12,p.z));p.y=groundHeight(p.x,p.z);p.mode='ground';}
}}
function reset(){flakes.length=0;piles.clear();state=seed>>>0;credit=0;shaking=0;for(let i=0;i<480;i++){let a=rand()*6.28,r=.95+rand()*.8,x=Math.cos(a)*r,z=Math.sin(a)*r;add(x,z,groundHeight(x,z),'ground');}for(let i=0;i<150;i++){let l=ledges[Math.floor(rand()*ledges.length)],a=rand()*6.28,r=Math.sqrt(rand())*l.r*.48;add(l.x+Math.cos(a)*r,l.z+Math.sin(a)*r,surface(l,l.x+Math.cos(a)*r,l.z+Math.sin(a)*r)+.025,'tree');}}
reset();return {flakes,ledges,step,release,reset,plateY,get shaking(){return shaking},get snow(){return snow},set snow(v){snow=v},counts(){return flakes.reduce((a,p)=>(a[p.mode]=(a[p.mode]||0)+1,a),{})}};
}
