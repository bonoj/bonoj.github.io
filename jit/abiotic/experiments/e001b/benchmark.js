// E001b controlled benchmark; preserves substrate.js unchanged.
function trial(seed,ticks,mode,flux=3){
 let rng=seed>>>0,other=(seed^0x9e3779b9)>>>0;if(!rng||!other)throw Error("seed");
 const rand=n=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return(rng>>>0)%n};
 const randomEdge=()=>{other^=other<<13;other^=other>>>17;other^=other<<5;return(other>>>0)%64};
 const sites=Array.from({length:64},()=>rand(4)),bonds=Array(64).fill(0),born=Array(64).fill(0),uses=Array(64).fill(0);
 let energy=0,supplied=0,dissipated=0,maintenance=0,formation=0,cleavage=0,transformation=0,formed=0,cleaved=0,transforms=0,catalytic=0,count=0,forced=0,proposals=0,opportunities=0,localOpportunities=0,eligibleEdges=0,lifeSum=0,lifeMax=0;
 const pay=n=>{if(energy<n)return false;energy-=n;return true};
 const upkeep=()=>1+(mode==="expensive"?2:1)*Math.ceil(count/8);
 const motif=k=>!!bonds[k]&&sites[k]===0&&sites[(k+1)%64]===1;
 const remove=(i,t)=>{const life=t-born[i];lifeSum+=life;lifeMax=Math.max(lifeMax,life);bonds[i]=0;born[i]=0;count--;cleaved++};
 for(let t=1;t<=ticks;t++){
 supplied+=flux;energy+=flux;if(energy>128){dissipated+=energy-128;energy=128}
 while(energy<upkeep()&&count){let i=rand(64);while(!bonds[i])i=(i+1)%64;remove(i,t);forced++}
 const m=upkeep();if(!pay(m))throw Error("maintenance");maintenance+=m;
 const i=rand(64),j=(i+1)%64,op=rand(3);
 if(op===0&&!bonds[i]&&pay(2)){bonds[i]=1;born[i]=t;count++;formation+=2;formed++}
 if(op===1&&bonds[i]&&pay(1)){remove(i,t);cleavage++}
 if(op===2){proposals++;const k=(i+63)%64;const local=motif(k);if(local)localOpportunities++;for(let q=0;q<64;q++)if(motif(q))eligibleEdges++;
 const cat=mode==="baseline"?false:mode==="transient"?motif(randomEdge()):local;
 if(cat)opportunities++;const cost=cat?2:4;if(pay(cost)){sites[j]=(sites[j]+1+rand(3))%4;transformation+=cost;transforms++;if(cat){catalytic++;if(mode!=="transient")uses[k]++}}}
 if(supplied!==energy+dissipated+maintenance+formation+cleavage+transformation||count!==bonds.reduce((a,b)=>a+b,0)||bonds.some((v,k)=>(v!==0&&v!==1)||!!v!==!!born[k])||sites.some(s=>s<0||s>3)||energy<0||energy>128||formed-cleaved!==count)throw Error("invariant "+t);
 }
 return {seed,ticks,mode,flux,supplied,energy,dissipated,maintenance,formation,cleavage,transformation,formed,cleaved,forced,transforms,catalytic,count,proposals,opportunities,localOpportunities,expectedRandomOpportunities:eligibleEdges/64,closedLifetime:{n:cleaved,sum:lifeSum,max:lifeMax},censoredAges:born.filter(x=>x).map(x=>ticks-x),sites:sites.join(""),bonds:bonds.join(""),rng:rng>>>0,uses:uses.map((n,i)=>[i,n]).filter(x=>x[1])};
}
function benchmark(){
 const modes=["baseline","persistent","transient","expensive"],seeds=[1,2,3,4,5];
 const runs=seeds.flatMap(s=>modes.map(m=>trial(s,20000,m)));
 const replay=seeds.flatMap(s=>modes.map(m=>trial(s,20000,m)));
 if(JSON.stringify(runs)!==JSON.stringify(replay))throw Error("replay");
 const totals=modes.map(mode=>{const rows=runs.filter(x=>x.mode===mode);const keys=["supplied","maintenance","formation","cleavage","transformation","energy","dissipated","transforms","catalytic","proposals","opportunities","localOpportunities","expectedRandomOpportunities","forced","formed","cleaved","count"];return Object.assign({mode},Object.fromEntries(keys.map(k=>[k,rows.reduce((a,b)=>a+b[k],0)])))});
 return {method:"Seeds 1–5; 20000 ticks each. Persistent uses original rule. Baseline retains bonds/upkeep but disables discount. Transient reassigns opportunity at each transformation proposal by sampling a uniform edge in its own lattice using an independent RNG; conditional rate is motif density, not exact cross-run count. Expensive doubles bond surcharge. Proposal streams may diverge with outcomes. Completed bond lifetimes exclude right-censored final bonds; censoredAges records those separately. uses counts successful local catalytic reactions by edge position, not bond identity. No parameter retuning.",runtime:"V8 tool runtime; same functions serialized in benchmark.js",replay:true,invariants:"passed every tick in all runs and replays",runs,totals};
}
if(typeof module !== 'undefined') module.exports={trial,benchmark};
if(typeof require !== 'undefined' && require.main===module) console.log(JSON.stringify(benchmark(),null,2));
