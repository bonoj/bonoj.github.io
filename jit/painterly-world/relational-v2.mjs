// Domain-neutral recursive assembly. Coordinates are local to parent; dimensions in metres.
export const node=(id,kind,size,at=[0,0,0],children=[],surface={})=>({id,kind,size,at,children,surface});
export function stack(id,items,at=[0,0,0]){let y=0;const children=items.map(n=>{let c={...n,at:[n.at[0],y+n.size[1]/2,n.at[2]]};y+=n.size[1];return c});return {...node(id,'group',[Math.max(...items.map(n=>n.size[0])),y,Math.max(...items.map(n=>n.size[2]))],at,children),layout:'stack'}}
export function repeat(n,fn){return Array.from({length:n},(_,i)=>fn(i,n))}
// Rigid transforms, row-major rotation matrices; XYZ Euler convention.
export const I=[1,0,0,0,1,0,0,0,1];
export const mul=(a,b)=>Array.from({length:9},(_,i)=>{let r=Math.floor(i/3),c=i%3;return a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]});
export const apply=(m,v)=>[0,1,2].map(i=>m[3*i]*v[0]+m[3*i+1]*v[1]+m[3*i+2]*v[2]);
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export function rotation([x,y,z]=[0,0,0]){let a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return mul(mul([1,0,0,0,a,-b,0,b,a],[c,0,d,0,1,0,-d,0,c]),[e,-f,0,f,e,0,0,0,1])}
export function flatten(root){const out=[];function visit(n,parent,R,path){const at=add(parent,apply(R,n.at)),basis=mul(R,rotation(n.rotation));const key=path+'/'+n.id;if(n.kind!=='group')out.push({...n,at,basis,key});for(const c of n.children)visit(c,at,basis,key)}visit(root,[0,0,0],I,'');return out}
export function face(n,axis,sign){let local=[0,0,0],normal=[0,0,0];local[axis]=sign*n.size[axis]/2;normal[axis]=sign;return {point:add(n.at,apply(n.basis||I,local)),normal:apply(n.basis||I,normal)}}
export function mate(a,b,axis=1){let x=face(a,axis,1),y=face(b,axis,-1),delta=x.point.map((v,i)=>v-y.point[i]);return {gap:Math.hypot(...delta),opposition:x.normal.reduce((s,v,i)=>s+v*y.normal[i],0),pass:Math.hypot(...delta)<1e-7&&x.normal.reduce((s,v,i)=>s+v*y.normal[i],0)<-.999999}}
export function stackWitness(root){let out=[];function visit(n){if(n.layout==='stack'){let leaves=flatten(n);for(let i=1;i<leaves.length;i++)out.push({a:leaves[i-1].key,b:leaves[i].key,...mate(leaves[i-1],leaves[i])})}for(const c of n.children)visit(c)}visit(root);return out}
export function audit(root){const leaves=flatten(root),keys=new Set(leaves.map(n=>n.key));return {unique:keys.size===leaves.length,finite:leaves.every(n=>[...n.at,...n.size].every(Number.isFinite)),positive:leaves.every(n=>n.size.every(v=>v>0)),count:leaves.length}}
export function seeded(key){let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296}}
