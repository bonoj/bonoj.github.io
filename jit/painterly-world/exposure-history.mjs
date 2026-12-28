// Directional rain shelter: ray vs oriented component bounds.
// Bounds are conservative proxies, not exact curved surfaces.
export function shelter(point,direction,parts,exclude){let nearest=Infinity;for(const n of parts){if(n.key===exclude)continue;let lo=.0001,hi=Infinity;for(let i=0;i<3;i++){const b=n.basis,axis=[b[i],b[3+i],b[6+i]],o=axis.reduce((s,x,j)=>s+x*(point[j]-n.at[j]),0),d=axis.reduce((s,x,j)=>s+x*direction[j],0),h=n.size[i]/2;if(Math.abs(d)<1e-10){if(Math.abs(o)>h){hi=-1;break}}else{let a=(-h-o)/d,z=(h-o)/d;lo=Math.max(lo,Math.min(a,z));hi=Math.min(hi,Math.max(a,z))}if(hi<lo)break}if(hi>=lo)nearest=Math.min(nearest,lo)}return Number.isFinite(nearest)?nearest:null}
export function exposure(point,parts,exclude){const rays=[[0,1,0],[.5,1,0],[-.5,1,0],[0,1,.5],[0,1,-.5]];return rays.filter(d=>shelter(point,d,parts,exclude)===null).length/rays.length}
export function weatherStep(state,wetness,dt,rate){if(![state,wetness,dt,rate].every(Number.isFinite)||state<0||state>1||wetness<0||wetness>1||dt<0||rate<0)throw Error('invalid history input');return 1-(1-state)*Math.exp(-wetness*dt*rate)}

// Eight local corner samples, inset to avoid boundary ambiguity.
export function exposureCorners(n,parts){return Array.from({length:8},(_,k)=>{let q=n.size.map((s,i)=>s*.49*((k>>i)&1?1:-1));let point=n.at.map((x,i)=>x+q.reduce((s,v,j)=>s+n.basis[i*3+j]*v,0));return exposure(point,parts,n.key)})}
