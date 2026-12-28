// UV-independent differential bump mapping, local metric coordinates.
// Perturb the view-space normal using screen derivatives of a scalar height.
export function surfaceGradient(m,kind,seed,control){const scale={stone:[22,85,240],metal:[45,180,420],wood:[12,60,180],leaf:[18,70,180]}[kind]||[22,85,240];const amplitude={stone:[.0018,.00045,.00012],metal:[.00012,.000045,.000015],wood:[.0012,.0003,.00008],leaf:[.0006,.0002,.00006]}[kind]||[.0018,.00045,.00012];const old=m.onBeforeCompile;const oldKey=m.customProgramCacheKey();m.onBeforeCompile=function(s){old.call(this,s);s.uniforms.sgScale={value:scale};s.uniforms.sgAmp={value:amplitude};s.uniforms.sgSeed={value:seed};s.uniforms.sgEnabled=control;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 sgP;').replace('#include <begin_vertex>','#include <begin_vertex>\nsgP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 sgP;
uniform vec3 sgScale,sgAmp;
uniform float sgSeed,sgEnabled;
float sgHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7))+sgSeed*53.1)*43758.5453);}
float sgNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sgHash(i),sgHash(i+vec3(1,0,0)),f.x),mix(sgHash(i+vec3(0,1,0)),sgHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(sgHash(i+vec3(0,0,1)),sgHash(i+vec3(1,0,1)),f.x),mix(sgHash(i+vec3(0,1,1)),sgHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sgBand(vec3 p,float f,float a){float footprint=max(length(dFdx(p)),length(dFdy(p)))*f;return a*sgNoise(p*f)*(1.-smoothstep(.25,.8,footprint));}
`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
float sgH=sgEnabled*(sgBand(sgP,sgScale.x,sgAmp.x)+sgBand(sgP,sgScale.y,sgAmp.y)+sgBand(sgP,sgScale.z,sgAmp.z));
vec3 sgX=dFdx(-vViewPosition),sgY=dFdy(-vViewPosition);
vec3 sgR1=cross(sgY,normal),sgR2=cross(normal,sgX);
float sgDet=dot(sgX,sgR1);
vec3 sgGrad=sign(sgDet)*(dFdx(sgH)*sgR1+dFdy(sgH)*sgR2);
if(abs(sgDet)>1e-12)normal=normalize(abs(sgDet)*normal-sgGrad);
`);};m.customProgramCacheKey=()=>oldKey+'-sg-v1';return m}
