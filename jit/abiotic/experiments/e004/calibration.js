// E004 imposed-chain calibration
function calibration(seed,enabled,leakage,ticks=3000){
 const n=60,x=Array.from({length:n},(_,i)=>4+8*i),zero=()=>Array(n).fill(0);
 const rnd=(t,c,k)=>{let v=(Math.imul(seed,0x9e3779b9)^Math.imul(t+1,0x85ebca6b)^Math.imul(c+1,0xc2b2ae35)^Math.imul(k+1,0x27d4eb2d))>>>0;v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);return ((v^(v>>>16))>>>0)/4294967296};
 const energy=zero(),species=x.map((_,i)=>Math.floor(rnd(0,2,i)*4)),accepted=zero(),spilled=zero(),reactions=zero(),leaked=zero(),integral=zero(),net=zero(),firstEnergy=Array(n).fill(null),firstReaction=Array(n).fill(null),flux=Array(n-1).fill(0),gross=Array(n-1).fill(0);
 let transfers=0;
 for(let t=1;t<=ticks;t++){
 if(enabled)for(let i=n-2;i>=0;i--){let d=energy[i]-energy[i+1];if(Math.abs(d)>1){let s=Math.sign(d);energy[i]-=s;energy[i+1]+=s;net[i]-=s;net[i+1]+=s;flux[i]+=s;gross[i]++;transfers++}}
 for(let k=0;k<40;k++){let i=Math.floor(rnd(t,6,k)*n);if(x[i]<160){if(energy[i]<24){energy[i]++;accepted[i]++}else spilled[i]++}}
 for(let i=0;i<n;i++){if(energy[i]>0&&firstEnergy[i]===null)firstEnergy[i]=t;if(energy[i]>=3&&rnd(t,8,i)<.018){energy[i]-=3;reactions[i]++;species[i]=(species[i]+1+Math.floor(rnd(t,9,i)*3))%4;if(firstReaction[i]===null)firstReaction[i]=t}if(leakage&&energy[i]>0&&rnd(t,10,i)<.025){energy[i]--;leaked[i]++}integral[i]+=energy[i];if(energy[i]!==accepted[i]+net[i]-3*reactions[i]-leaked[i]||energy[i]<0||energy[i]>24)throw Error("node ledger "+t+" "+i)}
 if(net.reduce((s,v)=>s+v,0)!==0)throw Error("global ledger");
 }
 const farReactions=reactions.reduce((s,v,i)=>s+(x[i]>=240?v:0),0),farEnergyIntegral=integral.reduce((s,v,i)=>s+(x[i]>=240?v:0),0);
 const maxX=a=>a.reduce((s,v,i)=>v!==null?x[i]:s,null);
 return {seed,enabled,leakage,ticks,x,accepted,spilled,reactions,leaked,integral,energy,species,net,flux,gross,firstEnergy,firstReaction,transfers,farReactions,farEnergyIntegral,farthestEnergy:maxX(firstEnergy),farthestReaction:maxX(firstReaction)};
}
function run(){const runs=[];for(const leakage of [true,false])for(const enabled of [true,false])for(let seed=1;seed<=5;seed++)runs.push(calibration(seed,enabled,leakage));return runs}
if(typeof module!=='undefined')module.exports={calibration,run};
if(typeof require!=='undefined'&&require.main===module){const a=run();if(JSON.stringify(a)!==JSON.stringify(run()))throw Error('replay');console.log(JSON.stringify(a));}
