
const status=document.querySelector('#status');let phase='imports';try{const [T,{OrbitControls}]=await Promise.all([import('https://esm.sh/three@0.170.0'),import('https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js')]);phase='fixture';const f={"provenance":"Nonblank C# line counts mapped to bounded L02 rotor descriptor by region; artistic proxy, not activity.","zones":[{"id":"generation","bay":0,"region":0,"load":119,"lines":134},{"id":"world","bay":1,"region":1,"load":130,"lines":168},{"id":"context","bay":2,"region":2,"load":216,"lines":455},{"id":"decision","bay":0,"region":3,"load":183,"lines":344},{"id":"execute","bay":1,"region":4,"load":149,"lines":233},{"id":"mobility","bay":2,"region":5,"load":116,"lines":124},{"id":"survey","bay":0,"region":6,"load":108,"lines":96},{"id":"fuel","bay":1,"region":7,"load":104,"lines":82},{"id":"registry","bay":2,"region":8,"load":102,"lines":76},{"id":"fleet","bay":0,"region":9,"load":172,"lines":309}],"source":"8d8eaf56255a68815a2eb025ee1bc0404a896fcc"};function descriptor(z){return {count:3+Math.floor(z.load/80),h:.32+z.load/300,phase:z.region*.61+z.bay*.37,load:z.load}}
const data=f.zones.map(descriptor),cv=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:cv,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=false;r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.background=new T.Color(0x081116);const camera=new T.PerspectiveCamera(39,1,.18,100);const ctrl=new OrbitControls(camera,cv);ctrl.enableDamping=true;ctrl.target.set(0,0,0);ctrl.autoRotate=false;ctrl.minDistance=5;ctrl.maxDistance=35;scene.add(new T.HemisphereLight(0xc0dfed,0x544132,.7));const light=new T.DirectionalLight(0xffdfb3,3.4);light.position.set(4,7,9);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:30});scene.add(light);const rim=new T.DirectionalLight(0x83c3de,1.3);rim.position.set(-7,1,-6);scene.add(rim);
const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12),ring=new T.TorusGeometry(1,.09,6,24),steel=new T.MeshStandardMaterial({color:0x40565e,metalness:.7,roughness:.5}),gold=new T.MeshStandardMaterial({color:0xa79b7e,metalness:.6,roughness:.48});const animated=[],rotors=[],membranes=[];
function mesh(p,g,m,x,y,z,a,b,c){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=o.receiveShadow=!m.isMeshBasicMaterial;p.add(o);return o}

