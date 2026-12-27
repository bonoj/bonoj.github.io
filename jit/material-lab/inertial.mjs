// Local-inertial shallow film: staggered face discharge (m²/s), hydrostatic head, linear drag.
// No advective momentum, surface tension or calibrated contact-line model.
import {createHydrology} from './hydrology.mjs';
export function createInertial(options={}){
 const a=createHydrology(options),{n,dx,h,z}=a,area=dx*dx,N=n*n,qx=new Float64Array(N),qy=new Float64Array(N),out=new Float64Array(N),scale=new Float64Array(N),dh=new Float64Array(N);let elapsed=0,drained=0,added=0;
 const g=9.81,drag=8;
 function step(dt=.025){if(!Number.isFinite(dt)||dt<=0)throw Error('Invalid dt');let remaining=dt;while(remaining>1e-12){let max=0;for(let v of h)max=Math.max(max,v);let t=Math.min(remaining,.01,.2*dx/Math.sqrt(g*Math.max(max,1e-8)));out.fill(0);dh.fill(0);
 const face=(i,j,old,c)=>{let head=h[i]+z[i]-h[j]-z[j],depth=Math.max(0,Math.max(h[i]+z[i],h[j]+z[j])-Math.max(z[i],z[j]));return (old+g*depth*head*t/dx*c)/(1+drag*t)};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*n+x;qx[i]=x<n-1?face(i,i+1,qx[i],1):.02*h[i];qy[i]=y<n-1?face(i,i+n,qy[i],a.mode==='fabrication'?.12:1):0;for(let [q,j] of [[qx[i],i+1],[qy[i],i+n]]){if(q>=0)out[i]+=q*t/dx;else out[j]+=-q*t/dx}}
 for(let i=0;i<N;i++)scale[i]=out[i]>h[i]?h[i]/out[i]:1;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*n+x;qx[i]*=scale[qx[i]>=0?i:i+1];qy[i]*=scale[qy[i]>=0?i:i+n];let u=qx[i]*t/dx,v=qy[i]*t/dx;dh[i]-=u+v;if(x<n-1)dh[i+1]+=u;else drained+=u*area;if(y<n-1)dh[i+n]+=v}
 for(let i=0;i<N;i++)h[i]=Math.max(0,h[i]+dh[i]);remaining-=t}elapsed+=dt}
 return {...a,step,pour(liters=.1){a.pour(liters);added+=liters*.001},stats(){let s=a.stats();return {...s,elapsed,added,discharged:drained,budgetError:added-drained-s.volume,peakFlux:Math.max(...qx.map(Math.abs),...qy.map(Math.abs))}},reset(){a.reset();qx.fill(0);qy.fill(0);elapsed=drained=added=0}};
}
