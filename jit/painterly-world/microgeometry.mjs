// Shared metric surface field. Coordinates are component-local metres.
export function identity(key){let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
export function noise(x,y,z,s){return Math.sin(x*1.73+y*2.31+z*.83+s*71)*Math.sin(x*.67-y*1.19+z*2.17+s*39)}
export function relief(p,normal,kind,seed){let [x,y,z]=p;let n=noise(x*38,y*38,z*38,seed),m=noise(x*9,y*9,z*9,seed);if(kind==='stone')return .0025*n+.004*m;if(kind==='wood')return .002*Math.sin(Math.atan2(z,x)*23+2*noise(x,y*2,z,seed))+.001*m;if(kind==='metal')return .00025*Math.sin(y*420+seed*30)+.00015*n;return .001*n}
export function insetBox(p,size,seed){let q=p.map((v,i)=>Math.max(0,1-Math.abs(v)/(size[i]/2)));let edge=q.slice().sort((a,b)=>a-b)[1];let chip=Math.max(0,noise(p[0]*16,p[1]*16,p[2]*16,seed)-.35)*.018*Math.max(0,1-edge*12);return p.map((v,i)=>v-Math.sign(v)*Math.min(Math.abs(v),chip)*(1-q[i])**8)}
export function refine(T,g,n){let kind=n.surface.material||'stone',s=identity(n.key),p=g.attributes.position,normal=g.attributes.normal;for(let i=0;i<p.count;i++){let v=[p.getX(i),p.getY(i),p.getZ(i)],nn=[normal.getX(i),normal.getY(i),normal.getZ(i)];if(n.kind==='box')v=insetBox(v,n.size,s); // same coordinate maps identically across duplicated vertices
let d=relief(v,nn,kind,s);if(n.kind==='box'){// inward only, preserving nominal bounding envelope and contact planes
let k=v.map((x,j)=>Math.abs(x)/(n.size[j]/2));let j=k.indexOf(Math.max(...k));v[j]-=Math.sign(v[j])*Math.abs(d)*Math.max(0,1-Math.abs(v[1])/(n.size[1]/2))}else if(n.kind==='sphere'){let l=Math.hypot(...v)||1;v=v.map(x=>x*(1+d/l))}
p.setXYZ(i,...v)}p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();return g}
