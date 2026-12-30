// Deterministic site proposals, not yet settlements or committed occupation.
export function regionalSites(frame,{count=5,separation=44}={}){
 const g=frame.land.geology.entities.region.data,w=frame.land.water,n=g.size,s=g.spacing;
 const candidates=[];
 for(let j=2;j<n-2;j++)for(let i=2;i<n-2;i++){
 const k=j*n+i,patch=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)patch.push(k+dz*n+dx);
 const relief=Math.max(...patch.map(p=>g.heights[p]))-Math.min(...patch.map(p=>g.heights[p]));
 if(relief>1.2||patch.some(p=>w.ocean[p]||w.depth[p]>.1))continue;
 const x=(i-(n-1)/2)*s,z=(j-(n-1)/2)*s;
 const cover=patch.reduce((v,p)=>v+frame.cells[p].cover.reduce((a,b)=>a+b,0),0)/9;
 candidates.push({id:'site:'+k,cell:k,x,z,elevation:g.heights[k],relief,cover,score:cover-relief*.1});
 }
 candidates.sort((a,b)=>b.score-a.score||a.cell-b.cell);
 const sites=[];for(const p of candidates){if(sites.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=separation))sites.push(p);if(sites.length===count)break}
 return {sites,candidateCount:candidates.length};
}
