// AGR05A: field tools project an accepted crop-work lease. The same ACT06
// rig owns the hands; the tool head is solved against the actual soil/row,
// never grants food, seed or work. Dimensions are virtual visual proxies.
import {HUMAN_RIG,twoBone} from '../arbitraria-visual/portable/v2/visual-actor.mjs';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},norm=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)},add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),distance=(a,b)=>Math.hypot(...sub(a,b)),gripL=1.06,gripR=1.22;
const local=(v,h)=>[Math.cos(h)*v[0]-Math.sin(h)*v[2],v[1],Math.sin(h)*v[0]+Math.cos(h)*v[2]],world=(v,h)=>[Math.cos(h)*v[0]+Math.sin(h)*v[2],v[1],-Math.sin(h)*v[0]+Math.cos(h)*v[2]];
export function solveFarmTool(base,ground,elevation,lease){
 if(!lease||!['dibber','hoe','harvest-hook'].includes(lease.toolKind)||!Number.isFinite(lease.row)||!lease.station?.every(Number.isFinite))throw Error('actual farm workface required');
 const q=clamp(lease.phase),cycle=q*Math.max(1,Math.floor(lease.seconds/1.8)),wave=cycle%1,stroke=Math.sin(Math.PI*wave)**2,env=smooth(q/.13)*smooth((1-q)/.13),harvest=lease.kind==='harvest',plant=lease.kind==='plant';
 const lateral=(plant?.065:harvest?.19:.15)*Math.sin(2*Math.PI*wave),x=(lease.rowWorld?.[0]??lease.station[0])+Math.cos(lease.heading??0)*lateral,z=(lease.rowWorld?.[2]??lease.row)-Math.sin(lease.heading??0)*lateral,clearance=harvest?.08:.018,lift=(plant?.29:harvest?.22:.28)*stroke,y=elevation(x,z)+clearance+lift,target=local(sub([x,y,z],ground.root),ground.heading);
 // Search a small feasible shaft-direction envelope, preferring stable
 // near-vertical agricultural handling and positive hand space in front.
 let best=null;for(let ix=-2;ix<=2;ix++)for(let iz=-6;iz<=3;iz++){let dx=ix*.09,dz=iz*.09,dir=norm([dx,1,dz]),l=add(target,mul(dir,gripL)),r=add(target,mul(dir,gripR)),L=distance(l,base.arms.left.origin),R=distance(r,base.arms.right.origin),limit=HUMAN_RIG.upperArm+HUMAN_RIG.forearm,err=Math.max(0,L-limit)+Math.max(0,R-limit),space=Math.max(0,.12-l[2])+Math.max(0,.12-r[2]),cost=100*err+20*space+.05*(Math.abs(dx)+Math.abs(dz))+.7*(L+R);if(!best||cost<best.cost)best={dir,l,r,cost};}
 const arms={...base.arms};for(const [side,d]of [['left',-1],['right',1]]){let a=base.arms[side],desired=mix(a.end,side==='left'?best.l:best.r,env);arms[side]=twoBone(a.origin,desired,a.upper,a.lower,[d*.25,-1,-.45]);}
 // Firm grip on the left hand at all phases; right hand meets the same
 // shaft when the work stance is engaged. During rise/return it reaches.
 const tip=sub(arms.left.end,mul(best.dir,gripL)),rightGrip=add(tip,mul(best.dir,gripR)),actual=add(ground.root,world(tip,ground.heading)),actualGround=elevation(actual[0],actual[2]),gaze=sub(target,[0,base.pelvisY+.635,.015]),head={yaw:Math.max(-.75,Math.min(.75,Math.atan2(gaze[0],gaze[2])))*env,pitch:Math.max(-.42,Math.min(.42,-Math.atan2(gaze[1],Math.hypot(gaze[0],gaze[2]))))*env};
 const pose={...base,arms,action:{...base.action,head}};
 return {pose,tip,direction:best.dir,receipt:{kind:lease.kind,toolKind:lease.toolKind,toolId:lease.toolId,plot:lease.plot,phase:q,engaged:env>.999,contact:env>.999&&stroke<.10,target:[x,y,z],actualTip:actual,leftGripError:distance(add(tip,mul(best.dir,gripL)),arms.left.end),rightGripError:distance(rightGrip,arms.right.end),targetError:distance(actual,[x,y,z]),groundClearance:actual[1]-actualGround,desiredClearance:clearance+lift,workfaceDistance:lease.rowWorld?Math.hypot(lease.rowWorld[0]-lease.station[0],lease.rowWorld[2]-lease.station[2]):Math.abs(lease.row-lease.station[2]),authority:'projection of actual native lease only'}};
}
export function createFarmTools(T,root,inkStyle){
 const group=new T.Group();group.name='native-farm-tool-kit';root.add(group);group.visible=false;
 const wood=new T.MeshLambertMaterial({color:0x96734b}),metal=new T.MeshLambertMaterial({color:0x6d7470,flatShading:true}),dark=new T.MeshLambertMaterial({color:0x57462f}),ink=inkStyle?.create(),models={};
 function addMesh(parent,g,m,position,rot=0){const x=new T.Mesh(g,m);x.position.fromArray(position);x.rotation.x=rot;x.castShadow=x.receiveShadow=true;parent.add(x);if(ink){const line=new T.LineSegments(new T.EdgesGeometry(g,32),ink);line.name='polygon-ink';x.add(line);}return x;}
 function shaft(parent){addMesh(parent,new T.CylinderGeometry(.019,.023,1.27,7),wood,[0,.715,0]);for(const y of [gripL,gripR])addMesh(parent,new T.CylinderGeometry(.026,.026,.07,7),dark,[0,y,0]);}
 for(const form of ['dibber','hoe','harvest-hook']){const g=new T.Group();group.add(g);models[form]=g;g.visible=false;shaft(g);
  if(form==='dibber'){const cone=addMesh(g,new T.ConeGeometry(.037,.18,7),metal,[0,.09,0]);cone.rotation.z=Math.PI;}
  else if(form==='hoe'){addMesh(g,new T.BoxGeometry(.11,.09,.058),metal,[0,.085,0]);addMesh(g,new T.BoxGeometry(.245,.032,.104),metal,[0,.018,.035]);}
  else{const sh=new T.Shape();sh.moveTo(-.03,-.025);sh.quadraticCurveTo(.19,-.055,.235,.045);sh.quadraticCurveTo(.17,.10,.075,.07);sh.quadraticCurveTo(.135,.038,.12,.018);sh.quadraticCurveTo(.04,.002,-.03,.025);sh.closePath();const blade=new T.ExtrudeGeometry(sh,{depth:.024,bevelEnabled:false,curveSegments:8});addMesh(g,blade,metal,[0,.045,0],-Math.PI/2);addMesh(g,new T.BoxGeometry(.078,.085,.045),dark,[0,.09,0]);}
 }
 const yaxis=new T.Vector3(0,1,0),point=new T.Vector3();let last=null;
 function apply(solution,rig){group.visible=!!solution;for(const [k,g]of Object.entries(models))g.visible=!!solution&&solution.receipt.toolKind===k;last=solution?.receipt??null;if(!solution)return;group.position.fromArray(solution.tip);group.quaternion.setFromUnitVectors(yaxis,point.fromArray(solution.direction));root.updateMatrixWorld(true);const tip=group.getWorldPosition(new T.Vector3()).toArray(),left=rig.joints.armleft.end.getWorldPosition(new T.Vector3()).toArray(),right=rig.joints.armright.end.getWorldPosition(new T.Vector3()).toArray(),lg=group.localToWorld(new T.Vector3(0,gripL,0)).toArray(),rg=group.localToWorld(new T.Vector3(0,gripR,0)).toArray();last={...last,geometryTip:tip,geometryTipError:distance(root.parent?root.parent.worldToLocal(new T.Vector3().fromArray(tip)).toArray():tip,last.actualTip),geometryLeftGripError:distance(left,lg),geometryRightGripError:distance(right,rg)};}
 return {group,apply,inspect:()=>last};
}

// A native field root is a real accepted grid station; the forward target lies
// on an admitted AGR row (same row grammar, not a renderer-issued task).
export function farmWorkLease(intent,q,tick){if(!intent||intent.sealed||intent.job.status!=='work'||q.authority!=='work')return null;const r=4*.46*Math.sqrt(intent.coverage),step=r/3,h=q.heading,x=q.position[0],z=q.position[2],dx=Math.sin(h),dz=Math.cos(h),rowWorld=Math.abs(dz)>=Math.abs(dx)?[x,0,z+Math.sign(dz||1)*step]:[x+Math.sign(dx||1)*step,0,z],kind=intent.kind,toolKind=kind==='plant'?'dibber':kind==='care'?'hoe':'harvest-hook';return {kind,toolKind,toolId:intent.kit.id,plot:intent.plot,station:q.position,row:rowWorld[2],rowWorld,heading:h,phase:clamp((tick-intent.job.start)/(intent.job.end-intent.job.start)),seconds:(intent.job.end-intent.job.start)/120,at:intent.job.start,end:intent.job.end};}
