function create(seed=1,n=1200){
 let rng=seed>>>0;if(!rng)throw Error("zero seed");const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return(rng>>>0)/4294967296};
 const W=640,H=480,wrap=(x,m)=>(x%m+m)%m,delta=(a,b,m)=>{let d=b-a;return d>m/2?d-m:d< -m/2?d+m:d};
 const p=Array.from({length:n},()=>({x:random()*W,y:random()*H,vx:0,vy:0,s:Math.floor(random()*4),e:0,d:0,flash:0})),edges=[],keys=new Set();
 let tick=0,injected=0,spilled=0,leaked=0,spent=0,transforms=0,transfers=0,formed=0,broken=0;
 const key=(i,j)=>Math.min(i,j)*n+Math.max(i,j);
 function step(transport=true){
 tick++;for(const a of p){a.flash=0;a.vx=(a.vx+(random()-.5)*.8)*.88;a.vy=(a.vy+(random()-.5)*.8)*.88}
 for(let k=edges.length-1;k>=0;k--){let e=edges[k],a=p[e.i],b=p[e.j],dx=delta(a.x,b.x,W),dy=delta(a.y,b.y,H),d=Math.hypot(dx,dy);e.flow=0;if(d>30||random()<1/1800){a.d--;b.d--;keys.delete(key(e.i,e.j));edges.splice(k,1);broken++;continue}if(d>0){let f=(d-8)*.022/d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}if(transport&&Math.abs(a.e-b.e)>1){let s=a.e>b.e?1:-1;a.e-=s;b.e+=s;e.flow=s;transfers++}}
 for(const a of p){a.x=wrap(a.x+a.vx,W);a.y=wrap(a.y+a.vy,H)}
 for(let k=0;k<40;k++){const a=p[Math.floor(random()*n)];if(a.x<160){injected++;if(a.e<24)a.e++;else spilled++}}
 const cols=40,rows=30,grid=Array.from({length:cols*rows},()=>[]);for(let i=0;i<n;i++){let a=p[i];grid[Math.floor(a.y/16)*cols+Math.floor(a.x/16)].push(i)}
 for(let i=0;i<n;i++){let a=p[i];if(a.d>=3||a.e<1)continue;let x=Math.floor(a.x/16),y=Math.floor(a.y/16);for(let dy=-1;dy<=1&&a.d<3;dy++)for(let dx=-1;dx<=1&&a.d<3;dx++)for(const j of grid[((y+dy+rows)%rows)*cols+(x+dx+cols)%cols]){if(a.d>=3||a.e<1)break;if(j<=i)continue;let b=p[j];if(b.d>=3||b.e<1||keys.has(key(i,j)))continue;let u=delta(a.x,b.x,W),v=delta(a.y,b.y,H);if(u*u+v*v<=144&&random()<.045){a.e--;b.e--;spent+=2;a.d++;b.d++;keys.add(key(i,j));edges.push({i,j,flow:0});formed++}}}
 for(const a of p){if(a.e>=3&&random()<.018){a.e-=3;spent+=3;a.s=(a.s+1+Math.floor(random()*3))%4;a.flash=1;transforms++}if(a.e>0&&random()<.025){a.e--;leaked++}}
 let stored=0,degree=0;for(const a of p){stored+=a.e;degree+=a.d;if(a.e<0||a.e>24||a.d<0||a.d>3||!Number.isFinite(a.x+a.y+a.vx+a.vy))throw Error("particle invariant")}
 if(stored+spent+leaked+spilled!==injected||degree!==2*edges.length||keys.size!==edges.length||formed-broken!==edges.length)throw Error("ledger invariant");
 }
 function inspect(){const parent=Array.from({length:n},(_,i)=>i),root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};for(const e of edges)parent[root(e.i)]=root(e.j);const sizes=new Map();for(let i=0;i<n;i++){let k=root(i);sizes.set(k,(sizes.get(k)||0)+1)}return {seed,tick,particles:n,bonds:edges.length,components:sizes.size,largest:Math.max(...sizes.values()),stored:p.reduce((s,a)=>s+a.e,0),injected,spilled,leaked,spent,transforms,transfers,formed,broken,rightEnergy:p.reduce((s,a)=>s+(a.x>=320?a.e:0),0),rng:rng>>>0}}
 return {p,edges,step,inspect,W,H,delta};
}

