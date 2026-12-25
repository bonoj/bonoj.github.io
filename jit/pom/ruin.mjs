import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const host=document.getElementById('viewport');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x87918e);scene.fog=new THREE.FogExp2(0x87918e,.055);
const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(9,4.5,13);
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
uniforms.haze={value:.055};
const mat=new THREE.ShaderMaterial({uniforms,vertexShader:`
varying vec2 vUv;varying vec3 wp;varying vec3 n;
void main(){vUv=uv;wp=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
`,fragmentShader:`
uniform sampler2D heightMap,colorMap;uniform float relief;uniform vec3 lamp,eye;uniform float haze;
varying vec2 vUv;varying vec3 wp,n;
float depth(vec2 p){return 1.-texture2D(heightMap,p).r;}
void main(){
vec3 N=normalize(n);vec3 dx=dFdx(wp),dy=dFdy(wp);vec2 ux=dFdx(vUv),uy=dFdy(vUv);
vec3 T=normalize(dx*uy.y-dy*ux.y)*sign(ux.x*uy.y-ux.y*uy.x);
vec3 B=normalize(dy*ux.x-dx*uy.x)*sign(ux.x*uy.y-ux.y*uy.x);
vec3 V=normalize(eye-wp);vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,N));
float layers=mix(mix(48.,20.,abs(vt.z)),12.,smoothstep(12.,40.,length(eye-wp)));float stepD=1./layers;vec2 delta=vt.xy/max(vt.z,.12)*relief/layers;
vec2 uv=vUv;float d=0.;float h=depth(uv);
for(int i=0;i<48;i++){if(d>=h)break;uv-=delta;d+=stepD;h=depth(uv);}
vec2 prev=uv+delta;float a=h-d;float b=depth(prev)-d+stepD;float w=clamp(a/(a-b+.000001),0.,1.);uv=mix(uv,prev,w);
float eps=1./768.;float gx=(texture2D(heightMap,uv+vec2(eps,0.)).r-texture2D(heightMap,uv-vec2(eps,0.)).r)/(2.*eps);
float gy=(texture2D(heightMap,uv+vec2(0.,eps)).r-texture2D(heightMap,uv-vec2(0.,eps)).r)/(2.*eps);
vec3 normal=normalize(N-relief*.48*(T*gx+B*gy));vec3 L=normalize(lamp-wp);vec3 lt=vec3(dot(L,T),dot(L,B),dot(L,N));
float shadow=1.;if(lt.z>0.){for(int i=1;i<=16;i++){float s=float(i)/16.;vec2 p=uv+lt.xy/max(lt.z,.1)*relief*s*.6;float ray=d-s*.6;if(ray>0.&&depth(p)<ray-.025)shadow=min(shadow,.28+s*.3);}}
float diff=max(dot(normal,L),0.);vec3 col=texture2D(colorMap,uv).rgb;float spec=pow(max(dot(normal,normalize(L+V)),0.),24.)*.09;float ao=.55+.45*texture2D(heightMap,uv).r;vec3 lit=col*(.48*ao+diff*shadow*.85)+spec*shadow;float fog=1.-exp(-haze*haze*dot(eye-wp,eye-wp));gl_FragColor=vec4(mix(lit,vec3(.529,.569,.557),fog),1.);
}`});

