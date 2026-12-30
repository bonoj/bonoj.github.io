// V05: render-only foliage and wood of the exact Stratum donor. No new plants.
// Additional attributes are packed: root/height in signed centimetres and axis/context in normalized signed bytes (11 bytes/vertex).
// Crown faces have ink=false in the donor crown() operator; ring() has ink=true.
// Only use that distinction in the known tree/crown caller, never infer substance from color.
export function plantSurface(face,tree,cover,wet,guild){
 const woody=tree&&face.ink;
 if(!woody)return {woody:false,axis:[Math.min(1,Math.max(0,cover)),Math.min(1,Math.max(0,wet/.35)),guild/4]};
 const [a,b,c,d]=face.v;const q=c.map((v,i)=>v+d[i]-a[i]-b[i]);const len=Math.hypot(...q)||1;
 return {woody:true,axis:q.map(x=>x/len)};
}
export function vegetationReceipt(meshes,plantCount,woodVertices,crownVertices,segments){
 let h=2166136261,vertices=0,triangles=0;
 const feed=a=>{for(const x of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))h=Math.imul(h^x,16777619)>>>0;};
 for(const {mesh,edge} of meshes){const g=mesh.geometry;vertices+=g.attributes.position.count;triangles+=g.attributes.position.count/3;feed(g.attributes.position.array);feed(g.attributes.normal.array);feed(g.attributes.color.array);feed(edge.geometry.attributes.position.array);}
 return {plantCount,vertices,triangles,woodVertices,crownVertices,segments,fnv32:h.toString(16).padStart(8,'0')};
}
export function installVegetationFinish(material){
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=s=>{previous?.(s);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 plantFrame;attribute vec3 plantAxis;varying vec4 vPlantFrame;varying vec3 vPlantAxis;varying vec3 vPlantP;
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 vPlantFrame=plantFrame*.01;vPlantP=position-vPlantFrame.xyz;vPlantAxis=plantAxis;
 `);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec4 vPlantFrame;varying vec3 vPlantAxis;varying vec3 vPlantP;
 float ph(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float pn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float pf(vec3 p){float w=max(length(dFdx(p)),length(dFdy(p)));return mix(pn(p),.5,smoothstep(.33,1.12,w));}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float barkHeight=0.;
 if(vPlantFrame.w>0.){
 // Correlated habitat palette plus vertical structure inside the actual canopy.
 float cover=clamp(vPlantAxis.x,0.,1.),wet=clamp(vPlantAxis.y,0.,1.);
 float ht=clamp(vPlantP.y/abs(vPlantFrame.w),0.,1.15);
 float habitat=pn(vec3(vPlantFrame.x*.043,vPlantFrame.y*.10,vPlantFrame.z*.043));
 float mass=pf(vPlantP*1.5+vPlantFrame.xyz*.21),leaf=pf(vPlantP*8.2+vPlantFrame.xyz*.13),fine=pf(vPlantP*35.7);
 float highland=smoothstep(13.,32.,vPlantFrame.y);
 float green=smoothstep(.035,.33,cover)*.55+habitat*.25+wet*.08;
 vec3 palette=mix(vec3(1.055,.985,.90),vec3(.91,1.045,.97),green);
 palette=mix(palette,vec3(.98,1.01,1.045),highland*.35);
 float tone=.90+.16*ht+.09*(habitat-.5)+.18*(mass-.5)+.12*(leaf-.5)+.06*(fine-.5);
 diffuseColor.rgb*=palette*clamp(tone,.72,1.22);
 }else{
 // Grain follows the longitudinal axis of each actual Stratum ring face.
 vec3 ax=normalize(vPlantAxis),p=vPlantP;float along=dot(p,ax);vec3 crossP=p-ax*along;
 float coarse=pf(crossP*15.+ax*along*.8),grain=pf(crossP*75.+ax*along*2.1),fine=pf(p*34.);
 float height=clamp(p.y/max(abs(vPlantFrame.w),.1),0.,1.);
 float tone=.91+.08*height+.22*(coarse-.5)+.17*(grain-.5)+.07*(fine-.5);
 diffuseColor.rgb*=vec3(1.035,1.0,.96)*clamp(tone,.70,1.23);
 barkHeight=.011*(coarse-.5)+.0035*(grain-.5);
 }
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),rx=cross(sy,normal),ry=cross(normal,sx);
 float det=dot(sx,rx);
 vec3 gradient=sign(det)*(dFdx(barkHeight)*rx+dFdy(barkHeight)*ry)/max(abs(det),1e-8);
 float footprint=max(length(dFdx(vPlantP)),length(dFdy(vPlantP)));
 gradient*=min(1.,.28/max(length(gradient),1e-8))*(1.-smoothstep(.025,.12,footprint));
 if(vPlantFrame.w<0.)normal=normalize(normal-gradient);
 `);
 };material.customProgramCacheKey=()=>key()+'|vegetation-metric-v05';material.needsUpdate=true;
}
