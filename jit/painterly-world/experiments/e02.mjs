import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const stage=document.getElementById('stage'),status=document.getElementById('status');
const scene=new T.Scene();scene.background=new T.Color(0xa5b3ba);scene.fog=new T.FogExp2(0xa5b3ba,.025);
const camera=new T.PerspectiveCamera(65,1,.08,180);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;stage.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xd5e7ff,0x66553d,2));
const sun=new T.DirectionalLight(0xffd7a1,3.2);sun.position.set(-12,18,-15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.5,far:70});sun.shadow.normalBias=.035;scene.add(sun);
let seed=12;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const stones=Array.from({length:12},()=>new T.MeshStandardMaterial({color:new T.Color().setHSL(.09+rnd()*.04,.09+rnd()*.1,.26+rnd()*.17),roughness:.93}));
const moss=new T.MeshStandardMaterial({color:0x53613a,roughness:1});
function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
function block(x,y,z,w,h,d){return mesh(new T.BoxGeometry(w,h,d),stones[Math.floor(rnd()*12)],x,y,z)}
for(let z=-16;z<9;z+=.83)for(let x=-5;x<5;x+=1.15){let o=block(x,-.15+rnd()*.035,z,1.12,.3,.8);o.rotation.y=(rnd()-.5)*.025}
for(let z of [-12,-7,-2]){for(let side of [-1,1]){let x=side*3.1;block(x,.2,z,1.65,.4,1.5);for(let i=0;i<8;i++)block(x,.65+i*.48,z,1.02,.46,1.04);block(x,4.45,z,1.45,.35,1.4)}
for(let i=0;i<19;i++){let a=i*Math.PI/19+.008,b=(i+1)*Math.PI/19-.008;let s=new T.Shape();s.moveTo(3.1*Math.cos(a),4.55+3.1*Math.sin(a));s.absarc(0,4.55,3.1,a,b,false);s.lineTo(3.72*Math.cos(b),4.55+3.72*Math.sin(b));s.absarc(0,4.55,3.72,b,a,true);s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:1.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1,curveSegments:5}),stones[Math.floor(rnd()*12)],0,0,z-.52)}}
for(let i=0;i<110;i++){let x=(rnd()<.5?-1:1)*(4+rnd()*1.3),z=-15+rnd()*23;let o=block(x,.12+rnd()*.25,z,.2+rnd()*.65,.18+rnd()*.4,.3+rnd()*.7);o.rotation.set(rnd()*.6,rnd()*6,rnd()*.5)}
for(let i=0;i<230;i++){let x=(rnd()<.5?-1:1)*(2.5+rnd()*2.5),z=-16+rnd()*25;let o=mesh(new T.IcosahedronGeometry(.08+rnd()*.2,1),moss,x,.04,z);o.scale.set(1.5,.35,1)}
for(let i=0;i<24;i++){let o=mesh(new T.ConeGeometry(8+rnd()*16,15+rnd()*30,5),new T.MeshStandardMaterial({color:0x65787b,roughness:1}),(rnd()-.5)*150,-9,-30-rnd()*85);o.rotation.y=rnd()*6}
let yaw=0,px=0,pz=5,drag=null,keys=new Set();camera.rotation.order='YXZ';
function resize(){camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight)}new ResizeObserver(resize).observe(stage);resize();
stage.tabIndex=0;stage.onpointerdown=e=>{stage.focus();drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)};stage.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.006;let d=(e.clientY-drag[1])*.025;px+=Math.sin(yaw)*d;pz+=Math.cos(yaw)*d;drag=[e.clientX,e.clientY]};stage.onpointerup=stage.onpointercancel=()=>drag=null;stage.onkeydown=e=>{if(['w','a','s','d'].includes(e.key.toLowerCase())){keys.add(e.key.toLowerCase());e.preventDefault()}};stage.onkeyup=e=>keys.delete(e.key.toLowerCase());stage.onblur=()=>keys.clear();
status.textContent='Drag to turn / walk · WASD';setTimeout(()=>status.hidden=true,4500);
let prev=performance.now();renderer.setAnimationLoop(now=>{let dt=Math.min(.05,(now-prev)/1000);prev=now;let f=(keys.has('w')?1:0)-(keys.has('s')?1:0),s=(keys.has('d')?1:0)-(keys.has('a')?1:0);px+=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*3.9*dt;pz+=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*3.9*dt;px=T.MathUtils.clamp(px,-2.5,2.5);pz=T.MathUtils.clamp(pz,-15,8);camera.position.set(px,1.7,pz);camera.rotation.set(0,yaw,0);renderer.render(scene,camera);window.worldWitness={version:'E01',meshes:scene.children.filter(o=>o.isMesh).length,position:camera.position.toArray(),calls:renderer.info.render.calls}});
const projector=new T.PerspectiveCamera(65,1,.08,180);projector.position.set(0,1.7,5);projector.lookAt(0,1.7,-10);
const input=document.querySelector('#art');let projected=null;
input.onchange=async()=>{const file=input.files[0];if(!file)return;const url=URL.createObjectURL(file);try{const texture=await new T.TextureLoader().loadAsync(url);texture.colorSpace=T.SRGBColorSpace;projector.aspect=texture.image.width/texture.image.height;projector.updateProjectionMatrix();projector.updateMatrixWorld(true);const matrix=new T.Matrix4().multiplyMatrices(projector.projectionMatrix,projector.matrixWorldInverse);
const material=new T.ShaderMaterial({uniforms:{art:{value:texture},projector:{value:matrix}},vertexShader:`uniform mat4 projector;varying vec4 projected;void main(){vec4 world=modelMatrix*vec4(position,1.);projected=projector*world;gl_Position=projectionMatrix*viewMatrix*world;}`,fragmentShader:`uniform sampler2D art;varying vec4 projected;void main(){vec2 uv=projected.xy/projected.w*.5+.5;if(projected.w<=0.||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))){gl_FragColor=vec4(.22,.20,.17,1.);}else{gl_FragColor=texture2D(art,uv);} #include <colorspace_fragment>
}`.replace(' #include','\n#include')});
for(const o of scene.children)if(o.isMesh){o.userData.original??=o.material;o.material=material}projected=material;document.querySelector('#artLabel').hidden=true;status.hidden=false;status.textContent='Painting projected · drag to explore';setTimeout(()=>status.hidden=true,3500);
}catch(e){status.hidden=false;status.textContent=e.message}finally{URL.revokeObjectURL(url)}};
