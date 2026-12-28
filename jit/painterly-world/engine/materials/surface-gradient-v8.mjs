// UV-independent differential bump mapping, local metric coordinates.
// Perturb the view-space normal using screen derivatives of a scalar height.
export function surfaceGradient(m,kind,seed,control,composition={value:1},frame=null,history=null){const scale={stone:[22,85,240],metal:[12,65,240],wood:[12,60,180],leaf:[18,70,180]}[kind]||[22,85,240];const amplitude={stone:[.0018,.00045,.00012],metal:[.00045,.00016,.000035],wood:[.0012,.0003,.00008],leaf:[.0006,.0002,.00006]}[kind]||[.0018,.00045,.00012];const old=m.onBeforeCompile;const oldKey=m.customProgramCacheKey();m.onBeforeCompile=function(s){old.call(this,s);s.uniforms.sgScale={value:scale};s.uniforms.sgHistoryA={value:(history?.corners??[0,0,0,0,0,0,0,0]).slice(0,4)};s.uniforms.sgHistoryB={value:(history?.corners??[0,0,0,0,0,0,0,0]).slice(4,8)};s.uniforms.sgHalfSize={value:history?.halfSize??[1,1,1]};s.uniforms.sgWeather={value:history?.control??{value:0}};s.uniforms.sgCompositionEnabled=composition;s.uniforms.sgKind={value:kind==='wood'?1:kind==='metal'?2:0};s.uniforms.sgAniso={value:frame?.relief??(kind==='metal'?[1,.4,1]:[1,1,1])};s.uniforms.sgCompositionScale={value:frame?.composition??(kind==='wood'?[24,24,1.5]:[8,3,8])};s.uniforms.sgAmp={value:amplitude};s.uniforms.sgSeed={value:seed};s.uniforms.sgEnabled=control;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 sgP;').replace('#include <begin_vertex>','#include <begin_vertex>\nsgP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 sgP;
uniform vec3 sgScale,sgAmp,sgAniso,sgCompositionScale;
uniform vec4 sgHistoryA,sgHistoryB;
uniform vec3 sgHalfSize;
uniform float sgWeather;
uniform float sgSeed,sgEnabled,sgKind,sgCompositionEnabled;
float sgHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7))+sgSeed*53.1)*43758.5453);}
vec3 sgGradient(vec3 p){
vec3 i=floor(p),t=fract(p),u=t*t*t*(t*(t*6.-15.)+10.),du=30.*t*t*(t-1.)*(t-1.);
float a=sgHash(i),b=sgHash(i+vec3(1,0,0)),c=sgHash(i+vec3(0,1,0)),d=sgHash(i+vec3(1,1,0)),e=sgHash(i+vec3(0,0,1)),f=sgHash(i+vec3(1,0,1)),g=sgHash(i+vec3(0,1,1)),h=sgHash(i+vec3(1,1,1));
return du*vec3(mix(mix(b-a,d-c,u.y),mix(f-e,h-g,u.y),u.z),mix(mix(c-a,d-b,u.x),mix(g-e,h-f,u.x),u.z),mix(mix(e-a,f-b,u.x),mix(g-c,h-d,u.x),u.y));
}
float sgField(vec3 p){vec3 i=floor(p),t=fract(p);vec3 u=t*t*t*(t*(t*6.-15.)+10.);return mix(mix(mix(sgHash(i),sgHash(i+vec3(1,0,0)),u.x),mix(sgHash(i+vec3(0,1,0)),sgHash(i+vec3(1,1,0)),u.x),u.y),mix(mix(sgHash(i+vec3(0,0,1)),sgHash(i+vec3(1,0,1)),u.x),mix(sgHash(i+vec3(0,1,1)),sgHash(i+vec3(1,1,1)),u.x),u.y),u.z);}
float sgFiltered(vec3 p){float f=max(length(dFdx(p)),length(dFdy(p)));return .5+(sgField(p)-.5)*(1.-smoothstep(.12,.45,f));}
vec3 sgBand(vec3 p,float f,float a){vec3 q=p*sgAniso;float footprint=max(length(dFdx(q)),length(dFdy(q)))*f;return a*f*sgAniso*sgGradient(q*f)*(1.-smoothstep(.12,.45,footprint));}
`).replace('#include <color_fragment>',`#include <color_fragment>
vec3 hw=clamp(sgP/(2.*sgHalfSize)+.5,0.,1.);
float he=mix(mix(mix(sgHistoryA.x,sgHistoryA.y,hw.x),mix(sgHistoryA.z,sgHistoryA.w,hw.x),hw.y),mix(mix(sgHistoryB.x,sgHistoryB.y,hw.x),mix(sgHistoryB.z,sgHistoryB.w,hw.x),hw.y),hw.z);
float oxide=sgWeather*(1.-exp(-he*2.)) * smoothstep(.25,.75,sgFiltered(sgP*18.));
if(sgKind==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.065,.025),oxide);
float sgComposition=sgFiltered(sgP*sgCompositionScale);
if(sgKind==1.)diffuseColor.rgb*=mix(1.,mix(.72,1.28,sgComposition),sgCompositionEnabled);
if(sgKind==2.)diffuseColor.rgb*=mix(1.,mix(.88,1.12,sgComposition),sgCompositionEnabled);
`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(sgKind==2.)roughnessFactor=mix(roughnessFactor,.88,oxide);
if(sgKind>0.)roughnessFactor=clamp(roughnessFactor+(sgComposition-.5)*.22*sgCompositionEnabled,.08,1.);
`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
if(sgKind==2.)metalnessFactor*=1.-oxide;
`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 sgSlope=sgEnabled*(sgBand(sgP,sgScale.x,sgAmp.x)+sgBand(sgP,sgScale.y,sgAmp.y)+sgBand(sgP,sgScale.z,sgAmp.z));
vec3 sgX=dFdx(-vViewPosition),sgY=dFdy(-vViewPosition);
vec3 sgR1=cross(sgY,normal),sgR2=cross(normal,sgX);
float sgDet=dot(sgX,sgR1);
vec3 sgGrad=sign(sgDet)*(dot(sgSlope,dFdx(sgP))*sgR1+dot(sgSlope,dFdy(sgP))*sgR2);
if(abs(sgDet)>1e-12)normal=normalize(abs(sgDet)*normal-sgGrad);
`);};m.customProgramCacheKey=()=>oldKey+'-sg-v8';return m}
