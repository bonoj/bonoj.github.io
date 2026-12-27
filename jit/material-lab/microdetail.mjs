// Material-local metric microstructure; no UV or state-grid dependency.
// Mesh local coordinates must be expressed in metres. Frame is fabrication-local.
export function microdetail(mat,{seed=17,strength=.00012}={}){
mat.onBeforeCompile=shader=>{
shader.uniforms.microSeed={value:seed};shader.uniforms.microStrength={value:strength};
shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 metricPosition;').replace('#include <begin_vertex>','#include <begin_vertex>\nmetricPosition=position;');
shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 metricPosition;
uniform float microSeed;
uniform float microStrength;
float microHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7))+microSeed*19.19)*43758.5453);}
float microNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(microHash(i),microHash(i+vec3(1,0,0)),f.x),mix(microHash(i+vec3(0,1,0)),microHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(microHash(i+vec3(0,0,1)),microHash(i+vec3(1,0,1)),f.x),mix(microHash(i+vec3(0,1,1)),microHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float microBand(vec3 p){float footprint=max(length(dFdx(p)),length(dFdy(p)));return (microNoise(p)-.5)*(1.-smoothstep(.35,1.1,footprint));}
`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 mp=metricPosition;
float mh=microStrength*(.7*microBand(mp*vec3(180.,1800.,1800.))+.3*microBand(mp*700.))*(1.-.75*roughnessFactor);
vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
vec3 rx=cross(sy,normal),ry=cross(normal,sx);
float det=dot(sx,rx);
normal=normalize(abs(det)*normal-sign(det)*(dFdx(mh)*rx+dFdy(mh)*ry)+normal*1e-12);
`);
};mat.customProgramCacheKey=()=> 'metric-micro-v1';mat.needsUpdate=true;return mat;
}