const spec={"nodes":[{"id":"generation","role":"construct","label":"World generation"},{"id":"world","role":"material","label":"World state"},{"id":"context","role":"observe","label":"Context gathering"},{"id":"decision","role":"transform","label":"Decision selection"},{"id":"execute","role":"construct","label":"Agent execution"},{"id":"mobility","role":"interface","label":"Travel & relocation"},{"id":"survey","role":"observe","label":"Scan & transmit"},{"id":"fuel","role":"material","label":"Harvest & delivery"},{"id":"registry","role":"constraint","label":"Fleet registry"},{"id":"fleet","role":"coordinate","label":"Fleet coordination"}],"edges":[["generation","world"],["world","context"],["context","decision"],["decision","execute"],["execute","context"],["execute","mobility"],["execute","survey"],["execute","fuel"],["survey","fleet"],["fuel","fleet"],["registry","fleet"]]},baselineTopology={"kind":"layered","recurrence":0.3,"groups":[["generation"],["world"],["context","decision","execute"],["mobility"],["survey"],["fuel"],["registry"],["fleet"]],"links":[[0,1],[1,2],[2,3],[2,4],[2,5],[4,7],[5,7],[6,7]],"depth":[0,1,2,3,3,3,0,4],"centers":[[-2.4,-0.56,0],[-1.2,0,0],[0,0,0],[1.2,-1.12,0],[1.2,0,0],[1.2,1.12,0],[-2.4,0.56,0],[2.4,0,0]],"nodes":[{"id":"generation","role":"construct","label":"World generation","x":-2.4,"y":-0.56,"z":0,"angle":0.4487989505128276,"group":0},{"id":"world","role":"material","label":"World state","x":-1.2,"y":0,"z":0,"angle":0.4487989505128276,"group":1},{"id":"context","role":"observe","label":"Context gathering","x":0,"y":0.5766200754575482,"z":0.2776855930352372,"angle":0.4487989505128276,"group":2},{"id":"decision","role":"transform","label":"Decision selection","x":0,"y":-0.5287928155622366,"z":0.36052483716071826,"angle":2.543194052906023,"group":2},{"id":"execute","role":"construct","label":"Agent execution","x":0,"y":-0.04782725989531183,"z":-0.6382104301959552,"angle":4.637589155299218,"group":2},{"id":"mobility","role":"interface","label":"Travel & relocation","x":1.2,"y":-1.12,"z":0,"angle":0.4487989505128276,"group":3},{"id":"survey","role":"observe","label":"Scan & transmit","x":1.2,"y":0,"z":0,"angle":0.4487989505128276,"group":4},{"id":"fuel","role":"material","label":"Harvest & delivery","x":1.2,"y":1.12,"z":0,"angle":0.4487989505128276,"group":5},{"id":"registry","role":"constraint","label":"Fleet registry","x":-2.4,"y":0.56,"z":0,"angle":0.4487989505128276,"group":6},{"id":"fleet","role":"coordinate","label":"Fleet coordination","x":2.4,"y":0,"z":0,"angle":0.4487989505128276,"group":7}]};
const reconciliation={"radialSpread":1.3,"skinRadius":1.1358759468597677,"plateau":0.76,"skinHalfLength":1.04,"skinEndRadius":0.22,"warpA":0.006,"warpB":0.004,"breath":0.005,"recurrentCap":1.13,"ordinaryCap":0.8,"capHalfWidth":0.045,"railOffset":0.105,"railRadius":0.05,"cageRadius":2.9776714814607903,"cageTube":0.06};
// BEGIN RELATIONAL LAYOUT — structural motif, not graph-depth placement.
function relationalLayout(spec,baseline,cfg){
 const t=JSON.parse(JSON.stringify(baseline)),by=new Map(t.nodes.map(n=>[n.id,n])),core=t.groups.find(g=>g.length===3);
 if(!core)throw Error('Expected a three-member recurrent core');
 const inside=new Set(core),edges=spec.edges,entry=edges.filter(([a,b])=>!inside.has(a)&&inside.has(b)),exit=edges.filter(([a,b])=>inside.has(a)&&!inside.has(b));
 if(entry.length!==1||exit.length!==3||new Set(exit.map(e=>e[0])).size!==1)throw Error('Unsupported relational motif');
 const [world,context]=entry[0],execute=exit[0][0],branches=exit.map(e=>e[1]).sort(),generation=edges.find(([a,b])=>b===world&&!inside.has(a))?.[0];
 const outside=edges.filter(([a,b])=>branches.includes(a)&&!inside.has(b)),sink=outside.find(([a,b])=>outside.filter(e=>e[1]===b).length===2)?.[1];
 const convergent=branches.filter(a=>outside.some(e=>e[0]===a&&e[1]===sink)),leaf=branches.find(a=>!convergent.includes(a)),registry=edges.find(([a,b])=>b===sink&&!branches.includes(a))?.[0];
 if(!generation||!sink||!leaf||!registry||convergent.length!==2||new Set([...core,world,generation,...branches,sink,registry]).size!==t.nodes.length)throw Error('Incomplete relational motif');
 const physical=id=>{const p=by.get(id),s=inside.has(id)?cfg.radialSpread:1;return[p.x*2.2,p.y*2.1*s,p.z*1.5*s];};
 const set=(id,x,y,z)=>{const n=by.get(id);n.x=x/2.2;n.y=y/2.1;n.z=z/1.5;t.centers[n.group]=[n.x,n.y,n.z];};
 const C=physical(context),E=physical(execute);
 const corePitch=cfg.recurrentCap+cfg.ordinaryCap+2*.30+.11,ordinaryPitch=2*cfg.ordinaryCap+2*.30+.14;
 // Three equal fan positions derived from swept ordinary-module diameter + branch gap.
 const radius=(2*(.84+.19)+.40)/Math.sqrt(3),angle=Math.atan2(E[2],E[1]),ordered=[leaf,...convergent];
 set(world,-corePitch,C[1],C[2]);set(generation,-corePitch-ordinaryPitch,C[1],C[2]);
 for(let i=0;i<ordered.length;i++){const a=angle+i*2*Math.PI/3;set(ordered[i],corePitch,radius*Math.cos(a),radius*Math.sin(a));}
 const U=physical(convergent[0]),V=physical(convergent[1]),y=(U[1]+V[1])/2,z=(U[2]+V[2])/2;
 set(sink,corePitch+ordinaryPitch,y,z);set(registry,corePitch+2*ordinaryPitch,y,z);
 t.layout={kind:'relational triad fan and collector',entry:[generation,world,context],branchOrigin:execute,leaf,convergent,sink,registry,corePitch,ordinaryPitch,radius,equivalentSiblingOrdering:'stable ID; no semantic vertical rank'};
 return t;
}
// END RELATIONAL LAYOUT

