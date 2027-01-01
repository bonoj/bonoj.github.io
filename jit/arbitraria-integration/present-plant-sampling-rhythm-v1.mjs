// The existing Stratum host's deterministic guild-cover representative rule.
// No plant identities/biomass are created in the native environment owner.
export function plantHash(i,j){let n=Math.imul(i+1,374761393)^Math.imul(j+1,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
export function fieldSampler(frame){const n=frame.size,s=frame.spacing,H=(n-1)*s/2;return (a,x,z)=>{let u=Math.max(0,Math.min(n-1,(x+H)/s)),v=Math.max(0,Math.min(n-1,(z+H)/s)),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),p=u-i,q=v-j,k=j*n+i;return a[k]*(1-p)*(1-q)+a[k+1]*p*(1-q)+a[k+n]*(1-p)*q+a[k+n+1]*p*q;};}
export function presentPlantSamples(frame,surface){const n=frame.size,s=frame.spacing,H=(n-1)*s/2,cover=frame.cover.map(a=>a.reduce((u,v)=>u+v,0)),sample=fieldSampler(frame),chunks=new Map(),all=[];
 for(let j=0;j<5;j++)for(let i=0;i<n*n;i++){if(frame.ocean[i]||frame.depth[i]>.35)continue;for(let k=0;k<2;k++){if(plantHash(i,k+j*29)>frame.cover[i][j]*1.5)continue;
  const x=Math.max(-H,Math.min(H,(i%n-(n-1)/2)*s+(plantHash(i,k+100)-.5)*s)),z=Math.max(-H,Math.min(H,(Math.floor(i/n)-(n-1)/2)*s+(plantHash(i,k+200)-.5)*s)),wet=sample(frame.depth,x,z);if(wet>.35)continue;
  const y=surface.sample(x,z),r=plantHash(i,k+300),q={id:j+':'+i+':'+k,cell:i,guild:j,x,y,z,r,cover:sample(cover,x,z),wet},chunk=Math.floor(Math.floor(i/n)/10)+':'+Math.floor((i%n)/10);all.push(q);if(!chunks.has(chunk))chunks.set(chunk,[]);chunks.get(chunk).push(q);
 }}
 return {chunks,all,proof:all.map(p=>[p.id,Math.round(p.x*1e6),Math.round(p.y*1e6),Math.round(p.z*1e6)])};
}

export async function presentPlantSamplesSliced(frame,surface,breathe){const n=frame.size,s=frame.spacing,H=(n-1)*s/2,cover=frame.cover.map(a=>a.reduce((u,v)=>u+v,0)),sample=fieldSampler(frame),chunks=new Map(),all=[];
 for(let j=0;j<5;j++)for(let i=0;i<n*n;i++){if((i&511)===0){const y=breathe();if(y)await y;}if(frame.ocean[i]||frame.depth[i]>.35)continue;for(let k=0;k<2;k++){if(plantHash(i,k+j*29)>frame.cover[i][j]*1.5)continue;
  const x=Math.max(-H,Math.min(H,(i%n-(n-1)/2)*s+(plantHash(i,k+100)-.5)*s)),z=Math.max(-H,Math.min(H,(Math.floor(i/n)-(n-1)/2)*s+(plantHash(i,k+200)-.5)*s)),wet=sample(frame.depth,x,z);if(wet>.35)continue;
  const y=surface.sample(x,z),r=plantHash(i,k+300),q={id:j+':'+i+':'+k,cell:i,guild:j,x,y,z,r,cover:sample(cover,x,z),wet},chunk=Math.floor(Math.floor(i/n)/10)+':'+Math.floor((i%n)/10);all.push(q);if(!chunks.has(chunk))chunks.set(chunk,[]);chunks.get(chunk).push(q);
 }}
 return {chunks,all,proof:all.map(p=>[p.id,Math.round(p.x*1e6),Math.round(p.y*1e6),Math.round(p.z*1e6)])};
}
