import {createStoneContacts} from './arcana-contacts.mjs';
export function specimenPhysics(T,scene){
 const fixed=[],bodies=[],terrain={sample(x,y,z){return -.15+Math.sin(x*.17)*Math.cos(z*.13)*.18+Math.sin(x*.61+z*.24)*.045-y}};
 const contacts=createStoneContacts(T,terrain,[.5,.5,.5],{stone:{friction:.82,restitution:.09},steel:{friction:.55,restitution:.08}});
 function register(mesh,half,isFixed){const mass=Math.max(.1,half[0]*half[1]*half[2]*8*7.8);const body={id:(isFixed?'fixed-':'debris-')+(isFixed?fixed.length:bodies.length),mesh,half,fixed:isFixed,awake:!isFixed,v:new T.Vector3(),spin:new T.Vector3(),mass,invI:3/(mass*half.reduce((s,x)=>s+x*x,0)),material:'steel',quiet:0};(isFixed?fixed:bodies).push(body);return body}
 const events=[],growth=[];let acc=0,steps=0;const dt=1/120,q=new T.Quaternion(),axis=new T.Vector3();
 function update(elapsed){acc=Math.min(.1,acc+elapsed);while(acc>=dt){acc-=dt;contacts.beginStep();for(const b of bodies){b.v.y-=9.8*dt;b.mesh.position.addScaledVector(b.v,dt);const speed=b.spin.length();if(speed>1e-7)b.mesh.quaternion.premultiply(q.setFromAxisAngle(axis.copy(b.spin).divideScalar(speed),speed*dt)).normalize()}for(let pass=0;pass<4;pass++){for(const b of bodies){contacts.terrainBody(b);for(const s of fixed)contacts.pair(s,b)}for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++)contacts.pair(bodies[i],bodies[j])}steps++;if(steps%120===0)for(const fn of growth)fn()}}
 function clearance(point,radius){
 const v=point.clone();let corrections=0;
 for(let pass=0;pass<8;pass++){let changed=false;for(const body of fixed){const q=body.mesh.quaternion,local=v.clone().sub(body.mesh.position).applyQuaternion(q.clone().invert()),e=body.half;const d=[e[0]+radius-Math.abs(local.x),e[1]+radius-Math.abs(local.y),e[2]+radius-Math.abs(local.z)];if(d.some(x=>x<=0))continue;const k=d.indexOf(Math.min(...d)),axis=['x','y','z'][k];local[axis]=(local[axis]<0?-1:1)*(e[k]+radius+.002);v.copy(local.applyQuaternion(q).add(body.mesh.position));changed=true;corrections++}const ground=terrain.sample(v.x,0,v.z)+radius;if(v.y<ground){v.y=ground;changed=true;corrections++}if(!changed)break}
 return {point:v,corrections};
 }
 function blockers(point,radius){return [...fixed,...bodies].filter(b=>{const v=point.clone().sub(b.mesh.position).applyQuaternion(b.mesh.quaternion.clone().invert());return ['x','y','z'].every((k,i)=>Math.abs(v[k])<b.half[i]+radius)})}
 function free(point,radius){return terrain.sample(point.x,point.y,point.z)<=-radius&&blockers(point,radius).length===0}
 function pressure(body,amount,point){if(!body.fixed||!body.connection)return;body.connection.load+=amount;if(body.connection.load<body.connection.strength)return;fixed.splice(fixed.indexOf(body),1);body.fixed=false;body.awake=true;body.v.copy(body.mesh.position).sub(point).normalize().multiplyScalar(.4);bodies.push(body);events.push({step:steps,type:'connection-failure',body:body.id,load:body.connection.load})}
 return {register,update,fixed,bodies,clearance,blockers,free,pressure,growth,inspect:()=>({steps,events:events.slice(),fixed:fixed.length,dynamic:bodies.length,contacts:contacts.stats,frame:contacts.frame,kinetic:bodies.reduce((s,b)=>s+.5*b.mass*b.v.lengthSq(),0)})};
}
