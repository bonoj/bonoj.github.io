export function forest(seed=2401){
let s=seed>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296),tau=2*Math.PI;
const trees=[],particles=[],grid=new Map(),cell=2,limit=12000;
const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(let attempts=0;attempts<1600&&trees.length<37;attempts++){
 let x=(rnd()*2-1)*16,z=(rnd()*2-1)*14,h=2.4+rnd()*3.7,w=h*(.22+rnd()*.12);
 if(Math.hypot(x,z)<4.6+w||trees.some(t=>Math.hypot(t.x-x,t.z-z)<t.w+w+.6))continue;
 let t={x,z,h,w,leanX:(rnd()-.5)*.65,leanZ:(rnd()-.5)*.65,phase:rnd()*tau,tiers:7+Math.floor(rnd()*5),lobes:5+Math.floor(rnd()*3),shade:rnd(),rosettes:[]};
 for(let j=0;j<t.tiers;j++){let u=(j+.35)/t.tiers,y=h*u,r=w*Math.pow(1-u,.8),n=Math.max(3,Math.round(10*(1-u)+2));for(let k=0;k<n;k++){let a=t.phase+j*.81+k*tau/n+(rnd()-.5)*.2,rr=r*(.68+rnd()*.12),size=r*(.32+rnd()*.12)+.04;t.rosettes.push({x:x+Math.cos(a)*rr+t.leanX*u,y:y+(rnd()-.5)*h*.045,z:z+Math.sin(a)*rr+t.leanZ*u,r:size,height:h/t.tiers*(.9+rnd()*.45),phase:rnd()*tau});}}
 t.id=trees.length;t.burn=0;t.gone=false;trees.push(t);
 for(let ix=Math.floor((x-w-1)/cell);ix<=Math.floor((x+w+1)/cell);ix++)for(let iz=Math.floor((z-w-1)/cell);iz<=Math.floor((z+w+1)/cell);iz++){let k=ix+','+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t);}
}
let shots=0,hits=0,groundHits=0,retired=0;
function fire(yaw,pitch=.25,power=15,count=180){
 shots++;let dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=Math.cos(yaw)*Math.cos(pitch);
 let right=[Math.cos(yaw),0,-Math.sin(yaw)],up=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch)];
 for(let i=0;i<count;i++){if(particles.length>=limit){let j=particles.findIndex(p=>p.rest);if(j<0)break;particles.splice(j,1);retired++;}
 let a=rnd()*tau,r=Math.sqrt(rnd())*.19,ux=dx+r*(right[0]*Math.cos(a)+up[0]*Math.sin(a)),uy=dy+r*up[1]*Math.sin(a),uz=dz+r*(right[2]*Math.cos(a)+up[2]*Math.sin(a)),norm=Math.hypot(ux,uy,uz),v=power*(.75+rnd()*.45)/norm;
 particles.push({x:dx*1.5,y:1.25+dy*1.5,z:dz*1.5,vx:ux*v,vy:uy*v,vz:uz*v,r:.035+rnd()*.035,color:Math.floor(rnd()*7),kind:Math.floor(rnd()*3),a:rnd()*tau,b:rnd()*tau,rest:false,hits:0});}
}
function step(dt){
 stepFire(dt);
 for(const p of particles){if(p.rest)continue;p.vy-=9.81*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
 for(const t of grid.get(key(p.x,p.z))||[]){if(t.gone||p.y<0||p.y>t.h+.2)continue;
 // Compound ellipsoids match individual piped frosting lobes.
 for(const l of t.rosettes){let rx=l.r*1.23+p.r,ry=l.height*.62+p.r,rz=rx,dx=p.x-l.x,dy=p.y-l.y,dz=p.z-l.z;if(Math.abs(dx)>rx||Math.abs(dy)>ry||Math.abs(dz)>rz)continue;let q=Math.hypot(dx/rx,dy/ry,dz/rz);if(q>=1)continue;
 let nx=dx/(rx*rx),ny=dy/(ry*ry),nz=dz/(rz*rz),n=Math.hypot(nx,ny,nz);if(n<1e-8){nx=0;ny=1;nz=0;n=1;}nx/=n;ny/=n;nz/=n;
 let penetration=(1-q)*Math.min(rx,ry)+.006;p.x+=nx*penetration;p.y+=ny*penetration;p.z+=nz*penetration;
 let v=p.vx*nx+p.vy*ny+p.vz*nz;if(v<-.05){p.vx=(p.vx-1.55*v*nx)*.84;p.vy=(p.vy-1.55*v*ny)*.84;p.vz=(p.vz-1.55*v*nz)*.84;hits++;p.hits++;}
 }}
 if(p.y<p.r){p.y=p.r;if(p.vy<-.2){p.vy=-p.vy*.35;p.vx*=.65;p.vz*=.65;groundHits++;}else{p.vy=0;p.vx*=.84;p.vz*=.84;}if(Math.hypot(p.vx,p.vy,p.vz)<.16){p.rest=true;p.vx=p.vy=p.vz=0;}}
 if(Math.abs(p.x)>32||Math.abs(p.z)>32){p.x=Math.max(-32,Math.min(32,p.x));p.z=Math.max(-32,Math.min(32,p.z));p.vx*=.3;p.vz*=.3;}
 p.a+=dt*3;p.b+=dt*2;
 }}

