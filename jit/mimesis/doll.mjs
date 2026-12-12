import * as T from 'three';import {createGroom} from './groom.mjs';
export const dollSpec={id:'E001',bay:'E',name:'Bear-ear doll',provenance:'six photo views, stylized procedural reconstruction; measurements and concealed joints inferred',features:['blonde hair','orange bear ears','blue eyes','mint dress','pink bow','bare feet']};
export function makeDoll(){
const root=new T.Group(),body=new T.Group();root.add(body);
const mat=(color,roughness=.48)=>new T.MeshStandardMaterial({color,roughness});const skin=mat(0xefb38b,.36),mint=mat(0xb6d7cb,.9),pink=mat(0xe18da4,.85),trim=mat(0x92b9a6,.86),cream=mat(0xf5dfb3),orange=mat(0xff9e12,.39),lip=mat(0xd86ba3,.4),white=mat(0xfffcf6),iris=mat(0x4f8fda,.3),dark=mat(0x192c4f),brow=mat(0xa37a58);
const group=(g,x=0,y=0,z=0)=>{let a=new T.Group();a.position.set(x,y,z);g.add(a);return a};
function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a}
function ell(g,m,x,y,z,sx,sy,sz){let a=mesh(g,new T.SphereGeometry(1,40,28),m,x,y,z);a.scale.set(sx,sy,sz);return a}
function tube(g,m,pts,r){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,10,false),m)}
function lathe(g,m,points,zscale=1){let a=mesh(g,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),64),m);a.scale.z=zscale;return a}
// Doll silhouette: long mint A-line dress; decorative rings follow its surface.
const dress=group(body,0,0,0);const profile=[[.70,.72],[.73,.78],[.64,1.15],[.52,1.65],[.46,2.15],[.47,2.65],[.55,3.10],[.58,3.31],[.32,3.55],[.24,3.62]];
lathe(dress,mint,profile,.65);function stripe(y,r,m,h=.045){let a=lathe(dress,m,[[r,y-h/2],[r,y+h/2]],.66);a.material.side=T.DoubleSide}stripe(.79,.735,trim,.055);stripe(1.12,.65,pink,.06);stripe(1.18,.638,trim,.05);stripe(3.03,.55,pink,.058);
for(let i=0;i<10;i++){let a=i*Math.PI/5;for(let j=0;j<2;j++){let y=.91+j*.12,r=.71-j*.024;ell(dress,j?pink:trim,Math.sin(a)*r,y,Math.cos(a)*r*.66,.033,.028,.024)}}
for(let s of [-1,1]){let b=ell(dress,pink,s*.12,3.03,.378,.15,.075,.035);b.rotation.z=s*.21;tube(dress,pink,[[s*.06,3.03,.39],[s*.11,2.84,.36],[s*.15,2.61,.32]],.034)}ell(dress,pink,0,3.03,.41,.075,.07,.038);
for(let i=0;i<7;i++){let a=(i-3)*.25;ell(dress,i%2?pink:cream,Math.sin(a)*.30,3.49,Math.cos(a)*.20,.022,.023,.022)}
// Bare lower legs and feet; shoulder joints retain clothing coverage.
for(let s of [-1,1]){ell(body,skin,s*.20,.52,0,.118,.57,.13);ell(body,skin,s*.20,.13,.11,.145,.13,.24);for(let j=0;j<4;j++)ell(body,skin,s*.20+(j-1.5)*.05,.105,.29,.036,.047,.047)}
const arms=[];for(let s of [-1,1]){const a=group(body,s*.48,3.32,0);arms.push(a);ell(a,mint,s*.045,-.035,0,.20,.19,.22);tube(a,skin,[[s*.10,-.11,0],[s*.19,-.39,0],[s*.20,-.64,.06],[s*.14,-.87,.16]],.115);ell(a,skin,s*.14,-.91,.17,.115,.17,.075);for(let j=0;j<4;j++)ell(a,skin,s*.14+(j-1.5)*.038,-1.035,.19,.029,.09,.034);ell(a,skin,s*.06,-.91,.23,.047,.085,.045)}
ell(body,skin,0,3.66,0,.20,.22,.19);
const head=group(body,0,4.12,0);ell(head,skin,0,0,0,.60,.67,.51);
ell(head,skin,0,-.24,.21,.46,.35,.34);
for(let s of [-1,1]){ell(head,skin,s*.56,-.02,0,.085,.13,.09);ell(head,white,s*.235,.075,.465,.17,.18,.066);ell(head,iris,s*.235,.075,.516,.125,.145,.042);ell(head,dark,s*.235,.075,.548,.071,.091,.025);ell(head,white,s*.235-.033,.13,.566,.034,.039,.012);ell(head,white,s*.235+.038,.028,.564,.017,.019,.01);tube(head,dark,[[s*.09,.12,.505],[s*.17,.235,.51],[s*.30,.23,.48],[s*.39,.13,.435]],.013);for(let j=0;j<4;j++){let x=s*(.24+j*.035);tube(head,dark,[[x,.21,.49],[x+s*.025,.26+j*.005,.49]],.008)}tube(head,brow,[[s*.10,.30,.465],[s*.23,.35,.47],[s*.36,.30,.42]],.018)}
ell(head,skin,0,-.10,.52,.082,.11,.11);ell(head,lip,0,-.30,.505,.175,.071,.043);tube(head,white,[[-.115,-.291,.541],[0,-.311,.553],[.115,-.291,.541]],.020);
// Scalp cap only covers rear and crown, open face; scalp-local hair anchors.
const cap=mesh(head,new T.SphereGeometry(1,48,24,Math.PI,Math.PI,0,Math.PI*.76),cream);cap.scale.set(.625,.69,.54);
const crown=mesh(head,new T.SphereGeometry(1,48,20,0,Math.PI*2,0,Math.PI*.29),cream);crown.scale.set(.63,.70,.55);
const clumps=[];for(let s of [-1,1]){for(let i=0;i<13;i++){let a=.20+i*.095;clumps.push({width:.105+(i%3)*.022,points:[[s*.07,.64,-.04-i*.024],[s*(.36+i*.017),.42,-.22-i*.022],[s*(.59+i*.014),-.20,-.30-i*.014],[s*(.64+i*.022),-.92,-.32-i*.011],[s*(.69+i*.023),-1.68-(i%4)*.09,-.32-i*.018]]})}
for(let i=0;i<4;i++)clumps.push({width:.075,points:[[s*.035,.65,.12],[s*.31,.53,.32],[s*.57,.22,.22],[s*.66,-.49,.17],[s*(.59+i*.07),-1.27-i*.13,.15]]})}
for(let i=0;i<10;i++){let x=(i-4.5)*.105;clumps.push({width:.12,points:[[x*.4,.63,-.18],[x,.34,-.48],[x*1.2,-.30,-.58],[x*1.35,-1.02,-.52],[x*1.4,-1.81-(i%3)*.07,-.42]]})}
const groom=createGroom(head,clumps);
// Orange bear-ear band and recessed inner ear shapes.
tube(head,orange,[[-.58,.38,-.08],[-.47,.57,-.05],[0,.69,-.05],[.47,.57,-.05],[.58,.38,-.08]],.055);
for(let s of [-1,1]){ell(head,orange,s*.46,.70,.015,.235,.245,.10);ell(head,mat(0xe68a0a),s*.46,.70,.10,.143,.151,.035)}
let mode='rest',start=0;function setMode(m,t){mode=m;start=t}
function pose(time){let t=Math.max(0,time-start),lie=mode==='lie';body.rotation.x=lie?-Math.PI/2:0;body.position.set(0,lie?.66:0,lie?2.1:0);root.rotation.y=mode==='turn'?t*.8:0;arms[0].rotation.z=-.12;arms[1].rotation.z=.12;arms[0].rotation.x=mode==='up'?-2.1:0;arms[1].rotation.x=mode==='up'?-2.1:mode==='wave'?-1.65+.28*Math.sin(t*6):-.14;head.rotation.y=mode==='wave'?.10*Math.sin(t*2):0;groom.pose(time,{sway:mode==='hair'?.34:mode==='turn'?.17:.025,spread:lie?.75:0})}
pose(0);return {root,head,groom,pose,setMode,spec:dollSpec};
}
