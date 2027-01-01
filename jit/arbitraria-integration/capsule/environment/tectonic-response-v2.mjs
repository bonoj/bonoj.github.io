import {compressiveFold} from '../qualification/beyond/geological-history.mjs';
// Regional kinematic descriptions, not physical mantle or material simulation.
// The same evaluator supplies an analytic *component* reference, not a new current surface.
export function analyticTectonicDelta({kind,x,z,radius,amplitude,angle},spacing,X,Z){
 if(!['uplift-fold','rift'].includes(kind))return null;
 const dx=X-x,dz=Z-z,r=Math.hypot(dx,dz)/radius;if(r>=1)return 0;
 const taper=(1-r*r)**2,q=(dx*Math.cos(angle)+dz*Math.sin(angle))/radius;
 if(kind==='uplift-fold'){const ridge=Math.exp(-((q/.34)**2)),fold=compressiveFold(dx/spacing,dz/spacing,()=>0,{angle,wavelength:radius/spacing*.48,amplitude:amplitude*.20,noisePhase:0});return taper*(amplitude*.82*ridge+fold);}
 const trench=Math.exp(-((q/.20)**2)),shoulder=Math.exp(-(((Math.abs(q)-.36)/.12)**2));return taper*amplitude*(-trench+.12*shoulder);
}
export function distinctResponse(d,{kind,x,z,radius,amplitude,angle,tectonic}){
 const n=d.size,s=d.spacing,half=(n-1)*s/2,old=d.heights,normal=[Math.cos(angle),Math.sin(angle)],tangent=[-normal[1],normal[0]],horizontal=[];
 const sample=(x,z)=>{const u=(x+half)/s,v=(z+half)/s;if(u<0||v<0||u>n-1||v>n-1)throw Error('shear source outside grid');const a=Math.min(n-2,Math.floor(u)),b=Math.min(n-2,Math.floor(v)),i=u-a,j=v-b,k=b*n+a;return (1-j)*((1-i)*old[k]+i*old[k+1])+j*((1-i)*old[k+n]+i*old[k+n+1]);};
 if(kind==='shear'&&(Math.abs(x)+radius>half||Math.abs(z)+radius>half))throw Error('shear support must be interior');
 let lo=0,hi=0,total=0,nChanged=0;
 const heights=old.map((h,i)=>{
  const X=i%n*s-half,Z=Math.floor(i/n)*s-half,dx=X-x,dz=Z-z,r=Math.hypot(dx,dz)/radius;
  if(r>=1||kind==='observation')return h;
  const taper=(1-r*r)**2,q=(dx*normal[0]+dz*normal[1])/radius;let out=h;
  if(kind==='uplift-fold'||kind==='rift'){
   out=h+analyticTectonicDelta({kind,x,z,radius,amplitude,angle},s,X,Z);
  }else if(kind==='shear'){
   // Opposite signed slips about boundary centre, continuous collar. Inverse map
   // of pre-event heights, not a vertical fault stamp; a flat prior stays flat.
   const slip=amplitude*.5*Math.tanh(q/.12)*taper*tectonic.lateralSign;
   const ux=tangent[0]*slip,uz=tangent[1]*slip;
   if(Math.abs(slip)>1e-12){horizontal.push([i,ux,uz]);out=sample(X-ux,Z-uz);}
  }
  // Regional serialized heights use a fixed one-micrometre lattice for portable replay.
  if(out!==h)out=Math.round(out*1e6)/1e6;
  if(out!==h){nChanged++;lo=Math.min(lo,out-h);hi=Math.max(hi,out-h);total+=out-h;}return out;
 });
 return {heights,receipt:{schema:1,operator:kind,support:{x,z,radius},changedNodes:nChanged,minDeltaM:lo,maxDeltaM:hi,meanGridDeltaM:total/old.length,horizontalDisplacement:horizontal,horizontalConvention:'forward local node displacement in metres; inverse sample of previous heights; nonconservative proxy',heightQuantumM:0.000001,volumeConservation:'unsupported'}};
}
