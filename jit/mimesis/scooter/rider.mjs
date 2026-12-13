import * as T from 'three';
import {loft,paintedTexture} from '../surface.mjs';
import {createGroom} from '../groom.mjs';
export const riderSpec={id:'E003',bay:'E',name:'Tropical outfit doll',height:.43,units:'estimated metres',forward:'+Z',provenance:'ten reference views including seated pose',features:['dark brown swept hair','brown painted eyes','yellow sleeveless crop top','yellow tropical print trousers','articulated wrists and ankles']};
export function makeRider(){
 const root=new T.Group();root.name='E003 Tropical outfit doll';const hips=new T.Group();root.add(hips);
 const mat=(color,roughness=.4)=>new T.MeshStandardMaterial({color,roughness}),skin=mat(0xbe8150,.32),joint=mat(0xa66a40,.4),hair=mat(0x291b16,.38),seam=mat(0xe2b72e,.87);
 function g(p,n,x=0,y=0,z=0){let a=new T.Group();a.name=n;a.position.set(x,y,z);p.add(a);return a}
 function mesh(p,n,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.name=n;a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}
 // All authored profiles use centimetre-like model units, root scaled to metres.
 const scale=.0165;root.scale.setScalar(scale);
 function shell(p,n,rings,m,opts={}){return mesh(p,n,loft(rings,{around:40,along:40,...opts}),m)}
 function ell(p,n,m,x,y,z,a,b,c){let o=mesh(p,n,new T.SphereGeometry(1,24,18),m,x,y,z);o.scale.set(a,b,c);return o}
 function tube(p,n,m,pts,r){return mesh(p,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),24,r,8,false),m)}
 const yellowMap=paintedTexture(256,256,(c,w,h)=>{c.fillStyle='#efd22c';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){c.fillStyle='#ffffff18';c.fillRect(i,0,1,h);c.fillStyle='#65541812';c.fillRect(0,i,w,1)}});
 const tropical=paintedTexture(768,768,(c,w,h)=>{c.fillStyle='#f0d838';c.fillRect(0,0,w,h);let seed=79,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let i=0;i<30;i++){let x=rand()*w,y=rand()*h,a=rand()*6.28;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=i%3?'#247aaf':'#ed7890';if(i%3){c.beginPath();c.moveTo(0,-51);c.bezierCurveTo(69,-37,62,31,0,55);c.bezierCurveTo(-64,26,-65,-35,0,-51);c.fill();c.strokeStyle='#e8d53c';c.lineWidth=3;c.beginPath();c.moveTo(0,-45);c.lineTo(0,62);for(let j=-32;j<36;j+=15){c.moveTo(0,j);c.quadraticCurveTo(-24,j-8,-43,j-16);c.moveTo(0,j);c.quadraticCurveTo(24,j-8,43,j-16)}c.stroke()}else{for(let j=0;j<5;j++){let b=j*6.283/5;c.beginPath();c.ellipse(Math.cos(b)*21,Math.sin(b)*21,28,15,b,0,6.283);c.fill()}c.fillStyle='#f6b4a2';c.beginPath();c.arc(0,0,8,0,6.283);c.fill()}c.restore()}for(let i=0;i<w;i+=3){c.fillStyle='#ffffff0b';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}});
 const shirt=new T.MeshStandardMaterial({map:yellowMap,roughness:.95,side:T.DoubleSide}),pants=new T.MeshStandardMaterial({map:tropical,roughness:.94,side:T.DoubleSide});
 const torso=g(hips,'Torso');shell(torso,'Molded torso',[[0,.94,.65],[1.2,.91,.59],[2.4,.85,.53],[3.5,1.06,.69],[4.6,1.36,.85],[5.4,1.42,.70],[5.9,1.04,.55],[6.2,.47,.40]],skin);
 // Crop top with lowered front neckline and separate hem, no printed face photography.
 shell(torso,'Yellow knit crop top',[[2.85,1.04,.70],[3.1,1.11,.76],[4.1,1.32,.89],[5.15,1.47,.81],[5.65,1.27,.65],[5.92,.81,.46]],shirt,{deform:([x,y,z],a,t)=>[x*(1+.018*Math.sin(a*13+t*8)),y-.65*Math.max(0,Math.cos(a))**4*t**5,z]});
 shell(torso,'Top stitched hem',[[2.78,1.04,.71],[2.88,1.06,.72],[2.98,1.08,.72]],seam);
 shell(torso,'Neck',[[5.75,.46,.42],[6.1,.42,.39],[7.2,.43,.39],[7.45,.53,.44]],skin);
 shell(hips,'Tropical trouser waist',[[-1.4,1.12,.72],[-.8,1.45,.83],[0,1.41,.77],[.7,1.13,.63],[.85,1.05,.61]],pants,{deform:([x,y,z],a,t)=>[x*(1+.04*Math.sin(a*11)),y,z]});
 const head=g(torso,'Head',0,8.8,0);
 const rings=[[-1.80,.01,.01,0,.23],[-1.60,.62,.67,0,.24],[-1.20,1.04,.94,0,.13],[-.60,1.32,1.09,0,.05],[.10,1.43,1.16,0,0],[.76,1.40,1.13,0,-.03],[1.32,1.16,.98,0,-.08],[1.70,.70,.63,0,-.10],[1.91,.01,.01,0,-.10]];
 const gauss=(x,y,a,b,s,t)=>Math.exp(-(((x-a)/s)**2+((y-b)/t)**2));
 const face=paintedTexture(2048,1024,(c,w,h)=>{c.fillStyle='#be8150';c.fillRect(0,0,w,h);for(let center of [0,w]){for(let s of [-1,1]){let x=center+s*145,y=490;c.save();c.translate(x,y);c.rotate(-s*.10);c.fillStyle='#3b2824';c.beginPath();c.moveTo(-75,2);c.quadraticCurveTo(-15,-66,77,-4);c.quadraticCurveTo(0,53,-75,2);c.fill();c.fillStyle='#fff1e3';c.beginPath();c.moveTo(-65,2);c.quadraticCurveTo(-10,-49,65,-3);c.quadraticCurveTo(0,40,-65,2);c.fill();for(let [r,col] of [[37,'#493125'],[29,'#74523b'],[20,'#231a18'],[8,'#ffffff']]){c.fillStyle=col;c.beginPath();c.arc(r===8?-10:0,r===8?-12:0,r,0,6.283);c.fill()}c.strokeStyle='#30201c';c.lineWidth=5;c.beginPath();c.moveTo(-69,0);c.quadraticCurveTo(-10,-60,72,-5);c.stroke();for(let j=0;j<6;j++){let xx=-30+j*16,yy=-30+Math.abs(xx)*.16;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+s*10,yy-16);c.stroke()}c.lineWidth=13;c.beginPath();c.moveTo(-65,-80);c.quadraticCurveTo(0,-115,69,-79);c.stroke();c.restore()}let y=745;c.fillStyle='#b95f62';c.beginPath();c.moveTo(center-69,y);c.quadraticCurveTo(center-20,y-22,center,y-10);c.quadraticCurveTo(center+25,y-23,center+69,y);c.quadraticCurveTo(center,y+49,center-69,y);c.fill();c.fillStyle='#e8aaa7';c.beginPath();c.ellipse(center,y+14,48,14,0,0,6.283);c.fill();c.strokeStyle='#854447';c.lineWidth=4;c.beginPath();c.moveTo(center-65,y);c.quadraticCurveTo(center,y+10,center+65,y);c.stroke()}});
 shell(head,'Sculpted painted head',rings,new T.MeshStandardMaterial({map:face,roughness:.34}),{around:96,along:96,deform:([x,y,z],a)=>[x,y,z+Math.max(0,Math.cos(a))**5*(.36*gauss(x,y,0,-.40,.23,.45)+.095*gauss(x,y,0,-.94,.55,.20)+.11*(gauss(x,y,.72,-.45,.4,.35)+gauss(x,y,-.72,-.45,.4,.35)))]});
 for(let s of [-1,1])ell(head,'Ear',skin,s*1.28,-.28,-.04,.23,.42,.23);
 // Rear scalp and crown, with separate swept ribbons reaching mid-back.
 // Continuous opaque hair underlay, open around the face; angle zero is front.
 const hp=[],hi=[],hn=64,hm=32;
 for(let j=0;j<=hm;j++){let t=j/hm;for(let i=0;i<=hn;i++){let a=i/hn*Math.PI*2,front=Math.max(0,Math.cos(a)),end=2.68-1.72*front**2,polar=.002+t*end;hp.push(1.57*Math.sin(polar)*Math.sin(a),2.07*Math.cos(polar),1.30*Math.sin(polar)*Math.cos(a)-.13)}}
 for(let j=0;j<hm;j++)for(let i=0;i<hn;i++){let k=j*(hn+1)+i;hi.push(k,k+hn+1,k+1,k+1,k+hn+1,k+hn+2)}let hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(hp,3));hg.setIndex(hi);hg.computeVertexNormals();hair.side=T.DoubleSide;mesh(head,'Continuous swept scalp',hg,hair);
 shell(head,'Full rear hair volume',[[-5.3,.15,.18,0,-1.05],[-4.6,1.65,.65,0,-1.15],[-3.4,1.95,.78,0,-1.30],[-1.9,1.90,.83,0,-1.37],[-.5,1.65,.77,0,-1.25],[.8,1.48,.63,0,-.98],[1.7,.75,.48,0,-.40],[2.04,.01,.01,0,-.2]],hair);
 let clumps=[];for(let s of [-1,1])for(let i=0;i<26;i++){let u=i/25;clumps.push({width:.22+.075*(i%3),points:[[s*(.10+.32*u),1.91,.55-.90*u],[s*(1.24+.48*u),1.64,.17-.56*u],[s*(1.75+.35*u),.45,-.15-.56*u],[s*(1.73+.38*u),-1.35,-.36-.50*u],[s*(1.55+.46*u),-3.1,-.73-.50*u],[s*(1.15+.75*u),-4.9-.55*Math.sin(i),-.83-.43*u]]})}
 for(let i=0;i<22;i++){let x=(i-10.5)*.115;clumps.push({width:.26,points:[[x*.4,1.65,-.55],[x,.87,-1.16],[x*1.3,-.7,-1.35],[x*1.5,-2.8,-1.45],[x*1.65,-5.25+.25*Math.sin(i),-1.3]]})}
 const groom=createGroom(head,clumps,{colors:[0x271914,0x38261e,0x483329,0x302019],segments:20});
 // Rigid molded doll limbs with hinge pivots; each segment's local -Y axis is its length.
 const arms=[],legs=[];
 for(let s of [-1,1]){
 let shoulder=g(torso,'Shoulder '+s,s*1.48,5.20,0),elbow=g(shoulder,'Elbow '+s,0,-3.65,0),wrist=g(elbow,'Wrist '+s,0,-3.60,0);
 ell(shoulder,'Shoulder ball',skin,0,0,0,.55,.61,.52);
 shell(shoulder,'Upper arm',[[-3.50,.32,.32],[-3.1,.41,.39],[-1.4,.51,.47],[-.3,.48,.47]],skin);
 ell(elbow,'Elbow hinge',joint,0,0,0,.34,.32,.33);
 shell(elbow,'Forearm',[[-3.51,.21,.22],[-2.8,.28,.27],[-1.55,.43,.37],[-.43,.38,.34],[-.12,.29,.29]],skin);
 ell(wrist,'Wrist joint',joint,0,0,0,.22,.22,.20);
 shell(wrist,'Molded palm',[[-1.05,.37,.19],[-.65,.40,.21],[-.1,.22,.20]],skin);
 for(let i=0;i<4;i++){let x=(i-1.5)*.18,len=[.68,.85,.82,.65][i];ell(wrist,'Finger',skin,x,-1.02-len*.38,.035,.095,len*.57,.105)}
 ell(wrist,'Thumb',skin,-s*.36,-.65,.10,.13,.44,.13).rotation.z=-s*.42;
 arms.push({shoulder,elbow,wrist,s});
 let hip=g(hips,'Hip '+s,s*.72,-.72,0),knee=g(hip,'Knee '+s,0,-6.9,0),ankle=g(knee,'Ankle '+s,0,-6.7,0);
 shell(hip,'Wide tropical trouser thigh',[[-6.95,.68,.65],[-5.5,.74,.67],[-3.0,.85,.76],[-.65,.91,.78],[.12,.77,.72]],pants,{deform:([x,y,z],a,t)=>[x*(1+.045*Math.cos(a*8+t*14)),y,z*(1+.035*Math.sin(a*7+t*9))]});
 ell(knee,'Knee hinge',skin,0,0,0,.46,.43,.45);
 shell(knee,'Wide tropical trouser lower leg',[[-5.7,.69,.61],[-4.2,.68,.61],[-2,.68,.62],[.25,.70,.65]],pants,{deform:([x,y,z],a,t)=>[x*(1+.025*Math.sin(a*9+t*10)),y,z]});
 shell(knee,'Exposed lower shin',[[-6.61,.29,.28],[-5.1,.38,.35]],skin);
 ell(ankle,'Ankle hinge',joint,0,0,0,.29,.29,.28);
 shell(ankle,'Molded bare foot',[[-.78,.18,.43,0,.62],[-.64,.36,.85,0,.59],[-.33,.38,.84,0,.54],[.06,.28,.43,0,.12],[.15,.23,.22,0,0]],skin);
 legs.push({hip,knee,ankle,s});
 }
 // Analytic two-link IK in parent space. Bend direction specifies elbow/knee plane.
 const down=new T.Vector3(0,-1,0);
 function aimSegment(o,dir){o.quaternion.setFromUnitVectors(down,dir.clone().normalize())}
 function solve(a,b,target,L1,L2,bend){
   a.parent.updateWorldMatrix(true,false);let end=a.parent.worldToLocal(target.clone()),start=a.position.clone(),delta=end.clone().sub(start),d=Math.max(.0001,Math.min(L1+L2-.001,delta.length())),axis=delta.normalize();let u=bend.clone().addScaledVector(axis,-bend.dot(axis)).normalize();if(u.lengthSq()<.1)u.set(0,0,1).addScaledVector(axis,-axis.z).normalize();
   let along=(L1*L1+d*d-L2*L2)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-along*along));let upper=axis.clone().multiplyScalar(along).addScaledVector(u,h);aimSegment(a,upper);
   let lower=axis.multiplyScalar(d).sub(upper).applyQuaternion(a.quaternion.clone().invert());aimSegment(b,lower);return Math.max(0,end.distanceTo(start)-L1-L2)
 }
 function standing(t=0){hips.position.set(0,14.9,0);torso.rotation.set(0,0,0);head.rotation.set(0,0,0);for(let a of arms){a.shoulder.rotation.set(0,0,a.s*.40);a.elbow.rotation.set(-.20,0,0);a.wrist.rotation.set(0,0,0)}for(let l of legs){l.hip.rotation.set(0,0,l.s*.035);l.knee.rotation.set(0,0,0);l.ankle.rotation.set(0,0,0)}groom.pose(t,{sway:.04})}
 function mounted(scooter,t=0,moving=false){hips.position.set(0,.200/scale,-.096/scale);torso.rotation.set(.12,0,0);head.rotation.set(-.12,0,0);root.updateWorldMatrix(true,true);scooter.root.updateWorldMatrix(true,true);let errors=[];
 for(let a of arms){let target=scooter.handle.localToWorld(new T.Vector3(a.s*.086,-.004,-.012));errors.push(solve(a.shoulder,a.elbow,target,3.65,3.60,new T.Vector3(a.s*.8,-1,-.4)));a.wrist.rotation.set(-.48,0,a.s*.12)}
 for(let l of legs){let target=scooter.root.localToWorld(new T.Vector3(l.s*.052,.049,.023));errors.push(solve(l.hip,l.knee,target,6.9,6.7,new T.Vector3(l.s*.45,0,1)));l.knee.updateWorldMatrix(true,false);let q=l.knee.getWorldQuaternion(new T.Quaternion()).invert().multiply(scooter.root.getWorldQuaternion(new T.Quaternion()));l.ankle.quaternion.copy(q)}
 groom.pose(t,{sway:moving?.16:.045});return errors
 }
 standing();return {root,hips,torso,head,arms,legs,groom,standing,mounted,spec:riderSpec};
}
