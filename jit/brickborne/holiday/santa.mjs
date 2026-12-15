import * as THREE from 'three';
// Derived from classic minifig refinement 03, blob 93f13d07e09acdcb6fabc6d835688591aca6782c
export function createSanta(){
const plastic=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.27,metalness:0,clearcoat:.35,clearcoatRoughness:.22});
const yellow=plastic(0xffcb05),red=plastic(0xd91b23),blue=plastic(0xd91b23),black=new THREE.MeshStandardMaterial({color:0x161617,roughness:.65}),recess=plastic(0x8b121b),white=plastic(0xfff5e5);
const figure=new THREE.Group();figure.name='Santa';
const pieces=[],pivots={};function group(name,parent,pos){const g=new THREE.Group();g.name=name;g.position.set(...pos);parent.add(g);return g}
function mesh(name,parent,geo,mat,pos=[0,0,0]){const m=new THREE.Mesh(geo,mat);m.name=name;m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function part(name,parent,pos,offset){const g=group(name,parent,pos);pieces.push({g,base:g.position.clone(),offset:new THREE.Vector3(...offset)});return g}
function box(name,g,w,h,d,x,y,z,mat){return mesh(name,g,new THREE.BoxGeometry(w,h,d),mat,[x,y,z])}
function lathe(name,g,profile,mat,pos=[0,0,0]){return mesh(name,g,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),64),mat,pos)}
function cylinder(name,g,r,h,mat,pos){return mesh(name,g,new THREE.CylinderGeometry(r,r,h,48),mat,pos)}
function extrusion(shape,depth,bevel=.045){const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:32});geo.translate(0,0,-depth/2);return geo}
function polygon(points){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
// The figure uses approximate reference proportions, not retail manufacturing dimensions.
const pelvis=part('hip block',figure,[0,3.1,0],[0,-.5,-.2]);box('waist',pelvis,2.18,.39,1.28,0,0,0,blue);
const torso=part('trapezoidal torso',figure,[0,3.32,0],[0,.9,0]);
mesh('torso shell',torso,extrusion(polygon([[-1.08,.015],[1.08,.015],[.84,2.29],[-.84,2.29]]),1.30,.045),red);
cylinder('neck peg',torso,.43,.34,yellow,[0,2.49,0]);
const head=part('head',figure,[0,5.95,0],[0,1.65,0]);pivots.head=head;
// Rounded shoulders and crown of the cylindrical head via a revolved profile.
lathe('head shell',head,[[0,0],[.72,0],[.91,.035],[1.03,.12],[1.09,.26],[1.10,.44],[1.10,1.54],[1.07,1.71],[.99,1.83],[.86,1.9],[.65,1.93],[0,1.93]],yellow);
lathe('top stud',head,[[0,1.93],[.54,1.93],[.56,1.97],[.56,2.23],[.53,2.27],[0,2.27]],yellow);
// Face markings follow the curved front surface; no flat face panel.
function front(x,y,extra=.009){return new THREE.Vector3(x,y,Math.sqrt(1.10*1.10-x*x)+extra)}
function eye(x){const m=mesh('printed eye',head,new THREE.CircleGeometry(.105,32),black,front(x,1.13).toArray());m.scale.y=1.12;m.rotation.y=Math.asin(x/1.1)}
eye(-.33);eye(.33);const smile=[];for(let i=0;i<=24;i++){const x=-.34+i*.68/24;smile.push(front(x,.72+.15*(x/.34)**2,.016))}mesh('printed smile',head,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smile),32,.035,8,false),black);
// Legs: side-profile extrusion, rounded hip, straight shin and projecting toe.
for(const s of [-1,1]){
 const side=s<0?'left':'right',leg=part(side+' leg',figure,[s*.55,2.94,0],[s*1.35,-.85,0]);pivots[side+'Leg']=leg;
 const sh=new THREE.Shape();sh.moveTo(-.62,-2.90);sh.lineTo(.94,-2.90);sh.lineTo(.94,-2.46);sh.quadraticCurveTo(.94,-2.40,.88,-2.40);sh.lineTo(.56,-2.40);sh.lineTo(.56,-.73);sh.quadraticCurveTo(.70,-.48,.70,-.14);sh.quadraticCurveTo(.68,.13,.40,.25);sh.quadraticCurveTo(.04,.38,-.35,.23);sh.quadraticCurveTo(-.62,.12,-.62,-.20);sh.closePath();
 const geo=extrusion(sh,.99,.028);geo.rotateY(-Math.PI/2);mesh(side+' molded leg',leg,geo,blue);box('black boot',leg,.995,.89,1.58,0,-2.45,.15,black);
 // Two inset-looking sockets on the rear; visual recesses, not modeled cavities.
 for(const y of [-.58,-1.85]){const socket=mesh('rear socket',leg,new THREE.CircleGeometry(.32,32),recess,[0,y,-.653]);socket.rotation.y=Math.PI;const rim=mesh('socket rim',leg,new THREE.RingGeometry(.32,.37,32),blue,[0,y,-.657]);rim.rotation.y=Math.PI}
}
// Molded sleeve: cross-sections perpendicular to the curved arm centerline.
// The wrist axis follows the forearm, not world vertical. Each hand pivots about that axis.
const sleeveRings=[[.07,.23,-.02,.04,.05],[.12,.20,-.02,.20,.22],[.18,.12,-.015,.32,.34],[.22,-.06,0,.365,.38],[.27,-.30,.015,.36,.37],[.32,-.56,.055,.33,.34],[.36,-.79,.16,.31,.32],[.40,-.98,.34,.29,.30],[.43,-1.10,.56,.265,.275],[.44,-1.16,.79,.245,.245]];
function armGeometry(s){
 const N=48,v=[],indices=[],centers=sleeveRings.map(([x,y,z])=>new THREE.Vector3(s*x,y,z));
 for(let i=0;i<centers.length;i++){const c=centers[i],t=centers[Math.min(i+1,centers.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
 const u=new THREE.Vector3(1,0,0).addScaledVector(t,-t.x).normalize(),w=new THREE.Vector3().crossVectors(t,u).normalize();
 const [,,,rx,rz]=sleeveRings[i];for(let j=0;j<N;j++){let a=2*Math.PI*j/N;v.push(...c.clone().addScaledVector(u,rx*Math.cos(a)).addScaledVector(w,rz*Math.sin(a)).toArray())}}
 for(let i=0;i<centers.length-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N,c=b+N,d=a+N;indices.push(a,b,d,b,c,d)}
 const first=v.length/3;v.push(...centers[0].toArray());const last=v.length/3;v.push(...centers.at(-1).toArray());for(let j=0;j<N;j++){indices.push(first,(j+1)%N,j);const k=(centers.length-1)*N;indices.push(last,k+j,k+(j+1)%N)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
for(const s of [-1,1]){
 const side=s<0?'left':'right',arm=part(side+' arm',figure,[s*.96,5.35,0],[s*1.5,.35,0]);pivots[side+'Arm']=arm;mesh(side+' molded sleeve',arm,armGeometry(s),red);
 const wristAxis=new THREE.Vector3(s*.01,-.06,.23).normalize();
 const hand=part(side+' hand',arm,[s*.44,-1.16,.79],[s*.65,-.5,.4]);pivots[side+'Hand']=hand;hand.userData.wristAxis=wristAxis;
 // Fixed socket orientation lives below the animated pivot. Local Y follows the wrist.
 const socket=group('wrist axis',hand,[0,0,0]);socket.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),wristAxis);
 cylinder('wrist peg',socket,.15,.22,white,[0,.045,0]);cylinder('wrist collar',socket,.225,.13,white,[0,.16,0]);
 // Thick, rounded C clamp, centered just beyond cuff. Opening faces outward from the wrist.
 const sh=new THREE.Shape(),outer=.405,inner=.245,start=Math.PI/2+.56,end=Math.PI/2+2*Math.PI-.56;
 sh.absarc(0,.43,outer,start,end,false);sh.absarc(0,.43,inner,end,start,true);sh.closePath();
 const grip=mesh('C grip',socket,extrusion(sh,.36,.045),white);grip.rotation.y=s*Math.PI/2;
}

const hat=part('Santa hat',head,[0,1.64,0],[0,1.1,0]);
lathe('white fur band',hat,[[0,0],[1.02,0],[1.18,.1],[1.18,.43],[1.08,.49],[0,.49]],white);
lathe('red cap',hat,[[0,.42],[1.12,.42],[1.14,.62],[1.04,.95],[.79,1.28],[.45,1.47],[0,1.54]],red);
mesh('pom',hat,new THREE.SphereGeometry(.32,24,16),white,[-1.02,.35,-.08]);
const beard=part('Santa beard',head,[0,.1,.84],[0,0,1.2]);
const beardShape=polygon([[-.94,.99],[-.8,.4],[-.48,-.18],[0,-.55],[.48,-.18],[.8,.4],[.94,.99],[.45,.86],[0,.63],[-.45,.86]]);
mesh('beard shell',beard,extrusion(beardShape,.36,.14),white);
for(let i=-2;i<=2;i++){const m=mesh('beard ridge',beard,new THREE.SphereGeometry(.23,16,12),white,[i*.25,.26-Math.abs(i)*.025,.24]);m.scale.set(.85,2.3,1);}
for(const s of [-1,1]){const m=mesh('moustache',beard,new THREE.SphereGeometry(.28,20,12),white,[s*.31,.78,.24]);m.scale.set(1.65,.66,.8);m.rotation.z=s*.24;}
box('printed belt',torso,1.98,.32,.018,0,.66,.665,black);
box('buckle silver',torso,.48,.43,.025,0,.66,.685,white);
box('buckle center',torso,.28,.25,.028,0,.66,.704,black);
box('coat trim',torso,1.99,.20,.019,0,.21,.665,white);
for(let i=0;i<3;i++)cylinder('coat button',torso,.075,.025,white,[0,1+i*.31,.69]).rotation.x=Math.PI/2;
return {figure,pieces,pivots};

}
