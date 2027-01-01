// DT004R2: presentation-only, bounded-error interior fan reduction.
// Native physical cells, inventories, material/feature queries and signed solids
// are untouched. Every candidate has the complete native perimeter.
const EPS=1e-10;
export const LOD_CONTRACT=Object.freeze({blockCells:5,maxVerticalErrorM:.24,coarsenPixels:.45,refinePixels:.8,authority:'camera presentation only: no physical state or patch change'});
const key=(x,z)=>x+','+z;
const orient=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
function fanAt(fan,x,z){const p={x,z};for(const [a,b,c] of fan){const den=orient(a,b,c),u=orient(b,c,p)/den,v=orient(c,a,p)/den,w=1-u-v;if(u>=-EPS&&v>=-EPS&&w>=-EPS)return u*a.y+v*b.y+w*c.y;}throw Error('LOD fan uncovered point');}
export function planTerrainLOD(surface,frame,region,{enabled=true}={}){
 const {size:n,spacing:s,heights:hs}=frame,N=n-1,H=N*s/2,blocks=new Map(),byChunk=new Map();let accepted=0,rejected=0,maxErrorM=0,removed=0,checks=0;
 const bounds=region.atlasWindow.bounds,origin=region.atlasWindow.origin,events=region.atlasDescriptor.features??[],B=LOD_CONTRACT.blockCells;
 const point=(i,j)=>({x:i*s-H,z:j*s-H,y:hs[j*n+i]});
 // Preserve the entire inherited crater, strata and signed patch tile at native
 // detail; also preserve all actual macro event support in adjacent tiles.
 const protectedBlock=(i,j)=>region.atlasWindow.key==='centre'||events.some(e=>{const x=origin[0]+i*s-H,z=origin[1]+j*s-H,r=e.radius??e.worldSupport?.radiusM;if(!Number.isFinite(r))return true;return Math.hypot(e.x-Math.max(x,Math.min(x+B*s,e.x)),e.z-Math.max(z,Math.min(z+B*s,e.z)))<=r+s;});
 const sample=(x,z)=>surface.sample(x,z);
 for(const [chunk,ids] of surface.chunks){
  const set=new Set(ids),plans=[];byChunk.set(chunk,plans);if(!enabled)continue;
  let minI=N,minJ=N,maxI=0,maxJ=0;for(const id of ids){const i=id%N,j=Math.floor(id/N);minI=Math.min(minI,i);minJ=Math.min(minJ,j);maxI=Math.max(maxI,i);maxJ=Math.max(maxJ,j);}
  for(let j=minJ;j+B<=maxJ+1;j+=B)for(let i=minI;i+B<=maxI+1;i+=B){
   if(protectedBlock(i,j)){rejected++;continue;}
   const cells=[];let ok=true;for(let z=j;z<j+B;z++)for(let x=i;x<i+B;x++){const id=z*N+x,m=surface.cells[id];cells.push(id);if(!set.has(id)||m.level!==1||m.edge.some(e=>e!==1))ok=false;}
   if(!ok){rejected++;continue;}
   const C=point(i+2,j+2),per=[];for(let k=0;k<B;k++)per.push(point(i,j+k));for(let k=0;k<B;k++)per.push(point(i+k,j+B));for(let k=0;k<B;k++)per.push(point(i+B,j+B-k));for(let k=0;k<B;k++)per.push(point(i+B-k,j));
   const fan=per.map((p,k)=>[C,p,per[(k+1)%per.length]]),pkeys=new Set([C,...per].map(p=>key(p.x,p.z)));let err=0;
   // Every local extremum survives, including plateau edges where strictly
   // different neighbours exist. Native triangle interior has no new extrema.
   for(let z=j;z<=j+B&&ok;z++)for(let x=i;x<=i+B&&ok;x++){
    const P=point(x,z);if(!pkeys.has(key(P.x,P.z))){const a=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz)a.push(hs[(z+dz)*n+x+dx]);if(a.every(y=>P.y>=y)&&a.some(y=>P.y>y)||a.every(y=>P.y<=y)&&a.some(y=>P.y<y))ok=false;}
    err=Math.max(err,Math.abs(fanAt(fan,P.x,P.z)-P.y));checks++;
   }
   if(!ok||err>LOD_CONTRACT.maxVerticalErrorM){rejected++;continue;}
   // Overlay vertices of the two PL meshes consist of native vertices, fan
   // vertices (subset of native), and crossings of their straight edges.
   // Native level-1 edges lie on x, z, x+z lattice lines. Test every crossing;
   // max absolute piecewise-linear discrepancy is attained at an overlay vertex.
   for(const P of per){const dx=P.x-C.x,dz=P.z-C.z;for(const [a,b,off] of [[C.x,dx,H],[C.z,dz,H],[C.x+C.z,dx+dz,2*H]]){if(Math.abs(b)<EPS)continue;const lo=Math.ceil((Math.min(a,a+b)+off)/s),hi=Math.floor((Math.max(a,a+b)+off)/s);for(let u=lo;u<=hi;u++){const t=(u*s-off-a)/b;if(t<=EPS||t>=1-EPS)continue;const x=C.x+t*dx,z=C.z+t*dz,y=C.y+t*(P.y-C.y);err=Math.max(err,Math.abs(sample(x,z)-y));checks++;}}}
   if(err>LOD_CONTRACT.maxVerticalErrorM){rejected++;continue;}
   const b={id:i+':'+j,i,j,cells,fan,perimeter:per,errorM:err,fullTriangles:2*B*B,farTriangles:4*B};blocks.set(cells[0],b);plans.push(b);accepted++;removed+=b.fullTriangles-b.farTriangles;maxErrorM=Math.max(maxErrorM,err);
  }
 }
 const lookup=new Map();for(const b of blocks.values())for(const id of b.cells)lookup.set(id,b);
 const presentationHeight=(x,z)=>{const i=Math.max(0,Math.min(N-1,Math.floor((x+H)/s))),j=Math.max(0,Math.min(N-1,Math.floor((z+H)/s))),b=lookup.get(j*N+i);return b?fanAt(b.fan,x,z):surface.sample(x,z);};
 return {blocks,byChunk,lookup,presentationHeight,report:{accepted,rejected,checks,maxErrorM,removedTriangles:removed,nativeTriangles:surface.report.triangles,farTriangles:surface.report.triangles-removed,contract:LOD_CONTRACT}};
}
export function chooseTerrainLOD(previous,pixels){if(!Number.isFinite(pixels)||pixels<0)return 'fine';return previous==='far'?(pixels>LOD_CONTRACT.refinePixels?'fine':'far'):(pixels<LOD_CONTRACT.coarsenPixels?'far':'fine');}
