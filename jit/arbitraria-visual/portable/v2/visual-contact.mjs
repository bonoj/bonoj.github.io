// V06: ambient contact proxy rasterized only from visible paid foundation planes.
// Not a physical shadow, structural rating, or terrain modification.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function foundationFootprint(api,fabric){
 const slab=fabric.parts.find(p=>p.kind==='foundation'&&p.stage==='foundation');
 if(!slab)return null;
 const faces=api.worldFaces(fabric,[slab]),bottom=Math.min(...faces.flatMap(f=>f.v.map(p=>p[1])));
 const face=faces.find(f=>f.v.length>=3&&f.v.every(p=>Math.abs(p[1]-bottom)<1e-7));
 if(!face)return null;
 const polygon=face.v.map(p=>[p[0],p[2]]);
 return {id:slab.id,building:fabric.id,bottom,polygon};
}
function distanceToPolygon(x,z,polygon){
 let positive=false,negative=false,d2=Infinity;
 for(let i=0;i<polygon.length;i++){
 const [ax,az]=polygon[i],[bx,bz]=polygon[(i+1)%polygon.length],dx=bx-ax,dz=bz-az,px=x-ax,pz=z-az;
 const cross=dx*pz-dz*px;if(cross>1e-10)positive=true;if(cross< -1e-10)negative=true;
 const t=clamp((px*dx+pz*dz)/Math.max(dx*dx+dz*dz,1e-12),0,1);
 d2=Math.min(d2,(px-t*dx)**2+(pz-t*dz)**2);
 }
 return positive&&negative?Math.sqrt(d2):0;
}
export function rasterizeContact(bytes,size,span,sources,elevation){
 bytes.fill(0);const half=span/2,step=span/size,reach=1.55;
 for(const source of sources){
 const p=source.polygon,xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);
 const ix0=clamp(Math.floor((Math.min(...xs)-reach+half)/step),0,size-1),ix1=clamp(Math.ceil((Math.max(...xs)+reach+half)/step),0,size-1);
 const iz0=clamp(Math.floor((Math.min(...zs)-reach+half)/step),0,size-1),iz1=clamp(Math.ceil((Math.max(...zs)+reach+half)/step),0,size-1);
 for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
 const x=(ix+.5)*step-half,z=(iz+.5)*step-half,d=distanceToPolygon(x,z,p);
 if(d>=reach)continue;
 // Proximity to the actual foundation bottom and actual frozen terrain.
 // A large vertical gap cannot generate a dark ground-contact claim.
 const gap=Math.abs(source.bottom-elevation(x,z));
 const weight=(1-smooth(.025,reach,d))*(1-smooth(.12,.85,gap));
 const i=ix+iz*size;bytes[i]=Math.max(bytes[i],Math.round(weight*255));
 }
 }
 let nonzero=0,max=0,hash=2166136261,sum=0;for(const v of bytes){if(v){nonzero++;max=Math.max(max,v);sum+=v;}hash=Math.imul(hash^v,16777619)>>>0;}
 return {sourceCount:sources.length,nonzero,max,sum,fnv32:hash.toString(16).padStart(8,'0'),size,metresPerTexel:step,reach};
}
export function createContactField(T,span,size=2048){
 const bytes=new Uint8Array(size*size),texture=new T.DataTexture(bytes,size,size,T.RedFormat,T.UnsignedByteType);
 texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;texture.colorSpace=T.NoColorSpace;
 let key=null,receipt=null;
 return {texture,span,update(sources,elevation){
 const ordered=[...sources].sort((a,b)=>a.id.localeCompare(b.id)),next=ordered.map(s=>s.id).join('|');
 if(next===key)return receipt;
 const start=performance.now();
 receipt=rasterizeContact(bytes,size,span,ordered,elevation);
 receipt={...receipt,buildMs:performance.now()-start,textureBytes:bytes.byteLength,sourceIds:ordered.map(s=>s.id)};
 key=next;texture.needsUpdate=true;return receipt;
 }};
}
export function installContactFinish(material,field){
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=s=>{previous?.(s);s.uniforms.contactMap={value:field.texture};s.uniforms.contactSpan={value:field.span};
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 varying vec2 vContactXZ;
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 vContactXZ=position.xz;
 `);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform sampler2D contactMap;uniform float contactSpan;varying vec2 vContactXZ;
 `).replace('#include <aomap_fragment>',`#include <aomap_fragment>
 vec2 contactUV=vContactXZ/contactSpan+.5;
 float pixelMetres=max(length(dFdx(vContactXZ)),length(dFdy(vContactXZ)));
 float contact=texture2D(contactMap,contactUV).r*(1.-smoothstep(.28,1.8,pixelMetres));
 // Stronger attenuation of ambient light, restrained direct-light proxy.
 reflectedLight.indirectDiffuse*=1.-.44*contact;
 reflectedLight.directDiffuse*=1.-.19*contact;
 `);
 };material.customProgramCacheKey=()=>key()+'|foundation-contact-v06';material.needsUpdate=true;
}
