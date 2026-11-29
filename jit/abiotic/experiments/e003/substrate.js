// E003 turnover sweep
function sweepCell(tableSeed,dynamicsSeed,flux,denom,ticks=50000){
 const next=x=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0};
 let rng=dynamicsSeed>>>0,dr=(dynamicsSeed^0x85ebca6b)>>>0,tr=(tableSeed^0x9e3779b9)>>>0;
 const rand=n=>(rng=next(rng))%n;
 const table=Array.from({length:128},()=>1+(tr=next(tr))%5),sites=Array.from({length:64},()=>rand(4)),bonds=new Uint8Array(64);
 let energy=0,supplied=0,spilled=0,maintenance=0,formation=0,cleavage=0,transformation=0,count=0,formed=0,decayed=0,forced=0,voluntary=0,transforms=0,discounted=0,surcharged=0,savings=0;
 const windows=[];const snapshot=()=>[transforms,formed,decayed,voluntary,forced,maintenance,discounted,surcharged,savings];let prev=snapshot();
 for(let t=1;t<=ticks;t++){
 supplied+=flux;energy+=flux;if(energy>128){spilled+=energy-128;energy=128}
 let observed=0;
 for(let q=0;q<64;q++){dr=next(dr);if(bonds[q]){if(denom&&dr%denom===0){bonds[q]=0;count--;decayed++}else observed++}}
 if(observed!==count)throw Error("bond scan "+t);
 const i=rand(64),op=rand(3),offset=1+rand(3),start=rand(64),j=(i+1)%64,k=(i+63)%64;
 if(energy<1+Math.ceil(count/8)){for(let q=0;q<64&&energy<1+Math.ceil(count/8);q++){let e=(start+q)%64;if(bonds[e]){bonds[e]=0;count--;forced++}}}
 const m=1+Math.ceil(count/8);if(energy<m)throw Error("upkeep");energy-=m;maintenance+=m;
 if(op===0&&!bonds[i]&&energy>=2){energy-=2;formation+=2;bonds[i]=1;formed++;count++}
 if(op===1&&bonds[i]&&energy>=1){energy--;cleavage++;bonds[i]=0;voluntary++;count--}
 if(op===2){let base=sites[k]*16+sites[i]*4+sites[j],cost=table[base+64*bonds[k]];if(energy>=cost){energy-=cost;transformation+=cost;transforms++;if(bonds[k]){let d=table[base]-cost;savings+=d;if(d>0)discounted++;if(d<0)surcharged++}sites[j]=(sites[j]+offset)%4}}
 if(supplied!==energy+spilled+maintenance+formation+cleavage+transformation||formed-decayed-forced-voluntary!==count||energy<0||energy>128||count<0||count>64||sites[j]<0||sites[j]>3)throw Error("invariant "+t);
 if(t%5000===0){let now=snapshot();windows.push(now.map((v,q)=>v-prev[q]));prev=now}
 }
 if(count!==bonds.reduce((a,b)=>a+b,0))throw Error("final count");
 const last=windows.slice(-5),qualifies=last.length===5&&last.every(w=>w[0]>=10)&&last.reduce((s,w)=>s+w[1],0)>=1&&last.reduce((s,w)=>s+w[2],0)>=1;
 return {tableSeed,dynamicsSeed,flux,denom,ticks,qualifies,transforms,formed,decayed,forced,voluntary,discounted,surcharged,savings,supplied,energy,spilled,maintenance,formation,cleavage,transformation,count,windows,sites:sites.join(""),bonds:Array.from(bonds).join(""),rng,dr};
}
function sweep(){const runs=[];for(const flux of [3,5])for(const denom of [0,4096,1024,256])for(let t=1;t<=5;t++)for(let d=1;d<=3;d++)runs.push(sweepCell(t,d,flux,denom));const regimes=[];for(const flux of [3,5])for(const denom of [0,4096,1024,256]){let z=runs.filter(x=>x.flux===flux&&x.denom===denom);regimes.push({flux,denom,qualified:z.filter(x=>x.qualifies).length,transforms:z.reduce((s,x)=>s+x.transforms,0),decayed:z.reduce((s,x)=>s+x.decayed,0),finalWindowTransforms:z.reduce((s,x)=>s+x.windows[9][0],0),maintenance:z.reduce((s,x)=>s+x.maintenance,0),supplied:z.reduce((s,x)=>s+x.supplied,0)})}return {windowColumns:["transforms","formed","decayed","voluntary","forced","maintenance","discounted","surcharged","savings"],regimes,selected:regimes.find(x=>x.qualified>=12)||null,runs}}
if(typeof module !== 'undefined') module.exports={sweepCell,sweep};
if(typeof require !== 'undefined' && require.main===module){const a=sweep();if(JSON.stringify(a)!==JSON.stringify(sweep()))throw Error('replay');console.log(JSON.stringify(a));}