const topology=relationalLayout(spec,baselineTopology,reconciliation);
const root=new T.Group();scene.add(root);
const frameMat=new T.MeshStandardMaterial({color:0x36484c,metalness:.72,roughness:.46}),dark=new T.MeshStandardMaterial({color:0x202f32,metalness:.65,roughness:.5}),warm=new T.MeshStandardMaterial({color:0x9a8865,metalness:.65,roughness:.48});
const unit=new T.Vector3(0,1,0);
function beam(parent,a,b,radius,mat=frameMat){const d=b.clone().sub(a),m=mesh(parent,cyl,mat,...a.clone().add(b).multiplyScalar(.5).toArray(),radius,d.length(),radius);m.quaternion.setFromUnitVectors(unit,d.normalize());return m;}
function blister(parent){
const cfg=reconciliation,rings=40,around=48,verts=[],uv=[],indices=[];for(let j=0;j<=rings;j++){const x=(2*j/rings-1)*cfg.skinHalfLength,q=Math.max(0,(Math.abs(x)-cfg.plateau)/(cfg.skinHalfLength-cfg.plateau)),w=q*q*(3-2*q),radius=cfg.skinRadius+(cfg.skinEndRadius-cfg.skinRadius)*w;for(let k=0;k<=around;k++){const a=k/around*Math.PI*2,rr=radius*(1+cfg.warpA*Math.sin(a*3+x*1.8)+cfg.warpB*Math.cos(a*7-x*2.6));verts.push(x,rr*Math.cos(a),rr*Math.sin(a));uv.push(j/rings,k/around);}}for(let j=0;j<rings;j++)for(let k=0;k<around;k++){const a=j*(around+1)+k,b=a+around+1;indices.push(a,b,a+1,b,b+1,a+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
const membrane=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0}},vertexShader:`uniform float time;varying vec3 n;varying vec3 view;varying vec2 u;void main(){u=uv;vec3 p=position;float b=1.+.005*sin(time*.8+p.x*1.7);p.yz*=b;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(p,1.);view=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 n;varying vec3 view;varying vec2 u;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(view))),2.5);float vein=pow(.5+.5*sin(u.x*57.+sin(u.y*18.85)*2.),18.);float fiber=pow(.5+.5*sin(u.y*75.4+sin(u.x*20.)*2.),24.);vec3 c=mix(vec3(.10,.36,.31),vec3(.54,.78,.68),f);c+=vec3(.12,.17,.12)*(vein+fiber);gl_FragColor=vec4(c,.045+.30*f+.10*vein+.045*fiber);}`});
const skin=new T.Mesh(geo,membrane);skin.renderOrder=10;parent.add(skin);membranes.push(membrane);

}
const positions=new Map(),nodes=new Map();
for(const p of topology.nodes){const spread=topology.groups[p.group].length>1?reconciliation.radialSpread:1,x=p.x*2.2,y=p.y*2.1*spread,z=p.z*1.5*spread;positions.set(p.id,new T.Vector3(x,y,z));}
const roleMat={constraint:gold,coordinate:steel,observe:steel,transform:warm,construct:steel,material:warm,interface:steel};
for(const p of topology.nodes){const g=new T.Group();root.add(g);g.position.copy(positions.get(p.id));nodes.set(p.id,g);
const recurrent=topology.groups[p.group].length>1,hub=new T.Group();g.add(hub);const scale=recurrent?.66:.49;hub.scale.setScalar(scale);
mesh(hub,cyl,dark,0,0,0,.32,2.5,.32).rotation.z=Math.PI/2;
for(let j=0;j<2;j++){const h=new T.Group();hub.add(h);h.position.x=(j-.5)*1.12;mesh(h,ring,gold,0,0,0,.42,.42,.32).rotation.y=Math.PI/2;rotors.push({hub:h,phase:j*.81+p.group*.41,speed:.06+.015*(p.group%4)+j*.018});for(let bay=0;bay<3;bay++){const d=data[spec.nodes.findIndex(n=>n.id===p.id)],o=new T.Group();h.add(o);o.rotation.x=bay*Math.PI*2/3;mesh(o,box,roleMat[p.role]||steel,0,.71,0,.91,.55+d.h,.64);mesh(o,box,dark,0,.45,0,.94,.16,.75);for(let k=0;k<d.count;k++)mesh(o,box,gold,(k-(d.count-1)/2)*.11,1.04+d.h*.5,0,.055,.09,.70);const lamp=new T.MeshBasicMaterial({color:0x9ce6c7});mesh(o,box,lamp,0,1.13+d.h*.5,0,.38,.035,.05);animated.push({lamp,phase:d.phase,load:d.load});}}
if(recurrent){const skin=new T.Group();g.add(skin);blister(skin);}else{for(const sign of [-1,1]){const o=mesh(g,ring,frameMat,sign*.64,0,0,.69,.69,.42);o.rotation.y=Math.PI/2;}}
}
// Stationary axial caps deliberately mate to the hub shaft and bridge rails.
const sockets=new Map(),capRadius=new Map();
for(const p of topology.nodes){const g=nodes.get(p.id),rec=topology.groups[p.group].length>1,cap=rec?reconciliation.recurrentCap:reconciliation.ordinaryCap,rad=rec?.29:.24;capRadius.set(p.id,rad);
for(const sign of [-1,1]){const local=new T.Vector3(sign*cap,0,0),key=p.id+(sign>0?'/aft':'/fore');sockets.set(key,g.position.clone().add(local));
const shaft=mesh(g,cyl,dark,sign*cap*.5,0,0,.13,cap,.13);shaft.rotation.z=Math.PI/2;
const collar=mesh(g,cyl,warm,sign*cap,0,0,rad,2*reconciliation.capHalfWidth,rad);collar.rotation.z=Math.PI/2;
const lip=mesh(g,ring,gold,sign*cap,0,0,rad*.88,rad*.88,rad*.60);lip.rotation.y=Math.PI/2;}}
// BEGIN ROUTING KERNEL — conservative centerline envelopes include both rails and collars.
function planBridges(spec,topology,reconciliation){
 const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),dist=(a,b)=>len(sub(a,b)),clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const center=new Map(topology.nodes.map(p=>{const s=topology.groups[p.group].length>1?reconciliation.radialSpread:1;return[p.id,[p.x*2.2,p.y*2.1*s,p.z*1.5*s]]}));
 const rec=new Set(topology.groups.filter(g=>g.length>1).flat()),envelope=.19,stub=.30;
 // Axial swept cylinders enclose rotating boxes, rings and breathing skin.
 const obstacles=topology.nodes.map(p=>({id:p.id,c:center.get(p.id),h:(rec.has(p.id)?1.055:.70)+envelope,r:(rec.has(p.id)?1.17:.84)+envelope}));
 const coreIds=[...rec],coreCenter=mul(coreIds.reduce((a,id)=>add(a,center.get(id)),[0,0,0]),1/coreIds.length);
 const cage={id:'@cage',c:coreCenter,h:reconciliation.recurrentCap+reconciliation.cageTube+envelope,r:reconciliation.cageRadius+reconciliation.cageTube+envelope};
 // Exact minimum radial distance on the part of a segment within an expanded axial slab.
 function hits(a,b,o){const d=sub(b,a),p=sub(a,o.c);let lo=0,hi=1;if(Math.abs(d[0])<1e-9){if(Math.abs(p[0])>o.h)return false;}else{const t1=(-o.h-p[0])/d[0],t2=(o.h-p[0])/d[0];lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;}const q=d[1]*d[1]+d[2]*d[2],t=q>1e-12?clamp(-(p[1]*d[1]+p[2]*d[2])/q,lo,hi):lo;return Math.hypot(p[1]+t*d[1],p[2]+t*d[2])<=o.r;}
 // Distance between two finite segments, including endpoint cases.
 function segDistance(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),den=A*C-B*B;const opts=[[0,C?clamp(E/C,0,1):0],[1,C?clamp((E+B)/C,0,1):0],[A?clamp(-D/A,0,1):0,0],[A?clamp((B-D)/A,0,1):0,1]];if(den>1e-10){const s=(B*E-C*D)/den,t=(A*E-B*D)/den;if(s>=0&&s<=1&&t>=0&&t<=1)opts.push([s,t]);}return Math.min(...opts.map(([s,t])=>len(sub(add(w,mul(u,s)),mul(v,t)))));}
 const routes=[],directBlocked=[];
 for(const [a,b] of spec.edges){const A=center.get(a),B=center.get(b),same=Math.abs(A[0]-B[0])<.001,sa=same?-1:Math.sign(B[0]-A[0]),sb=same?-1:-sa;
 const cap=id=>rec.has(id)?reconciliation.recurrentCap:reconciliation.ordinaryCap;
 const u=add(A,[sa*cap(a),0,0]),v=add(B,[sb*cap(b),0,0]),s=add(u,[sa*stub,0,0]),t=add(v,[sb*stub,0,0]);
 // A bridge entering a core cap may pass through the cap's own mating plane.
 // Its main route must stay outside the cage slab just like unrelated links.
 const obs=[...obstacles,cage];
 const valid=(x,y)=>!obs.some(o=>hits(x,y,o))&&!routes.some(r=>![r.a,r.b].includes(a)&&![r.a,r.b].includes(b)&&r.points.slice(1).some((q,i)=>segDistance(x,y,r.points[i],q)<.38));
 const directValid=valid(s,t);if(!directValid)directBlocked.push([a,b]);
 let route=[s,t];
 if(!directValid){
  const pts=[s,t];
  for(const o of obs){for(const sign of [-1,1])for(let k=0;k<16;k++){const a=k*Math.PI/8,rr=(o.r+.14)/Math.cos(Math.PI/16);pts.push(add(o.c,[sign*(o.h+.10),rr*Math.cos(a),rr*Math.sin(a)]));}}
  const candidates=pts.filter((p,i)=>i<2||!obs.some(o=>hits(p,p,o)));
  const n=candidates.length,ds=Array(n).fill(Infinity),prev=Array(n).fill(-1),seen=new Set();ds[0]=0;
  for(let i=0;i<n;i++){let k=-1;for(let j=0;j<n;j++)if(!seen.has(j)&&(k<0||ds[j]<ds[k]))k=j;if(k<0||!Number.isFinite(ds[k]))break;if(k===1)break;seen.add(k);for(let j=0;j<n;j++){if(seen.has(j))continue;const cost=ds[k]+dist(candidates[k],candidates[j])+.09;if(cost<ds[j]&&valid(candidates[k],candidates[j])){ds[j]=cost;prev[j]=k;}}}
  if(!Number.isFinite(ds[1]))throw Error('No collision-free bridge '+a+' → '+b);route=[];for(let j=1;j>=0;j=prev[j])route.unshift(candidates[j]);
 }
 // The short straight stubs may mate to their own cap/cage only; other modules remain forbidden.
 for(const [x,y,id] of [[u,s,a],[t,v,b]])if(obstacles.some(o=>o.id!==id&&hits(x,y,o))||(!rec.has(id)&&hits(x,y,cage)))throw Error('Blocked cap stub '+id);
 const points=[u,...route,v];
 routes.push({a,b,from:a+(sa>0?'/aft':'/fore'),to:b+(sb>0?'/aft':'/fore'),points,length:points.slice(1).reduce((z,p,i)=>z+dist(points[i],p),0),detour:!directValid});
 }
 // Independent final checks against all expanded obstacles and unrelated link segments.
 for(const r of routes){for(let i=1;i<r.points.length-2;i++)if([...obstacles,cage].some(o=>hits(r.points[i],r.points[i+1],o)))throw Error('Invalid route '+r.a+' → '+r.b);}
 for(let i=0;i<routes.length;i++)for(let j=i+1;j<routes.length;j++){const a=routes[i],b=routes[j];if([a.a,a.b].some(id=>[b.a,b.b].includes(id)))continue;for(let m=1;m<a.points.length;m++)for(let n=1;n<b.points.length;n++)if(segDistance(a.points[m-1],a.points[m],b.points[n-1],b.points[n])<.38)throw Error('Unrelated bridges collide '+a.a+' / '+b.a);}
 return {routes,directBlocked,obstacles:obstacles.length+1};
}
// END ROUTING KERNEL
const routePlan=planBridges(spec,topology,reconciliation),bridges=routePlan.routes,portUse=new Map();
for(const b of bridges)for(const port of [b.from,b.to])portUse.set(port,(portUse.get(port)||0)+1);
const manifolds=new Set();
function mount(port,socket,stub){if(manifolds.has(port))return;manifolds.add(port);
beam(root,socket,stub,.105,frameMat);
const shared=portUse.get(port)>1;
const collar=mesh(root,cyl,warm,...stub.toArray(),shared?.176:.156,.075,shared?.176:.156);collar.rotation.z=Math.PI/2;}
for(const link of bridges){const points=link.points.map(p=>new T.Vector3(...p)),u=points[0],v=points.at(-1),s=points[1],t=points.at(-2);
const transverse=new T.Vector3(0,-(v.z-u.z),v.y-u.y);if(transverse.lengthSq()<1e-8)transverse.set(0,0,1);transverse.normalize().multiplyScalar(reconciliation.railOffset);
const straight=points.length===4&&Math.hypot(v.y-u.y,v.z-u.z)<.001&&Math.abs(v.x-u.x)>.60&&portUse.get(link.from)===1&&portUse.get(link.to)===1;
if(straight){for(const sign of [-1,1])beam(root,u.clone().addScaledVector(transverse,sign),v.clone().addScaledVector(transverse,sign),reconciliation.railRadius);continue;}
mount(link.from,u,s);mount(link.to,v,t);
const middle=points.slice(1,-1);
for(const sign of [-1,1]){const rail=middle.map(p=>p.clone().addScaledVector(transverse,sign));for(let i=1;i<rail.length;i++)beam(root,rail[i-1],rail[i],reconciliation.railRadius);}
for(let i=1;i<middle.length-1;i++){const c=middle[i];beam(root,c.clone().addScaledVector(transverse,-1),c.clone().addScaledVector(transverse,1),.068,warm);}
}
const recurrentGroup=topology.groups.find(g=>g.length>1);const center=recurrentGroup.reduce((v,id)=>v.add(positions.get(id)),new T.Vector3()).multiplyScalar(1/recurrentGroup.length);
const cage=new T.Group();root.add(cage);const cageGeo=new T.TorusGeometry(reconciliation.cageRadius,reconciliation.cageTube,8,64);
for(const sign of [-1,1]){const plane=center.x+sign*reconciliation.recurrentCap,hoop=mesh(cage,cageGeo,frameMat,plane,center.y,center.z,1,1,1);hoop.rotation.y=Math.PI/2;
for(const id of recurrentGroup){const socket=sockets.get(id+(sign>0?'/aft':'/fore')),radial=new T.Vector3(0,socket.y-center.y,socket.z-center.z).normalize(),outer=new T.Vector3(plane,center.y,center.z).addScaledVector(radial,reconciliation.cageRadius);beam(cage,socket,outer,.065,frameMat);}}
function layout(){const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight);r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const xs=[...positions.values()].map(p=>p.x),cx=(Math.min(...xs)+Math.max(...xs))/2;camera.position.set(cx,3.5,Math.max(19,16/camera.aspect));ctrl.target.set(cx,0,0);ctrl.minDistance=1.8;ctrl.maxDistance=65;ctrl.update();}layout();addEventListener('resize',layout);
const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let first=true;
function frame(now){const t=reduced?0:Math.max(0,now-start)/1000;for(const x of animated){const v=.35+.65*(.5+.5*Math.sin(t*(.6+x.load/200)+x.phase));x.lamp.color.setRGB(.20*v,.9*v,.65*v);}for(const a of rotors)a.hub.rotation.x=a.phase+t*a.speed*(a.phase>2?-1:1);for(const m of membranes)m.uniforms.time.value=t;root.rotation.y=.20*Math.sin(t*.12);root.rotation.z=.06*Math.sin(t*.09);ctrl.update();r.render(scene,camera);if(first){first=false;status.textContent='LANTERNSANDBOX · '+window.PATINA_LANTERNSANDBOX_BUILD.slice(0,8)+' · L02 · SOURCE PROJECTION';window.PatinaLanternSandbox={build:window.PATINA_LANTERNSANDBOX_BUILD,firstFrame:true,inspect:()=>({source:f.source,regions:topology.groups.length,nodes:topology.nodes.length,edges:spec.edges.length,rotors:rotors.length,sockets:sockets.size,bridges:bridges.length,detours:routePlan.directBlocked,sharedManifolds:[...portUse].filter(([id,n])=>n>1),routeLengths:bridges.map(({a,b,length})=>({a,b,length})),reconciliation,skinTriangles:membranes.length*40*48*2,drawCalls:r.info.render.calls})};}requestAnimationFrame(frame);}frame(performance.now());}catch(e){status.textContent=phase+' FAILED: '+e.message;console.error(e);}
