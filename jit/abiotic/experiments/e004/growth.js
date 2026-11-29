// E004 endpoint-funded growth
function growth(seed,enabled,pooled,ticks=3000,n=1200){
 const W=640,H=480,wrap=(x,m)=>(x%m+m)%m,delta=(a,b,m)=>{let d=b-a;return d>m/2?d-m:d< -m/2?d+m:d};
 const rnd=(t,c,k)=>{let x=(Math.imul(seed,0x9e3779b9)^Math.imul(t+1,0x85ebca6b)^Math.imul(c+1,0xc2b2ae35)^Math.imul(k+1,0x27d4eb2d))>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296};
 const p=Array.from({length:n},(_,i)=>({x:rnd(0,0,i)*W,y:rnd(0,1,i)*H,vx:0,vy:0,s:Math.floor(rnd(0,2,i)*4),e:0,d:0})),edges=[],keys=new Set(),key=(i,j)=>Math.min(i,j)*n+Math.max(i,j),bin=x=>Math.floor(x/80);
 const make=()=>Array(8).fill(0),input=make(),energyIntegral=make(),reactions=make(),edgeNet=make(),advectionNet=make(),cost=make(),leak=make(),stored=make(),edgeCross=Array.from({length:8},make),advCross=Array.from({length:8},make);
 let injected=0,spilled=0,formed=0,broken=0,transfers=0,wrapEdge=0,wrapAdv=0,darkFormed=0;
 const samples=[];
 function topology(t){const parent=Array.from({length:n},(_,i)=>i),root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};for(const e of edges)parent[root(e.i)]=root(e.j);const sizes=new Map(),sources=new Set();for(let i=0;i<n;i++){let k=root(i);sizes.set(k,(sizes.get(k)||0)+1);if(p[i].x<160&&p[i].d)sources.add(k)}let extent=0,farConnected=0;for(let i=0;i<n;i++){let a=p[i];if(sources.has(root(i))){extent=Math.max(extent,a.x<160?0:Math.min(a.x-160,640-a.x));if(a.x>=240&&a.x<480)farConnected++}}const histogram={};for(const size of sizes.values())histogram[size]=(histogram[size]||0)+1;return {t,extent,farConnected,largest:Math.max(...sizes.values()),histogram}}
 for(let t=1;t<=ticks;t++){
 for(let i=0;i<n;i++){let a=p[i];a.vx=(a.vx+(rnd(t,3,i)-.5)*.8)*.88;a.vy=(a.vy+(rnd(t,4,i)-.5)*.8)*.88}
 for(let k=edges.length-1;k>=0;k--){let e=edges[k],a=p[e.i],b=p[e.j],dx=delta(a.x,b.x,W),dy=delta(a.y,b.y,H),d=Math.hypot(dx,dy);
 if(d>30||rnd(t,5,key(e.i,e.j))<1/1800){a.d--;b.d--;keys.delete(key(e.i,e.j));edges.splice(k,1);broken++;continue}
 if(d>0){let f=(d-8)*.022/d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}
 if(enabled&&Math.abs(a.e-b.e)>1){let u=a.e>b.e?a:b,v=u===a?b:a;u.e--;v.e++;transfers++;let i=bin(u.x),j=bin(v.x);edgeNet[i]--;edgeNet[j]++;edgeCross[i][j]++;if(Math.abs(u.x-v.x)>W/2)wrapEdge++}}
 for(const a of p){let old=a.x,i=bin(old);a.x=wrap(a.x+a.vx,W);a.y=wrap(a.y+a.vy,H);let j=bin(a.x);if(i!==j){advectionNet[i]-=a.e;advectionNet[j]+=a.e;advCross[i][j]+=a.e;if(Math.abs(a.x-old)>W/2)wrapAdv+=a.e}}
 for(let k=0;k<40;k++){let a=p[Math.floor(rnd(t,6,k)*n)];if(a.x<160){injected++;if(a.e<24){a.e++;input[bin(a.x)]++}else spilled++}}
 const cols=40,rows=30,grid=Array.from({length:cols*rows},()=>[]);for(let i=0;i<n;i++){let a=p[i];grid[Math.floor(a.y/16)*cols+Math.floor(a.x/16)].push(i)}
 for(let i=0;i<n;i++){let a=p[i];if(a.d>=3||(!pooled&&a.e<1))continue;let x=Math.floor(a.x/16),y=Math.floor(a.y/16);for(let dy=-1;dy<=1&&a.d<3;dy++)for(let dx=-1;dx<=1&&a.d<3;dx++)for(const j of grid[((y+dy+rows)%rows)*cols+(x+dx+cols)%cols]){if(a.d>=3||(!pooled&&a.e<1))break;if(j<=i)continue;let b=p[j];if(b.d>=3||(pooled?a.e+b.e<2:b.e<1)||keys.has(key(i,j)))continue;let u=delta(a.x,b.x,W),v=delta(a.y,b.y,H);if(u*u+v*v<=144&&rnd(t,7,key(i,j))<.045){if(!a.e||!b.e)darkFormed++;let ca=pooled?(a.e>=b.e?Math.min(2,a.e):Math.max(0,2-b.e)):1,cb=2-ca;a.e-=ca;b.e-=cb;cost[bin(a.x)]+=ca;cost[bin(b.x)]+=cb;a.d++;b.d++;keys.add(key(i,j));edges.push({i,j});formed++}}}
 stored.fill(0);let degree=0;for(let i=0;i<n;i++){let a=p[i],j=bin(a.x);if(a.e>=3&&rnd(t,8,i)<.018){a.e-=3;cost[j]+=3;reactions[j]++;a.s=(a.s+1+Math.floor(rnd(t,9,i)*3))%4}if(a.e>0&&rnd(t,10,i)<.025){a.e--;leak[j]++}stored[j]+=a.e;degree+=a.d;if(a.e<0||a.e>24||a.d<0||a.d>3||!Number.isFinite(a.x+a.y+a.vx+a.vy))throw Error("particle")}
 for(let j=0;j<8;j++){energyIntegral[j]+=stored[j];if(input[j]+edgeNet[j]+advectionNet[j]-cost[j]-leak[j]!==stored[j])throw Error("bin ledger "+t+" "+j)}
 if(input.reduce((s,x)=>s+x,0)+spilled!==injected||degree!==2*edges.length||keys.size!==edges.length||formed-broken!==edges.length)throw Error("global ledger");
 if(t%100===0||t===ticks)samples.push(topology(t));
 }
 const {histogram,largest}=samples[samples.length-1],accepted=injected-spilled,farReactions=reactions.slice(3,6).reduce((s,x)=>s+x,0),rightReactions=reactions.slice(4).reduce((s,x)=>s+x,0);
 return {summary:{seed,enabled,ticks,accepted,injected,spilled,formed,broken,bonds:edges.length,transfers,wrapEdge,wrapAdv,input,energyIntegral,reactions,edgeNet,advectionNet,cost,leak,stored,edgeCross,advCross,histogram,largest,farReactions,rightReactions,farPerInput:farReactions/accepted,pooled,darkFormed,formationExpense:2*formed,maxExtent:Math.max(...samples.map(x=>x.extent)),maxFarConnected:Math.max(...samples.map(x=>x.farConnected)),farEnergyIntegral:energyIntegral.slice(3,6).reduce((a,b)=>a+b,0),samples},state:JSON.stringify([p,edges])};
}
if(typeof module!=='undefined')module.exports={growth};
