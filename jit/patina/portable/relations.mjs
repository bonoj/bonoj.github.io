export function relationTransitions(before,after,t){
 const key=e=>JSON.stringify([e[0],e[1]]);
 const a=new Map(before.map(e=>[key(e),e])),b=new Map(after.map(e=>[key(e),e]));
 const x=Math.max(0,Math.min(1,Number.isFinite(t)?t:0)),u=x*x*(3-2*x);
 return [...new Set([...a.keys(),...b.keys()])].map(k=>({edge:b.get(k)||a.get(k),strength:a.has(k)?b.has(k)?1:1-u:u,phase:a.has(k)?b.has(k)?"held":"release":"attach"}));
}

export function identityPose(a,b,t){const x=Math.max(0,Math.min(1,Number.isFinite(t)?t:0)),u=x*x*(3-2*x);return a.map((v,i)=>v+(b[i]-v)*u)}
