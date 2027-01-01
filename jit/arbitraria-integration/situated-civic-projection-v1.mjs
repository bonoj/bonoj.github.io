// BIO04A native civil workface projection; existing ACT06 body/pose machinery, no new identity or authority.
import {createTemporalActor} from './temporal-actor-v6.mjs';
import {makeRoute} from '../arbitraria-visual/portable/v2/visual-route-motion.mjs';
import {sampleSituatedEntity} from './situated-civic-motion-v1.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sub=(a,b)=>a.map((x,i)=>x-b[i]),len=a=>Math.hypot(...a),norm=a=>a.map(x=>x/(len(a)||1)),cp=x=>structuredClone(x);
export function createSituatedCivic(T,{root,surface,inkStyle,invalidate}){
 let actor=null,frame=null,civic=null,motion=null,report={count:0,point:null,authority:'native civic admission only'},cached=null;
 const elevation=(x,z)=>surface.sample(x,z);
 function poseRoute(q){if(q.route?.length>0&&q.authority==='travel'){const r=q.route;if(cached?.id!==r.id){const a=r.points[0],b=r.points.at(-1),u=norm(sub(r.points[1],a)),v=norm(sub(b,r.points.at(-2))),pad=1.4,pts=[a.map((x,i)=>x-u[i]*pad),...r.points,b.map((x,i)=>x+v[i]*pad)];cached={id:r.id,route:makeRoute({id:r.id+':pose-support',from:r.from,to:r.to,points:pts}),pad};}return {route:cached.route,cycle:(cached.pad+q.metres)/cached.route.length,blend:clamp(q.weight,0,1)};}
   const pos=q.position,d=[Math.sin(q.heading),0,Math.cos(q.heading)],id='idle:'+pos.join(',')+':'+q.heading;if(cached?.id!==id)cached={id,route:makeRoute({id,from:q.cell,to:q.cell,points:[pos.map((x,i)=>x-2*d[i]),pos.map((x,i)=>x+2*d[i])]})};return {route:cached.route,cycle:.5,blend:0};}
 function sample(t){const person=civic?.person;if(!person?.active||!frame||!motion){if(actor)actor.root.visible=false;report={count:0,point:null,identity:person?.id??null,authority:'native civic admission only'};invalidate?.();return report;}
   if(!actor){actor=createTemporalActor(T,{id:person.id,inkStyle,variant:0});root.add(actor.root);}if(actor.root.name!=='host-actor:'+person.id)throw Error('civic projection identity changed');const q=sampleSituatedEntity(motion,person.id,person.cell,t,frame.size,frame.spacing,frame.heights),r=poseRoute(q),held=person.carryUnits+person.rationUnits,action=q.authority==='work'&&q.action==='gather'?{kind:'reach',phase:q.workProgress}:q.authority==='travel'&&held>0?{kind:'haul',phase:.5}:{kind:'look',phase:0};
   const visual=actor.project({...r,role:'resident',action,elevation,showCargo:held>0,showTool:false}),errXZ=Math.hypot(visual.root[0]-q.position[0],visual.root[2]-q.position[2]),errY=Math.abs(visual.root[1]-q.position[1]);
   actor.root.updateWorldMatrix(true,false);const world=actor.root.getWorldPosition(new T.Vector3()).toArray();report={count:1,point:{id:person.id,rootAnchor:visual.root,matrixRoot:actor.root.position.toArray(),sceneRoot:world,globalNativePoint:q.position,heading:visual.heading,actualWorkface:person.cell,held,carryUnits:person.carryUnits,rationUnits:person.rationUnits,action:q.action,authority:q.authority,routeId:q.routeId,workProgress:q.workProgress,rootErrorXZ:errXZ,rootErrorY:errY,grounding:visual.grounding,visible:actor.root.visible,cargoRepresentative:held>0,poseRootId:actor.root.id},authority:'one native person; actual accepted route, surface and work slot; representative ACT06 appearance'};invalidate?.();return report;
 }
 return {update:(f,c,m,t)=>{frame=f;civic=c;motion=m;return sample(t);},sample,inspect:()=>cp(report),pointFor:id=>report.point?.id===id?cp(report.point):null};
}