const meteors=[],bits=[],bursts=[];let exploded=0,ignitions=0;
function meteor(yaw,pitch=.25,power=18){
 if(meteors.length>=24)return;
 let dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=Math.cos(yaw)*Math.cos(pitch);
 meteors.push({x:dx*1.5,y:1.25+dy*1.5,z:dz*1.5,vx:dx*power,vy:dy*power,vz:dz*power,life:8});
}
function ignite(t){if(t.gone||t.burn>0)return;t.burn=.001;ignitions++;}
function explode(t){if(t.gone)return;t.gone=true;t.burn=0;exploded++;bursts.push({x:t.x,y:t.h*.45,z:t.z,life:.65});
 for(const l of t.rosettes){let a=rnd()*tau,v=2+rnd()*7;
 bits.push({x:l.x,y:l.y,z:l.z,vx:Math.cos(a)*v,vy:2+rnd()*6,vz:Math.sin(a)*v,r:l.r,height:l.height,lobes:t.lobes,shade:t.shade,a:l.phase,b:0,heat:5+rnd()*5,source:t.id,rest:false});}
}
function touchTree(p,r,source=-1){for(const t of grid.get(key(p.x,p.z))||[]){if(t.gone||t.id===source||p.y<-.1||p.y>t.h+r)continue;for(const l of t.rosettes){if(Math.hypot((p.x-l.x)/(l.r*1.23+r),(p.y-l.y)/(l.height*.62+r),(p.z-l.z)/(l.r*1.23+r))<1)return t;}
 // Central frosting core.
 let u=Math.max(0,Math.min(1,p.y/t.h));if(Math.hypot(p.x-t.x-t.leanX*u,p.z-t.z-t.leanZ*u)<t.w*.68*(1-u)+r)return t;
 }return null;}
function stepFire(dt){
 for(let i=meteors.length-1;i>=0;i--){let p=meteors[i];p.life-=dt;p.vy-=9.81*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;let t=touchTree(p,.28);if(t){explode(t);meteors.splice(i,1);}else if(p.y<.15||p.life<=0){bursts.push({x:p.x,y:Math.max(.15,p.y),z:p.z,life:.4});meteors.splice(i,1);}}
 for(const t of trees){if(t.gone||!t.burn)continue;t.burn+=dt;if(t.burn>3.5+t.shade*2)explode(t);}
 for(const p of bits){p.heat=Math.max(0,p.heat-dt);if(!p.rest){p.vy-=9.81*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=dt*4;p.b+=dt*3;let t=touchTree(p,Math.min(.22,p.r),p.source);if(t&&p.heat>0){ignite(t);p.vx*=-.35;p.vz*=-.35;p.vy=Math.abs(p.vy)*.3;p.source=t.id;}if(p.y<p.r*.35){p.y=p.r*.35;p.vy=Math.abs(p.vy)*.25;p.vx*=.6;p.vz*=.6;if(Math.hypot(p.vx,p.vy,p.vz)<.2)p.rest=true;}}
 if(p.heat>0&&p.rest){let t=touchTree(p,.25,p.source);if(t)ignite(t);}}
 for(let i=bursts.length-1;i>=0;i--){bursts[i].life-=dt;if(bursts[i].life<=0)bursts.splice(i,1);}
}
 function reset(){meteors.length=0;bits.length=0;bursts.length=0;exploded=ignitions=0;for(const t of trees){t.burn=0;t.gone=false;}particles.length=0;shots=hits=groundHits=retired=0;s=(seed^0xabcdef)>>>0;}
 return {trees,particles,meteors,bits,bursts,meteor,fire,step,reset,fireStats:()=>({exploded,ignitions,burning:trees.filter(t=>t.burn>0&&!t.gone).length,fragments:bits.length}),stats:()=>({shots,hits,groundHits,retired,total:particles.length,settled:particles.filter(p=>p.rest).length})};
}
