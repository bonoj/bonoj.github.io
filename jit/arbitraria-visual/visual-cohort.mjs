// ACT05 — deterministic visual cohorts on actual admitted route intervals.
// No canonical population, tasks, traffic, route, stock or energy updates.
import {createArticulatedActor,twoBone} from './visual-actor.mjs?v=act04';
import {actionState,composeActorAction,createActionAttachments} from './visual-actions.mjs?v=act03';
import {ACTOR_ROLES,resolveRoleContext,createRoleAppearance} from './visual-roles.mjs?v=act04';
import {makeRoute,sampleRoute,advanceActorCycle,evaluateTerrainMotion,footContactReceipt} from './visual-route-motion.mjs?v=act02';
export const COHORT_COUNTS=Object.freeze([0,1,2,8,24,48]);
const ROLES=['porter','artisan','surveyor','resident'],wrap=(x,m)=>((x%m)+m)%m,d2=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]),clock=()=>performance.now();
const hashText=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);};
const point=(site)=>Array.isArray(site)?site:[site.x,site.elevation??0,site.z];
export function routeWindows(routes,site,radius=55){
 if(!site)return [];const center=point(site),windows=[];
 for(const route of routes){let lo=-1,best=null;for(let j=0;j<=route.points.length;j++){const inRange=j<route.points.length&&d2(route.points[j],center)<=radius;if(inRange&&lo<0)lo=j;if(!inRange&&lo>=0){const hi=j-1,length=route.cumulative[hi]-route.cumulative[lo];if(length>=8){const near=Math.min(...route.points.slice(lo,hi+1).map(p=>d2(p,center)));if(!best||near<best.near-1e-9||(Math.abs(near-best.near)<1e-9&&length>best.length))best={lo,hi,length,near};}lo=-1;}}
 if(best){const r=makeRoute({id:route.id+'#visual:'+best.lo+'-'+best.hi,from:route.from,to:route.to,points:route.points.slice(best.lo,best.hi+1)});if(r)windows.push({route:r,source:route.id,lo:best.lo,hi:best.hi,start:route.cumulative[best.lo],end:route.cumulative[best.hi],near:best.near});}}
 return windows.sort((a,b)=>a.near-b.near||a.source.localeCompare(b.source)).slice(0,8);
}
export function planCohort({routes,facilities=[],site,limit=48,radius=55,elevation=null,waterDepth=null,tick=null}){
 const windows=routeWindows(routes,site,radius),entries=[],used=[];if(!windows.length)return {id:'empty:'+String(site?.id??'')+':'+tick,site:site?.id??null,tick,radius,windows:[],entries:[]};
 for(let i=0;i<limit;i++){const role=ROLES[i%4],recipe=ACTOR_ROLES[role],first=Math.floor(i/4)%windows.length,reference=wrap(.09+i*.6180339887498949,1);let selected=null;
  if(recipe.motion==='idle'){let fallback=null;for(let j=0;j<windows.length;j++){const w=windows[(first+j)%windows.length],ctx=resolveRoleContext(role,w.route,facilities,{referenceCycle:reference,elevation,waterDepth,exclude:used});if(!ctx.available)continue;const s={w,ctx,cycle:ctx.parkCycle,position:ctx.position};if(ctx.facility){selected=s;break;}fallback??=s;}selected??=fallback;}
  else{for(let j=0;j<windows.length&&!selected;j++){const w=windows[(first+j)%windows.length];for(let k=0;k<24;k++){const cycle=wrap(reference+k*.137,1),p=sampleRoute(w.route,cycle).position;if(used.every(q=>d2(p,q)>=2.1)){selected={w,ctx:{role,authority:'render-specimen',route:w.route.id,available:true,facility:null,parkCycle:null,context:'admitted interval',endpoints:[w.route.from,w.route.to]},cycle,position:p};break;}}}}
  if(!selected)continue;used.push(selected.position);const {w,ctx,cycle,position}=selected;entries.push({id:'cohort:'+i+':'+role,role,motion:recipe.motion,action:recipe.action,window:w,context:ctx,startCycle:cycle,initialPosition:position,actionOffset:wrap(i*.38196601125,1),variant:i%2});}
 return {id:'cohort:'+hashText(JSON.stringify([site?.id,tick,windows.map(w=>w.route.id),entries.map(e=>[e.id,e.window.route.id,e.startCycle,e.context.facility?.id])])),site:site?.id??null,tick,radius,windows,entries};
}
export function cohortPose(entry,seconds,elevation){
 const cycle=entry.motion==='gait'?advanceActorCycle(entry.window.route,entry.startCycle,seconds,'terrain'):entry.startCycle;
 const motion=evaluateTerrainMotion({route:entry.window.route,cycle,motion:entry.motion,elevation}),base=motion.pose,phase=wrap(seconds/4+entry.actionOffset,1);
 // Cohort actors have no portable native lights; relax the otherwise lantern-carrying right hand.
 const r=base.arms.right,desired=[.27,base.pelvisY-.055,.045-(base.idle?0:.20*Math.sin(2*Math.PI*base.phase))],arm=twoBone(r.origin,desired,r.upper,r.lower,[.25,-1,-.45]);
 const unladen={...base,arms:{...base.arms,right:arm}},pose=composeActorAction(unladen,actionState(entry.action,phase));
 return {cycle,motion,pose,phase};
}
const hashGeometry=g=>{let h=2166136261;for(const attr of [g.attributes.position,g.attributes.normal,g.attributes.uv,g.index])if(attr){const bytes=new Uint8Array(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength);h=Math.imul(h^bytes.length,16777619);for(const v of bytes)h=Math.imul(h^v,16777619);}return (h>>>0).toString(16)+':'+(g.index?.count??g.attributes.position.count)+':'+g.type;};
const matKey=m=>JSON.stringify([m.type,m.color?.getHex(),m.flatShading,m.side,m.transparent,m.opacity,m.depthWrite,m.colorWrite,m.depthTest]);
const triangleCount=g=>(g.index?.count??g.attributes.position.count)/3;
export function createCohortRig(T,scene,{inkStyle=null}={}){
 const root=new T.Group();root.name='illustrative-cohort';root.visible=false;scene.add(root);const native=new T.Group();root.add(native);
 const pool=new Map(),geometryCache=new Map(),matCache=new Map(),geometryKeys=new WeakMap();let previous='',frame=null,counters=null,allocated=0;
 const reset=()=>({color:{draws:0,triangles:0,lines:0},override:{draws:0,triangles:0,lines:0},solar:{draws:0,triangles:0},local:{draws:0,triangles:0}});
 const countDraw=(item,o,g,part,lines=false)=>{const n=(part?.count??g.index?.count??g.attributes.position.count)*(o.isInstancedMesh?o.count:1);item.draws++;if(lines)item.lines+=n/2;else item.triangles+=n/3;};
 function instrument(o){o.onBeforeRender=function(_r,_s,_c,g,m,part){if(!counters)return;const item=m===o.material?counters.color:counters.override;countDraw(item,o,g,part,o.isLine);};if(o.isMesh&&o.castShadow)o.onBeforeShadow=function(_r,_o,_c,sc,g,_m,part){if(!counters)return;countDraw(sc.isOrthographicCamera?counters.solar:counters.local,o,g,part);};}
 function share(o){if(!o.geometry||!o.material)return;let key=geometryKeys.get(o.geometry);if(!key){key=hashGeometry(o.geometry);geometryKeys.set(o.geometry,key);}const g=geometryCache.get(key);if(g&&g!==o.geometry)o.geometry=g;else geometryCache.set(key,o.geometry);const mk=matKey(o.material),m=matCache.get(mk);if(m&&m!==o.material)o.material=m;else matCache.set(mk,o.material);instrument(o);}
 function ensure(e){let a=pool.get(e.id);if(a)return a;const rig=createArticulatedActor(T,{coat:e.variant?0x425460:0x68523c,inkStyle}),appearance=createRoleAppearance(T,rig,{inkStyle,variant:e.variant}),attachments=createActionAttachments(T,rig,{inkStyle});appearance.apply(e.role);rig.lampGrip.visible=false;const anchor=new T.Group();anchor.add(rig.root);native.add(anchor);anchor.visible=false;anchor.traverse(o=>{if(o.isMesh||o.isLine)share(o);});a={anchor,rig,appearance,attachments};pool.set(e.id,a);allocated++;return a;}
 function prepare({count,plan,seconds,elevation,mode='native',ink=true}){
  const entries=plan?.entries.slice(0,count)??[],active=entries.length>0,signature=active?JSON.stringify([plan.id,count,seconds,mode,ink]):JSON.stringify(['off',count,plan?.id??null]),changed=signature!==previous;root.visible=active;counters=reset();if(!changed){return {...frame,changed:false,poseMs:0,matrixMs:0,created:false};}const before=allocated,start=clock();
  for(const a of pool.values())a.anchor.visible=false;let tri=0,lines=0,meshes=0,roles={},vertices=[],maxGrip=0,maxTool=0,maxFootError=0,minSeparation=Infinity;const ids=[];
  for(const e of entries){const a=ensure(e),p=cohortPose(e,seconds,elevation);a.anchor.visible=true;a.anchor.position.fromArray(p.motion.root);a.anchor.rotation.y=p.motion.heading;a.rig.applyPose(p.pose);a.attachments.apply(p.pose);a.anchor.updateMatrixWorld(true);const action=a.attachments.receipt(p.pose),foot=footContactReceipt(p.motion,elevation);maxGrip=Math.max(maxGrip,action.gripError??0);maxTool=Math.max(maxTool,action.toolError??0);maxFootError=Math.max(maxFootError,foot.left.error,foot.right.error);roles[e.role]=(roles[e.role]??0)+1;for(const q of vertices)minSeparation=Math.min(minSeparation,d2(q,p.motion.root));vertices.push(p.motion.root);ids.push({id:e.id,role:e.role,motion:e.motion,action:e.action,sourceRoute:e.window.source,interval:[e.window.start,e.window.end],cycle:p.cycle,root:p.motion.root,heading:p.motion.heading,facility:e.context.facility?.id??null,context:e.context.context,gripError:action.gripError,toolError:action.toolError,groundError:Math.max(foot.left.error,foot.right.error),roleParts:a.appearance.receipt().parts});
   inkStyle?.setVisible(a.anchor,ink);a.anchor.traverseVisible(o=>{if(o.isMesh&&o.castShadow){meshes++;tri+=triangleCount(o.geometry);}else if(o.isLine&&ink)lines+=(o.geometry.index?.count??o.geometry.attributes.position.count)/2;});}
  const poseMs=clock()-start;inkStyle?.setVisible(root,ink);previous=signature;frame={active,changed,mode,requested:count,count:entries.length,site:plan?.site??null,tick:plan?.tick??null,seconds,authority:'render-specimen',roles,ids,visibleMeshes:meshes,triangles:tri,inkSegments:lines,sharedGeometry:geometryCache.size,sharedMaterials:matCache.size,poolSize:pool.size,poseMs,matrixMs:0,created:allocated!==before,maxGrip,maxTool,maxFootError,minSeparation:Number.isFinite(minSeparation)?minSeparation:null,poseRevision:active?signature:null};
 return frame;
 }
 function finish(state){return {...state,draws:counters??reset()};}
 return {root,native,pool,geometryCache,matCache,geometryKeys,prepare,finish,invalidate:()=>{previous='';}};
}
