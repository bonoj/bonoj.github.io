import * as T from 'three';
import {makeFixture,compileAssembly,evaluate,driveState,tryAssembly,invalidCandidate,fingerprint} from './mechanism.mjs';
import {createMachineProjection} from './projection.mjs';
import {solarFrame,createSolarShadows} from '../arbitraria-visual/portable/v2/visual-lighting.mjs';
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
if(T.REVISION!=='160')throw Error('renderer revision mismatch');
const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();scene.background=new T.Color('#c9c1ad');scene.fog=new T.Fog('#c9c1ad',18,45);
const sun=new T.DirectionalLight(0xffe7c2,2.05),hemi=new T.HemisphereLight(0xfff0d7,0x7d7468,1.65);scene.add(sun,hemi);
const camera=new T.PerspectiveCamera(42,1,.05,100);let yaw=.46,tilt=.58,distance=12.4,target=new T.Vector3(0,1.2,0);
const floor=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshLambertMaterial({color:0xb6ad92}));floor.rotation.x=-Math.PI/2;floor.position.y=-.012;floor.receiveShadow=true;floor.userData.projectionRole='heightfield-receiver';scene.add(floor);
const solar=createSolarShadows(T,renderer,scene,sun),sunFrame=solarFrame(585);let mode='reduce',coupled=true,on=true,speed=36,direction=1,playing=true,time=0,schedule=[],spec,assembly,projection,admission,rejection=null,dirty=true,previous=performance.now();
function configure(reset=true){if(projection){scene.remove(projection.root);projection.dispose();}spec=makeFixture({mode,coupled});assembly=compileAssembly(spec);projection=createMachineProjection(T,assembly,{inkStyle:createInkStyle(T)});scene.add(projection.root);admission=solar.register(projection.root,o=>o.parent?.name??'part');if(reset){time=0;schedule=[{at:0,rpm:speed*direction,on}];}rejection=null;$('fault').textContent='';dirty=true;}
function command(){schedule=schedule.filter(e=>e.at<time);schedule.push({at:time,rpm:speed*direction,on});if(schedule[0].at!==0)schedule.unshift({at:0,rpm:0,on:false});dirty=true;}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.set(target.x+Math.sin(yaw)*Math.cos(tilt)*distance,target.y+Math.sin(tilt)*distance,target.z+Math.cos(yaw)*Math.cos(tilt)*distance);camera.lookAt(target);
 const current=driveState(schedule,time);on=current.on;speed=Math.abs(current.commandedRPM);direction=current.commandedRPM<0?-1:1;$('speed').value=String(speed);const ob=evaluate(assembly,{time,commands:{driver:schedule}});projection.apply(ob);const shadow=solar.prepare({enabled:true,requested:true,frame:sunFrame,weather:'clear',tick:ob.hash,resolution:2048});
 const start=performance.now();renderer.render(scene,camera);const shadowReceipt=solar.finish(shadow,performance.now()-start),native=projection.receipt();
 const phys=Object.fromEntries(Object.entries(ob.state).map(([id,v])=>[id,{rpm:v.rpm,angle:v.angle,reason:v.reason}]));
 const maxPose=Math.max(0,...Object.entries(ob.state).map(([id,v])=>Math.abs(Math.atan2(Math.sin(native.parts[id].angle-v.angle),Math.cos(native.parts[id].angle-v.angle)))));
 const maxCentre=Math.max(0,...assembly.components.map(c=>Math.hypot(...native.parts[c.id].position.map((v,i)=>v-c.position[i]))));
 const gear=assembly.transfers.find(x=>x.contactAngle!==undefined),sha=assembly.signature,output=ob.output;
 $('time').max=String(Math.max(24,Math.ceil(time/24)*24));$('time').value=String(time);$('time-label').textContent=time.toFixed(2)+' s';$('speed-label').textContent=(speed*direction)+' rpm';$('play').textContent=playing?'Pause':'Play';$('source').textContent=on?'Drive on':'Drive off';$('coupling').textContent=coupled?'Coupled':'Separated';
 $('status').textContent=(gear?'External ratio '+gear.ratio.toFixed(3):'Direct ratio 1.000')+' · '+output.reason;
 $('receipt').textContent='GRAPH '+sha+'   '+assembly.components.length+' components / '+assembly.relations.length+' relations\n'+Object.entries(phys).filter(([id])=>!id.startsWith('shaft')).map(([id,v])=>id.padEnd(11)+' '+v.rpm.toFixed(2).padStart(8)+' rpm').join('\n')+'\nOutput: '+output.reason+' · no energy/work claim';
 document.body.dataset.state=JSON.stringify({schema:1,mode,coupled,on,playing,time,schedule,assembly:sha,specFingerprint:fingerprint(spec),components:assembly.components.map(c=>({id:c.id,type:c.type,position:c.position,geometry:c.geometry})),relations:assembly.relations,transfers:assembly.transfers,geometryChecks:assembly.checks,observation:ob,render:{native,maxPose,maxCentre,shadow:shadowReceipt,admission,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles},rejection,three:T.REVISION});
 document.body.dataset.ready='true';
}
$('layout').onchange=()=>{mode=$('layout').value;configure();};
$('play').onclick=()=>{playing=!playing;dirty=true;};
$('source').onclick=()=>{on=!on;command();};
$('coupling').onclick=()=>{coupled=!coupled;configure();};
$('reverse').onclick=()=>{direction=-direction;command();};$('speed').oninput=()=>{speed=+$('speed').value;command();};
$('time').oninput=()=>{time=+$('time').value;playing=false;dirty=true;};$('reset').onclick=()=>{time=0;schedule=[{at:0,rpm:speed*direction,on}];dirty=true;};$('front').onclick=()=>{yaw=0;tilt=.19;distance=10.8;dirty=true;};$('oblique').onclick=()=>{yaw=.46;tilt=.58;distance=12.4;dirty=true;};
$('reject').onclick=()=>{const before=fingerprint(spec),r=tryAssembly(spec,invalidCandidate(spec,'port-domain'));rejection={accepted:r.accepted,error:r.error,before,after:fingerprint(r.spec),unchanged:r.spec===spec,assembly:assembly.signature};$('fault').textContent=r.accepted?'Unexpected acceptance':'Rejected: '+r.error.code;dirty=true;};
const pointers=new Map();let pinch=null;canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=null;};
canvas.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){yaw+=(e.clientX-prev[0])*.008;tilt=Math.max(.08,Math.min(1.46,tilt+(e.clientY-prev[1])*.006));}else if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)distance=Math.max(5,Math.min(24,distance*pinch/d));pinch=d;}dirty=true;};canvas.onpointerup=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);pinch=null;};canvas.onwheel=e=>{e.preventDefault();distance=Math.max(5,Math.min(24,distance*Math.exp(e.deltaY*.001)));dirty=true;};new ResizeObserver(()=>dirty=true).observe(canvas);
configure();function loop(now){const dt=Math.max(0,(now-previous)/1000);previous=now;if(playing){time=Math.min(3600,time+dt);dirty=true;if(time===3600)playing=false;}if(dirty){dirty=false;draw();}requestAnimationFrame(loop);}requestAnimationFrame(loop);
