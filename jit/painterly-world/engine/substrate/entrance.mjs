// Resolve a cardinal approach into a grounded stair with a continuous walking surface.
export function entrance(t,site,cell){
 const [a,b,c,d]=site.foundation.footprint,x=cell%t.size*t.spacing,z=Math.floor(cell/t.size)*t.spacing;
 let qx=Math.max(a,Math.min(c,x)),qz=Math.max(b,Math.min(d,z)),dx=qx-x,dz=qz-z,L=Math.hypot(dx,dz);
 if(L<.5||L>t.spacing+1e-6||dx&&dz)return null;
 if(dx&&(qz<b+.4||qz>d-.4)||dz&&(qx<a+.4||qx>c-.4))return null;
 const floor=site.structure.nodes.find(n=>n.id==='platform').top,start=t.height(x,z),rise=floor-start;
 if(rise<0||rise>.8)return null;
 const count=Math.max(1,Math.ceil(rise/.18)),run=L/count;if(run<.23)return null;
 const steps=[];
 for(let k=0;k<count;k++){let u=k/count,v=(k+1)/count,xx=x+dx*u,zz=z+dz*u,ex=x+dx*v,ez=z+dz*v;
 let x0=Math.min(xx,ex)-(dz?.35:0),x1=Math.max(xx,ex)+(dz?.35:0),z0=Math.min(zz,ez)-(dx?.35:0),z1=Math.max(zz,ez)+(dx?.35:0);
 if(x0<0||z0<0||x1>(t.size-1)*t.spacing||z1>(t.size-1)*t.spacing)return null;
 let hs=[t.height(x0,z0),t.height(x0,z1),t.height(x1,z0),t.height(x1,z1)],top=k===count-1?floor:start+rise*v;if(Math.max(...hs)>top+1e-6)return null;
 steps.push({x0,x1,z0,z1,bottom:Math.min(...hs)-.05,top});
 }
 return {cell,threshold:[qx,floor,qz],rise,run,steps};
}
