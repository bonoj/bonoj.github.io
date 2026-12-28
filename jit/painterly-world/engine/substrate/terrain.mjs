// G1 terrain and support feasibility, independent of rendering.
export function terrain(seed,size=33,spacing=1,profile='control'){
 if(!Number.isInteger(size)||size<2||!(spacing>0))throw Error('invalid terrain');
 let s=seed>>>0;const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
 let phase=[rand()*6.28,rand()*6.28],heights=Array.from({length:size*size},(_,i)=>{let x=i%size,z=Math.floor(i/size);if(profile==='strand'){const X=(x/(size-1)*2-1)*25.2,Z=(z/(size-1)*2-1)*25.2;const mesa=(cx,cz,r,h)=>{const dx=X-cx,dz=Z-cz,a=Math.atan2(dz,dx),edge=r*(1+.08*Math.sin(5*a+cx)+.05*Math.sin(9*a+cz)),t=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-edge+.3)/1.05));return h*(1-t*t*(3-2*t))};const m=Math.max(mesa(-10,6,4.4,1.55),mesa(11,-8,3.7,1.3)),dx=X-10,dz=Z-10,rad=Math.hypot(dx/8.5,dz/8),t=Math.max(0,Math.min(1,(rad-.62)/.56)),mask=1-t*t*(3-2*t),ridge=Math.pow(1-Math.abs(Math.sin(dx*.57+Math.sin(dz*.38))),.65),spur=Math.pow(1-Math.abs(Math.sin(dz*.83-dx*.31)),1.7);return 1.15+Math.max(m,mask*(.3+1.65*(ridge*.74+spur*.26)))}return 2*Math.sin(x*.17+phase[0])+1.2*Math.cos(z*.23+phase[1])+.4*Math.sin((x+z)*.43)});
 function height(x,z){let a=x/spacing,b=z/spacing;if(a<0||b<0||a>size-1||b>size-1)throw Error('outside terrain');let i=Math.min(size-2,Math.floor(a)),j=Math.min(size-2,Math.floor(b)),u=a-i,v=b-j,h=(i,j)=>heights[j*size+i];return u+v<=1?h(i,j)*(1-u-v)+h(i+1,j)*u+h(i,j+1)*v:h(i+1,j+1)*(u+v-1)+h(i+1,j)*(1-v)+h(i,j+1)*(1-u)}
 return {seed,size,spacing,heights,height};
}
export function foundation(t,footprint,maxDepth){
 let [x0,z0,x1,z1]=footprint;if(!(x1>x0&&z1>z0&&maxDepth>0))throw Error('invalid footprint');
 let xs=[x0,x1],zs=[z0,z1];for(let x=Math.ceil(x0/t.spacing)*t.spacing;x<x1;x+=t.spacing)xs.push(x);for(let z=Math.ceil(z0/t.spacing)*t.spacing;z<z1;z+=t.spacing)zs.push(z);
 let samples=[];for(let x of xs)for(let z of zs)samples.push(t.height(x,z));
 // Triangle diagonals may cross rectangle edges; include their intersections.
 for(let x of xs)for(let j=Math.floor(z0/t.spacing);j<=Math.floor(z1/t.spacing);j++){let z=(Math.floor(x/t.spacing)+j+1)*t.spacing-x;if(z>=z0&&z<=z1)samples.push(t.height(x,z))}
 for(let z of zs)for(let i=Math.floor(x0/t.spacing);i<=Math.floor(x1/t.spacing);i++){let x=(i+Math.floor(z/t.spacing)+1)*t.spacing-z;if(x>=x0&&x<=x1)samples.push(t.height(x,z))}
 let low=Math.min(...samples),high=Math.max(...samples),depth=high-low+.1;if(depth>maxDepth)return {feasible:false,reason:'foundation depth',depth};return {feasible:true,footprint,bottom:low-.05,top:high+.05,depth};
}
export function supportAudit(nodes,edges){
 let by=new Map(nodes.map(n=>[n.id,n]));if(by.size!==nodes.length)throw Error('duplicate node');let grounded=new Set(nodes.filter(n=>n.grounded===true).map(n=>n.id));
 for(let e of edges){let a=by.get(e.lower),b=by.get(e.upper);if(!a||!b||a===b||Math.abs(a.top-b.bottom)>1e-6||!(Math.min(a.x1,b.x1)>Math.max(a.x0,b.x0)&&Math.min(a.z1,b.z1)>Math.max(a.z0,b.z0)))throw Error('invalid support contact')}
 let changed=true;while(changed){changed=false;for(let e of edges)if(grounded.has(e.lower)&&!grounded.has(e.upper)){grounded.add(e.upper);changed=true}}
 return nodes.filter(n=>!grounded.has(n.id)).map(n=>n.id);
}
