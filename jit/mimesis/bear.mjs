import * as T from 'three';
export const bearSpec={id:'K001',bay:'K',name:'Blue Bear',provenance:'photo-informed approximation, five supplied views; scale and cavity depth inferred',units:'relative',attachments:{tether:[-1.05,-.48,-.15],socket:[0,-.91,0]},materials:{body:0x55bde7,cream:0xffe8bc,ink:0x233c50}};
export function makeBear(){
 const root=new T.Group(), head=new T.Group();root.add(head);
 const mat=(c,r=.69)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const blue=mat(bearSpec.materials.body),cream=mat(bearSpec.materials.cream),ink=mat(bearSpec.materials.ink),white=mat(0xfff8ed),black=mat(0x141b20,.35);
 function mesh(g,m,p=[0,0,0],scale=[1,1,1],parent=head){let o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...scale);parent.add(o);return o}
 const ball=new T.SphereGeometry(1,48,32);
 // Continuous outer and inner wall: open at underside, blind cavity.
 const profile=[[.37,-.94],[.59,-.94],[.84,-.81],[1.04,-.56],[1.13,-.22],[1.08,.18],[.98,.52],[.79,.81],[.49,1.01],[.0,1.08]];
 let outer=mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),blue,[0,0,0],[1,1,.86]);
 const lining=[[.37,-.94],[.37,-.83],[.35,-.57],[.31,-.43],[.0,-.40]].reverse();
 mesh(new T.LatheGeometry(lining.map(([r,y])=>new T.Vector2(r,y)),64),new T.MeshStandardMaterial({color:0x3786ad,roughness:.86,side:T.DoubleSide}),[0,0,0],[1,1,.86]);
 for(let s of [-1,1]){
 mesh(ball,blue,[s*.84,.78,0],[.38,.38,.21]);mesh(ball,cream,[s*.84,.78,.175],[.20,.22,.052]);
 mesh(ball,white,[s*.46,.12,.838],[.235,.265,.095]);mesh(ball,black,[s*.46,.12,.913],[.165,.19,.063]);mesh(ball,white,[s*.46-.045,.18,.968],[.046,.046,.022]);
 }
 for(let i=0;i<3;i++)mesh(ball,blue,[-.17+i*.17,1.02-i*.018,-.03],[.18,.16-i*.026,.18]);
 mesh(ball,cream,[0,-.40,.89],[.435,.37,.13]);
 const heart=new T.Shape();heart.moveTo(0,-.15);heart.bezierCurveTo(-.3,.02,-.22,.25,0,.12);heart.bezierCurveTo(.22,.25,.3,.02,0,-.15);
 mesh(new T.ExtrudeGeometry(heart,{depth:.035,bevelEnabled:true,bevelSegments:3,bevelSize:.018,bevelThickness:.015}),ink,[0,-.26,1.012],[.75,.75,1]);
 function line(points,r=.032,m=ink){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,10,false),m)}
 line([[-.21,-.54,1.004],[-.10,-.48,1.022],[0,-.46,1.025],[.10,-.48,1.022],[.21,-.54,1.004]],.037,black);
 for(let s of [-1,1]){
 line([[s*.35,.52,.77],[s*.48,.59,.71],[s*.57,.60,.65]],.036,black);
 line([[s*.72,-.16,.77],[s*.93,-.20,.56],[s*.76,-.30,.76],[s*.96,-.34,.53]],.044);
 }
 const tether=new T.Mesh(new T.BufferGeometry(),blue);root.add(tether);
 const loop=new T.Group();root.add(loop);
 const shape=new T.Shape();shape.absarc(0,0,.28,0,Math.PI*2,false);let hole=new T.Path();hole.absarc(0,0,.16,0,Math.PI*2,true);shape.holes.push(hole);
 mesh(new T.ExtrudeGeometry(shape,{depth:.19,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3,curveSegments:32}),blue,[0,0,-.095],[1,1,1],loop);
 let mode='rest',started=0;const anchor=new T.Vector3(-2.95,2.9,0);
 function pose(time){let t=Math.max(0,time-started),swing=mode==='swing'?Math.sin(t*4)*Math.exp(-t*.42):0,bounce=mode==='bounce'?Math.abs(Math.sin(t*6))*Math.exp(-t*.8):0,squeeze=mode==='squeeze'?Math.sin(Math.min(t,1)*Math.PI)*.19:0;
 head.position.set(swing*.72,bounce*.85,0);head.rotation.z=swing*.35;head.scale.set(1+squeeze,1-squeeze,1+squeeze*.4);
 const a=new T.Vector3(...bearSpec.attachments.tether).applyMatrix4(head.matrix);head.updateMatrix();a.set(...bearSpec.attachments.tether).applyMatrix4(head.matrix);
 const end=anchor.clone();if(mode==='swing')end.x+=.12*Math.sin(t*4);
 const points=[a,a.clone().add(new T.Vector3(-.25,.35,0)),new T.Vector3(-1.48+swing*.22,1.45,0),new T.Vector3(-2.15,2.55,0),end];
 const curve=new T.CatmullRomCurve3(points);const geo=new T.TubeGeometry(curve,36,.085,12,false);tether.geometry.dispose();tether.geometry=geo;loop.position.copy(end);loop.rotation.z=-.55;
 }
 return {root,pose,setMode(m,t){mode=m;started=t},spec:bearSpec,head};
}
