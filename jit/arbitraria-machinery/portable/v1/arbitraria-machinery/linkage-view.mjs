// Native rendering of actual linkage observation. All motion and support frames
// derive from the independently validated planar constraint solver.
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
const TAU=2*Math.PI;
export function createLinkageProjection(T,plan,{inkStyle=createInkStyle(T)}={}){
 const root=new T.Group();root.name='linkage:'+plan.id;root.userData.projectionRole='physical';
 const mats={steel:new T.MeshLambertMaterial({color:0x929894,flatShading:true}),dark:new T.MeshLambertMaterial({color:0x4c5654,flatShading:true}),bronze:new T.MeshLambertMaterial({color:0xb28a50,flatShading:true}),wood:new T.MeshLambertMaterial({color:0x79603f,flatShading:true}),light:new T.MeshLambertMaterial({color:0xe2c894,flatShading:true})},ink=inkStyle.create();let count=0;
 function mesh(parent,g,mat,xyz=[0,0,0]){const m=new T.Mesh(g,mat);m.position.fromArray(xyz);m.castShadow=m.receiveShadow=true;parent.add(m);count++;const line=new T.LineSegments(new T.EdgesGeometry(g,28),ink);line.name='polygon-ink';m.add(line);return m;}
 const box=(p,a,b,c,m,pos)=>mesh(p,new T.BoxGeometry(a,b,c),m,pos);
 function pin(p,r,depth,mat,pos,axis='z'){const g=new T.CylinderGeometry(r,r,depth,18,1);if(axis==='z')g.rotateX(Math.PI/2);else g.rotateZ(Math.PI/2);return mesh(p,g,mat,pos);}
 const circle=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,TAU,true);return p;};
 function extrude(s,depth,axis='z'){const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:16,steps:1});g.translate(0,0,-depth/2);if(axis==='x')g.rotateY(Math.PI/2);return g;}
 function sleeve(p,r,bore,depth,m,pos){const sh=new T.Shape();sh.absarc(0,0,r,0,TAU,false);sh.holes.push(circle(0,0,bore));return mesh(p,extrude(sh,depth,'x'),m,pos);}
 const guide=new T.Group(),carriage=new T.Group(),rod=new T.Group();root.add(guide,carriage,rod);guide.position.fromArray(plan.guide.center);
 const railY=-.23,railSpacing=.22,r=.045,w=plan.carriageWidth,half=plan.guide.halfLength,H=plan.guide.center[1]-plan.guide.baseTop;
 // Rail center and sleeve holes are coaxial on the fixed X axis.
 for(const z of [-railSpacing,railSpacing])pin(guide,r,2*half,mats.steel,[0,railY,z],'x');
 for(const p of plan.guide.supports){const x=p[0]-plan.guide.center[0],h=H+railY-r;box(guide,.34,.12,.65,mats.dark,[x,-H+.06,0]);box(guide,.22,h-.12,.32,mats.wood,[x,-H+.12+(h-.12)/2,0]);box(guide,.32,.10,.64,mats.bronze,[x,railY-r-.05,0]);}
 for(const z of [-railSpacing,railSpacing]){sleeve(carriage,.10,.05,w,mats.bronze,[0,railY,z]);}
 box(carriage,w,.08,.60,mats.dark,[0,-.09,0]);box(carriage,.22,.08,.23,mats.bronze,[0,-.03,0]);pin(carriage,.065,.23,mats.steel,[0,0,0]);pin(carriage,.10,.035,mats.bronze,[0,0,.137]);
 const shape=new T.Shape(),outer=.126,L=plan.rodLength;
 shape.moveTo(0,-outer);shape.lineTo(L,-outer);shape.absarc(L,0,outer,-Math.PI/2,Math.PI/2,false);shape.lineTo(0,outer);shape.absarc(0,0,outer,Math.PI/2,3*Math.PI/2,false);shape.closePath();shape.holes.push(circle(0,0,.069),circle(L,0,.069));mesh(rod,extrude(shape,.105),mats.steel,[0,0,0]);
 // contrast strips make the actual link pose legible at overview, not animated ink.
 box(rod,L-.40,.055,.025,mats.dark,[L/2,0,.062]);
 const head=new T.Object3D(),tail=new T.Object3D(),sliderPin=new T.Object3D();tail.position.x=L;rod.add(head,tail);carriage.add(sliderPin);
 function apply(state){rod.position.fromArray(state.rod.head);rod.rotation.z=state.rod.angle;carriage.position.fromArray(state.carriage);root.updateMatrixWorld(true);}
 const wp=o=>o.getWorldPosition(new T.Vector3()).toArray();
 function receipt(){const a=wp(head),b=wp(tail),c=wp(sliderPin),g=wp(guide);return {head:a,tail:b,carriage:c,guide:g,rodLength:Math.hypot(...b.map((v,i)=>v-a[i])),coincidentError:Math.hypot(...b.map((v,i)=>v-c[i])),guideError:Math.abs(c[1]-g[1])+Math.abs(c[2]-g[2]),parts:count,ink:inkStyle.receipt()};}
 function dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of Object.values(mats))m.dispose();ink.dispose();inkStyle.clear();}
 return {root,apply,receipt,dispose};
}
