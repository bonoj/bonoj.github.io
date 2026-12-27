import {referenceLibrary} from './canopy-reference.mjs?v=1';
import {createStrandStone} from './strand-stone.js';
import {createStrandWood} from './strand-wood.js';
import {createStrandIce} from './strand-ice.js';
import {createMaterial} from './iron.mjs?v=canopy1';
import {fit} from './portal-surface.mjs';
export function installMaterials(T,scene,renderer,light){
const env=new T.Scene();env.background=new T.Color(0x303840);const panels=[];for(const [p,color,w,h] of [[[3,5,4],0xe4edff,5,3],[[-4,2,3],0x929eb0,2,5],[[0,5,-4],0xffffff,3,2]]){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);env.add(m);panels.push(m)}const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(env,.04).texture;scene.environmentIntensity=.8;
const stone=createStrandStone(T),wood=createStrandWood(T),ice=createStrandIce(T),metals={};
for(const kind of ['iron','copper']){
const state=createMaterial({width:128,height:128,substance:kind,corrosion:true}),mat=new T.MeshStandardMaterial({metalness:1,roughness:.32}),coverage={value:0};
function refresh(){const {out}=state.maps();let sum=0;for(let i=0;i<out.Oxide.length;i+=4)sum+=out.Oxide[i]/255;coverage.value=sum/(out.Oxide.length/4)}
mat.onBeforeCompile=s=>{s.uniforms.labCoverage=coverage;
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 labP;varying vec3 labWorld;').replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 lp=vec4(position,1.);
vec3 ms=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
#ifdef USE_INSTANCING
ms*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
lp=instanceMatrix*lp;
#endif
labP=position*ms;labWorld=(modelMatrix*lp).xyz;`);
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 labP;varying vec3 labWorld;uniform float labCoverage;
float lh(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float ln(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lh(i),lh(i+vec3(1,0,0)),f.x),mix(lh(i+vec3(0,1,0)),lh(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh(i+vec3(0,0,1)),lh(i+vec3(1,0,1)),f.x),mix(lh(i+vec3(0,1,1)),lh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float lf(vec3 p){float w=max(length(dFdx(p)),length(dFdy(p)));return mix(ln(p),.5,smoothstep(.35,1.3,w));}
`).replace('#include <color_fragment>',`#include <color_fragment>
float macro=lf(labWorld*vec3(.45,.23,.45));
float region=.34*macro+.38*lf(labWorld*3.)+.20*lf(labWorld*11.)+.08*lf(labWorld*37.);
float rust=smoothstep(.66-labCoverage*.65,.73-labCoverage*.65,region)*smoothstep(0.,.035,labCoverage);
float tarnish=smoothstep(.57-labCoverage*.65,.69-labCoverage*.65,region)*smoothstep(0.,.035,labCoverage);
float grain=lf(labP*vec3(520.,38.,520.));
float grit=lf(labP*420.);
float pit=smoothstep(.68,.84,lf(labP*95.))*rust;
vec3 bare=${kind==='iron'?'vec3(.56,.58,.61)':'vec3(.88,.46,.25)'};
vec3 oxide=mix(${kind==='iron'?'vec3(.055,.019,.009),vec3(.31,.105,.032)':'vec3(.025,.055,.043),vec3(.12,.32,.22)'},lf(labWorld*23.));
diffuseColor.rgb=mix(bare*(.97+.06*grain)*mix(1.,.46,tarnish),oxide*(.65+.7*grit),rust)*(1.-.55*pit);
float relief=(grain-.5)*.000008*(1.-rust)+(grit-.5)*.00035*rust-pit*.0012;
`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.27+.09*grain+.24*tarnish,.72+.22*grit,rust);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=1.-max(rust,.65*tarnish);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 lpdx=dFdx(-vViewPosition),lpdy=dFdy(-vViewPosition);vec3 lr1=cross(lpdy,normal),lr2=cross(normal,lpdx);float ld=dot(lpdx,lr1);normal=normalize(abs(ld)*normal-sign(ld)*(dFdx(relief)*lr1+dFdy(relief)*lr2)+normal*1e-12);
`);};mat.customProgramCacheKey=()=> 'canopy-phase-E06-'+kind;refresh();metals[kind]={state,mat,refresh}}
function metricMap(mat,frequency=4,metal=false){mat.onBeforeCompile=s=>{if(metal){s.uniforms.labOxide={value:mat.userData.oxideMap};s.uniforms.labLoss={value:mat.userData.lossMap}}s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 labP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 metricScale=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));\n#ifdef USE_INSTANCING\nmetricScale*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n#endif\nlabP=position*metricScale;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 labP;
uniform sampler2D labOxide;uniform sampler2D labLoss;
vec4 labSample(sampler2D t,vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=vec2(sin(dot(i,vec2(12.7,78.2))),cos(dot(i,vec2(32.1,17.3))));vec2 b=vec2(sin(dot(i+vec2(1,0),vec2(12.7,78.2))),cos(dot(i+vec2(1,0),vec2(32.1,17.3))));vec2 c=vec2(sin(dot(i+vec2(0,1),vec2(12.7,78.2))),cos(dot(i+vec2(0,1),vec2(32.1,17.3))));vec2 d=vec2(sin(dot(i+1.,vec2(12.7,78.2))),cos(dot(i+1.,vec2(32.1,17.3))));vec2 dx=dFdx(p),dy=dFdy(p);return mix(mix(textureGrad(t,p+a,dx,dy),textureGrad(t,p+b,dx,dy),f.x),mix(textureGrad(t,p+c,dx,dy),textureGrad(t,p+d,dx,dy),f.x),f.y);}
vec2 labUV(){vec3 n=abs(cross(dFdx(labP),dFdy(labP)));return (n.x>n.y&&n.x>n.z?labP.zy:n.y>n.z?labP.xz:labP.xy)*${frequency.toFixed(3)};}
`);for(const [chunk,uv] of [['map_fragment','vMapUv'],['roughnessmap_fragment','vRoughnessMapUv'],['metalnessmap_fragment','vMetalnessMapUv'],['normal_fragment_maps','vNormalMapUv']]){let code=T.ShaderChunk[chunk];if(code)s.fragmentShader=s.fragmentShader.replace('#include <'+chunk+'>',code.replace(new RegExp('texture2D\\(\\s*(\\w+)\\s*,\\s*'+uv+'\\s*\\)','g'),'labSample($1,labUV())').replace(/\bvNormalMapUv\b/g,'labUV()')+'\n// LAB_END_'+chunk)}if(metal){const glsl=`
float pitHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float pitField(vec3 p){vec3 i=floor(p),f=fract(p);float d=2.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 k=vec3(float(x),float(y),float(z)),q=i+k;vec3 j=vec3(pitHash(q),pitHash(q+17.),pitHash(q+39.));float radius=.13+.24*pitHash(q+61.);d=min(d,length(k+j-f)/radius);}return 1.-smoothstep(.12,1.,d);}
`;s.fragmentShader=s.fragmentShader.replace('vec2 labUV()',glsl+'\nvec2 labUV()');s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float labL=labSample(labLoss,labUV()).r;
vec3 pitP=labP*190.;
float pitFade=1.-smoothstep(.35,1.4,max(length(dFdx(pitP)),length(dFdy(pitP))));
float labPit=0.;if(pitFade>.001&&labL>.015)labPit=pitField(pitP)*pitFade*smoothstep(.015,.32,labL);
diffuseColor.rgb*=1.-.48*labPit;
`).replace('// LAB_END_roughnessmap_fragment', '// LAB_END_roughnessmap_fragment\nroughnessFactor=clamp(roughnessFactor+.25*labPit,0.,1.);').replace('// LAB_END_normal_fragment_maps', '// LAB_END_normal_fragment_maps\nvec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 rx=cross(py,normal),ry=cross(normal,px);float pd=dot(px,rx);float ph=-labPit*.00065;normal=normalize(abs(pd)*normal-sign(pd)*(dFdx(ph)*rx+dFdy(ph)*ry)+normal*1e-12);');}
};mat.customProgramCacheKey=()=> 'canopy-metric-3-'+frequency+'-'+metal;mat.needsUpdate=true}
metricMap(stone,2);
const woodCompile=wood.onBeforeCompile;wood.onBeforeCompile=s=>{woodCompile(s);s.vertexShader=s.vertexShader.replace('vWoodPosition=position+uWoodOffset;',`vec3 ws=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));\n#ifdef USE_INSTANCING\nws*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n#endif\nvec3 wp=position*ws;vWoodPosition=wp.yxz+uWoodOffset;`)};wood.customProgramCacheKey=()=> 'canopy-wood-metric-y';
const assigned=[];const counts={iron:0,copper:0,stone:0,wood:0,ice:0};scene.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;let m=o.material,c=m.color?.getHex();let kind=o.geometry.type==='PlaneGeometry'?'stone':[0x8a6b42].includes(c)||(o.geometry.type==='CylinderGeometry'&&c===0xb5aaa0)?'copper':m.userData.family==='plating'||[0xa69a86,0xb5aaa0,0x39383a,0x93877b].includes(c)?'iron':[0x77716b,0x82746a,0x72513e].includes(c)?'stone':[0x4b2021,0x351014,0x652329,0x69232d,0x3d1019,0x721c2a,0x9c3c42,0x30212a].includes(c)?'wood':null;if(kind){o.material=metals[kind]?.mat??(kind==='stone'?stone:wood);assigned.push({o,kind,original:o.material});counts[kind]+=o.isInstancedMesh?o.count:1;o.receiveShadow=true;if(o.isInstancedMesh&&kind!=='wood')o.castShadow=true}});
 // Ice has no explicit original architectural role: add a small clearly identified comparison cache near the service pier.
