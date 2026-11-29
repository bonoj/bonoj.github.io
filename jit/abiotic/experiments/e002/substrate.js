// E002 generalized barriers
function pilot(tableSeed,flux,ticks=50000){
 let rng=1,tr=(tableSeed^0x9e3779b9)>>>0;const next=x=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0};const rand=n=>(rng=next(rng))%n;
 const table=Array.from({length:128},()=>1+(tr=next(tr))%5),sites=Array.from({length:64},()=>rand(4)),bonds=Array(64).fill(0),born=Array(64).fill(0),uses=Array(64).fill(0),proposals=Array(128).fill(0),successes=Array(128).fill(0),costs=Array(6).fill(0),life=Array(17).fill(0);
 let energy=0,supplied=0,spilled=0,maintenance=0,formation=0,cleavage=0,transformation=0,count=0,formed=0,cleaved=0,forced=0,transforms=0,discounted=0,surcharged=0,savings=0;
 const pay=n=>{if(energy<n)return false;energy-=n;return true};const upkeep=()=>1+Math.ceil(count/8);
 const remove=(i,t)=>{life[Math.floor(Math.log2(Math.max(1,t-born[i])))]++;bonds[i]=0;born[i]=0;uses[i]=0;count--;cleaved++};
 for(let t=1;t<=ticks;t++){supplied+=flux;energy+=flux;if(energy>128){spilled+=energy-128;energy=128}
 while(energy<upkeep()&&count){let i=rand(64);while(!bonds[i])i=(i+1)%64;remove(i,t);forced++}
 const m=upkeep();if(!pay(m))throw Error("upkeep");maintenance+=m;
 const i=rand(64),j=(i+1)%64,k=(i+63)%64,op=rand(3);
 if(op===0&&!bonds[i]&&pay(2)){bonds[i]=1;born[i]=t;uses[i]=0;count++;formed++;formation+=2}
 if(op===1&&bonds[i]&&pay(1)){remove(i,t);cleavage++}
 if(op===2){const base=sites[k]*16+sites[i]*4+sites[j],idx=64*bonds[k]+base,cost=table[idx];proposals[idx]++;
 if(pay(cost)){successes[idx]++;costs[cost]++;transforms++;transformation+=cost;if(bonds[k]){uses[k]++;const d=table[base]-cost;savings+=d;if(d>0)discounted++;if(d<0)surcharged++}sites[j]=(sites[j]+1+rand(3))%4}}
 if(supplied!==energy+spilled+maintenance+formation+cleavage+transformation||count!==bonds.reduce((a,b)=>a+b,0)||formed-cleaved!==count||bonds.some((b,i)=>(b!==0&&b!==1)||!!b!==!!born[i]||(!b&&uses[i]))||sites.some(x=>x<0||x>3)||energy<0||energy>128)throw Error("invariant "+t)
 }
 if(successes.reduce((a,b)=>a+b,0)!==transforms||costs.reduce((a,b,i)=>a+b*i,0)!==transformation||life.reduce((a,b)=>a+b,0)!==cleaved)throw Error("observer");
 return {tableSeed,flux,ticks,table,proposals,successes,costs,life,censoredAges:born.filter(x=>x).map(x=>ticks-x),uses,energy,supplied,spilled,maintenance,formation,cleavage,transformation,count,formed,cleaved,forced,transforms,discounted,surcharged,savings,sites,bonds,rng};
}
function run(){const runs=[3,5].flatMap(f=>[1,2,3,4,5].map(s=>pilot(s,f)));if(JSON.stringify(runs)!==JSON.stringify([3,5].flatMap(f=>[1,2,3,4,5].map(s=>pilot(s,f)))))throw Error("replay");return {method:"Primary flux 3; separately labeled diagnostic flux 5; table seeds 1–5, dynamics seed 1; 50000 ticks each. See SPEC.md.",runtime:"V8 serialized functions",replay:true,invariants:"every tick",runs}}
if(typeof module !== 'undefined') module.exports={pilot,run};
if(typeof require !== 'undefined' && require.main===module) console.log(JSON.stringify(run(),null,2));
