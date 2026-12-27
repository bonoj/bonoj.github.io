// Render-only fabrication detail in local physical coordinates (metres).
export function physicalFinish(material,kind){
 const mode=kind==='machined'?1:kind==='weld'?2:0;
 material.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMaterialMetres;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMaterialMetres=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vMaterialMetres;
 float finishHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float finishNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(finishHash(i),finishHash(i+vec3(1,0,0)),f.x),mix(finishHash(i+vec3(0,1,0)),finishHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(finishHash(i+vec3(0,0,1)),finishHash(i+vec3(1,0,1)),f.x),mix(finishHash(i+vec3(0,1,1)),finishHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float finishHeight(vec3 p){vec3 q=p*vec3(${mode===0?'900.,35.,900.':mode===1?'180.,1200.,180.':'380.,380.,380.'});float footprint=max(length(dFdx(q)),length(dFdy(q)));return (finishNoise(q)-.5)*.00012*(1.-smoothstep(.35,1.5,footprint));}
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+finishHeight(vMaterialMetres)*900.,.08,1.);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float micro=finishHeight(vMaterialMetres);
 vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);
 vec3 rx=cross(sy,normal),ry=cross(normal,sx);
 float det=dot(sx,rx);
 normal=normalize(abs(det)*normal+sign(det)*(dFdx(micro)*rx+dFdy(micro)*ry));
 `);
 };
 material.customProgramCacheKey=()=> 'physical-finish-'+mode;
 material.needsUpdate=true;
}