const silUniforms={...uniforms,localEye:{value:new THREE.Vector3()},localLamp:{value:new THREE.Vector3()}};
const silMat=new THREE.ShaderMaterial({uniforms:silUniforms,vertexShader:'varying vec3 localP;void main(){localP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 localP;
uniform sampler2D heightMap,colorMap;uniform float relief;uniform float haze;uniform vec3 localEye,localLamp;
const float H=1.15;
vec2 faceUV(vec3 p,int axis){if(axis==0)return vec2(-sign(p.x)*p.z,p.y)/2.3+.5;if(axis==1)return vec2(p.x,-sign(p.y)*p.z)/2.3+.5;return vec2(sign(p.z)*p.x,p.y)/2.3+.5;}
float field(vec3 p,out int face){float m=-100.;face=0;for(int i=0;i<3;i++){float a=i==0?abs(p.x):i==1?abs(p.y):abs(p.z);float v=a-H;if(v> -relief*2.3-.015)v+=relief*2.3*(1.-texture2D(heightMap,faceUV(p,i)).r);if(v>m){m=v;face=i;}}return m;}
float sdf(vec3 p){int f;return field(p,f);}
void main(){
vec3 ray=normalize(localP-localEye);vec3 p=localP;float t=0.,last=0.;bool hit=false;
for(int i=0;i<320;i++){p=localP+ray*t;if(any(greaterThan(abs(p),vec3(H+.002))))break;float f=sdf(p);if(f<=0.){hit=true;break;}last=t;t+=clamp(f*.22,.002,.025);}
if(!hit)discard;
for(int i=0;i<7;i++){float mid=(last+t)*.5;if(sdf(localP+ray*mid)>0.)last=mid;else t=mid;}
p=localP+ray*t;int face;field(p,face);vec2 uv=faceUV(p,face);
float e=.002;vec3 N=normalize(vec3(sdf(p+vec3(e,0,0))-sdf(p-vec3(e,0,0)),sdf(p+vec3(0,e,0))-sdf(p-vec3(0,e,0)),sdf(p+vec3(0,0,e))-sdf(p-vec3(0,0,e))));
vec3 L=normalize(localLamp-p),V=-ray;float shadow=1.;vec3 q=p+N*.008;float s=.012;
for(int i=0;i<48;i++){vec3 r=q+L*s;if(any(greaterThan(abs(r),vec3(H+.003))))break;float f=sdf(r);if(f<-.002){shadow=.28;break;}s+=clamp(f*.3,.006,.06);}
float diff=max(dot(N,L),0.);vec3 col=texture2D(colorMap,uv).rgb;float spec=pow(max(dot(N,normalize(L+V)),0.),24.)*.09;float ao=.55+.45*texture2D(heightMap,uv).r;vec3 lit=col*(.48*ao+diff*shadow*.85)+spec*shadow;float dist=length(localEye-p);gl_FragColor=vec4(mix(lit,vec3(.529,.569,.557),1.-exp(-haze*haze*dist*dist)),1.);
}`});
const ruin=new THREE.Group();scene.add(ruin);
const light=new THREE.HemisphereLight(0xc6d4d1,0x4c4537,2.0);scene.add(light);const sun=new THREE.DirectionalLight(0xffe3bd,2.1);sun.position.set(-8,13,5);scene.add(sun);uniforms.lamp.value.copy(sun.position);
let seed=71;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const stoneMats=Array.from({length:9},(_,i)=>new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.10,.09,.24+i*.025),roughness:1}));
function block(x,y,z,w,h,d,rot=0){const g=new THREE.BoxGeometry(w,h,d,2,2,2),p=g.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),c=p.getZ(i);const k=Math.sin(a*71+b*39+c*51+x*17+y*13+z*9);p.setXYZ(i,a*(.96+.035*k),b*(.96+.035*k),c*(.96+.035*k));}g.computeVertexNormals();const m=new THREE.Mesh(g,stoneMats[Math.floor(rand()*9)]);m.position.set(x,y,z);m.rotation.z=rot;ruin.add(m);return m;}
function panel(x,y,z,w,h,d){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/2.3,uv.getY(i)*h/2.3);const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);ruin.add(m);return m;}
for(const side of [-1,1]){panel(side*3.15,1.65,0,2.5,3.3,.65);for(let row=0;row<7;row++){let y=.25+row*.48;for(const x of [side*1.82,side*4.48])block(x,y,0,.72,.46,.92,(rand()-.5)*.045);}}
for(let i=0;i<13;i++){let a=(i+.5)*Math.PI/13;let r=2.0;block(Math.cos(a)*r,2.95+Math.sin(a)*r,0,.50,.69,.95,a-Math.PI/2);}
for(let i=0;i<7;i++)block(-4.5+i*.45,3.43+(i%3)*.12,0,.46,.35,.84,(rand()-.5)*.18);
for(let i=0;i<5;i++)block(2.4+i*.48,3.43+(i%2)*.16,0,.48,.35,.85,(rand()-.5)*.15);
for(const side of [-1,1]){const p=panel(side*4.45,1.1,-2.2,.65,2.2,3.6);for(let j=0;j<8;j++)block(side*4.45,.25+(j%4)*.48,-4.05+Math.floor(j/4)*.35,.9,.46,.55);}
const specimen=new THREE.Mesh(new THREE.BoxGeometry(2.3,2.3,2.3),silMat);specimen.position.set(-3.2,1.15,3.5);specimen.rotation.y=.32;ruin.add(specimen);
for(let i=0;i<65;i++){let x=(rand()-.5)*15,z=(rand()-.5)*12;if(Math.abs(x)<2&&Math.abs(z)<2)continue;let s=.16+rand()*.48;let m=block(x,s*.35,z,s,s*.7,s*.8,(rand()-.5)*.8);m.rotation.y=rand()*6.28;}
const groundG=new THREE.PlaneGeometry(180,180,100,100);groundG.rotateX(-Math.PI/2);const gp=groundG.attributes.position;for(let i=0;i<gp.count;i++){let x=gp.getX(i),z=gp.getZ(i);gp.setY(i,-.10+Math.min(1,Math.hypot(x,z)/15)*(.5*Math.sin(x*.16)*Math.cos(z*.13)+.22*Math.sin(z*.4+x*.3)));}groundG.computeVertexNormals();scene.add(new THREE.Mesh(groundG,new THREE.MeshStandardMaterial({color:0x4e5545,roughness:1})));
for(let i=0;i<35;i++){let a=rand()*6.28,r=16+rand()*42,h=2+rand()*6;let tree=new THREE.Mesh(new THREE.ConeGeometry(.7+rand()*1.5,h,7),new THREE.MeshStandardMaterial({color:0x414e48,roughness:1}));tree.position.set(Math.cos(a)*r,h*.5,Math.sin(a)*r);scene.add(tree);}
let yaw=.55,pitch=.22,radius=15,drag=false,px=0,py=0;
host.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;host.setPointerCapture(e.pointerId)});host.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-px)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-py)*.005,.04,1.15);px=e.clientX;py=e.clientY});host.addEventListener('pointerup',()=>drag=false);host.addEventListener('pointercancel',()=>drag=false);host.addEventListener('wheel',e=>{e.preventDefault();radius=THREE.MathUtils.clamp(radius+e.deltaY*.012,6,30)},{passive:false});
document.getElementById('depth').oninput=e=>uniforms.relief.value=Number(e.target.value);document.getElementById('haze').oninput=e=>{uniforms.haze.value=Number(e.target.value);scene.fog.density=uniforms.haze.value};document.getElementById('light').onclick=()=>{radius=radius>10?8:15};
function frame(){requestAnimationFrame(frame);camera.position.set(Math.sin(yaw)*Math.cos(pitch)*radius,1.8+Math.sin(pitch)*radius,Math.cos(yaw)*Math.cos(pitch)*radius);camera.lookAt(0,1.8,0);specimen.updateWorldMatrix(true,false);silUniforms.localEye.value.copy(camera.position);specimen.worldToLocal(silUniforms.localEye.value);silUniforms.localLamp.value.copy(uniforms.lamp.value);specimen.worldToLocal(silUniforms.localLamp.value);renderer.render(scene,camera)}frame();
