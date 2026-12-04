// Direct optical arc reconstruction: fit side boundaries, excluding eyelid cuts.
const median=a=>{let b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)]};
function solve(A,b){
 let M=A.map((r,i)=>[...r,b[i]]);
 for(let i=0;i<3;i++){let k=i;for(let j=i+1;j<3;j++)if(Math.abs(M[j][i])>Math.abs(M[k][i]))k=j;[M[i],M[k]]=[M[k],M[i]];if(Math.abs(M[i][i])<1e-8)return null;let d=M[i][i];M[i]=M[i].map(x=>x/d);for(let j=0;j<3;j++)if(j!==i){let t=M[j][i];M[j]=M[j].map((x,k)=>x-t*M[i][k]);}}
 return M.map(r=>r[3]);
}
export function fitArc(gray,w,h,base,bounds){
 if(!base||base.p90<35||base.p50<16||base.p90-base.p02<15)return {reason:'underexposed',fit:null,glint:null};
 const [x0,y0,x1,y1]=bounds,span=x1-x0,cy0=(y0+y1)/2,cx0=(x0+x1)/2;
 // Recover outermost dark-run boundary pairs. Bridge small holes caused by reflections.
 const rows=[];
 for(let y=Math.max(2,Math.ceil(y0+2));y<Math.min(h-2,y1-2);y++){
  let runs=[],a=-1,last=-1;
  for(let x=Math.max(2,Math.ceil(x0));x<Math.min(w-2,x1);x++){
   if(base.binary[y*w+x]){if(a<0)a=x;else if(x-last>Math.max(3,span*.065)){runs.push([a,last]);a=x}last=x;}
  }
  if(a>=0)runs.push([a,last]);runs.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
  const r=runs[0];if(!r||r[1]-r[0]<span*.12||r[1]-r[0]>span*.65)continue;
  const [l,k]=r;if(!base.mask[y*w+l-1]||!base.mask[y*w+k+1])continue;
  const inside=(gray[y*w+l]+gray[y*w+k])/2,outside=(gray[y*w+l-2]+gray[y*w+k+2])/2;
  if(outside-inside<4)continue;
  rows.push({y,l,r:k,mid:(l+k)/2,width:k-l});
 }
 if(rows.length<6)return {reason:'insufficient side arcs',fit:null,glint:null};
 const mid=median(rows.map(r=>r.mid)),wide=median(rows.map(r=>r.width));
 const keep=rows.filter(r=>Math.abs(r.mid-mid)<span*.09&&r.width>wide*.65&&r.width<wide*1.4);
 if(keep.length<6||keep.at(-1).y-keep[0].y<Math.max(5,span*.045))return {reason:'inconsistent side arcs',fit:null,glint:null};
 // Circle least squares in centered/scaled coordinates, then reject poor fit.
 let pts=keep.flatMap(r=>[[r.l,r.y],[r.r,r.y]]);
 const A=Array.from({length:3},()=>[0,0,0]),b=[0,0,0];
 for(const p of pts){let x=(p[0]-mid)/span,y=(p[1]-cy0)/span,v=[2*x,2*y,1],z=x*x+y*y;for(let i=0;i<3;i++){b[i]+=v[i]*z;for(let j=0;j<3;j++)A[i][j]+=v[i]*v[j];}}
 let s=solve(A,b);if(!s)return {reason:'degenerate arcs',fit:null,glint:null};
 const cx=mid+s[0]*span,cy=cy0+s[1]*span,r=span*Math.sqrt(s[2]+s[0]**2+s[1]**2);
 const error=median(pts.map(p=>Math.abs(Math.hypot(p[0]-cx,p[1]-cy)-r)));
 if(![cx,cy,r,error].every(Number.isFinite)||r<span*.065||r>span*.32||Math.abs(cy-cy0)>span*.19||Math.abs(cx-cx0)>span*.33||error>Math.max(2.5,r*.13))return {reason:'arc geometry rejected',fit:null,glint:null};
 const fit={cx,cy,major:r,minor:r,angle:0,error,rows:keep.length};
 // Find a compact bright island inside the reconstructed dark region.
 let glint=null,peak=0,bright=[];
 for(let y=Math.max(1,Math.floor(cy-r*.8));y<Math.min(h-1,cy+r*.8);y++)for(let x=Math.max(1,Math.floor(cx-r*.8));x<Math.min(w-1,cx+r*.8);x++){
  if(Math.hypot(x-cx,y-cy)>r*.8||!base.mask[y*w+x])continue;let v=gray[y*w+x];peak=Math.max(peak,v);bright.push([x,y,v]);
 }
 const cut=Math.max(base.p90+12,peak-25,75);
 const points=bright.filter(p=>p[2]>=cut);
 if(points.length>=2&&points.length<=Math.PI*r*r*.12){
  let sx=0,sy=0,sw=0;for(let p of points){let k=p[2]-cut+1;sx+=p[0]*k;sy+=p[1]*k;sw+=k}let x=sx/sw,y=sy/sw;
  if(points.every(p=>Math.hypot(p[0]-x,p[1]-y)<Math.max(4,r*.35)))glint={x,y,peak,count:points.length};
 }
 return {reason:'side arcs',fit,glint};
}
