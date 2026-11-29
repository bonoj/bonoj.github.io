// E003 fixed-snapshot diagnostic ablation
function continuation(parent,mode,target,control,ticks=10000){
 const next=x=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0};
 let rng=parent.rng,dr=parent.dr,cr=parent.cr,tr=(parent.tableSeed^0x9e3779b9)>>>0;
 const rand=n=>(rng=next(rng))%n,table=Array.from({length:128},()=>1+(tr=next(tr))%5),sites=parent.sites.split("").map(Number),bonds=parent.bonds.split("").map(Number),ids=Array(64).fill(null);
 for(const x of parent.identity.live)ids[x.edge]={...x};
 let energy=parent.energy,count=parent.count,supplied=0,spilled=0,maintenance=0,formation=0,cleavage=0,transformation=0,formed=0,decayed=0,forced=0,voluntary=0,transforms=0,savings=0,discounted=0,surcharged=0,replacements=0,removed=0,disabledProposals=0,disabledSuccess=0;
 const initialEnergy=energy,initialCount=count,removedEdge=mode==="targeted"?target.edge:mode==="random"?control.edge:-1;
 const same=(x)=>!!ids[x.edge]&&ids[x.edge].birth===x.birth;
 const remove=q=>{bonds[q]=0;ids[q]=null;count--};
 if(removedEdge>=0){remove(removedEdge);removed++}
 const windows=[];let prev=[0,0,0,0,0,0];
 for(let dt=1;dt<=ticks;dt++){let t=parent.ticks+dt;
 supplied+=3;energy+=3;if(energy>128){spilled+=energy-128;energy=128}
 let observed=0;for(let q=0;q<64;q++){dr=next(dr);if(bonds[q]){if(dr%1024===0){remove(q);decayed++}else observed++}}if(observed!==count)throw Error("scan");
 const i=rand(64),op=rand(3),offset=1+rand(3),start=rand(64),j=(i+1)%64,k=(i+63)%64;cr=next(cr);
 if(energy<1+Math.ceil(count/8))for(let q=0;q<64&&energy<1+Math.ceil(count/8);q++){let e=(start+q)%64;if(bonds[e]){remove(e);forced++}}
 const m=1+Math.ceil(count/8);if(energy<m)throw Error("upkeep");energy-=m;maintenance+=m;if(count)for(const x of ids)if(x)x.upkeep+=(m-1)/count;
 if(op===0&&!bonds[i]&&energy>=2){energy-=2;formation+=2;bonds[i]=1;formed++;count++;ids[i]={edge:i,birth:t,uses:0,savings:0,upkeep:0,formation:2};if(i===removedEdge)replacements++}
 if(op===1&&bonds[i]&&energy>=1){energy--;cleavage++;remove(i);voluntary++}
 if(op===2){let base=sites[k]*16+sites[i]*4+sites[j],disable=mode==="context-disabled"&&k===target.edge&&same(target),bond=disable?0:bonds[k],cost=table[base+64*bond];if(disable)disabledProposals++;if(energy>=cost){energy-=cost;transformation+=cost;transforms++;if(disable)disabledSuccess++;if(bond){let d=table[base]-cost;savings+=d;if(d>0)discounted++;if(d<0)surcharged++;ids[k].uses++;ids[k].savings+=d}sites[j]=(sites[j]+offset)%4}}
 if(initialEnergy+supplied!==energy+spilled+maintenance+formation+cleavage+transformation||initialCount+formed-decayed-forced-voluntary-removed!==count||energy<0||energy>128||count<0||count>64)throw Error("ledger "+dt);
 if(dt%1000===0){let now=[transforms,maintenance,formed,decayed,savings,transformation];windows.push(now.map((x,i)=>x-prev[i]));prev=now}
 }
 if(count!==bonds.reduce((s,b)=>s+b,0)||ids.filter(Boolean).length!==count)throw Error("final count");
 return {mode,removedEdge,interventionEnergy:0,removed,transforms,maintenance,formation,cleavage,transformation,supplied,spilled,energy,count,formed,decayed,forced,voluntary,savings,discounted,surcharged,replacements,replacementCost:2*replacements,targetSurvives:same(target),controlSurvives:same(control),disabledProposals,disabledSuccess,windows,sites:sites.join(""),bonds:bonds.join(""),rng,dr,cr,live:ids.filter(Boolean).map(x=>({...x,life:parent.ticks+ticks-x.birth}))};
}
function diagnostic(parent){
 let used=parent.identity.live.filter(x=>x.uses>0).sort((a,b)=>b.uses-a.uses||a.edge-b.edge);
 if(!used.length)return {tableSeed:parent.tableSeed,dynamicsSeed:parent.dynamicsSeed,eligible:false,reason:"no used live identity"};
 const target=used[0],others=parent.identity.live.filter(x=>x.edge!==target.edge);
 if(!others.length)return {tableSeed:parent.tableSeed,dynamicsSeed:parent.dynamicsSeed,eligible:false,reason:"no control"};
 const gap=Math.min(...others.map(x=>Math.abs(x.birth-target.birth))),pool=others.filter(x=>Math.abs(x.birth-target.birth)===gap).sort((a,b)=>a.edge-b.edge);
 let x=((parent.tableSeed*65537)^parent.dynamicsSeed^0x27d4eb2d)>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;const control=pool[(x>>>0)%pool.length];
 const branches=["intact","targeted","random","context-disabled"].map(m=>continuation(parent,m,target,control));
 return {tableSeed:parent.tableSeed,dynamicsSeed:parent.dynamicsSeed,eligible:true,target,control,ageMismatch:gap,branches};
}
function run(parents,reference){
 const runs=parents.map(diagnostic);
 if(JSON.stringify(runs)!==JSON.stringify(parents.map(diagnostic)))throw Error("replay");
 for(let i=0;i<runs.length;i++){const a=runs[i],p=parents[i];if(!a.eligible)continue;const z=a.branches[0],full=reference(p.tableSeed,p.dynamicsSeed,"local",60000);
 for(const k of ["energy","count","sites","bonds","rng","dr","cr"])if(z[k]!==full[k])throw Error("continuation parity "+k);
 for(const k of ["transforms","maintenance","formation","cleavage","transformation","supplied","spilled","formed","decayed","forced","voluntary","savings","discounted","surcharged"])if(p[k]+z[k]!==full[k])throw Error("continuation delta "+k);
 if(JSON.stringify(z.live)!==JSON.stringify(full.identity.live))throw Error("identity parity");
 }
 const pairs=runs.filter(x=>x.eligible).map(x=>{let [a,b,c,d]=x.branches;return {tableSeed:x.tableSeed,dynamicsSeed:x.dynamicsSeed,ageMismatch:x.ageMismatch,targetPriorUses:x.target.uses,targetPriorSavings:x.target.savings,intact:a.transforms,targeted:b.transforms,random:c.transforms,contextDisabled:d.transforms,targetLoss:a.transforms-b.transforms,randomLoss:a.transforms-c.transforms,contextLoss:a.transforms-d.transforms,targetedWorseThanRandom:b.transforms<c.transforms,disabledProposals:d.disabledProposals,disabledSuccess:d.disabledSuccess}});
 return {runtime:"V8",replay:true,continuationParity:true,windowColumns:["transforms","maintenance","formed","decayed","savings","transformation"],eligible:pairs.length,criterion:12,confirmatory:false,pairs,runs};
}
if(typeof module !== 'undefined') module.exports={continuation,diagnostic,run};
if(typeof require !== 'undefined' && require.main===module){const parents=require('./economics-local.json').runs;console.log(JSON.stringify(run(parents,require('./economics.js').economics)));}
