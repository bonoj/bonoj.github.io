// E001b matched branch ablation
function initial(seed){let s={seed,rng:seed>>>0,t:0,sites:[],bonds:Array(64).fill(0),born:Array(64).fill(0),uses:Array(64).fill(0),energy:0,supplied:0,dissipated:0,maintenance:0,formation:0,cleavage:0,transformation:0,formed:0,cleaved:0,forced:0,transforms:0,catalytic:0,count:0,removed:0};for(let i=0;i<64;i++)s.sites.push(rand(s,4));return s}
function rand(s,n){let x=s.rng;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng%n}
function step(s){s.t++;s.supplied+=3;s.energy+=3;if(s.energy>128){s.dissipated+=s.energy-128;s.energy=128}
 const pay=n=>{if(s.energy<n)return false;s.energy-=n;return true};
 const upkeep=()=>1+Math.ceil(s.count/8);
 const remove=i=>{s.bonds[i]=0;s.born[i]=0;s.uses[i]=0;s.count--;s.cleaved++};
 while(s.energy<upkeep()&&s.count){let i=rand(s,64);while(!s.bonds[i])i=(i+1)%64;remove(i);s.forced++}
 const m=upkeep();if(!pay(m))throw Error("maintenance");s.maintenance+=m;
 const i=rand(s,64),j=(i+1)%64,op=rand(s,3);
 if(op===0&&!s.bonds[i]&&pay(2)){s.bonds[i]=1;s.born[i]=s.t;s.uses[i]=0;s.count++;s.formation+=2;s.formed++}
 if(op===1&&s.bonds[i]&&pay(1)){remove(i);s.cleavage++}
 if(op===2){const k=(i+63)%64,cat=!!s.bonds[k]&&s.sites[k]===0&&s.sites[i]===1,cost=cat?2:4;if(pay(cost)){s.sites[j]=(s.sites[j]+1+rand(s,3))%4;s.transformation+=cost;s.transforms++;if(cat){s.catalytic++;s.uses[k]++}}}
 if(s.supplied!==s.energy+s.dissipated+s.maintenance+s.formation+s.cleavage+s.transformation||s.count!==s.bonds.reduce((a,b)=>a+b,0)||s.formed-s.cleaved-s.removed!==s.count||s.bonds.some((b,i)=>(b!==0&&b!==1)||!!b!==!!s.born[i]||(!b&&s.uses[i]))||s.sites.some(x=>x<0||x>3)||s.energy<0||s.energy>128)throw Error("invariant "+s.t);
}
function experiment(seed){const parent=initial(seed);for(let t=0;t<20000;t++)step(parent);
 const live=parent.bonds.map((b,i)=>b?i:-1).filter(i=>i>=0),n=Math.floor(live.length/2),ranked=live.slice().sort((a,b)=>parent.uses[b]-parent.uses[a]||a-b);
 const selection={rng:(seed^0x9e3779b9)>>>0},pool=live.slice(),random=[];for(let i=0;i<n;i++)random.push(pool.splice(rand(selection,pool.length),1)[0]);
 const branches=[["unmodified",[]],["targeted-tie-break",ranked.slice(0,n)],["random",random]].map(([mode,edges])=>{
 const s=JSON.parse(JSON.stringify(parent));for(const i of edges){s.bonds[i]=0;s.born[i]=0;s.uses[i]=0;s.count--;s.removed++}
 const windows=[];let last=s.transforms,first=null;for(let t=1;t<=10000;t++){step(s);if(first===null&&s.transforms>parent.transforms)first=t;if(t%1000===0){windows.push(s.transforms-last);last=s.transforms}}
 const delta=Object.fromEntries(["supplied","dissipated","maintenance","formation","cleavage","transformation","formed","cleaved","forced","transforms","catalytic"].map(k=>[k,s[k]-parent[k]]));
 return {mode,edges,interventionEnergy:0,removedUses:edges.reduce((a,i)=>a+parent.uses[i],0),delta,final:s,windows,firstTransformationTick:first,replacementEnergyOnRemovedEdges:2*edges.filter(i=>s.bonds[i]).length,finalReoccupiedRemovedEdges:edges.filter(i=>s.bonds[i]).length};});
 const base=branches[0].delta.transforms;for(const b of branches){b.throughputDegradation=base?1-b.delta.transforms/base:null;b.recoveryTime=null}
 return {seed,parent,positiveTargets:live.filter(i=>parent.uses[i]>0).length,branches};
}
function ablation(){const runs=[1,2,3,4,5].map(experiment);if(JSON.stringify(runs)!==JSON.stringify([1,2,3,4,5].map(experiment)))throw Error("replay");return {method:"Remove floor(live bonds/2) at branch boundary; targeted ranks current identity uses descending, ties by edge index; random samples without replacement using separate RNG. Both interventions externally imposed zero modeled energy, equal removal count. Unmodified clone retains RNG. Recovery time undefined if unmodified throughput zero; first transformation and 1000-tick counts separately recorded. Replacement energy is lower bound (2 per removed edge occupied at end), not identity restoration. No retuning.",runtime:"V8 serialized functions",replay:true,invariants:"every tick",runs}}
if(typeof module !== 'undefined') module.exports={initial,step,experiment,ablation};
if(typeof require !== 'undefined' && require.main===module) console.log(JSON.stringify(ablation(),null,2));
