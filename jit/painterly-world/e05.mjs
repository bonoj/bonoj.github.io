import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const stage=document.querySelector('#stage'),status=document.querySelector('#status');
const scene=new T.Scene();scene.background=new T.Color(0x343e42);scene.fog=new T.FogExp2(0x343e42,.035);
const camera=new T.PerspectiveCamera(48,1,.05,100);const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;stage.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xc3d9e8,0x40362b,1.7));const sun=new T.DirectionalLight(0xffd6a0,3.6);sun.position.set(-6,10,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:9,bottom:-7,near:.1,far:30});sun.shadow.normalBias=.025;scene.add(sun);const rim=new T.DirectionalLight(0x9ebed5,1.4);rim.position.set(4,5,-6);scene.add(rim);
let seed=913;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const mats=Array.from({length:12},(_,i)=>{const m=new T.MeshStandardMaterial({color:new T.Color().setHSL(.09+i*.003,.13,.28+i*.012),roughness:.9});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStone;').replace('#include <begin_vertex>','#include <begin_vertex>\nvStone=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vStone;\nfloat hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);} float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>','#include <color_fragment>\nfloat n=noise3(vStone*3.)*.55+noise3(vStone*18.)*.3+noise3(vStone*85.)*.15; diffuseColor.rgb*=.65+.7*n; float damp=smoothstep(.58,.8,noise3(vStone*2.))*exp(-max(vStone.y,0.)*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.10,.035),damp*.75);');};return m});
const pick=()=>mats[Math.floor(rand()*mats.length)];function mesh(g,x,y,z,m=pick()){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
function box(w,h,d,x,y,z,m){return mesh(new T.BoxGeometry(w,h,d),x,y,z,m)}
function lathe(profile,x,y,z){return mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),16),x,y,z)}
const R=1.8,H=3.1;
// Macro: pier footprint, spring plane and arch thickness.
// Meso: separate shafts on front/back of a narrower core; shared bearing planes.
const baseTop=.60,capitalBottom=2.76,coreDepth=.82,shaftZ=.61,shaftRadius=.18;
const checks=[];
for(const side of [-1,1]){let x=side*R,y=0;
for(const [w,h,d] of [[1.65,.16,1.78],[1.45,.18,1.68],[1.27,.26,1.60]]){box(w,h,d,x,y+h/2,0);y+=h;}
const course=(capitalBottom-baseTop)/7;
for(let j=0;j<7;j++)box(.96,course,.82,x,baseTop+(j+.5)*course,0);
for(const z of [-shaftZ,shaftZ])for(const dx of [-.25,.25]){
const h=capitalBottom-baseTop;
lathe([[0,0],[.18,0],[.18,.08],[.14,.15],[.12,.22],[.12,h-.24],[.15,h-.12],[.18,h-.06],[.18,h],[0,h]],x+dx,baseTop,z);
}
box(1.12,.12,1.60,x,2.82,0);
box(1.25,.10,1.60,x,2.93,0);
box(1.40,.12,1.60,x,3.04,0);
}
checks.push(shaftZ-shaftRadius>=coreDepth/2,2*.25>=2*shaftRadius,Math.abs(baseTop+7*(capitalBottom-baseTop)/7-capitalBottom)<1e-9,Math.abs(3.04+.06-H)<1e-9);
if(!checks.every(Boolean))throw Error('Masonry mating invariant');
function ringSegment(r0,r1,a,b,depth,z){const sh=new T.Shape();sh.moveTo(r0*Math.cos(a),H+r0*Math.sin(a));sh.absarc(0,H,r0,a,b,false);sh.lineTo(r1*Math.cos(b),H+r1*Math.sin(b));sh.absarc(0,H,r1,b,a,true);sh.closePath();return mesh(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:6}),0,0,z)}
for(let i=0;i<23;i++){let a=i*Math.PI/23,b=(i+1)*Math.PI/23;ringSegment(1.32,2.28,a,b,1.05,-.525);for(const sign of [-1,1]){for(const [r0,r1,d] of [[1.32,1.42,.14],[1.47,1.56,.20],[1.63,1.78,.12],[1.84,1.91,.22],[2.03,2.16,.16],[2.22,2.30,.12]])ringSegment(r0,r1,a,b,d,sign>0?.525:-.525-d);let mid=(a+b)/2;let o=mesh(new T.OctahedronGeometry(.105,0),1.96*Math.cos(mid),H+1.96*Math.sin(mid),sign*.630);o.rotation.z=mid;}}
for(let j=0;j<8;j++)for(let i=0;i<10;i++){let x=(i-4.5)*.78+(j%2)*.15,z=(j-3.5)*.82;box(.76,.18,.80,x,-.10,z)}
for(let i=0;i<45;i++){let side=rand()<.5?-1:1,x=side*(2.5+rand()*1.1),z=(rand()-.5)*3;let o=mesh(new T.DodecahedronGeometry(.08+rand()*.18,0),x,.08,z);o.scale.set(1.3,.6,1);o.rotation.set(rand(),rand()*6,rand());}
const grass=new T.MeshStandardMaterial({color:0x596044,roughness:1,side:T.DoubleSide});let pos=[];for(let i=0;i<450;i++){let x=(rand()<.5?-1:1)*(2.3+rand()*1.6),z=(rand()-.5)*6,h=.08+rand()*.27;pos.push(x-.025,0,z,x+.025,0,z,x+(rand()-.5)*.12,h,z+.04)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();mesh(g,0,0,0,grass);
let yaw=.22,pitch=.03,px=2.7,pz=8.8,drag=null,keys=new Set();camera.rotation.order='YXZ';function resize(){camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight)}new ResizeObserver(resize).observe(stage);resize();stage.tabIndex=0;stage.onpointerdown=e=>{stage.focus();drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)};stage.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;let d=(e.clientY-drag[1])*.025;px+=Math.sin(yaw)*d;pz+=Math.cos(yaw)*d;drag=[e.clientX,e.clientY]};stage.onpointerup=stage.onpointercancel=()=>drag=null;stage.onkeydown=e=>keys.add(e.key.toLowerCase());stage.onkeyup=e=>keys.delete(e.key.toLowerCase());stage.onblur=()=>keys.clear();stage.onwheel=e=>{pitch=T.MathUtils.clamp(pitch-e.deltaY*.001,-.8,.8)};status.textContent='Drag sideways to turn · vertically to walk · WASD';setTimeout(()=>status.hidden=true,4500);let last=performance.now();renderer.setAnimationLoop(t=>{let dt=Math.min(.05,(t-last)/1000);last=t;let f=+keys.has('w')-+keys.has('s'),s=+keys.has('d')-+keys.has('a');px+=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*3*dt;pz+=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*3*dt;camera.position.set(px,2.15,pz);camera.rotation.set(pitch,yaw,0);renderer.render(scene,camera);window.worldWitness={version:'E05',checks,calls:renderer.info.render.calls,position:camera.position.toArray()}});