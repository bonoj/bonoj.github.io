// Uniform self-weight, rectangular section, two ideal vertical point reactions.
export function spanEquilibrium({length:L,width:b,height:h,weight:W,supports:[a,c],bendingLimit}){
 if(![L,b,h,W,a,c,bendingLimit].every(Number.isFinite)||Math.min(L,b,h,W,bendingLimit)<=0||a<0||c>L||c<=a)throw Error('span parameters');
 const q=W/L,R2=W*(L/2-a)/(c-a),R1=W-R2;
 if(R1<0||R2<0)throw Error('span uplift');
 const moment=x=>-q*x*x/2+R1*Math.max(0,x-a)+R2*Math.max(0,x-c);
 const points=[0,a,c,L],stationary=R1/q;if(stationary>a&&stationary<c)points.push(stationary);
 const peak=Math.max(...points.map(x=>Math.abs(moment(x)))),stress=peak/(b*h*h/6);
 if(!Number.isFinite(stress)||stress>bendingLimit)throw Error('span bending');
 return {reactions:[R1,R2],peakMoment:peak,bendingStress:stress,forceResidual:R1+R2-W,momentResidual:R1*a+R2*c-W*L/2};
}
