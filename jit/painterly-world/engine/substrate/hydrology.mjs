// Closed basin: horizontal free surface derived from volume and sampled bed cells.
export function basin(bed,area,rim,volume){
 if(!bed.length||!bed.every(Number.isFinite)||!Number.isFinite(area)||area<=0||!Number.isFinite(rim)||!Number.isFinite(volume)||volume<0||bed.some(h=>h>=rim))throw Error('invalid basin');
 const capacity=bed.reduce((s,h)=>s+(rim-h)*area,0);if(volume>capacity)throw Error('overflow');
 let lo=Math.min(...bed),hi=rim;for(let i=0;i<60;i++){let m=(lo+hi)/2,v=bed.reduce((s,h)=>s+Math.max(0,m-h)*area,0);if(v>volume)hi=m;else lo=m}
 let level=volume===0?Math.min(...bed):(lo+hi)/2;return {level,capacity,volume,wet:bed.map((h,i)=>level>h&&volume>0?i:null).filter(i=>i!==null)};
}
export function drainage(t){
 let n=t.size,h=t.heights,down=h.map((v,i)=>{let x=i%n,z=Math.floor(i/n),best=-1;for(let [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1],[1,-1],[-1,1]]){let a=x+dx,b=z+dz;if(a<0||a>=n||b<0||b>=n)continue;let j=b*n+a;if(h[j]<v&&(best<0||(v-h[j])/Math.hypot(dx,dz)>(v-h[best])/Math.hypot(best%n-x,Math.floor(best/n)-z)))best=j}return best});
 let accum=h.map(()=>1);for(let i of h.map((_,i)=>i).sort((a,b)=>h[b]-h[a]||a-b))if(down[i]>=0)accum[down[i]]+=accum[i];return {down,accum,sinks:down.map((d,i)=>d<0?i:null).filter(i=>i!==null)};
}
