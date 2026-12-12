import * as T from 'three';
import {makeExplorer} from '../explorer.mjs?v=M0002';
// Navigation uses a conservative circular envelope enclosing the entire rig + cart.
export function makeTableNavigation(obstacles,{radius=.072,cell=.025}={}){
 const x0=-1.325+radius,x1=1.325-radius,z0=-.31+radius,z1=.81-radius;
 const nx=Math.floor((x1-x0)/cell)+1,nz=Math.floor((z1-z0)/cell)+1,N=nx*nz;
 const pos=i=>({x:x0+(i%nx)*cell,z:z0+Math.floor(i/nx)*cell});
 function free(x,z){return x>=x0-1e-9&&x<=x1+1e-9&&z>=z0-1e-9&&z<=z1+1e-9&&!obstacles.some(o=>{let dx=Math.max(o.minX-x,0,x-o.maxX),dz=Math.max(o.minZ-z,0,z-o.maxZ);return dx*dx+dz*dz<radius*radius})}
 function segment(a,b){let n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/(.005)));for(let j=0;j<=n;j++){let t=j/n;if(!free(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false}return true}
 const open=new Uint8Array(N);for(let i=0;i<N;i++){let p=pos(i);open[i]=+free(p.x,p.z)}
 function nearest(p,reach=Infinity){let best=-1,d=reach*reach;for(let i=0;i<N;i++){if(!open[i])continue;let q=pos(i),dd=(q.x-p.x)**2+(q.z-p.z)**2;if(dd<d){best=i;d=dd}}return best}
 const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
 function flood(start){let prev=new Int32Array(N).fill(-1),queue=new Int32Array(N),head=0,tail=0;let i=nearest(start);if(i<0)return {prev,queue,tail};prev[i]=i;queue[tail++]=i;while(head<tail){let a=queue[head++],x=a%nx,z=Math.floor(a/nx);for(let [dx,dz] of dirs){let u=x+dx,v=z+dz;if(u<0||u>=nx||v<0||v>=nz)continue;let b=v*nx+u;if(!open[b]||prev[b]>=0||dx&&dz&&(!open[z*nx+u]||!open[v*nx+x]))continue;prev[b]=a;queue[tail++]=b}}return {prev,queue,tail}}
 function approach(f,target,reach){let best=-1,dist=reach*reach;for(let k=0;k<f.tail;k++){let i=f.queue[k],p=pos(i),d=(p.x-target.x)**2+(p.z-target.z)**2;if(d<dist){dist=d;best=i}}return best}
 function path(f,i,start){if(i<0)return [];let out=[];for(let j=i;;j=f.prev[j]){out.push(pos(j));if(f.prev[j]===j)break}out.reverse();let result=[],a=start;while(out.length){let j=out.length-1;while(j>0&&!segment(a,out[j]))j--;if(!segment(a,out[j]))return [];a=out[j];result.push(a);out.splice(0,j+1)}return result}
 return {free,segment,nearest,flood,approach,path,pos,radius};
}
export function createTableExplorer(room,dinner){
 const explorer=makeExplorer(),root=explorer.root;room.root.add(root);explorer.consoleRoot.visible=false;const scale=.014;root.scale.setScalar(scale);root.name='Tabletop explorer and treasure cart';root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const obstacles=[];room.root.updateMatrixWorld(true);for(let g of room.decorations.children){const b=new T.Box3().setFromObject(g);obstacles.push({minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z})}
 for(let p of dinner.plates)obstacles.push({minX:p.x-.137,maxX:p.x+.137,minZ:p.z-.137,maxZ:p.z+.137});
 const nav=makeTableNavigation(obstacles,{radius:.036,cell:.018}),spawn=nav.pos(nav.nearest({x:-1.1,z:.1}));root.position.set(spawn.x,.789,spawn.z);
 let route=[],goal=null,carrying=[],dish=null,phase='wandering',enabled=true,returned=0,clock=0,pickupClock=0,seed=23,angle=0,blocked=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const onTable=b=>{let p=b.mesh.position;return !b.carried&&!b.awake&&Math.abs(p.x)<1.325&&p.z>-.31&&p.z<.81&&p.y>.76&&p.y<.95&&!dinner.plates.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.137)};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),point=()=>({x:root.position.x,z:root.position.z});
 function cancel(){route=[];goal=null;phase='wandering';dish=null;carrying=[];pickupClock=0}
 function reset(){cancel();returned=0;root.position.set(spawn.x,.789,spawn.z);root.rotation.y=angle=0}
 function plan(){const p=point(),f=nav.flood(p);if(!f.tail)return;
 if(carrying.length){let plate=dinner.plates.find(q=>q.dish===dish),i=nav.approach(f,plate,.34);if(i>=0){route=nav.path(f,i,p);goal=plate;phase='returning';return}blocked++;return}
 let targets=dinner.bodies.filter(onTable).sort((a,b)=>distance(p,a.mesh.position)-distance(p,b.mesh.position));
 for(let b of targets){let i=nav.approach(f,b.mesh.position,.19);if(i<0)continue;let plate=dinner.plates.find(q=>q.dish===b.dish);if(nav.approach(f,plate,.34)<0)continue;goal=b;dish=b.dish;route=nav.path(f,i,p);phase='collecting';return}
 if(targets.length)blocked++;let i=f.queue[Math.floor(rand()*f.tail)];route=nav.path(f,i,p);phase='wandering';goal=null}
 function capture(b){b.carried=true;b.awake=false;b.v.set(0,0,0);b.spin.set(0,0,0);carrying.push(b)}
 function cargo(){root.updateMatrixWorld(true);for(let i=0;i<carrying.length;i++){let b=carrying[i];let local=new T.Vector3((i%3-1)*.32,2.15+Math.floor(i/3)*.22,-1.38+(Math.floor(i/3)%2)*.27);b.mesh.position.copy(root.localToWorld(local));b.mesh.rotation.set(0,angle,0)}}
 function deliver(){for(let b of carrying){b.carried=false;b.awake=false;b.quiet=0;b.v.set(0,0,0);b.spin.set(0,0,0);b.mesh.position.copy(b.home);b.mesh.quaternion.copy(b.homeQ);returned++}carrying=[];dish=null;goal=null;phase='wandering'}
 function update(dt){if(!enabled)return;clock+=dt;carrying=carrying.filter(b=>b.carried);if(phase==='returning'&&!carrying.length){cancel()}if(phase==='collecting'&&(!goal||!onTable(goal))){cancel()}
 if(route.length){let a=point(),b=route[0],d=distance(a,b),step=Math.min(d,.23*dt);if(d<.001){route.shift()}else{let target=Math.atan2(b.x-a.x,b.z-a.z),delta=Math.atan2(Math.sin(target-angle),Math.cos(target-angle));angle+=Math.sign(delta)*Math.min(Math.abs(delta),dt*5);root.rotation.y=angle;let next={x:a.x+(b.x-a.x)*step/d,z:a.z+(b.z-a.z)*step/d};if(Math.abs(delta)<.32&&nav.segment(a,next)){root.position.x=next.x;root.position.z=next.z;if(step>=d-1e-8)route.shift()}}}
 else if(phase==='collecting'&&goal&&onTable(goal)){if(distance(point(),goal.mesh.position)<=.19){capture(goal);for(let b of dinner.bodies){if(carrying.length>=8)break;if(b.dish===dish&&onTable(b)&&distance(point(),b.mesh.position)<.19)capture(b)}phase='returning';goal=null;plan()}else cancel()}
 else if(phase==='returning'&&carrying.length){if(goal&&distance(point(),goal)<.34){deliver()}else plan()}
 else{pickupClock+=dt;if(pickupClock>.35){pickupClock=0;plan()}}
 // Interrupt roaming for settled debris, without interrupting delivery.
 if(phase==='wandering'&&clock>1){clock=0;if(dinner.bodies.some(onTable)){route=[];plan()}}
 explorer.pose(clock);cargo();
 }
 return {root,update,reset,nav,inspect:()=>({phase,returned,carrying:carrying.length,remaining:dinner.bodies.filter(onTable).length,blocked,position:point()}),setEnabled(on){enabled=on;root.visible=on;if(!on){for(let b of carrying){b.carried=false;b.awake=true}cancel()}},beforeBlast(){for(let b of carrying){b.carried=false;b.awake=true}cancel()}};
}
