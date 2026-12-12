import * as T from 'three';
// Continuous elliptical ring loft. Rings: [y, halfWidth, halfDepth, centerX, centerZ].
// Cubic interpolation of authored sections, optionally sculpted in local coordinates.
export function loft(rings,{around=64,along=64,deform=null}={}){
 const v=[],uv=[],ix=[];const sample=(t,k)=>{let j=Math.min(rings.length-2,Math.floor(t*(rings.length-1))),u=t*(rings.length-1)-j;let a=rings[Math.max(0,j-1)][k]||0,b=rings[j][k]||0,c=rings[j+1][k]||0,d=rings[Math.min(rings.length-1,j+2)][k]||0;return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)};
 for(let j=0;j<=along;j++){let t=j/along,y=sample(t,0),rx=Math.max(.001,sample(t,1)),rz=Math.max(.001,sample(t,2)),cx=sample(t,3),cz=sample(t,4);for(let i=0;i<=around;i++){let u=i/around,a=2*Math.PI*u;let p=[cx+rx*Math.sin(a),y,cz+rz*Math.cos(a)];if(deform)p=deform(p,a,t);v.push(...p);uv.push(u,t);if(j<along&&i<around){let k=j*(around+1)+i;ix.push(k,k+1,k+around+1,k+1,k+around+2,k+around+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function paintedTexture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
