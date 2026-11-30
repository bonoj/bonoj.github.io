// E004 spatial chemistry
function create(seed=1,n=1200,springs=true){
 let rng=seed>>>0;if(!rng)throw Error("zero seed");const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return(rng>>>0)/4294967296};
 const stream=(seed)=>()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296};const motion=stream((seed^0x12345678)>>>0),source=stream((seed^0x87654321)>>>0);
 const W=640,H=480,wrap=(x,m)=>(x%m+m)%m,delta=(a,b,m)=>{let d=b-a;return d>m/2?d-m:d< -m/2?d+m:d};
 const p=Array.from({length:n},()=>({x:random()*W,y:random()*H,vx:0,vy:0,s:Math.floor(random()*4),e:0,d:0,flash:0})),edges=[],keys=new Set();
 let tick=0,injected=0,spilled=0,leaked=0,spent=0,transforms=0,transfers=0,formed=0,broken=0;
 const key=(i,j)=>Math.min(i,j)*n+Math.max(i,j);
 function step(transport=true){
 tick++;for(const a of p){a.flash=0;a.vx=(a.vx+(motion()-.5)*.8)*.88;a.vy=(a.vy+(motion()-.5)*.8)*.88}
 for(let k=edges.length-1;k>=0;k--){let e=edges[k],a=p[e.i],b=p[e.j],dx=delta(a.x,b.x,W),dy=delta(a.y,b.y,H),d=Math.hypot(dx,dy);e.flow=0;if(d>30||random()<1/1800){a.d--;b.d--;keys.delete(key(e.i,e.j));edges.splice(k,1);broken++;continue}if(springs&&d>0){let f=(d-8)*.022/d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}if(transport&&Math.abs(a.e-b.e)>1){let s=a.e>b.e?1:-1;a.e-=s;b.e+=s;e.flow=s;transfers++}}
 for(const a of p){a.x=wrap(a.x+a.vx,W);a.y=wrap(a.y+a.vy,H)}
 for(let k=0;k<40;k++){const a=p[Math.floor(source()*n)];if(a.x<160){injected++;if(a.e<24)a.e++;else spilled++}}
 const cols=40,rows=30,grid=Array.from({length:cols*rows},()=>[]);for(let i=0;i<n;i++){let a=p[i];grid[Math.floor(a.y/16)*cols+Math.floor(a.x/16)].push(i)}
 for(let i=0;i<n;i++){let a=p[i];if(a.d>=3||a.e<1)continue;let x=Math.floor(a.x/16),y=Math.floor(a.y/16);for(let dy=-1;dy<=1&&a.d<3;dy++)for(let dx=-1;dx<=1&&a.d<3;dx++)for(const j of grid[((y+dy+rows)%rows)*cols+(x+dx+cols)%cols]){if(a.d>=3||a.e<1)break;if(j<=i)continue;let b=p[j];if(b.d>=3||b.e<1||keys.has(key(i,j)))continue;let u=delta(a.x,b.x,W),v=delta(a.y,b.y,H);if(u*u+v*v<=144&&random()<.045){a.e--;b.e--;spent+=2;a.d++;b.d++;keys.add(key(i,j));edges.push({i,j,flow:0});formed++}}}
 for(const a of p){if(a.e>=3&&random()<.018){a.e-=3;spent+=3;a.s=(a.s+1+Math.floor(random()*3))%4;a.flash=1;transforms++}if(a.e>0&&random()<.025){a.e--;leaked++}}
 let stored=0,degree=0;for(const a of p){stored+=a.e;degree+=a.d;if(a.e<0||a.e>24||a.d<0||a.d>3||!Number.isFinite(a.x+a.y+a.vx+a.vy))throw Error("particle invariant")}
 if(stored+spent+leaked+spilled!==injected||degree!==2*edges.length||keys.size!==edges.length||formed-broken!==edges.length)throw Error("ledger invariant");
 }
 function inspect(){const parent=Array.from({length:n},(_,i)=>i),root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};for(const e of edges)parent[root(e.i)]=root(e.j);const sizes=new Map();for(let i=0;i<n;i++){let k=root(i);sizes.set(k,(sizes.get(k)||0)+1)}return {seed,tick,particles:n,bonds:edges.length,components:sizes.size,largest:Math.max(...sizes.values()),stored:p.reduce((s,a)=>s+a.e,0),injected,spilled,leaked,spent,transforms,transfers,formed,broken,rightEnergy:p.reduce((s,a)=>s+(a.x>=320?a.e:0),0),rng:rng>>>0}}
 return {p,edges,step,inspect,W,H,delta};
}
if(typeof module!=='undefined')module.exports={create};

function run(seed,springs){const w=create(seed,1200,springs);let prev=w.p.map(p=>p.x<160),entries=0,exits=0,exposure=0,late=0,samples=[];for(let t=1;t<=6000;t++){w.step();let n=0,bonded=0;for(let i=0;i<w.p.length;i++){let p=w.p[i],inside=p.x<160;if(t>4000){entries+=+(!prev[i]&&inside);exits+=+(prev[i]&&!inside);exposure+=+prev[i]}prev[i]=inside;n+=+inside;bonded+=+(inside&&p.d>0)}if(t>4000)late+=n;if(t%1000===0)samples.push({t,n,bonded,...w.inspect()})}return {seed,springs,entries,exits,exposure,mean:late/2000,hazard:exits/exposure,samples}}
