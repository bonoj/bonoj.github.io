import * as T from 'three';
// Stud pitch = 1; approximate visible geometry, not measured manufacturing CAD.
export const colors={ginger:0xa95b2c,brown:0x603016,dark:0x45251d,white:0xfff4dc,pink:0xe896bd,red:0xc91437,black:0x211e24,gold:0xd8a12f,green:0x408850,lime:0x8bbc30,blue:0x42b6d5,purple:0xb8a0db,yellow:0xffd44a,tan:0xe6c58f,clear:0xe0f9ff,amber:0xff981c};
const mats=new Map(), geos=new Map();
function mat(c,glass=false){const key=c+glass;if(!mats.has(key))mats.set(key,new T.MeshPhysicalMaterial({color:colors[c]??c,roughness:glass?.12:.32,clearcoat:.4,transparent:glass,opacity:glass?.66:1,depthWrite:!glass,metalness:c==='gold'?.35:0}));return mats.get(key)}
function geo(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
function mesh(g,geometry,c,x=0,y=0,z=0,glass=false){const m=new T.Mesh(geometry,mat(c,glass));m.position.set(x,y,z);m.castShadow=!glass;m.receiveShadow=true;g.add(m);return m}
function box(g,w,h,d,c,x=0,y=0,z=0,glass=false){return mesh(g,geo('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,glass)}
function cyl(g,r,h,c,x=0,y=0,z=0,r2=r){return mesh(g,geo('c'+[r,r2,h],()=>new T.CylinderGeometry(r2,r,h,24)),c,x,y,z)}
function ring(g,r,t,c,x=0,y=0,z=0){const m=mesh(g,geo('r'+[r,t],()=>new T.TorusGeometry(r,t,8,24)),c,x,y,z);m.rotation.x=Math.PI/2;return m}
function stud(g,c,x,y,z,hollow=false){if(hollow){ring(g,.25,.07,c,x,y+.09,z);cyl(g,.31,.09,c,x,y+.03,z)}else cyl(g,.31,.18,c,x,y+.09,z)}
function grid(g,w,d,y,c){for(let i=0;i<w;i++)for(let j=0;j<d;j++)stud(g,c,i-(w-1)/2,y,j-(d-1)/2)}
export const catalog={
 plate:'studded plate',brick:'rectangular brick',tile:'smooth tile',round:'round stud',hollow:'open round stud',side:'side-stud brick',glass:'translucent square',frame:'door frame',door:'four-pane door',lattice:'diamond grille',arch:'curved arch segment',column:'tapered icing column',dome:'quarter dome shell',beam:'long plate',candy:'candy cane curve',bar:'gold T bar',cherry:'cherries',cup:'small cup',slope:'curved slope',flower:'plant cluster',boot:'small molded accessory',bow:'decorative bow',seat:'curved seat back'};
export function makePart(kind,c='ginger',p={}){
 const g=new T.Group(),w=p.w||1,d=p.d||1,h=p.h||(kind==='brick'||kind==='side'?.96:.32);
 switch(kind){
 case 'plate':case 'brick':case 'beam':case 'tile':case 'glass':{
 const glass=kind==='glass';box(g,w-.035,h-.012,d-.035,c,0,h/2,0,glass);
 if(kind!=='tile'&&!glass)grid(g,w,d,h,c);
 if(kind==='plate'||kind==='beam'){for(let i=0;i<w-1;i++)ring(g,.19,.055,c,i-(w-2)/2,.025,0)}
 break;}
 case 'round':cyl(g,.46,.25,c,0,.125,0);stud(g,c,0,.25,0);break;
 case 'hollow':ring(g,.36,.10,c,0,.12,0);ring(g,.25,.065,c,0,.25,0);break;
 case 'side':box(g,.96,.96,.96,c,0,.48,0);stud(g,c,0,.96,0,true);{const side=new T.Group();side.position.set(0,.48,.48);side.rotation.x=Math.PI/2;g.add(side);stud(side,c,0,0,0,true)}break;
 case 'frame':{const W=p.w||4,H=p.h||6;for(const s of [-1,1])box(g,.23,H,.55,c,s*(W/2-.115),H/2,0);for(const y of [.14,H-.14])box(g,W,.28,.55,c,0,y,0);for(let i=0;i<W;i++)stud(g,c,i-(W-1)/2,H,0);break;}
 case 'door':{const W=p.w||3.5,H=p.h||5.6;box(g,W,H*.48,.22,c,0,H*.24,0);for(const s of [-1,1])box(g,.21,H*.52,.22,c,s*(W/2-.105),H*.74,0);box(g,W,.2,.22,c,0,H-.1,0);box(g,W,.18,.22,c,0,H*.73,0);box(g,.18,H*.52,.22,c,0,H*.74,0);const knob=cyl(g,.24,.18,'ginger',W*.30,H*.37,.15);knob.rotation.x=Math.PI/2;break;}
 case 'lattice':{const W=p.w||1.7,H=p.h||1.7;for(const s of [-1,1]){box(g,.09,H,.09,c,s*W/2,H/2,0);box(g,W,.09,.09,c,0,H/2+s*H/2,0)}for(let sign of [-1,1])for(let k=-2;k<=2;k++){const b=k*W/3;const x0=Math.max(-W/2,sign>0?(-H/2-b): (b-H/2));const x1=Math.min(W/2,sign>0?(H/2-b):(b+H/2));if(x1<=x0)continue;const y0=sign*x0+b,y1=sign*x1+b;const m=box(g,Math.hypot(x1-x0,y1-y0),.065,.07,c,(x0+x1)/2,H/2+(y0+y1)/2,0);m.rotation.z=Math.atan2(y1-y0,x1-x0)}break;}
 case 'arch':{const W=p.w||3,H=p.h||2;const s=new T.Shape();s.moveTo(-W/2,0);s.lineTo(-W/2,H);s.lineTo(W/2,H);s.lineTo(W/2,H*.72);s.quadraticCurveTo(-W*.18,H*.72,-W*.18,0);s.closePath();const e=new T.ExtrudeGeometry(s,{depth:p.d||.92,bevelEnabled:false,curveSegments:24});e.translate(0,0,-(p.d||.92)/2);mesh(g,e,c);for(let i=0;i<W;i++)stud(g,c,i-(W-1)/2,H,0);break;}
 case 'column':cyl(g,.29,.83,c,0,.415,0,.19);cyl(g,.32,.12,c,0,.82,0);break;
 case 'dome':{const r=p.r||2.25;const m=mesh(g,new T.SphereGeometry(r,24,16,p.start||0,Math.PI/2,0,Math.PI/2),c);m.scale.y=.78;break;}
 case 'candy':{const r=p.r||.5;const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,.5,0),new T.Vector3(r,.7,0),new T.Vector3(2*r,.5,0),new T.Vector3(2*r,.05,0)]);mesh(g,new T.TubeGeometry(curve,24,.24,16,false),c);break;}
 case 'bar':cyl(g,.12,.8,c,0,.4,0);for(const y of [.1,.7])cyl(g,.24,.16,c,0,y,0);{const m=cyl(g,.12,.55,c,.23,.34,0);m.rotation.z=Math.PI/2;}break;
 case 'cherry':for(const s of [-1,1]){mesh(g,new T.SphereGeometry(.22,16,12),'red',s*.22,.22,0);const m=cyl(g,.045,.48,'green',s*.12,.49,0);m.rotation.z=s*.46;}break;
 case 'cup':cyl(g,.26,.4,c,0,.2,0,.34);ring(g,.29,.065,c,0,.4,0);{const m=ring(g,.18,.055,c,.38,.25,0);m.rotation.x=0;}break;
 case 'slope':case 'seat':{const W=p.w||1,H=p.h||.8,D=p.d||1;const s=new T.Shape();s.moveTo(-D/2,0);s.lineTo(D/2,0);s.lineTo(D/2,H*.22);s.quadraticCurveTo(D/2,H,-D/2,H);s.closePath();const e=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:false,curveSegments:20});e.translate(0,0,-W/2);e.rotateY(Math.PI/2);mesh(g,e,c);break;}
 case 'flower':for(let i=0;i<5;i++)mesh(g,new T.SphereGeometry(.23,14,10),c,Math.sin(i*2.4)*.2,.2+i*.14,Math.cos(i*2.4)*.2);break;
 case 'bow':for(const s of [-1,1]){const m=mesh(g,new T.SphereGeometry(.22,14,10),c,s*.21,.2,0);m.scale.set(1.5,.7,.65)}break;
 case 'boot':box(g,.65,.35,.9,c,0,.175,0);cyl(g,.3,.5,c,0,.42,-.15);break;
 default:throw Error('Unknown part '+kind);
 }
 g.name=kind;return g;
}
