// Camera-relative, weak-perspective geometric candidate. Not metric eye tracking.
// Camera coordinates: +x image right, +y image down, +z away from camera.
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a),unit=a=>{let l=norm(a);return l>1e-8?mul(a,1/l):null},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mid=(a,b)=>mul(add(a,b),.5);
export function intersectScreen(origin,dir){
 if(!origin.every(Number.isFinite)||!dir.every(Number.isFinite)||origin[2]<=0||dir[2]>=-1e-5)return null;
 const t=-origin[2]/dir[2];return [origin[0]+t*dir[0],origin[1]+t*dir[1]];
}
export function relativeFeatures(p,w,h){
 if(!p||p.length<478||!(w>0&&h>0))return null;
 const at=i=>[p[i].x*w,p[i].y*h,p[i].z*w];
 const a=at(33),b=at(263),c=mid(a,b),span=norm(sub(b,a));
 if(!Number.isFinite(span)||span<20)return null;
 const right=unit(sub(b,a));if(!right)return null;
 const vertical=sub(at(152),at(10)),down=unit(sub(vertical,mul(right,dot(vertical,right))));if(!down)return null;
 const back=unit(cross(right,down));if(!back||back[2]<.35)return null;
 // Unknown true camera focal length and eye separation: a virtual pinhole in
 // units of outer-eye span. Calibration maps its plane coordinates to display.
 const depth=.85*w/span;
 const origin=q=>[(q[0]-w*.5)/span,(q[1]-h*.5)/span,depth+(q[2]-c[2])/span];
 const eye=(i,j,k)=>{
  const A=at(i),B=at(j),I=at(k),M=mid(A,B),width=norm(sub(B,A));if(width<4)return null;
  // Eye-local iris displacement, using a face-fixed basis to remove roll.
  const delta=sub(I,M),u=dot(delta,right)/width,v=dot(delta,down)/width;
  // A deliberately approximate eyeball direction. Gains are priors, not
  // anatomical measurements; remaining offset/gain corrected by calibration.
  const direction=add(mul(back,-1),add(mul(right,2.5*u),mul(down,2.5*v)));
  const eyeOrigin=origin(add(M,mul(back,.11*span))),hit=intersectScreen(eyeOrigin,direction);
  return hit?{hit,u,v}:null;
 };
 const l=eye(33,133,468),r=eye(362,263,473);if(!l||!r)return null;
 const center=mid(l.hit,r.hit),o=origin(c);
 const f=[center[0],center[1],(l.u+r.u)/2,(l.v+r.v)/2,back[0],back[1],right[1],o[0],o[1],depth];
 return f.every(Number.isFinite)?{f,pose:[back[0],back[1],right[1],o[0],o[1],depth],hits:[l.hit,r.hit]}:null;
}
