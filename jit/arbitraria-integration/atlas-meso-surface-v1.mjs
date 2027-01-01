// DT004C collared atlas windows. Reuse the exact TS03 conforming mesh operator;
// crop one coarse cell at each outer edge, preserving canonical neighbor fan
// levels and shared physical edge anchors without a second terrain sampler.
import {createMesoSurface} from './meso-surface-v1.mjs';
const check=(v,m)=>{if(!v)throw Error(m)};
export function createAtlasMesoSurface(frame,collar,previous=null){
 const n=frame.size,s=frame.spacing,N=n-1,half=N*s/2,cn=n+2,E=cn-1,chunkCells=10,chunkN=Math.ceil(N/chunkCells);
 check(collar.size===cn&&collar.spacing===s&&collar.heights.length===cn*cn,'atlas one-cell collar');
 for(let z=0;z<n;z++)for(let x=0;x<n;x++)check(frame.heights[z*n+x]===collar.heights[(z+1)*cn+x+1],'atlas collar anchors');
 const old=previous?.extended??null,extended=createMesoSurface(collar,{previous:old,chunkCells}),priorChanged=new Set(extended.changedCells),cells=[],chunks=new Map(),dirtyChunks=new Set(),changedCells=[];let refined=0,transitions=0,triangles=0,vertices=0,maxResidual=0,global=0,fallbacks=0;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  const k=z*N+x,ext=(z+1)*E+x+1,c=extended.cells[ext];cells.push(c);
  const ci=Math.floor(z/chunkCells)*chunkN+Math.floor(x/chunkCells);if(!chunks.has(ci))chunks.set(ci,[]);chunks.get(ci).push(k);
  if(priorChanged.has(ext)){changedCells.push(k);for(let l=Math.max(0,z-1);l<=Math.min(N-1,z+1);l++)for(let m=Math.max(0,x-1);m<=Math.min(N-1,x+1);m++)dirtyChunks.add(Math.floor(l/chunkCells)*chunkN+Math.floor(m/chunkCells));}
  if(c.level>1)refined++;else if(c.edge.some(v=>v>1))transitions++;
  triangles+=c.indices.length/3;vertices+=c.verts.length;maxResidual=Math.max(maxResidual,Math.abs(c.residual));global+=c.residual;if(c.fallback)fallbacks++;
 }
 const sample=(x,z)=>Math.abs(x)<=half+1e-9&&Math.abs(z)<=half+1e-9?extended.sample(Math.max(-half,Math.min(half,x)),Math.max(-half,Math.min(half,z))):null;
 return {extended,size:n,spacing:s,half,chunkCells,chunkN,cells,chunks,changedCells,dirtyChunks:[...dirtyChunks].sort((a,b)=>a-b),sample,report:{sourceNodes:n*n,collarSourceNodes:cn*cn,refinedCells:refined,transitionCells:transitions,totalCells:N*N,triangles,cellVertexRefs:vertices,changedCells:changedCells.length,dirtyChunks:dirtyChunks.size,totalChunks:chunkN*chunkN,maxCellVolumeResidualM3:maxResidual,globalIntegralDeltaM3:global,boundedFallbacks:fallbacks,reference:'discrete conservative reconstruction from shared atlas source and one-cell neighbor collar; exact old triangular cell integral/range/seam; coarser overview is presentation only'}};
}
