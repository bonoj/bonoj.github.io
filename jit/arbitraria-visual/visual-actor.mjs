// ACT01: renderer-only articulated actor. Rig dimensions and pure pose
// evaluation are independent of Three, route authority, lighting and time.
export const HUMAN_RIG=Object.freeze({hipX:.125,pelvis:.91,thigh:.43,shin:.43,ankle:.08,shoulderX:.225,shoulderY:.405,upperArm:.28,forearm:.255,preferredStride:1.55,stance:.52,stepLift:.13});
const wrap=x=>((x%1)+1)%1,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),smooth=x=>x*x*(3-2*x);
export function gaitSample(routeLength,cycle,preferredStride=HUMAN_RIG.preferredStride){
 if(!(routeLength>0))return {phase:0,traveled:0,stride:preferredStride,cycles:0};
 // Fit an integral number of complete strides to the out/back fixture loop.
 // This avoids a phase discontinuity on wrap and never uses decreasing route metres.
 const cycles=Math.max(1,Math.round(2*routeLength/preferredStride)),stride=2*routeLength/cycles,routePhase=((cycle%2)+2)%2,traveled=routePhase*routeLength;
 return {phase:wrap(traveled/stride),traveled,stride,cycles};
}
export function twoBone(origin,target,upper,lower,pole){
 const v=sub(target,origin),distance=len(v),d=clamp(distance,Math.abs(upper-lower)+1e-7,upper+lower-1e-7),dir=distance>1e-9?norm(v):[0,-1,0];
 let bend=sub(pole,mul(dir,dot(pole,dir)));if(len(bend)<1e-7){const axis=Math.abs(dir[0])<.9?[1,0,0]:[0,0,1];bend=sub(axis,mul(dir,dot(axis,dir)));}bend=norm(bend);
 const a=(upper*upper-lower*lower+d*d)/(2*d),h=Math.sqrt(Math.max(0,upper*upper-a*a)),mid=add(origin,add(mul(dir,a),mul(bend,h))),end=add(origin,mul(dir,d));
 return {origin,mid,end,target,error:len(sub(end,target)),upper,lower};
}
function footTarget(r,phase,stride,side,idle){
 if(idle)return {target:[side*r.hipX,r.ankle,side*.045],stance:true,phase:0,lift:0};
 const p=wrap(phase+(side===1?.5:0)),span=stride*r.stance;
 if(p<r.stance)return {target:[side*r.hipX,r.ankle,span*.5-stride*p],stance:true,phase:p,lift:0};
 const q=(p-r.stance)/(1-r.stance),lift=r.stepLift*Math.sin(Math.PI*q);
 return {target:[side*r.hipX,r.ankle+lift,-span*.5+span*smooth(q)],stance:false,phase:p,lift};
}
export function evaluateActorPose({routeLength,cycle,motion='gait',rig=HUMAN_RIG,footGoals=null}){
 const gait=gaitSample(routeLength,cycle,rig.preferredStride),idle=motion==='idle',p=idle?0:gait.phase,legs={},arms={};
 // Adapt pelvis height to actual stride reach rather than force both knees into
 // permanent flexion. The support-foot trajectory itself is unchanged.
 const reach=rig.thigh+rig.shin-.018,feet=footGoals??{left:footTarget(rig,p,gait.stride,-1,idle),right:footTarget(rig,p,gait.stride,1,idle)};
 const limit=Math.min(...[['left',-1],['right',1]].map(([name,side])=>{const f=feet[name],dx=f.target[0]-side*rig.hipX;return f.target[1]+Math.sqrt(Math.max(.01,reach*reach-dx*dx-f.target[2]*f.target[2]));}));
 const pelvisY=Math.min(rig.pelvis,limit)-(idle?0:.004);
 for(const [name,side]of [['left',-1],['right',1]]){
  const foot=feet[name],origin=[side*rig.hipX,pelvisY,0];legs[name]={...twoBone(origin,foot.target,rig.thigh,rig.shin,[0,0,1]),...foot};
  const shoulder=[side*rig.shoulderX,pelvisY+rig.shoulderY,0];
  // Right hand carries an upright lantern near the original fixture light.
  // Left hand counter-swings with the opposite leg; arms use the same IK solver.
  const desired=name==='right'?[.45,1.23+(idle?0:.012*Math.sin(2*Math.PI*p)),.22+(idle?0:.025*Math.sin(2*Math.PI*p))]:[-.27,pelvisY-.055,.045+(idle?0:.20*Math.sin(2*Math.PI*p))];
  arms[name]=twoBone(shoulder,desired,rig.upperArm,rig.forearm,[side*.25,-1,-.45]);
 }
 return {motion,idle,phase:p,gait,pelvisY,legs,arms,lampAnchor:add(arms.right.end,[0,-.14,.015])};
}
export function createArticulatedActor(T,{coat=0x68523c,skin=0xb29b79,inkStyle=null,rig=HUMAN_RIG}={}){
 const root=new T.Group();root.name='articulated-actor';const palette={coat:new T.MeshLambertMaterial({color:coat,flatShading:true}),pants:new T.MeshLambertMaterial({color:0x454344,flatShading:true}),skin:new T.MeshLambertMaterial({color:skin,flatShading:true}),boot:new T.MeshLambertMaterial({color:0x453b33,flatShading:true}),belt:new T.MeshLambertMaterial({color:0x815b40,flatShading:true})},inkMat=inkStyle?.create();
 const physical=[];function mesh(parent,geo,mat,position=[0,0,0],lined=false){const m=new T.Mesh(geo,mat);m.position.fromArray(position);m.castShadow=m.receiveShadow=true;parent.add(m);physical.push(m);if(lined&&inkMat){const e=new T.LineSegments(new T.EdgesGeometry(geo,32),inkMat);e.name='polygon-ink';m.add(e);}return m;}
 const pelvis=new T.Group();root.add(pelvis);mesh(pelvis,new T.BoxGeometry(.29,.17,.22),palette.pants,[0,.015,0],true);const torso=new T.Group();torso.position.y=.08;pelvis.add(torso);
 mesh(torso,new T.CylinderGeometry(.19,.135,.38,6,1),palette.coat,[0,.20,0],true);mesh(torso,new T.BoxGeometry(.28,.055,.23),palette.belt,[0,.015,0],true);mesh(torso,new T.CylinderGeometry(.06,.07,.09,7),palette.skin,[0,.405,0]);
 const headPivot=new T.Group();headPivot.position.set(0,.555,.015);torso.add(headPivot);mesh(headPivot,new T.SphereGeometry(.145,10,6),palette.skin,[0,0,0]);mesh(headPivot,new T.SphereGeometry(.145,10,5,0,2*Math.PI,0,Math.PI*.47),palette.boot,[0,.025,0]);mesh(headPivot,new T.BoxGeometry(.12,.055,.065),palette.skin,[0,-.02,.125]); // forward face/nose
 const down=new T.Vector3(0,-1,0),qA=new T.Quaternion(),qB=new T.Quaternion(),qFoot=new T.Quaternion(),basis=new T.Matrix4(),v=new T.Vector3(),vr=new T.Vector3(),vu=new T.Vector3(),vf=new T.Vector3();
 const joints={};function limb(side,kind){const leg=kind==='leg',upper=leg?rig.thigh:rig.upperArm,lower=leg?rig.shin:rig.forearm,base=new T.Group(),hinge=new T.Group(),end=new T.Group();pelvis.add(base);base.add(hinge);hinge.position.y=-upper;hinge.add(end);end.position.y=-lower;
  mesh(base,new T.CylinderGeometry(leg?.078:.065,leg?.068:.049,upper*.98,7),leg?palette.pants:palette.coat,[0,-upper*.5,0],true);
  mesh(hinge,new T.SphereGeometry(leg?.059:.047,7,4),leg?palette.pants:palette.coat);
  mesh(hinge,new T.CylinderGeometry(leg?.064:.049,leg?.055:.040,lower*.98,7),leg?palette.pants:palette.coat,[0,-lower*.5,0],true);
  if(leg)mesh(end,new T.BoxGeometry(.135,.10,.235),palette.boot,[0,-.03,.066],true);else mesh(end,new T.BoxGeometry(.09,.10,.09),palette.skin,[0,-.01,0],true);
  joints[kind+side]={base,hinge,end};return joints[kind+side];
 }
 limb('left','leg');limb('right','leg');limb('left','arm');const right=limb('right','arm');const lampSocket=new T.Group();lampSocket.position.set(0,-.14,.015);lampSocket.name='actor-right-hand-lantern-socket';right.end.add(lampSocket);
 const lampGrip=mesh(lampSocket,new T.BoxGeometry(.035,.105,.035),palette.boot,[0,.06,0]); // grip/handle
 function applyLimb(j,p,pelvisY){j.base.position.set(p.origin[0],p.origin[1]-pelvisY,p.origin[2]);v.fromArray(sub(p.mid,p.origin)).normalize();qA.setFromUnitVectors(down,v);v.fromArray(sub(p.end,p.mid)).normalize();qB.setFromUnitVectors(down,v);j.base.quaternion.copy(qA);j.hinge.quaternion.copy(qA).invert().multiply(qB);j.end.quaternion.copy(qB).invert();if(p.axes){basis.makeBasis(vr.fromArray(p.axes.right),vu.fromArray(p.axes.up),vf.fromArray(p.axes.forward));qFoot.setFromRotationMatrix(basis);j.end.quaternion.multiply(qFoot);}}
 function applyPose(p){pelvis.position.set(0,p.pelvisY,0);headPivot.rotation.set(p.action?.head.pitch??0,p.action?.head.yaw??0,0,'YXZ');for(const side of ['left','right']){applyLimb(joints['leg'+side],p.legs[side],p.pelvisY);applyLimb(joints['arm'+side],p.arms[side],p.pelvisY);}root.updateMatrixWorld(true);return p;}
 return {root,pelvis,torso,palette,joints,lampSocket,lampGrip,headPivot,physical,applyPose,rig};
}
