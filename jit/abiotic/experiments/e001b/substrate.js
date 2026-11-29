// E001b: bounded catalytic chemistry
function simulate(seed=1,ticks=10000){
 let rng=seed>>>0; if(!rng) throw Error("zero seed"); const rand=n=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n};
 const sites=Array.from({length:64},()=>rand(4)), bonds=Array(64).fill(0);
 let energy=0,supplied=0,dissipated=0,maintenance=0,formation=0,cleavage=0,transformation=0,formed=0,cleaved=0,transforms=0,catalytic=0,count=0;
 const pay=n=>{if(energy<n)return false;energy-=n;return true};
 for(let t=1;t<=ticks;t++){
 supplied+=3;energy+=3;if(energy>128){dissipated+=energy-128;energy=128}
 const upkeep=1+Math.ceil(count/8);if(pay(upkeep))maintenance+=upkeep;else {while(energy<1+Math.ceil(count/8)&&count){let i=rand(64);while(!bonds[i])i=(i+1)%64;bonds[i]=0;count--;cleaved++}const m=1+Math.ceil(count/8);if(!pay(m))throw Error("maintenance");maintenance+=m}
 const i=rand(64),j=(i+1)%64,op=rand(3);
 if(op===0&&!bonds[i]&&pay(2)){bonds[i]=1;count++;formation+=2;formed++}
 if(op===1&&bonds[i]&&pay(1)){bonds[i]=0;count--;cleavage++;cleaved++}
 if(op===2){const k=(i+63)%64;const cat=!!bonds[k]&&sites[k]===0&&sites[i]===1; const cost=cat?2:4;if(pay(cost)){sites[j]=(sites[j]+1+rand(3))%4;transformation+=cost;transforms++;if(cat)catalytic++}}
 if(supplied!==energy+dissipated+maintenance+formation+cleavage+transformation||count!==bonds.reduce((a,b)=>a+b,0)||bonds.some(b=>b!==0&&b!==1)||sites.some(s=>s<0||s>3)||energy<0||energy>128)throw Error("invariant at "+t);
 }
 return {seed,ticks,supplied,energy,dissipated,maintenance,formation,cleavage,transformation,formed,cleaved,transforms,catalytic,count,sites,bonds,rng:rng>>>0};
}
if(typeof module !== 'undefined') module.exports = {simulate};
if(typeof require !== 'undefined' && require.main === module) console.log(JSON.stringify(simulate(),null,2));
