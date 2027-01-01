// Exact analytic prior used by existing regional genesis, not geological evolution.
export function regionalAnalyticPrior(seed=73,{size=63,spacing=4}={}){
 if(!Number.isSafeInteger(seed))throw Error('seed');
 let state=seed>>>0;const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 if(!Number.isInteger(size)||size<63||size>127||size%2!==1||spacing!==4)throw Error('region extent');
 const half=(size-1)/2,phase=random()*6.283185307179586;
 const hills=Array.from({length:7},()=>({x:(random()-.5)*((size-1)*spacing-28),z:(random()-.5)*((size-1)*spacing-28),r:22+random()*48,h:4+random()*20}));
 const sample=(x,z)=>3+.055*x+2*Math.sin(z/35+phase)+hills.reduce((s,p)=>s+p.h*Math.exp(-((x-p.x)**2+(z-p.z)**2)/p.r**2),0)-5*Math.exp(-(((x-18*Math.sin(z/48+phase))/13)**2));
 const heights=Array.from({length:size*size},(_,i)=>sample((i%size-half)*spacing,(Math.floor(i/size)-half)*spacing));
 return {seed,hills,phase,size,spacing,heights,sample};
}
