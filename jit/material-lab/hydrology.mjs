// Finite thin-film hydraulic experiment. SI units; diffusive head flux, not inertial SWE.
export const modes=['flat','slope','fabrication','network'];
export function createHydrology({n=64,size=1,mode='flat',amplitude=.001,diffusivity=.02,outletConductance=.02}={}){
 if(!modes.includes(mode)||!Number.isInteger(n)||n<4||!(size>0)||!(diffusivity>0)||!(amplitude>=0))throw Error('Invalid hydraulic descriptor');
 const dx=size/n,area=dx*dx,N=n*n,z=new Float64Array(N),h=new Float64Array(N),delta=new Float64Array(N);
 let elapsed=0,added=0,discharged=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let u=(x+.5)/n,v=(y+.5)/n;z[y*n+x]=amplitude*(mode==='slope'?1-u:mode==='network'?(1-u)+.35*Math.abs(v-.5-.15*Math.sin(2*Math.PI*u)):mode==='fabrication'?.15*(1-u)+.2*(1-Math.cos(2*Math.PI*v*8)):0)}
 const volume=()=>h.reduce((a,b)=>a+b,0)*area;
 function pour(liters=0.1){if(!Number.isFinite(liters)||liters<0)throw Error('Invalid pour');let ids=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(Math.hypot((x+.5)/n-.25,(y+.5)/n-.5)<.12)ids.push(y*n+x);if(!ids.length)throw Error('No pour cells');for(let i of ids)h[i]+=liters*.001/(ids.length*area);added+=liters*.001}
 function step(dt=.01){if(!Number.isFinite(dt)||dt<=0)throw Error('Invalid dt');let count=Math.ceil(dt*diffusivity/(.2*dx*dx)),sub=dt/count;
 for(let k=0;k<count;k++){delta.fill(0);const flux=(i,j,c)=>{let head=h[i]+z[i]-h[j]-z[j],donor=head>=0?h[i]:h[j];let q=c*diffusivity*sub/(dx*dx)*Math.min(1,donor/.0001)*head;q=Math.max(-h[j]*.2,Math.min(h[i]*.2,q));delta[i]-=q;delta[j]+=q};for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*n+x;if(x+1<n)flux(i,i+1,1);if(y+1<n)flux(i,i+n,mode==='fabrication'?.12:1);if(x===n-1){let q=Math.min(h[i]*.2,outletConductance*sub/dx*h[i]);delta[i]-=q;discharged+=q*area}}for(let i=0;i<N;i++)h[i]+=delta[i]}elapsed+=dt}
 function stats(){let wet=0,cx=0,max=0;for(let i=0;i<N;i++){if(h[i]>1e-5)wet++;cx+=h[i]*(i%n+.5)*dx;max=Math.max(max,h[i])}let v=volume();return {elapsed,added,discharged,volume:v,budgetError:added-discharged-v,wetArea:wet*area,centroidX:v?cx*area/v:0,maxDepth:max}}
 return {n,size,mode,amplitude,dx,z,h,pour,step,stats,reset(){h.fill(0);elapsed=added=discharged=0}};
}
