// LND01: immutable survey of actual A007 geometry. No material, placement or terrain authority.
import {frozenSnapshot,auditWorkface} from '../arbitraria-machinery/world-admission.mjs';
import {process as mechanics,mechanism,operator,motion} from '../arbitraria-machinery/portable/v1/index.mjs';
const EPS=1e-8,rot=([x,z],h)=>[x*Math.cos(h)+z*Math.sin(h),-x*Math.sin(h)+z*Math.cos(h)],local=([x,z],h)=>[x*Math.cos(h)-z*Math.sin(h),x*Math.sin(h)+z*Math.cos(h)],hypot=Math.hypot;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pos=(p,u,v)=>{const [x,z]=rot([u,v],p.angle);return [p.x+x,p.z+z];};
const clearance=(x,z,b)=>{const [u,v]=local([x-b.x,z-b.z],b.angle??0);return hypot(Math.max(0,Math.abs(u)-b.width/2),Math.max(0,Math.abs(v)-b.depth/2));};
const circleHit=(p,a)=>clearance(p.x,p.z,a)<p.r;
const rectHit=(a,b,margin=.25)=>{const axes=[rot([1,0],a.angle??0),rot([0,1],a.angle??0),rot([1,0],b.angle??0),rot([0,1],b.angle??0)],dot=(x,y)=>x[0]*y[0]+x[1]*y[1],rad=(r,axis)=>Math.abs(dot(rot([1,0],r.angle??0),axis))*r.width/2+Math.abs(dot(rot([0,1],r.angle??0),axis))*r.depth/2;return axes.every(ax=>Math.abs(dot([a.x-b.x,a.z-b.z],ax))<rad(a,ax)+rad(b,ax)+margin);};
const types=['bounds','water','relief','directPlane','building','plant','cultivation','extraction','route','accessBounds','accessWater','accessGrade','accessOccupied','stance','servicePlane'];
const hard=['bounds','building','plant','cultivation','extraction','route','accessBounds','accessOccupied'];
const stable=(a,b)=>a.localeCompare(b,'en'),uid=(r,k,n,side,profile)=>profile+':'+r.id+':'+k+'/'+n+':'+(side<0?'left':'right');
const zero=()=>Object.fromEntries(types.map(k=>[k,0]));
function sampleRect(p,step){
 const nx=Math.ceil(p.width/step),nz=Math.ceil(p.depth/step),out=[];
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)out.push(pos(p,-p.width/2+i*p.width/nx,-p.depth/2+j*p.depth/nz));return out;
}
function index(items,radius,cell=8){
 const bins=new Map(),key=(x,z)=>x+':'+z;
 for(const o of items){const r=radius(o);for(let i=Math.floor((o.x-r)/cell);i<=Math.floor((o.x+r)/cell);i++)for(let j=Math.floor((o.z-r)/cell);j<=Math.floor((o.z+r)/cell);j++){const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}}
 return (x,z,r)=>{const a=new Set();for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++)for(const o of bins.get(key(i,j))??[])a.add(o);return [...a];};
}
function samplePath(points,step=.45){const out=[];let length=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/step));length+=d;for(let j=i===1?0:1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}return {samples:out,length};}
export function deriveProfiles(){
 const small=mechanics.buildProcessFixture({mode:'crank'}),large=mechanics.buildProcessFixture({mode:'compound-crank'}),op=operator.buildOperatorFixture();
 const profile=(f,id)=>{const b=f.assembly.components.find(c=>c.type==='base').geometry,x=f.workface.racks.feed.center[0];return {id,label:id==='reduction'?'Reduction crank / actual envelope':'Compound crank / actual envelope',mode:f.spec.mode,width:b.width,depth:b.depth,controlX:x,anchorZ:b.depth/2+1.35,frontZ:b.depth/2+.38,serviceZ:-b.depth/2-.38,reliefLimit:.55,directLimit:.10,waterLimit:.02,accessWaterLimit:.02,accessGradeLimit:.25,assembly:f.assembly.signature,workface:f.workface.signature,frontRouteLength:5,serviceEnvelope:{width:5.5,depth:1.30},actual:true};};
 const b=small.assembly.components.find(c=>c.type==='base').geometry,proxy={id:'proxy',label:'Historical MCH06 proxy',mode:'crank',width:b.width,depth:b.depth,controlX:small.workface.chamber.contactX-.5,anchorZ:b.depth/2+.95,reliefLimit:.55,directLimit:.10,waterLimit:.06,actual:false};
 if(Math.abs(op.operator.station[0]-large.workface.racks.feed.center[0])>EPS||Math.abs(op.operator.station[2]-(large.assembly.components.find(c=>c.type==='base').geometry.depth/2+.38))>EPS)throw Error('qualified operator footprint drift');
 return [proxy,profile(small,'reduction'),profile(large,'compound')];
}
function indices(snapshot){return {build:index(snapshot.buildings,b=>hypot(b.width,b.depth)/2+.3),ob:index(snapshot.obstacles,b=>b.r),roads:index(snapshot.road,b=>b.r)};}
function stations(snapshot){
 const {routes,facilities,buildings,elevation,waterDepth}=snapshot,shops=facilities.filter(b=>b.role==='workshop'),out=[],counts={routeSamples:0,nearWorkshop:0,actorSupport:0};
 for(const r of routes){const N=Math.max(1,Math.ceil(r.length/1.7));for(let k=1;k<N;k++){counts.routeSamples++;const cycle=k/N,m=motion.evaluateTerrainMotion({route:r,cycle,motion:'idle',elevation}),[x,y,z]=m.root,matching=shops.map(b=>({b,d:clearance(x,z,b)})).filter(o=>o.d>=1.35&&o.d<=18).sort((a,b)=>a.d-b.d||stable(a.b.id,b.b.id));if(!matching.length)continue;counts.nearWorkshop++;
 if(waterDepth(x,z)>.08||buildings.some(b=>clearance(x,z,b)<.65)||hypot(elevation(x+.5,z)-elevation(x-.5,z),elevation(x,z+.5)-elevation(x,z-.5))>.25)continue;
 const feet=motion.footContactReceipt(m,elevation);if(Math.max(feet.left.error,feet.right.error)>.01)continue;counts.actorSupport++;
 out.push({route:r.id,cycle,k,N,x,y,z,heading:m.heading,feet,facility:{...matching[0].b,distance:matching[0].d}});
 }}
 return {out,counts};
}
function facts(snapshot,pad,profile,idx,step){
 const pts=sampleRect(pad,step),ys=pts.map(([x,z])=>snapshot.elevation(x,z)),ws=pts.map(([x,z])=>snapshot.waterDepth(x,z)),low=Math.min(...ys),high=Math.max(...ys),water=Math.max(...ws),relief=high-low;
 const bounds=pts.some(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>snapshot.half-1),r=hypot(pad.width,pad.depth)/2+.3;
 const bs=idx.build(pad.x,pad.z,r).filter(b=>rectHit(pad,b)).sort((a,b)=>stable(a.id,b.id)),obs=idx.ob(pad.x,pad.z,r).filter(o=>circleHit(o,pad)),roads=idx.roads(pad.x,pad.z,r).filter(o=>circleHit(o,pad));
 const reasons=[];if(bounds)reasons.push('bounds');if(water>profile.waterLimit)reasons.push('water');if(relief>profile.reliefLimit)reasons.push('relief');if(relief>profile.directLimit)reasons.push('directPlane');if(bs.length)reasons.push('building');
 for(const k of ['plant','cultivation','extraction'])if(obs.some(o=>o.kind===k))reasons.push(k);if(roads.length)reasons.push('route');
 return {reasons,low,high,relief,water,level:(low+high)/2,samples:pts.length,collisions:{buildings:bs.map(o=>o.id),plant:obs.filter(o=>o.kind==='plant').map(o=>o.cell),cultivation:obs.filter(o=>o.kind==='cultivation').length,extraction:obs.filter(o=>o.kind==='extraction').length,road:roads.length}};
}
// LND07: reusable native parcel and approach probes for non-rigid ground uses.
// Same indexed occupation, native samples and access rules; no new landscape.
export function inspectGroundFootprint(snapshot,pad,{waterLimit=.02,reliefLimit=1e6,directLimit=1e6}={}){
 const profile={waterLimit,reliefLimit,directLimit},idx=indices(snapshot),coarse=facts(snapshot,pad,profile,idx,.55),refined=facts(snapshot,pad,profile,idx,.275);
 return {coarse,refined,reasons:[...new Set([...coarse.reasons,...refined.reasons])],water:Math.max(coarse.water,refined.water),relief:Math.max(coarse.relief,refined.relief)};
}
export function inspectGroundApproach(snapshot,paths,{waterLimit=.02,gradeLimit=.25,radius=.4}={}){
 const idx=indices(snapshot),all=paths.map(p=>samplePath(p,.35));let maxWater=0,maxGrade=0,hit=0,bounds=false;
 for(const path of all){let prev=null;for(const [x,z]of path.samples){const y=snapshot.elevation(x,z);maxWater=Math.max(maxWater,snapshot.waterDepth(x,z));bounds||=Math.max(Math.abs(x),Math.abs(z))>snapshot.half-1;if(prev){const d=hypot(x-prev[0],z-prev[1]);if(d>EPS)maxGrade=Math.max(maxGrade,Math.abs(y-prev[2])/d);}prev=[x,z,y];if(idx.build(x,z,radius).some(b=>clearance(x,z,b)<radius)||idx.ob(x,z,radius).some(o=>hypot(x-o.x,z-o.z)<o.r+radius))hit++;}}
 const reasons=[];if(bounds)reasons.push('access bounds');if(maxWater>waterLimit)reasons.push('wet access');if(maxGrade>gradeLimit)reasons.push('access grade');if(hit)reasons.push('occupied access');
 return {maxWater,maxGrade,hit,bounds,length:all.reduce((a,b)=>a+b.length,0),samples:all.reduce((a,b)=>a+b.samples.length,0),reasons};
}
export function parcelOverlap(a,b,margin=.05){return rectHit(a,b,margin);}
export function parcelClearance(x,z,b){return clearance(x,z,b);}
export function parcelPathSamples(points,step=.35){return samplePath(points,step).samples;}
function access(snapshot,pad,profile,anchor,idx){
 if(!profile.actual)return null;
 const x=profile.controlX,front=profile.frontZ,rear=profile.serviceZ,frontPath=[[x-2.5,front],[x,front],[x+2.5,front]],rearPath=[[x+2.5,rear],[x,rear],[x-2.5,rear]],approach=[[x,profile.anchorZ],[x,front]];
 function evalSide(side){
  const edge=side*(pad.width/2+.74),around=[[x,front],[edge,front],[edge,rear],[x,rear]],paths=[approach,frontPath,rearPath,around].map(path=>path.map(([u,v])=>pos(pad,u,v))),all=paths.map(path=>samplePath(path)),samples=all.flatMap(x=>x.samples);
  let water=0,grade=0,bounds=false,hit=0;
  for(const path of all){let prev=null;for(const [x,z] of path.samples){const y=snapshot.elevation(x,z);water=Math.max(water,snapshot.waterDepth(x,z));bounds||=Math.max(Math.abs(x),Math.abs(z))>snapshot.half-1;if(prev){const d=hypot(x-prev[0],z-prev[1]);if(d>EPS)grade=Math.max(grade,Math.abs(y-prev[2])/d);}prev=[x,z,y];if(idx.build(x,z,.40).some(b=>clearance(x,z,b)<.40)||idx.ob(x,z,.40).some(o=>hypot(x-o.x,z-o.z)<o.r+.40))hit++;}}
  // Actual host rear service envelope covers the rack/controls too; sample it independently, not merely a center path.
  const rearCenter=pos(pad,x,rear-.45),rect={x:rearCenter[0],z:rearCenter[1],angle:pad.angle,width:5.5,depth:1.30},rr=hypot(rect.width,rect.depth)/2+.3;
  const footprint=sampleRect(rect,.5),heights=footprint.map(([x,z])=>snapshot.elevation(x,z));for(const [u,v]of footprint){water=Math.max(water,snapshot.waterDepth(u,v));bounds||=Math.max(Math.abs(u),Math.abs(v))>snapshot.half-1;}
  const serviceRelief=Math.max(...heights)-Math.min(...heights);const occupiedEnvelope=idx.build(rect.x,rect.z,rr).some(b=>rectHit(rect,b,.05))||idx.ob(rect.x,rect.z,rr).some(o=>circleHit(o,rect))||idx.roads(rect.x,rect.z,rr).some(o=>circleHit(o,rect));if(occupiedEnvelope)hit++;
  const foot=(points,id)=>{const r=motion.makeRoute({id,from:id+':a',to:id+':b',points:points.map(([x,z])=>[x,snapshot.elevation(x,z),z])}),m=motion.evaluateTerrainMotion({route:r,cycle:.5,motion:'idle',elevation:snapshot.elevation}),f=motion.footContactReceipt(m,snapshot.elevation);return {root:m.root,error:Math.max(f.left.error,f.right.error),penetration:Math.max(f.left.maxPenetration,f.right.maxPenetration)};};
  const frontFoot=foot(paths[1],'front'),rearFoot=foot(paths[2],'rear'),reasons=[];if(bounds)reasons.push('accessBounds');if(water>profile.accessWaterLimit)reasons.push('accessWater');if(grade>profile.accessGradeLimit)reasons.push('accessGrade');if(hit)reasons.push('accessOccupied');if(Math.max(frontFoot.error,rearFoot.error)>.01)reasons.push('stance');if(serviceRelief>.10)reasons.push('servicePlane');
  return {side,paths,length:all.reduce((x,a)=>x+a.length,0),water,grade,hit,samples:samples.length+footprint.length,serviceRelief,frontFoot,rearFoot,reasons};
 }
 const sides=[evalSide(-1),evalSide(1)];sides.sort((a,b)=>a.reasons.length-b.reasons.length||a.hit-b.hit||a.water-b.water||a.grade-b.grade||a.length-b.length||a.side-b.side);return {...sides[0],other:sides[1].reasons};
}
function candidate(snapshot,station,profile,side,idx){
 const angle=station.heading+side*Math.PI/2,[dx,dz]=rot([profile.controlX,profile.anchorZ],angle),pad={x:station.x-dx,z:station.z-dz,angle,width:profile.width,depth:profile.depth},coarse=facts(snapshot,pad,profile,idx,1.1),fine=facts(snapshot,pad,profile,idx,.55),refined=facts(snapshot,pad,profile,idx,.275),a=access(snapshot,pad,profile,station,idx);
 // Refinement can be conservative, never turn prior observed violation into admission.
 const reasons=[...new Set([...coarse.reasons,...fine.reasons,...refined.reasons,...(a?.reasons??[])])],hardReasons=reasons.filter(k=>hard.includes(k)),feasible=reasons.length===0,studyEligible=hardReasons.length===0;
 const q={id:uid({id:station.route},station.k,station.N,side,profile.id),profile:profile.id,route:station.route,cycle:station.cycle,side,anchor:[station.x,station.y,station.z],facility:station.facility,pad,coarse,fine,refined,access:a,reasons,hardReasons,feasible,studyEligible};
 q.trade=[Math.max(coarse.water,fine.water,refined.water),Math.max(coarse.relief,fine.relief,refined.relief),a?.water??0,a?.grade??0,station.facility.distance];return q;
}
function compareStudy(a,b){return a.hardReasons.length-b.hardReasons.length||a.reasons.length-b.reasons.length||a.trade[0]-b.trade[0]||a.trade[2]-b.trade[2]||a.trade[1]-b.trade[1]||a.trade[3]-b.trade[3]||a.trade[4]-b.trade[4]||stable(a.id,b.id);}
function dominates(a,b){return a.trade.every((v,i)=>v<=b.trade[i]+EPS)&&a.trade.some((v,i)=>v<b.trade[i]-EPS);}
function summarize(records,profile){
 const joint=zero(),sampleChange={coarseToFine:0,fineToRefined:0,refinementAddsReason:0,maximumReliefDelta:0,maximumWaterDelta:0},combo=new Map();
 for(const r of records){for(const k of r.reasons)joint[k]++;const k=r.reasons.slice().sort().join('+')||'clear';combo.set(k,(combo.get(k)??0)+1);if(r.coarse.reasons.join('|')!==r.fine.reasons.join('|'))sampleChange.coarseToFine++;if(r.fine.reasons.join('|')!==r.refined.reasons.join('|'))sampleChange.fineToRefined++;if(r.refined.reasons.some(x=>!r.coarse.reasons.includes(x)&&!r.fine.reasons.includes(x)))sampleChange.refinementAddsReason++;sampleChange.maximumReliefDelta=Math.max(sampleChange.maximumReliefDelta,Math.abs(r.refined.relief-r.coarse.relief));sampleChange.maximumWaterDelta=Math.max(sampleChange.maximumWaterDelta,Math.abs(r.refined.water-r.coarse.water));}
 const ranked=records.slice().sort(compareStudy),eligible=ranked.filter(r=>r.studyEligible),pareto=eligible.filter(a=>!eligible.some(b=>b!==a&&dominates(b,a))).sort(compareStudy),admitted=ranked.filter(r=>r.feasible);
 return {profile,counts:{candidates:records.length,direct:admitted.length,studyEligible:eligible.length,pareto:pareto.length},joint,sampleChange,combinations:[...combo].sort((a,b)=>b[1]-a[1]||stable(a[0],b[0])).slice(0,12),nomination:admitted[0]??eligible[0]??ranked[0]??null,pareto:pareto.slice(0,12),top:ranked.slice(0,12)};
}
export function patchDescriptor(candidate,frame,sourceCommit){
 const {pad,access}=candidate,half=(frame.size-1)*frame.spacing/2,points=[pos(pad,-pad.width/2,-pad.depth/2),pos(pad,pad.width/2,-pad.depth/2),pos(pad,-pad.width/2,pad.depth/2),pos(pad,pad.width/2,pad.depth/2),...(access?.paths.flat()??[])],xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),grid=v=>clamp(v,0,frame.size-1);
 const i0=grid(Math.floor((Math.min(...xs)-8+half)/frame.spacing)),i1=grid(Math.ceil((Math.max(...xs)+8+half)/frame.spacing)),j0=grid(Math.floor((Math.min(...zs)-8+half)/frame.spacing)),j1=grid(Math.ceil((Math.max(...zs)+8+half)/frame.spacing));
 const descriptor={schema:1,sourceCommit,tick:144,sourceGrid:{size:frame.size,spacing:frame.spacing,half,i0,i1,j0,j1},worldBounds:{x0:i0*frame.spacing-half,x1:i1*frame.spacing-half,z0:j0*frame.spacing-half,z1:j1*frame.spacing-half},candidateId:candidate.id,facilityId:candidate.facility.id,routeId:candidate.route,role:'read-only survey proposal; no terrain, occupation or inventory mutation',sourceResolutionNotice:'sub-grid interpolation is not new terrain measurement'};
 return {...descriptor,id:mechanism.fingerprint(descriptor)};
}
export function surveyLand(world,frame,sourceCommit){
 const snapshot=frozenSnapshot(world,frame,144),profiles=deriveProfiles(),p=profiles[0],legacy=auditWorkface(snapshot,{width:p.width,depth:p.depth,controlX:p.controlX}),st=stations(snapshot),idx=indices(snapshot),surveys=[];
 for(const profile of profiles){const records=st.out.flatMap(s=>[-1,1].map(side=>candidate(snapshot,s,profile,side,idx)));const summary=summarize(records,profile);surveys.push(summary);}
 const actual=surveys.filter(x=>x.profile.actual),waterFirst=actual.map(x=>x.nomination).filter(Boolean).sort(compareStudy)[0],pool=actual.flatMap(x=>x.pareto),supportOrder=(a,b)=>a.hardReasons.length-b.hardReasons.length||a.reasons.length-b.reasons.length||a.trade[1]-b.trade[1]||(a.access?.serviceRelief??0)-(b.access?.serviceRelief??0)||a.trade[3]-b.trade[3]||a.trade[4]-b.trade[4]||a.trade[0]-b.trade[0]||stable(a.id,b.id),nomination=(pool.length?pool.slice():actual.map(x=>x.nomination).filter(Boolean)).sort(supportOrder)[0],patch=nomination?patchDescriptor(nomination,frame,sourceCommit):null;
 const report={schema:1,id:'LND01',sourceCommit,tick:144,source:{size:frame.size,spacing:frame.spacing,extent:snapshot.extent,terrain:'bilinear interpolation of frozen native grid; no superresolution',facilities:snapshot.facilities.length,buildings:snapshot.buildings.length,workshops:snapshot.facilities.filter(x=>x.role==='workshop').length,routes:snapshot.routes.length,plants:snapshot.plantCount,farms:snapshot.farmCount},legacy,stations:st.counts,surveys,nomination,waterFirst,selectionPolicy:'support study: fewer hard/total reasons then relief, service relief, access grade, distance, water; not admission or universal utility. Water-first alternative retained.',patch,authority:'read-only actual A007 survey; all footprints are proposals, not installed or commissioned',canonicalChanges:false};
 return {report,snapshot,hash:mechanism.fingerprint(report)};
}
