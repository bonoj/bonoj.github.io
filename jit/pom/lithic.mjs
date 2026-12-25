import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const host=document.getElementById('viewport');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x101216);
const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,0,5.9);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.appendChild(renderer.domElement);
function resize(){renderer.setSize(host.clientWidth,host.clientHeight);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(host);resize();
const size=768,cells=8;
const hc=document.createElement('canvas');hc.width=hc.height=size;const ctx=hc.getContext('2d');
const cc=document.createElement('canvas');cc.width=cc.height=size;const cx=cc.getContext('2d');
const hi=ctx.createImageData(size,size),co=cx.createImageData(size,size);
function hash(x,y){let v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
function noise(x,y){let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(a,b),hash(a+1,b),u),THREE.MathUtils.lerp(hash(a,b+1),hash(a+1,b+1),u),v)}
const pts=[];for(let y=-2;y<cells+2;y++)for(let x=-2;x<cells+2;x++)pts.push({x:x+.12+hash(x,y)*.76,y:y+.12+hash(y+91,x)*.76,t:hash(x+17,y+73)});
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
let u=x/size*cells,v=y/size*cells;u+=(noise(u*2.8,v*2.8)-.5)*.23;v+=(noise(u*3.2+71,v*3.2)-.5)*.23;
let d1=1e9,d2=1e9,stone=0;for(const p of pts){if(Math.abs(p.x-u)>2||Math.abs(p.y-v)>2)continue;let d=(p.x-u)**2+(p.y-v)**2;if(d<d1){d2=d1;d1=d;stone=p.t}else if(d<d2)d2=d}
let edge=(d2-d1)/(Math.sqrt(d2)+Math.sqrt(d1)+.001),bevel=THREE.MathUtils.smoothstep(edge,.025,.18),grain=noise(u*19,v*19)*.55+noise(u*49,v*49)*.3+hash(x,y)*.15,rough=noise(u*5+15,v*5)*.6+noise(u*13,v*13)*.4;
let h=.08+bevel*(.55+stone*.19+rough*.12+grain*.07),i=(y*size+x)*4;hi.data[i]=hi.data[i+1]=hi.data[i+2]=h*255;hi.data[i+3]=255;
let tone=(65+stone*90+rough*32+grain*24)*bevel+29*(1-bevel);co.data[i]=tone*1.06;co.data[i+1]=tone*.99;co.data[i+2]=tone*.88;co.data[i+3]=255;}
ctx.putImageData(hi,0,0);cx.putImageData(co,0,0);
const heightMap=new THREE.CanvasTexture(hc),colorMap=new THREE.CanvasTexture(cc);for(const t of [heightMap,colorMap]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}
const uniforms={heightMap:{value:heightMap},colorMap:{value:colorMap},relief:{value:.075},lamp:{value:new THREE.Vector3(-3,4,5)},eye:{value:camera.position}};
const mat=new THREE.ShaderMaterial({uniforms,vertexShader:`
varying vec2 vUv;varying vec3 wp;varying vec3 n;
void main(){vUv=uv;wp=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
`,fragmentShader:`
uniform sampler2D heightMap,colorMap;uniform float relief;uniform vec3 lamp,eye;
varying vec2 vUv;varying vec3 wp,n;
float depth(vec2 p){return 1.-texture2D(heightMap,p).r;}
void main(){
vec3 N=normalize(n);vec3 dx=dFdx(wp),dy=dFdy(wp);vec2 ux=dFdx(vUv),uy=dFdy(vUv);
vec3 T=normalize(dx*uy.y-dy*ux.y)*sign(ux.x*uy.y-ux.y*uy.x);
vec3 B=normalize(dy*ux.x-dx*uy.x)*sign(ux.x*uy.y-ux.y*uy.x);
vec3 V=normalize(eye-wp);vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,N));
float layers=mix(48.,20.,abs(vt.z));float stepD=1./layers;vec2 delta=vt.xy/max(vt.z,.12)*relief/layers;
vec2 uv=vUv;float d=0.;float h=depth(uv);
for(int i=0;i<48;i++){if(d>=h)break;uv-=delta;d+=stepD;h=depth(uv);}
vec2 prev=uv+delta;float a=h-d;float b=depth(prev)-d+stepD;float w=clamp(a/(a-b+.000001),0.,1.);uv=mix(uv,prev,w);
float eps=1./768.;float gx=(texture2D(heightMap,uv+vec2(eps,0.)).r-texture2D(heightMap,uv-vec2(eps,0.)).r)/(2.*eps);
float gy=(texture2D(heightMap,uv+vec2(0.,eps)).r-texture2D(heightMap,uv-vec2(0.,eps)).r)/(2.*eps);
vec3 normal=normalize(N-relief*.48*(T*gx+B*gy));vec3 L=normalize(lamp-wp);vec3 lt=vec3(dot(L,T),dot(L,B),dot(L,N));
float shadow=1.;if(lt.z>0.){for(int i=1;i<=16;i++){float s=float(i)/16.;vec2 p=uv+lt.xy/max(lt.z,.1)*relief*s*.6;float ray=d-s*.6;if(ray>0.&&depth(p)<ray-.025)shadow=min(shadow,.28+s*.3);}}
float diff=max(dot(normal,L),0.);vec3 col=texture2D(colorMap,uv).rgb;float spec=pow(max(dot(normal,normalize(L+V)),0.),24.)*.09;float ao=.55+.45*texture2D(heightMap,uv).r;gl_FragColor=vec4(col*(.36*ao+diff*shadow*1.05)+spec*shadow,1.);
}`});
const cube=new THREE.Mesh(new THREE.BoxGeometry(2.3,2.3,2.3),mat);scene.add(cube);cube.rotation.set(.42,.65,.08);
let dragging=false,px=0,py=0,vx=.004,vy=.001,lightMode=false;
host.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;host.setPointerCapture(e.pointerId)});
host.addEventListener('pointermove',e=>{if(!dragging)return;vx=(e.clientX-px)*.008;vy=(e.clientY-py)*.008;cube.rotation.y+=vx;cube.rotation.x+=vy;px=e.clientX;py=e.clientY});
host.addEventListener('pointerup',()=>dragging=false);host.addEventListener('pointercancel',()=>dragging=false);
document.getElementById('depth').oninput=e=>uniforms.relief.value=Number(e.target.value);document.getElementById('light').onclick=()=>lightMode=!lightMode;
const clock=new THREE.Clock();function frame(){requestAnimationFrame(frame);let t=clock.getElapsedTime();if(!dragging){cube.rotation.y+=vx;cube.rotation.x+=vy;vx=vx*.96+.00008;vy*=.96}if(lightMode)uniforms.lamp.value.set(Math.sin(t*.7)*5,2.5,Math.cos(t*.7)*5);renderer.render(scene,camera)}frame();
