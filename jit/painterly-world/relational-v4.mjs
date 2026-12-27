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

export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const axes=n=>[0,1,2].map(i=>apply(n.basis||I,[0,1,2].map(j=>+(i===j))));
export function overlap(a,b,eps=1e-7){const A=axes(a),B=axes(b),d=b.at.map((v,i)=>v-a.at[i]);let depth=Infinity;for(let v of [...A,...B,...A.flatMap(x=>B.map(y=>cross(x,y)))]){let l=Math.hypot(...v);if(l<eps)continue;v=v.map(x=>x/l);let ra=A.reduce((s,x,i)=>s+Math.abs(dot(x,v))*a.size[i]/2,0),rb=B.reduce((s,x,i)=>s+Math.abs(dot(x,v))*b.size[i]/2,0);let q=ra+rb-Math.abs(dot(d,v));if(q<=eps)return {penetrates:false,depth:0};depth=Math.min(depth,q)}return {penetrates:true,depth}}
export function anchor(n,local,normal){return {point:add(n.at,apply(n.basis||I,local)),normal:apply(n.basis||I,normal)}}
export function attachment(a,b,rule){let x=anchor(a,rule.a,rule.na),y=anchor(b,rule.b,rule.nb);let gap=Math.hypot(...x.point.map((v,i)=>v-y.point[i])),alignment=dot(x.normal,y.normal);return {gap,alignment,pass:gap<1e-7&&alignment<-.999999}}
export function subdivide(length,count,joint){if(!Number.isInteger(count)||count<1||joint<0||length<=(count-1)*joint)throw Error('Invalid fabrication dimensions');let size=(length-(count-1)*joint)/count;return repeat(count,i=>({size,center:-length/2+size/2+i*(size+joint)}))}
export function collisionWitness(root){let leaves=flatten(root).filter(n=>n.kind==='box'),out=[];for(let i=0;i<leaves.length;i++)for(let j=i+1;j<leaves.length;j++){let a=leaves[i],b=leaves[j],q=overlap(a,b);if(q.penetrates)out.push({a:a.key,b:b.key,depth:q.depth})}return {tested:leaves.length*(leaves.length-1)/2,penetrations:out,scope:'box envelopes only'}}

export function radial(radius,sweep,count,joint){if(radius<=0||sweep<=0||joint<0)throw Error('Invalid radial fabrication');const q=subdivide(radius*sweep,count,joint);return q.map(x=>({a:sweep/2+(x.center-x.size/2)/radius,b:sweep/2+(x.center+x.size/2)/radius}))}
export function branch(id,start,end,r0,r1,surface){let d=end.map((x,i)=>x-start[i]),h=Math.hypot(...d);if(h<=0||r0<=0||r1<0)throw Error('Invalid branch');let n=node(id,'taper',[2*r0,h,2*r0],start.map((x,i)=>(x+end[i])/2),[],surface);n.rotation=[Math.atan2(d[2],d[1]),0,-Math.atan2(d[0],Math.hypot(d[1],d[2]))];n.tipRadius=r1;n.endpoints=[start,end];return n}
export function contactPolicy(a,b,rules){let rule=rules.find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));return rule?.mode||'forbid'}
export function contactAudit(root,rules=[]){let q=collisionWitness(root);return {...q,penetrations:q.penetrations.map(x=>({...x,policy:contactPolicy(x.a,x.b,rules)})),unexpected:q.penetrations.filter(x=>contactPolicy(x.a,x.b,rules)==='forbid')}}
