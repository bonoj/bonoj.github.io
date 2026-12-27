// Domain-neutral recursive assembly. Coordinates are local to parent; dimensions in metres.
export const node=(id,kind,size,at=[0,0,0],children=[],surface={})=>({id,kind,size,at,children,surface});
export function stack(id,items,at=[0,0,0]){let y=0;const children=items.map(n=>{let c={...n,at:[n.at[0],y+n.size[1]/2,n.at[2]]};y+=n.size[1];return c});return node(id,'group',[Math.max(...items.map(n=>n.size[0])),y,Math.max(...items.map(n=>n.size[2]))],at,children)}
export function repeat(n,fn){return Array.from({length:n},(_,i)=>fn(i,n))}
export function flatten(root){const out=[];function visit(n,parent,path){const at=n.at.map((v,i)=>v+parent[i]);const key=path+'/'+n.id;if(n.kind!=='group')out.push({...n,at,key});for(const c of n.children)visit(c,at,key)}visit(root,[0,0,0],'');return out}
export function audit(root){const leaves=flatten(root),keys=new Set(leaves.map(n=>n.key));return {unique:keys.size===leaves.length,finite:leaves.every(n=>[...n.at,...n.size].every(Number.isFinite)),positive:leaves.every(n=>n.size.every(v=>v>0)),count:leaves.length}}
export function seeded(key){let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296}}
