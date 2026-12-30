import {componentTopology} from './visual-shadow-topology.mjs?v=visual-l01e';
// Render-only appearance classes. These are hypotheses for visual art direction, not typed simulation materials.
// Metric coordinates and derivative-filtered bands adapted from the public Material Lab's microdetail/finish experiments.
export const appearanceClass=(family,kind)=>kind==='foundation'?1:kind==='roof'?4:['pier','beam'].includes(kind)?(['industrial','glasswake','inversion'].includes(family)?5:2):['wall','panel'].includes(kind)?3:['pipe','connector','chimney'].includes(kind)?5:0;
const normalize=a=>{const m=Math.hypot(...a);return m>1e-9?a.map(x=>x/m):[0,1,0]};
export function visualFaces(api,fabric,parts){const {angle,x,z,base}=fabric.placement,c=Math.cos(angle),s=Math.sin(angle);return parts.flatMap(part=>{const d=part.envelope.max.map((v,i)=>v-part.envelope.min[i]),axis=part.operator==='beam'||part.operator==='pipe'?normalize(part.args[1].map((v,i)=>v-part.args[0][i])):d.map((v,i)=>i===d.indexOf(Math.max(...d))?1:0);const klass=appearanceClass(fabric.family,part.kind),salt=Array.from(part.id).reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,17)%127/127;return api.worldFaces(fabric,[part]).map(face=>({...face,shadowTopology:componentTopology(part),visualClass:klass,visualAxis:axis,visualSalt:salt,metric:face.v.map(v=>[c*(v[0]-x)-s*(v[2]-z),v[1]-base,s*(v[0]-x)+c*(v[2]-z)])}));});}
export function installVisualFinish(material,strength){
 const previous=material.onBeforeCompile,previousKey=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=shader=>{previous?.(shader);shader.uniforms.visualFinish={value:strength.value};shader.uniforms.visualFinish=strength;
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 attribute vec3 visualMetric; attribute float visualClass; attribute vec3 visualAxis; attribute float visualSalt; varying vec3 vVisualMetric; varying float vVisualClass; varying vec3 vVisualAxis; varying float vVisualSalt;`).replace('#include <begin_vertex>',`#include <begin_vertex>
 vVisualMetric=visualMetric; vVisualClass=visualClass; vVisualAxis=visualAxis; vVisualSalt=visualSalt;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vVisualMetric; varying float vVisualClass; varying vec3 vVisualAxis; varying float vVisualSalt; uniform float visualFinish;
 float vh(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(vh(i),vh(i+vec3(1,0,0)),f.x),mix(vh(i+vec3(0,1,0)),vh(i+vec3(1,1,0)),f.x),f.y),mix(mix(vh(i+vec3(0,0,1)),vh(i+vec3(1,0,1)),f.x),mix(vh(i+vec3(0,1,1)),vh(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float vf(vec3 p){float w=max(length(dFdx(p)),length(dFdy(p)));return mix(vn(p),.5,smoothstep(.32,1.1,w));}
 float vjoint(float t,float width){float a=abs(fract(t+.5)-.5),w=max(fwidth(t),.002);return (1.-smoothstep(width,width+w,a))*(1.-smoothstep(.16,.65,w));}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float visualHeight=0.;
 if(visualFinish>0.001&&vVisualClass>.5){
 vec3 p=vVisualMetric+vec3(vVisualSalt*29.0,0.0,vVisualSalt*13.0);
 vec3 faceN=abs(normalize(cross(dFdx(vVisualMetric),dFdy(vVisualMetric))));vec2 plane=faceN.y>max(faceN.x,faceN.z)?p.xz:faceN.x>faceN.z?p.zy:p.xy;
 float macro=vf(p*.85),meso=vf(p*7.),fine=vf(p*38.);float fac=1.;
 if(vVisualClass<1.5){float row=floor(plane.y/.27),mortar=max(vjoint(plane.y/.27,.042),vjoint(plane.x/.46+mod(row,2.)*.5,.028));float pit=smoothstep(.72,.87,vf(p*24.));fac=.83+.20*macro+.16*meso+.08*fine-.18*mortar-.10*pit;visualHeight=.012*(meso-.5)-.012*mortar-.004*pit;}
 else if(vVisualClass<2.5){vec3 ax=normalize(vVisualAxis);float along=dot(p,ax);vec3 crossP=p-ax*along;float grain=vf(crossP*95.+ax*along*2.4);float coarse=vf(crossP*18.+ax*along*.9);fac=.78+.26*grain+.14*coarse+.055*fine;visualHeight=.012*(coarse-.5)+.004*(grain-.5);}
 else if(vVisualClass<3.5){float pits=smoothstep(.73,.9,vf(p*29.));fac=.82+.16*macro+.19*meso+.12*fine-.12*pits;}
 else if(vVisualClass<4.5){vec2 t=plane/vec2(.34,.42);float rows=vjoint(t.y,.032),seams=vjoint(t.x+mod(floor(t.y),2.)*.5,.018);fac=.84+.17*macro+.14*meso+.08*fine-.13*max(rows,seams);}
 else {vec3 ax=normalize(vVisualAxis);float along=dot(p,ax),grain=vf((p-ax*along)*130.+ax*along*3.);fac=.88+.15*macro+.10*grain+.09*fine;}
 diffuseColor.rgb*=mix(1.,clamp(fac,.56,1.24),min(visualFinish,1.));}
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 // Lambert r160 performs fragment lighting. Perturb its real view-space normal,
 // following the Material Lab metric derivative construction, not painted shadows.
 if(visualFinish>1.5){
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
 vec3 rx=cross(sy,normal),ry=cross(normal,sx);
 float det=dot(sx,rx);
 vec3 gradient=sign(det)*(dFdx(visualHeight)*rx+dFdy(visualHeight)*ry)/max(abs(det),1e-8);
 float footprint=max(length(dFdx(vVisualMetric)),length(dFdy(vVisualMetric)));
 float fade=1.-smoothstep(.035,.14,footprint);
 gradient*=min(1.,.42/max(length(gradient),1e-8))*fade;
 if(vVisualClass>.5&&vVisualClass<2.5)normal=normalize(normal-gradient);
 }
 `);};
 material.customProgramCacheKey=()=>previousKey()+'|visual-metric-v02';material.needsUpdate=true;
}