for(let i=0;i<5;i++){let m=new T.Mesh(new T.BoxGeometry(.65,.35,.45),ice);m.position.set(-6+i*.72,.2,-8);scene.add(m);assigned.push({o:m,kind:'ice',original:ice});counts.ice++}
let panel=document.createElement('div');panel.id='materialPanel';let age=0;const status=document.createElement('div');const show=()=>status.textContent='Age '+age+' · '+Object.entries(counts).map(([k,v])=>k+' '+v).join(' · ');function button(label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;panel.append(b);return b}const weather=button('Weather metals +100',async()=>{weather.disabled=reset.disabled=true;try{for(let i=0;i<100;i++){for(const m of Object.values(metals))m.state.step(.65,.2);if(i%2===0)await new Promise(requestAnimationFrame)}for(const m of Object.values(metals))m.refresh();age+=100;show()}finally{weather.disabled=reset.disabled=false}});const reset=button('Reset metals',()=>{for(const m of Object.values(metals)){m.state.reset();m.refresh()}age=0;show()});let angle=-146;const lighting=document.createElement('div');function slider(name,min,max,value,fn){const label=document.createElement('label');label.style.display='block';label.textContent=name+' ';const input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.step='.01';input.value=value;input.oninput=()=>fn(+input.value);label.append(input);lighting.append(label);return input}const az=slider('Sun azimuth',-180,180,angle,v=>{angle=v;aim()});let elevation=35;slider('Sun elevation',5,85,elevation,v=>{elevation=v;aim()});function aim(){let a=angle*Math.PI/180,e=elevation*Math.PI/180;light.position.set(60*Math.cos(e)*Math.sin(a),60*Math.sin(e),60*Math.cos(e)*Math.cos(a))}aim();slider('Exposure',.4,1.5,.85,v=>renderer.toneMappingExposure=v);slider('Reflections',0,2,.8,v=>scene.environmentIntensity=v);panel.append(lighting);panel.append(status);document.body.append(panel);document.body.classList.add('material-mode');show();const refStatus=document.createElement('div');refStatus.textContent='Loading CC0 reference materials…';panel.append(refStatus);let refs={},reference=true;const toggle=button('Show E06 simulation',()=>{reference=!reference;apply();toggle.textContent=reference?'Show E06 simulation':'Show reference materials'});function apply(){for(const a of assigned)a.o.material=reference?(refs[a.kind]?.mat??a.original):a.original}const loaded=[];referenceLibrary(T,scene,renderer,(k,id)=>{loaded.push(k+': '+id);refStatus.textContent=loaded.join(' · ')}).then(r=>{refs=r;apply();refStatus.textContent=loaded.join(' · ')||'No reference assets available'}).catch(e=>refStatus.textContent='Reference load failed: '+e.message);return {counts,metals}
}