function observe(w){const groups=new Map(),parent=w.p.map((_,i)=>i);const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};for(const e of w.edges)parent[root(e.i)]=root(e.j);for(let i=0;i<w.p.length;i++){const k=root(i);let a=groups.get(k);if(!a)groups.set(k,a=[]);a.push(i);}return [...groups.values()].filter(a=>a.length>=3).sort((a,b)=>b.length-a.length||a[0]-b[0]);}
const status=document.querySelector('#status');
try{
const [T,{OrbitControls}]=await Promise.all([import('https://esm.sh/three@0.170.0'),import('https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js')]);
const cv=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:cv,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.background=new T.Color(0x081116);const cam=new T.PerspectiveCamera(40,1,.1,100),ctrl=new OrbitControls(cam,cv);ctrl.enableDamping=true;ctrl.minDistance=2;ctrl.maxDistance=18;
scene.add(new T.HemisphereLight(0xc0dfed,0x493326,1));const key=new T.DirectionalLight(0xffdfb3,3.6);key.position.set(4,8,12);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,far:25});scene.add(key);const rim=new T.DirectionalLight(0x83c3de,2);rim.position.set(-7,2,-6);scene.add(rim);
const metal=(c,rough=.45)=>new T.MeshStandardMaterial({color:c,metalness:.72,roughness:rough});
const steel=metal(0x52686d),brass=metal(0xb6a47d),dark=metal(0x223139,.7),ceramic=metal(0xbfc4b1,.38),lamp=new T.MeshBasicMaterial({color:0x8fe5c8});
const box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,24,16),torus=new T.TorusGeometry(1,.055,8,40),cyl=new T.CylinderGeometry(1,1,1,12);
const oxide=metal(0x80533a,.83),old=metal(0x6f6850,.68),newer=metal(0xc4c9b8,.42),glass=metal(0x3a7774,.27);
const sim=create(1),world=new T.Group();scene.add(world);const max=1200,cap=1800;
const palette=[metal(0x78c5ca),metal(0xd5ba79),metal(0xbd92c8),metal(0xa0c99a)],dummy=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0);
function inst(geo,mat,n){const o=new T.InstancedMesh(geo,mat,n);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;world.add(o);return o;}
const nodes=palette.map(m=>inst(sphere,m,max)),ribs=inst(torus,brass,max),bonds=inst(cyl,old,cap),ghost=inst(cyl,oxide,cap),glows=inst(sphere,lamp,cap);
const history=new Map(),recent=new Map();let elapsed=0,clock=0,last=performance.now(),first=true,stepCount=0,clusters=[];
function pos(a){return new T.Vector3((a.x-320)/85,(240-a.y)/85,.09*a.e);}
function put(o,i,p,s,q=null){dummy.position.copy(p);dummy.scale.set(...s);dummy.quaternion.copy(q||new T.Quaternion());dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);}
function segment(o,i,a,b,width){const d=b.clone().sub(a);put(o,i,a.clone().add(b).multiplyScalar(.5),[width,d.length(),width],new T.Quaternion().setFromUnitVectors(up,d.normalize()));}
function advance(){sim.step();stepCount++;const live=new Set();for(const e of sim.edges){const k=e.i+':'+e.j;live.add(k);let h=history.get(k);if(!h)history.set(k,h={first:stepCount,last:stepCount,episodes:0,active:false});if(!h.active)h.episodes++;h.active=true;h.last=stepCount;recent.delete(k);}for(const [k,h] of history){if(h.active&&!live.has(k)){h.active=false;const [i,j]=k.split(':').map(Number);recent.set(k,{i,j,until:stepCount+75});}}for(const [k,h] of recent)if(h.until<stepCount)recent.delete(k);if(stepCount%20===0)clusters=observe(sim);}
function paint(){const counts=[0,0,0,0];let ri=0,bi=0,gi=0,fi=0;for(const a of sim.p){if(a.d===0&&a.e===0)continue;const p=pos(a),s=.035+.012*a.e+.018*a.d;put(nodes[a.s],counts[a.s]++,p,[s,s*.8,s]);if(a.d>=2)put(ribs,ri++,p,[s*1.4,s*1.4,s*1.4]);}for(const e of sim.edges){const a=sim.p[e.i],b=sim.p[e.j];if(Math.abs(a.x-b.x)>320||Math.abs(a.y-b.y)>240)continue;const p=pos(a),q=pos(b),h=history.get(e.i+':'+e.j);segment(bonds,bi++,p,q,.012+Math.min(.025,(stepCount-(h?.first??stepCount))*.0001));if(e.flow){const f=(clock*.8)%1;put(glows,fi++,p.clone().lerp(q,e.flow>0?f:1-f),[.045,.045,.045]);}}for(const e of recent.values()){if(gi>=cap)break;const a=sim.p[e.i],b=sim.p[e.j];if(Math.abs(a.x-b.x)>320||Math.abs(a.y-b.y)>240||Math.hypot(a.x-b.x,a.y-b.y)>35)continue;segment(ghost,gi++,pos(a),pos(b),.009);}nodes.forEach((o,i)=>{o.count=counts[i];o.instanceMatrix.needsUpdate=true});for(const [o,n] of [[ribs,ri],[bonds,bi],[ghost,gi],[glows,fi]]){o.count=n;o.instanceMatrix.needsUpdate=true;}}
function layout(){const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cam.position.set(0,2,Math.max(10,12/cam.aspect));ctrl.target.set(0,0,0);ctrl.update();}layout();addEventListener('resize',layout);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6});key.shadow.camera.updateProjectionMatrix();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced){for(let i=0;i<300;i++)advance();}function frame(now){const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(!reduced){elapsed+=dt;clock+=dt;while(elapsed>=.12){advance();elapsed-=.12;}}paint();world.rotation.y=.25*Math.sin(clock*.13);world.rotation.x=.12;ctrl.update();r.render(scene,cam);status.textContent='T03 · '+window.PATINA_ABIOGENESIS_BUILD.slice(0,8)+' · E004 / '+stepCount;if(first){first=false;window.PatinaAbiogenesis={build:window.PATINA_ABIOGENESIS_BUILD,firstFrame:true,inspect:()=>({state:sim.inspect(),clusters:clusters.map(a=>a.length),historicalEdges:history.size,drawCalls:r.info.render.calls})};}requestAnimationFrame(frame);}frame(performance.now());
}catch(e){status.textContent='BOOT FAILED: '+e.message;console.error(e);}
