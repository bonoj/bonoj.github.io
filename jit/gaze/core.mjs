export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function features(p,w,h){
 if(!p||p.length<478||!(w>0&&h>0))return null;
 const v=i=>({x:p[i].x*w,y:p[i].y*h}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const eye=(a,b,iris,top,bottom)=>{let A=v(a),B=v(b),I=v(iris),T=v(top),D=v(bottom),dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<4)return null;return {x:((I.x-A.x)*dx+(I.y-A.y)*dy)/(L*L),y:((I.y-(A.y+B.y)/2)*dx-(I.x-(A.x+B.x)/2)*dy)/(L*L),open:dist(T,D)/L}};
 let l=eye(33,133,468,159,145),r=eye(362,263,473,386,374);if(!l||!r)return null;
 let n=v(1),a=v(33),b=v(263),mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},span=dist(a,b);if(span<20)return null;
 let out={f:[(l.x+r.x)/2,(l.y+r.y)/2,(n.x-mid.x)/span,(n.y-mid.y)/span,mid.x/w,mid.y/h],head:[mid.x/w,mid.y/h],span:span/w,open:[l.open,r.open],eye:[l.x,l.y,r.x,r.y],clear:Math.min(l.open,r.open)>=.08};
 return out.f.every(Number.isFinite)?out:null;
}
export function fit(rows){
 if(rows.length<9)return null;
 const n=rows[0].f.length;if(!n||rows.some(r=>r.f.length!==n||!r.f.every(Number.isFinite)))return null;const mean=Array(n).fill(0),sd=Array(n).fill(0);
 for(const r of rows)r.f.forEach((x,i)=>mean[i]+=x/rows.length);
 for(const r of rows)r.f.forEach((x,i)=>sd[i]+=(x-mean[i])**2/rows.length);
 for(let i=0;i<n;i++)sd[i]=Math.max(.004,Math.sqrt(sd[i]));
 const expand=f=>[1,...f.map((x,i)=>(x-mean[i])/sd[i])],m=n+1;
 const A=Array.from({length:m},()=>Array(m+2).fill(0));
 for(const r of rows){let x=expand(r.f);for(let i=0;i<m;i++){for(let j=0;j<m;j++)A[i][j]+=x[i]*x[j];A[i][m]+=x[i]*r.x;A[i][m+1]+=x[i]*r.y;}}
 for(let i=1;i<m;i++)A[i][i]+=1.2;
 for(let i=0;i<m;i++){let k=i;for(let j=i+1;j<m;j++)if(Math.abs(A[j][i])>Math.abs(A[k][i]))k=j;[A[i],A[k]]=[A[k],A[i]];let d=A[i][i];if(Math.abs(d)<1e-9)return null;A[i]=A[i].map(x=>x/d);for(let j=0;j<m;j++)if(j!==i){let t=A[j][i];A[j]=A[j].map((x,k)=>x-t*A[i][k]);}}
 return {mean,sd,bx:A.map(x=>x[m]),by:A.map(x=>x[m+1])};
}
export function predict(model,f){let a=[1,...f.map((x,i)=>(x-model.mean[i])/model.sd[i])];let dot=b=>a.reduce((s,x,i)=>s+x*b[i],0);return [clamp(dot(model.bx)),clamp(dot(model.by))];}

export function eyeGate(f, categories){
 if(!f||!f.clear||!Array.isArray(categories))return false;
 const score=k=>categories.find(c=>c.categoryName===k)?.score;
 const l=score('eyeBlinkLeft'),r=score('eyeBlinkRight');
 return Number.isFinite(l)&&Number.isFinite(r)&&Math.max(l,r)<.35;
}
// Compare fresh withheld fixations to a constant and pose-only comparator.
export function assess(train,test,key,W,H){
 const rows=train.map(r=>({f:r[key],x:r.x,y:r.y}));
 const m=fit(rows);if(!m||!test.length)return null;
 const cx=rows.reduce((s,r)=>s+r.x,0)/rows.length,cy=rows.reduce((s,r)=>s+r.y,0)/rows.length;
 const e=(a,b)=>Math.hypot((a[0]-b.x)*W,(a[1]-b.y)*H);
 const error=test.reduce((s,r)=>s+e(predict(m,r[key]),r),0)/test.length;
 const constant=test.reduce((s,r)=>s+e([cx,cy],r),0)/test.length;
 return {m,error,constant,pass:Number.isFinite(error)&&constant>0&&error<.70*constant};
}
