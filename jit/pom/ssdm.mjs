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

const uniforms={relief:{value:.025},lamp:{value:new THREE.Vector3(-3,4,5)}};
const vertex='varying vec2 vUv;varying vec3 vp,vn;void main(){vUv=uv;vp=(modelViewMatrix*vec4(position,1.)).xyz;vn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*vec4(vp,1.);}';
const geo=new THREE.BoxGeometry(2.3,2.3,2.3);
const makeMat=(fragmentShader)=>new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader,uniforms:{heightMap:{value:heightMap},colorMap:{value:colorMap}}});
const normalMat=makeMat('varying vec3 vn;void main(){gl_FragColor=vec4(normalize(vn)*.5+.5,1.);}');
const posMat=makeMat('varying vec3 vp;void main(){gl_FragColor=vec4(vp,1.);}');
const colorMat=makeMat('varying vec2 vUv;uniform sampler2D heightMap,colorMap;void main(){gl_FragColor=vec4(texture2D(colorMap,vUv).rgb,texture2D(heightMap,vUv).r);}');
const cube=new THREE.Mesh(geo,normalMat);scene.add(cube);cube.rotation.set(.42,.65,.08);
const target=()=>new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});
const surface=target(),positions=target(),colors=target();
const post=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pu={surface:{value:surface.texture},positions:{value:positions.texture},colors:{value:colors.texture},resolution:{value:new THREE.Vector2()},relief:uniforms.relief,projection:{value:camera.projectionMatrix},lampView:{value:new THREE.Vector3()}};
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:pu,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform sampler2D surface,positions,colors;uniform vec2 resolution;uniform float relief;uniform mat4 projection;uniform vec3 lampView;
varying vec2 vUv;
vec2 project(vec3 p){vec4 q=projection*vec4(p,1.);return q.xy/q.w*.5+.5;}
void main(){
vec2 uv=vUv;vec2 px=1./resolution;float best=1e9;vec3 hit=vec3(0.);vec2 source=uv;bool found=false;
for(int i=0;i<9;i++){for(int j=0;j<9;j++){
vec2 q=uv+vec2(float(i-4),float(j-4))*px*3.;
if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))continue;
vec4 a=texture2D(surface,q);if(a.a<.5)continue;
vec3 p=texture2D(positions,q).xyz;vec3 n=normalize(a.rgb*2.-1.);float h=texture2D(colors,q).a;
vec3 d=p+n*(h-.5)*relief*2.3;vec2 projected=project(d);float err=length((projected-uv)*resolution);
if(err<2.5&&-d.z<best){best=-d.z;hit=d;source=q;found=true;}
}}
if(!found){gl_FragColor=vec4(.063,.071,.086,1.);return;}
vec4 a=texture2D(surface,source);vec3 n=normalize(a.rgb*2.-1.);vec4 col=texture2D(colors,source);
float hx=texture2D(colors,source+vec2(px.x,0.)).a-texture2D(colors,source-vec2(px.x,0.)).a;
float hy=texture2D(colors,source+vec2(0.,px.y)).a-texture2D(colors,source-vec2(0.,px.y)).a;
vec3 tx=texture2D(positions,source+vec2(px.x,0.)).xyz-texture2D(positions,source-vec2(px.x,0.)).xyz;
vec3 ty=texture2D(positions,source+vec2(0.,px.y)).xyz-texture2D(positions,source-vec2(0.,px.y)).xyz;
if(length(tx)>.00001&&length(ty)>.00001&&length(tx)<.1&&length(ty)<.1)n=normalize(n-relief*.65*(normalize(tx)*hx/max(length(tx),.001)+normalize(ty)*hy/max(length(ty),.001)));
vec3 L=normalize(lampView-hit),V=normalize(-hit);float diff=max(dot(n,L),0.);float spec=pow(max(dot(n,normalize(L+V)),0.),24.)*.09;
gl_FragColor=vec4(col.rgb*(.36*(.55+.45*col.a)+diff*1.05)+spec,1.);
}`,depthTest:false,depthWrite:false})));
function renderSSDM(){const w=Math.min(720,host.clientWidth),h=Math.round(w*host.clientHeight/host.clientWidth);if(surface.width!==w||surface.height!==h){for(const t of [surface,positions,colors])t.setSize(w,h);pu.resolution.value.set(w,h);}scene.background=null;renderer.setClearColor(0,0);for(const [t,m] of [[surface,normalMat],[positions,posMat],[colors,colorMat]]){cube.material=m;renderer.setRenderTarget(t);renderer.clear();renderer.render(scene,camera);}renderer.setRenderTarget(null);pu.lampView.value.copy(uniforms.lamp.value).applyMatrix4(camera.matrixWorldInverse);renderer.render(post,ortho);}
let dragging=false,px=0,py=0,vx=.004,vy=.001,lightMode=false;
host.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;host.setPointerCapture(e.pointerId)});
host.addEventListener('pointermove',e=>{if(!dragging)return;vx=(e.clientX-px)*.008;vy=(e.clientY-py)*.008;cube.rotation.y+=vx;cube.rotation.x+=vy;px=e.clientX;py=e.clientY});
host.addEventListener('pointerup',()=>dragging=false);host.addEventListener('pointercancel',()=>dragging=false);
document.getElementById('depth').oninput=e=>uniforms.relief.value=Number(e.target.value);document.getElementById('light').onclick=()=>lightMode=!lightMode;
const clock=new THREE.Clock();function frame(){requestAnimationFrame(frame);let t=clock.getElapsedTime();if(!dragging){cube.rotation.y+=vx;cube.rotation.x+=vy;vx=vx*.96+.00008;vy*=.96}if(lightMode)uniforms.lamp.value.set(Math.sin(t*.7)*5,2.5,Math.cos(t*.7)*5);renderSSDM()}frame();
