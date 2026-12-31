// Reuse Abyss / Strand dirty-chunk selection (arcana/terrain.js, public
// bonoj/Abyss 409c86a... blob 0a56805683f5f153a08b100868c983cbace61bd3).
// Adapt the inclusive changed lattice-node bounds + one-cell boundary halo
// to arbitrary heightfield dimensions and disjoint edit envelopes.
export function selectDirtyChunks({nx,nz,chunkCells=10,bounds=null}){
 if(!Number.isInteger(nx)||nx<2||!Number.isInteger(nz)||nz<2||!Number.isInteger(chunkCells)||chunkCells<1)throw Error('dirty grid');
 const CX=Math.ceil((nx-1)/chunkCells),CZ=Math.ceil((nz-1)/chunkCells),keys=new Set();
 if(bounds===null){for(let z=0;z<CZ;z++)for(let x=0;x<CX;x++)keys.add(x+CX*z);}
 else for(const b of bounds){if(!b||![b.x0,b.x1,b.z0,b.z1].every(Number.isFinite)||b.x0>b.x1||b.z0>b.z1)throw Error('dirty bounds');
  if(b.x1<0||b.z1<0||b.x0>nx-1||b.z0>nz-1)continue;
  // Identical inclusive node-to-cell halo rule used by Strand's extractor.
  const x0=Math.max(0,Math.floor(Math.max(0,b.x0-1)/chunkCells)),x1=Math.min(CX-1,Math.floor(Math.min(nx-2,b.x1)/chunkCells)),z0=Math.max(0,Math.floor(Math.max(0,b.z0-1)/chunkCells)),z1=Math.min(CZ-1,Math.floor(Math.min(nz-2,b.z1)/chunkCells));
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)keys.add(x+CX*z);
 }
 const chunks=[...keys].sort((a,b)=>a-b).map(k=>{const cx=k%CX,cz=Math.floor(k/CX),x0=cx*chunkCells,z0=cz*chunkCells,x1=Math.min(nx-1,x0+chunkCells),z1=Math.min(nz-1,z0+chunkCells);return {id:k,cx,cz,x0,x1,z0,z1,cells:(x1-x0)*(z1-z0)};});
 return {nx,nz,chunkCells,totalChunks:CX*CZ,totalCells:(nx-1)*(nz-1),dirtyChunks:chunks.length,dirtyCells:chunks.reduce((a,c)=>a+c.cells,0),chunks};
}
export function sourceNodeBounds(changed,{sourceSize,sourceSpacing,renderN,extent,extra=1}){
 const sourceHalf=(sourceSize-1)*sourceSpacing/2,renderStep=extent/(renderN-1),r=sourceSpacing+extra;
 return changed.map(k=>{const x=(k%sourceSize)*sourceSpacing-sourceHalf,z=Math.floor(k/sourceSize)*sourceSpacing-sourceHalf;return {x0:Math.floor((x-r+extent/2)/renderStep),x1:Math.ceil((x+r+extent/2)/renderStep),z0:Math.floor((z-r+extent/2)/renderStep),z1:Math.ceil((z+r+extent/2)/renderStep)};});
}
