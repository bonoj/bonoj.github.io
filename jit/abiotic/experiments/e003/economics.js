// E003 functional economics
function economics(tSeed,dSeed,mode,ticks=50000){
const next=x=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0};let rng=dSeed>>>0,dr=(dSeed^0x85ebca6b)>>>0,tr=(tSeed^0x9e3779b9)>>>0,cr=(dSeed^0xc2b2ae35)>>>0;const rand=n=>(rng=next(rng))%n;
const table=Array.from({length:128},()=>1+(tr=next(tr))%5),sites=Array.from({length:64},()=>rand(4)),bonds=new Uint8Array(64),ids=Array(64).fill(null),closed=[],ph=Array(6).fill(0),sh=Array(6).fill(0);
let energy=0,supplied=0,spilled=0,maintenance=0,formation=0,cleavage=0,transformation=0,count=0,formed=0,decayed=0,forced=0,voluntary=0,transforms=0,discounted=0,surcharged=0,savings=0,bondedProposals=0,allocated=0;
const remove=(q,t)=>{if(mode==="local"){const x=ids[q];x.life=t-x.birth;closed.push(x);ids[q]=null}bonds[q]=0;count--};
for(let t=1;t<=ticks;t++){
supplied+=3;energy+=3;if(energy>128){spilled+=energy-128;energy=128}
let observed=0;for(let q=0;q<64;q++){dr=next(dr);if(bonds[q]){if(dr%1024===0){remove(q,t);decayed++}else observed++}}if(observed!==count)throw Error("scan");
const i=rand(64),op=rand(3),offset=1+rand(3),start=rand(64),j=(i+1)%64,k=(i+63)%64;cr=next(cr);const sample=cr%64;
if(energy<1+Math.ceil(count/8))for(let q=0;q<64&&energy<1+Math.ceil(count/8);q++){let e=(start+q)%64;if(bonds[e]){remove(e,t);forced++}}
const m=1+Math.ceil(count/8);if(energy<m)throw Error("upkeep");energy-=m;maintenance+=m;allocated+=m-1;if(mode==="local"&&count)for(const x of ids)if(x)x.upkeep+=(m-1)/count;
if(op===0&&!bonds[i]&&energy>=2){energy-=2;formation+=2;bonds[i]=1;formed++;count++;if(mode==="local")ids[i]={edge:i,birth:t,uses:0,savings:0,upkeep:0,formation:2}}
if(op===1&&bonds[i]&&energy>=1){energy--;cleavage++;remove(i,t);voluntary++}
if(op===2){const q=mode==="transient"?sample:k,a=sites[q]*16+sites[(q+1)%64]*4+sites[(q+2)%64],bond=mode==="disabled"?0:bonds[q],cost=table[a+64*bond];ph[cost]++;bondedProposals+=bond;if(energy>=cost){energy-=cost;transformation+=cost;transforms++;sh[cost]++;if(bond){const d=table[a]-cost;savings+=d;if(d>0)discounted++;if(d<0)surcharged++;if(mode==="local"){ids[k].uses++;ids[k].savings+=d}}sites[j]=(sites[j]+offset)%4}}
if(supplied!==energy+spilled+maintenance+formation+cleavage+transformation||formed-decayed-forced-voluntary!==count||energy<0||energy>128||count<0||count>64)throw Error("ledger "+t)
}
const live=ids.filter(Boolean).map(x=>({...x,life:ticks-x.birth}));const summarize=z=>({n:z.length,uses:z.reduce((s,x)=>s+x.uses,0),savings:z.reduce((s,x)=>s+x.savings,0),upkeep:z.reduce((s,x)=>s+x.upkeep,0),formation:z.reduce((s,x)=>s+x.formation,0),positiveUse:z.filter(x=>x.uses>0).length,positiveNet:z.filter(x=>x.savings>x.formation+x.upkeep).length,netBins:[-Infinity,-1000,-100,-10,0,Infinity].slice(0,-1).map((lo,i)=>z.filter(x=>{let n=x.savings-x.formation-x.upkeep;return n>=lo&&n<[-1000,-100,-10,0,Infinity][i]}).length),lifeSum:z.reduce((s,x)=>s+x.life,0)});
let identity=null;if(mode==="local"){const c=summarize(closed),l=summarize(live);if(Math.abs(c.upkeep+l.upkeep-allocated)>1e-6||c.savings+l.savings!==savings||c.formation+l.formation!==formation||c.n+l.n!==formed||l.n!==count)throw Error("identity ledger");identity={closed:c,censored:l,live}}
if(count!==bonds.reduce((s,b)=>s+b,0))throw Error("count");
return {tableSeed:tSeed,dynamicsSeed:dSeed,mode,ticks,transforms,formed,decayed,forced,voluntary,discounted,surcharged,savings,supplied,energy,spilled,maintenance,formation,cleavage,transformation,count,sites:sites.join(""),bonds:Array.from(bonds).join(""),rng,dr,cr,ph,sh,bondedProposals,identity};
}
function run(){let runs=[];for(const mode of ["local","disabled","transient"])for(let t=1;t<=5;t++)for(let d=1;d<=3;d++)runs.push(economics(t,d,mode));return runs}
if(typeof module !== 'undefined') module.exports={economics,run};
if(typeof require !== 'undefined' && require.main===module){const a=run();if(JSON.stringify(a)!==JSON.stringify(run()))throw Error('replay');console.log(JSON.stringify(a));}
