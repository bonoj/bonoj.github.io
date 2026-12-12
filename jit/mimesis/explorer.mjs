import * as T from 'three';
export const explorerSpec={id:'M001',bay:'M',name:'Explorer and treasure cart',provenance:'eight reference views; approximate dimensions and hidden joints',components:['explorer','turquoise stand','articulated hitch','two-wheel treasure cart','target console']};
// Brickborne-derived construction vocabulary: local part groups, studded plates, revolved profiles, extruded grips, articulated pivots. No dependency on its live runtime.
export function makeExplorer(){
 const root=new T.Group(),rig=new T.Group(),cart=new T.Group(),consoleRoot=new T.Group();root.add(rig,cart,consoleRoot);
 const colors={gray:0x9ca5ac,dark:0x45484b,black:0x181a1d,white:0xf2eee3,blue:0x1260c9,cyan:0x19c4bb,green:0x13834d,lime:0x86b42e,yellow:0xe4b126,orange:0xff790b,red:0xe51b35,purple:0x7942ac,brown:0x69402d,skin:0xf7af69,cream:0xe7e9cf};
 const mats=Object.fromEntries(Object.entries(colors).map(([k,c])=>[k,new T.MeshStandardMaterial({color:c,roughness:.34})]));
 const glass=(c)=>new T.MeshPhysicalMaterial({color:c,roughness:.19,metalness:.12,transparent:true,opacity:.82});
 const group=(g,x=0,y=0,z=0)=>{let a=new T.Group();a.position.set(x,y,z);g.add(a);return a};
 function mesh(g,geo,c,x=0,y=0,z=0){let a=new T.Mesh(geo,typeof c==='string'?mats[c]:c);a.position.set(x,y,z);g.add(a);return a}
 function box(g,w,h,d,c,x=0,y=0,z=0){return mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)}
 function cyl(g,r,h,c,x=0,y=0,z=0,r2=r){return mesh(g,new T.CylinderGeometry(r,r2,h,40),c,x,y,z)}
 function ell(g,x,y,z,sx,sy,sz,c){let a=mesh(g,new T.SphereGeometry(1,32,24),c,x,y,z);a.scale.set(sx,sy,sz);return a}
 function tube(g,pts,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,12,false),c)}
 function brick(g,w,d,h,c,x,y,z,stud=true){let q=group(g,x,y,z);box(q,w-.025,h,d-.025,c);if(stud)for(let i=0;i<Math.round(w/.5);i++)for(let j=0;j<Math.round(d/.5);j++)cyl(q,.15,.09,c,-w/2+.25+i*.5,h/2+.045,-d/2+.25+j*.5);return q}
 function disk(g,r,h,c,x,y,z){let a=cyl(g,r,h,c,x,y,z);a.rotation.x=Math.PI/2;return a}
 function link(g,a,b,r,c){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);let m=cyl(g,r,d.length(),c);m.position.copy(u.add(v).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 // Front stand and articulated rider.
 rig.position.set(0,0,1.05);brick(rig,1,1,.44,'black',0,.22,0,false);brick(rig,1,1,.52,'cyan',0,.70,0);brick(rig,.5,1,.09,'yellow',.25,1,0);
 for(let x of [-.25,.25]){let p=cyl(rig,.13,.25,'black',x,.35,.57);p.rotation.z=Math.PI/2}
 const rider=group(rig,0,1.05,0);const legs=[];
 for(let s of [-1,1]){let leg=group(rider,s*.24,1.03,0);legs.push(leg);ell(leg,0,-.17,0,.23,.31,.27,'dark');box(leg,.38,.55,.37,'dark',0,-.59,0);disk(leg,.115,.055,'gray',0,-.52,.205);ell(leg,0,-.90,.09,.24,.15,.29,'dark')}
 box(rider,.93,.23,.47,'dark',0,1.1,0);
 const torso=group(rider,0,1.21,0);box(torso,.98,1.05,.55,'black',0,.53,0);box(torso,.88,.15,.56,'dark',0,.08,0);
 // Vest graphic is authored geometry, not a photograph.
 for(let s of [-1,1]){let v=box(torso,.30,.75,.015,'lime',s*.24,.56,.288);v.rotation.z=s*.23;box(torso,.10,.82,.02,'brown',s*.40,.59,.30);disk(torso,.063,.012,'yellow',s*.35,.93,.32)}
 box(torso,.13,.83,.022,'brown',0,.55,.30);for(let y of [.25,.48,.70,.90])disk(torso,.036,.014,'yellow',0,y,.32);box(torso,.9,.13,.025,'brown',0,.13,.31);
 const arms=[];for(let s of [-1,1]){let a=group(torso,s*.53,.85,0);arms.push(a);ell(a,s*.06,-.12,0,.19,.27,.21,'lime');link(a,[s*.09,-.26,0],[s*.13,-.57,.12],.135,'skin');let sh=new T.Shape();sh.absarc(0,0,.155,.48,Math.PI*2-.48,false);sh.absarc(0,0,.09,Math.PI*2-.48,.48,true);sh.closePath();let h=mesh(a,new T.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2}), 'skin',s*.13,-.65,.12);h.rotation.z=-Math.PI/2}
 const head=group(torso,0,1.14,0);cyl(head,.18,.20,'skin',0,.02,0);ell(head,0,.37,0,.43,.49,.39,'skin');for(let s of [-1,1]){ell(head,s*.17,.47,.35,.15,.105,.04,'black');box(head,.24,.025,.045,'gray',s*.17,.50,.39)}box(head,.12,.04,.04,'black',0,.49,.39);ell(head,0,.34,.38,.09,.11,.07,'skin');tube(head,[[-.10,.15,.34],[0,.21,.37],[.10,.15,.34]],.018,'black');
 const hat=group(head,0,.79,0);let brim=ell(hat,0,0,0,.65,.065,.52,'brown');cyl(hat,.36,.29,'brown',0,.16,0,.43);ell(hat,0,.30,0,.36,.06,.34,'brown');
 // Two-wheel cart with layered bricks, jewels and pumpkin.
 cart.position.set(0,0,-1.4);const wheels=[];
 for(let s of [-1,1]){let w=group(cart,s*.89,.37,0);wheels.push(w);let tire=cyl(w,.37,.27,'black');tire.rotation.z=Math.PI/2;let hub=cyl(w,.19,.29,'gray');hub.rotation.z=Math.PI/2}
 brick(cart,1.5,1.5,.22,'gray',0,.49,0,false);brick(cart,1.5,1.5,.38,'dark',0,.79,0,false);brick(cart,1.5,1.5,.15,'lime',0,1.05,0);brick(cart,1.5,1.5,.13,'green',0,1.20,0);brick(cart,.5,1,.15,'purple',.50,1.35,.25,false);
 for(let s of [-1,1]){for(let z of [-.28,.28]){let gem=mesh(cart,new T.IcosahedronGeometry(.20,0),glass(0xffda21),s*.82,.98,z);gem.scale.set(.7,1,1)}}
 for(let [x,z] of [[-.5,.5],[.5,-.5]]){box(cart,.44,.16,.44,glass(0xff124d),x,1.38,z);cyl(cart,.13,.10,glass(0xff124d),x,1.51,z)}
 const pumpkin=group(cart,-.45,1.76,-.48);for(let i=0;i<10;i++){let a=i*Math.PI/5;ell(pumpkin,.12*Math.cos(a),0,.12*Math.sin(a),.29,.36,.29,'orange')}cyl(pumpkin,.12,.13,'orange',0,.37,0);
 cyl(cart,.17,.40,'yellow',.07,1.52,.13);const plant=group(cart,.07,1.74,.13);cyl(plant,.09,.28,'cream',0,.14,0);for(let i=0;i<6;i++){let a=i*Math.PI/3;let end=[.26*Math.cos(a),.64+(i%2)*.12,.26*Math.sin(a)];link(plant,[0,.19,0],end,.045,'cream');ell(plant,...end,.055,.055,.055,'cream')}
 const hitch=group(root);const bar=link(hitch,[0,0,0],[0,0,1],.075,'gray');for(let z of [0,1]){let h=cyl(hitch,.12,.35,'gray',0,0,z);h.rotation.z=Math.PI/2}
 // Separate console with sloped blue display and rotating target.
 consoleRoot.position.set(-2.15,0,.75);brick(consoleRoot,1.5,1.5,.28,'gray',0,.14,0);brick(consoleRoot,1,1,.30,'blue',.15,.43,0);brick(consoleRoot,1,1,.45,'white',.15,.81,0);let screen=group(consoleRoot,.15,.91,.275);screen.rotation.x=-.25;box(screen,.91,.52,.06,'black');const display=box(screen,.83,.44,.065,'blue',0,0,.035);box(screen,.31,.30,.02,'cyan',-.21,0,.079);for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(screen,.085,.07,.02,(i+j)%2?'cyan':'gray',.03+i*.11,-.10+j*.11,.08);
 const target=group(consoleRoot,-.65,.61,0);cyl(target,.14,.58,'red',0,0,0);box(target,.65,.14,.18,'red',-.32,.19,0);let face=group(target,-.52,.16,.15);for(let [rad,c,z] of [[.35,'white',0],[.29,'blue',.026],[.22,'white',.04],[.16,'red',.055],[.10,'white',.07],[.05,'yellow',.085]])disk(face,rad,.04,c,0,0,z);
 let mode='rest',start=0,scanned=0;
 function setMode(m,t){mode=m;start=t;if(m==='scan')scanned++}
 function pose(t){let dt=Math.max(0,t-start),drive=mode==='drive'?Math.sin(dt*1.5)*.85:0,tilt=mode==='tilt'?Math.sin(Math.min(dt,2)*Math.PI/2)*-.62:0;rig.position.z=1.05+drive;cart.position.z=-1.4+drive;rig.rotation.x=tilt;arms[1].rotation.x=mode==='wave'?-1.2+.45*Math.sin(dt*6)*Math.exp(-dt*.25):-.22;arms[0].rotation.x=.08;for(let w of wheels)w.rotation.x=drive/.37;target.rotation.y=mode==='scan'?dt*3:0;display.material.emissive.setHex(mode==='scan'?0x0a5995:0);display.material.emissiveIntensity=mode==='scan'?1+.5*Math.sin(dt*8):0;
 root.updateMatrixWorld(true);let a=cart.localToWorld(new T.Vector3(0,.62,.75));let b=rig.localToWorld(new T.Vector3(0,.38,-.50));root.worldToLocal(a);root.worldToLocal(b);let d=b.clone().sub(a);hitch.position.copy(a);hitch.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d.clone().normalize());hitch.scale.z=d.length();}
 pose(0);return {root,pose,setMode,consoleRoot,rider,spec:explorerSpec};
}
