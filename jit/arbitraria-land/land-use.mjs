// LND07: alternative land uses, one explicit pool, real candidate geometry.
// Reservations are not installations or executed production. Independent paid
// control can quote its previously qualified productive outcome; A007 cannot.
import {surveyLand,patchDescriptor,inspectGroundFootprint,inspectGroundApproach,parcelOverlap,parcelClearance,parcelPathSamples} from './survey.mjs';
import {proposeSupport} from './support.mjs';
import {runoff,integral} from './hydrology.mjs';
import {recoverUseStudy,compileWorkfaceHost,planUse,observeUse} from './site-use.mjs';
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
import {mechanism,motion} from '../arbitraria-machinery/portable/v1/index.mjs';
const EPS=1e-8,fp=mechanism.fingerprint,req=(x,m)=>{if(!x)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),clone=x=>JSON.parse(JSON.stringify(x)),stable=(a,b)=>a.localeCompare(b,'en');
const rot=(u,v,a)=>[u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a)],at=(p,u,v)=>{const [x,z]=rot(u,v,p.angle);return [p.x+x,p.z+z];};
export const USES=['machine','stockyard','manual-yard'],CONDITIONS=['observed','dry','storm','prepared-storm'],POLICIES=['conserve','work-first'],BUDGETS=['tight','expanded'];
export const RESOURCE_KEYS=['landM2','work','transportJ','crew','cargoPackages','kit','fixture','fibre','powerJ','serviceParts','serviceJ'];
export const ALLOCATION_POLICY=Object.freeze({schema:1,waterLimit:.02,gradeLimit:.25,packageWidth:.40,packageContact:.10,accessRadius:.40,packageCapacity:4,source:'declared temporary-use and planning reserve units; not land valuation, crop yield, building bearing or execution'});
export function budget(name='tight'){
 req(BUDGETS.includes(name),'budget name');let m=name==='expanded'?2:1;
 return {landM2:120*m,work:40*m,transportJ:60*m,crew:2*m,cargoPackages:6*m,kit:m,fixture:1,fibre:12,powerJ:300,serviceParts:2,serviceJ:12};
}
const cost=values=>Object.fromEntries(RESOURCE_KEYS.map(k=>[k,values[k]??0]));
function boxesTouch(a,b){return a.i0-1<=b.i1+1&&a.i1+1>=b.i0-1&&a.j0-1<=b.j1+1&&a.j1+1>=b.j0-1;}
function groupsFor(candidates,frame,commit){
 let g=candidates.map(c=>{let p=patchDescriptor(c,frame,commit);return {ids:[c.id],grid:p.sourceGrid};});
 for(let again=true;again;){again=false;outer:for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)if(boxesTouch(g[i].grid,g[j].grid)){const a=g[i].grid,b=g[j].grid,grid={...a,i0:Math.min(a.i0,b.i0),i1:Math.max(a.i1,b.i1),j0:Math.min(a.j0,b.j0),j1:Math.max(a.j1,b.j1)};const ids=[...g[i].ids,...g[j].ids];g.splice(j,1);g[i]={ids,grid};again=true;break outer;}}
 // The merged grid owns every original whose full grid fits; no influence overlap.
 for(const d of g){d.ids=candidates.filter(c=>{const b=patchDescriptor(c,frame,commit).sourceGrid,a=d.grid;return b.i0>=a.i0&&b.i1<=a.i1&&b.j0>=a.j0&&b.j1<=a.j1}).map(c=>c.id).sort(stable);d.id=fp({grid:d.grid,ids:d.ids});}
 req(g.flatMap(x=>x.ids).length===candidates.length&&new Set(g.flatMap(x=>x.ids)).size===candidates.length,'exclusive water domain IDs');for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)req(!boxesTouch(g[i].grid,g[j].grid),'overlapping water influence');
 return g.sort((a,b)=>stable(a.id,b.id));
}
function groupedWater(frame,groups,forcing,earth){
 const heights=frame.heights.slice();for(const [k,d]of Object.entries(earth.changes))heights[k]+=d;
 const incoming={...frame,heights},depth=frame.depth.slice(),depthChanges={},depthValues={},domains=[],n=frame.size;let rain=0,exported=0,initial=0,stored=0,collarBalance=0;
 for(const group of groups){const b=group.grid;let ocean=b.i0<=0||b.j0<=0||b.i1>=n-1||b.j1>=n-1;for(let j=b.j0;j<=b.j1;j++)for(let i=b.i0;i<=b.i1;i++)ocean||=frame.ocean[j*n+i];
  if(ocean){domains.push({id:group.id,ids:group.ids,status:'blocked:boundary or ocean',grid:b});continue;}
  const res=runoff(frame,incoming,{id:group.id,sourceGrid:b},{boundary:'open',forcing}).snapshots.at(-1),r=res.receipt;for(const [k,v]of Object.entries(r.depthChanges)){req(!Object.hasOwn(depthChanges,k),'duplicate depth owner');depthChanges[k]=v;depthValues[k]=res.frame.depth[k];depth[k]=res.frame.depth[k];}
  initial+=r.initial;stored+=r.stored;rain+=r.rain;exported+=r.exported;collarBalance+=r.collarBalance;domains.push({id:group.id,ids:group.ids,status:'modeled',grid:b,initial:r.initial,stored:r.stored,rain:r.rain,exported:r.exported,balance:r.balance,collarBalance:r.collarBalance,maximumDepth:r.maximumDepth});}
 const balance=initial+rain-exported-stored;req(Math.abs(balance)<1e-6&&Math.abs(collarBalance)<1e-6,'regional nodal/collar mass');const delta=sum(Object.values(depthChanges))*frame.spacing**2;req(Math.abs(delta-rain+exported)<1e-6,'combined water mass');
 const sourceGrid={size:n,spacing:frame.spacing,i0:Math.min(...groups.map(g=>g.grid.i0)),i1:Math.max(...groups.map(g=>g.grid.i1)),j0:Math.min(...groups.map(g=>g.grid.j0)),j1:Math.max(...groups.map(g=>g.grid.j1))};
 const receipt={schema:1,kind:'water',sourceGrid,boundary:'open',forcing,step:120,rain,exported,initial,stored,balance,collarBalance,depthChanges,canonicalChanges:false,commissioned:false,authority:'disjoint local influence domains; exterior sinks not receiving watershed'};
 return {frame:{...incoming,depth},receipt,depthValues,domains};
}
function groundGrades(snapshot,pad){
 let maxGrade=0,footError=0;const n=Math.max(1,Math.ceil(pad.width/.5)),m=Math.max(1,Math.ceil(pad.depth/.5));for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const [x,z]=at(pad,-pad.width/2+pad.width*i/n,-pad.depth/2+pad.depth*j/m),e=snapshot.elevation,h=.25;maxGrade=Math.max(maxGrade,Math.hypot(e(x+h,z)-e(x-h,z),e(x,z+h)-e(x,z-h))/(2*h));}
 // Standing crew has native ACT foot support on the actual surface.
 const points=[at(pad,-pad.width*.2,0),at(pad,pad.width*.2,0)].map(([x,z])=>[x,snapshot.elevation(x,z),z]),route=motion.makeRoute({id:'ground-use:standing',from:'a',to:'b',points});for(let k=0;k<=8;k++){const g=motion.evaluateTerrainMotion({route,cycle:k/8,motion:'idle',elevation:snapshot.elevation}),f=motion.footContactReceipt(g,snapshot.elevation);footError=Math.max(footError,f.left.error,f.right.error);}
 return {maxGrade,footError};
}
function packageSlots(snapshot,pad,count){
 const out=[];for(let k=0;k<count;k++){const [x,z]=at(pad,(k%2-.5)*.6,(Math.floor(k/2)-.5)*.6),heights=[];let wet=0;for(const u of [-.2,.2])for(const v of [-.2,.2]){const [a,b]=rot(u,v,pad.angle);heights.push(snapshot.elevation(x+a,z+b));wet=Math.max(wet,snapshot.waterDepth(x+a,z+b));}out.push({x,z,range:Math.max(...heights)-Math.min(...heights),wet});}return out;
}
function groundChoice(snapshot,c,profile,use,reference,domain,condition,controlPath=null){
 const pad={x:c.pad.x,z:c.pad.z,angle:c.pad.angle,width:Math.min(reference.width,c.pad.width),depth:Math.min(reference.depth,c.pad.depth)},foot=inspectGroundFootprint(snapshot,pad),grade=groundGrades(snapshot,pad),count=use==='stockyard'?Math.min(4,Math.floor(pad.width/.8)*Math.floor(pad.depth/.8)):2,slots=packageSlots(snapshot,pad,count);
 const access=controlPath??c.access.paths[0],last=access.at(-1),end=at(pad,0,pad.depth/2+.22),center=at(pad,0,0),paths=[[...access,end,center]],path=inspectGroundApproach(snapshot,paths);
 const reasons=[...foot.reasons,...path.reasons];if(grade.maxGrade>ALLOCATION_POLICY.gradeLimit)reasons.push('ground grade');if(grade.footError>.01)reasons.push('unsupported standing crew');if(slots.some(x=>x.range>ALLOCATION_POLICY.packageContact||x.wet>ALLOCATION_POLICY.waterLimit))reasons.push('package contact or wetness');if(count<2||pad.width<1.2||pad.depth<1.2)reasons.push('insufficient portable envelope');
 const area=pad.width*pad.depth,work=use==='stockyard'?area*.12+count*.5:area*.20+count*1.25;
 const reserve=cost({landM2:area,work,transportJ:path.length*1.5,crew:1,cargoPackages:count,kit:use==='manual-yard'?1:0});
 return {id:domain+':'+c.id+':'+use,site:c.id,facility:c.facility.id,route:c.route,domain,condition,use,pad,paths,reference:{id:reference.id,role:reference.role,width:reference.width,depth:reference.depth},foot,grade,path,slots,eligible:reasons.length===0,reasons:[...new Set(reasons)],cost:reserve,claim:use==='stockyard'?'temporary dry package laydown reservation, no warehouse or load-bearing construction':'temporary manual handling/sorting reservation, no manufacturing output or building',capacity:count};
}
function machineChoice(snapshot,c,profile,domain,condition){
 const direct=proposeSupport(snapshot,c,profile,'direct','observed'),pier=proposeSupport(snapshot,c,profile,'pier','observed'),g=pier.geometry,[x,z]=at(g.pad,(g.rect.x0+g.rect.x1)/2,(g.rect.z0+g.rect.z1)/2),pad={x,z,angle:g.pad.angle,width:g.rect.x1-g.rect.x0,depth:g.rect.z1-g.rect.z0};
 const reasons=[...new Set([...direct.reasons,...pier.reasons,'no paid actual support receipt'])];
 return {id:domain+':'+c.id+':machine',site:c.id,facility:c.facility.id,route:c.route,domain,condition,use:'machine',pad,paths:[pier.geometry.contact.route.points.map(v=>[v[0],v[2]])],reference:{id:profile.assembly,role:'machine',width:profile.width,depth:profile.depth},eligible:false,reasons,direct:{eligible:direct.eligible,reasons:direct.reasons},pier:{eligible:pier.eligible,reasons:pier.reasons,bill:pier.bill},cost:cost({landM2:g.area,work:pier.bill.work,transportJ:g.ramp.length*1.5,crew:1,fixture:1,fibre:12,powerJ:300,serviceParts:2,serviceJ:12}),claim:'unpaid rigid machine proposal, no actual installation'};
}
function nearestWarehouse(snapshot,c){const all=snapshot.facilities.filter(x=>x.role==='warehouse').sort((a,b)=>Number(b.site===c.facility.site)-Number(a.site===c.facility.site)||Math.hypot(a.x-c.pad.x,a.z-c.pad.z)-Math.hypot(b.x-c.pad.x,b.z-c.pad.z)||stable(a.id,b.id));req(all.length,'actual warehouse precedent');return all[0];}
export function buildLandUseCatalog(world,frame,survey,workReceipt,useReceipt){
 const source=survey.patch.sourceCommit,full=surveyLand(world,frame,source),candidateRecords=full.report.surveys.filter(s=>s.profile.actual).flatMap(s=>s.pareto.map(c=>({...c,profileRecord:s.profile}))),expected=survey.surveys.filter(s=>s.profile.actual).flatMap(s=>s.paretoIds).sort(stable);req(JSON.stringify(candidateRecords.map(c=>c.id).sort(stable))===JSON.stringify(expected),'exact 11 source candidates');const original=full.snapshot,groups=groupsFor(candidateRecords,frame,source),study=recoverUseStudy(world,frame,survey,workReceipt),paidReceipt=study.actual.earth.receipt,earthBase={changes:{},revision:'original',canonicalChanges:false,commissioned:false},earthPaid={changes:paidReceipt.changes,revision:paidReceipt.revision,canonicalChanges:false,commissioned:false};
 const conditions={};
 for(const key of CONDITIONS){
  const earth=key==='prepared-storm'?earthPaid:earthBase,hyd=key==='observed'?{frame,receipt:{schema:1,kind:'water',sourceGrid:{size:frame.size,spacing:frame.spacing,i0:0,i1:frame.size-1,j0:0,j1:frame.size-1},boundary:'open',forcing:'observed',step:0,rain:0,exported:0,initial:0,stored:0,balance:0,collarBalance:0,depthChanges:{},canonicalChanges:false,commissioned:false},depthValues:{},domains:[]}:groupedWater(frame,groups,key==='dry'?'dry':'storm',earth);
  const measured=frozenSnapshot(world,hyd.frame,144),snapshot={...measured,buildings:original.buildings,facilities:original.facilities,obstacles:original.obstacles,road:original.road,plantCount:original.plantCount,farmCount:original.farmCount};
  const options=[];for(const c of candidateRecords){const profile=c.profileRecord,warehouse=nearestWarehouse(original,c);options.push(machineChoice(snapshot,c,profile,'actual',key),groundChoice(snapshot,c,profile,'stockyard',warehouse,'actual',key),groundChoice(snapshot,c,profile,'manual-yard',c.facility,'actual',key));}
  conditions[key]={earth,water:hyd.receipt,depthValues:hyd.depthValues,domains:hyd.domains,options,sunkEarthWork:key==='prepared-storm'?paidReceipt.work.spent:0,authority:'fixed original occupation; derived counterfactual water/terrain only'};
 }
 const h=compileWorkfaceHost(study,'productive'),plan=planUse(h),end=observeUse(plan,70),recorded=useReceipt.rows.find(r=>r.scenario==='productive').states.at(-1);req(end.delivered===recorded.delivered&&end.counts.product===recorded.counts.product&&end.counts.residue===recorded.counts.residue,'qualified output comparator');
 const g=h.proposal.geometry,c=study.cases.control.candidate,profile=study.cases.control.profile,reference=nearestWarehouse(original,candidateRecords.find(x=>x.id===survey.waterFirst.id)),manual=candidateRecords.find(x=>x.id===survey.waterFirst.id).facility,[x,z]=at(g.pad,(g.rect.x0+g.rect.x1)/2,(g.rect.z0+g.rect.z1)/2),fullPad={x,z,angle:g.pad.angle,width:g.rect.x1-g.rect.x0,depth:g.rect.z1-g.rect.z0},ss={...h.order.snapshot,elevation:h.elevation,waterDepth:()=>0},paths=h.route.points.map(v=>[v[0],v[2]]);
 // The paid ramp/deck is an already commissioned control. It is not
 // charged again to any policy. All alternatives compete for the same surface.
 const controlMachine={id:'control:paid:machine',site:'control:paid',facility:'control:paid',route:h.route.id,domain:'control',condition:'paid',use:'machine',pad:fullPad,paths:[paths],reference:{id:h.fixture.assembly.signature,role:'machine',width:h.placement.base.width,depth:h.placement.base.depth},eligible:true,reasons:[],cost:cost({landM2:g.area,work:6,transportJ:plan.transport+plan.outTransport,crew:1,fixture:1,fibre:12,powerJ:h.model.source.capacityJ,serviceParts:h.model.condition.parts,serviceJ:h.model.condition.serviceJ}),claim:'reservation quotes exact qualified paid-workface schedule, not another production execution',result:{feed:12,tiles:end.counts.product+end.delivered,trim:end.counts.residue,delivered:end.delivered,workJ:end.process.power.energy.workJ,serviceJ:end.process.condition.serviceSpentJ,transportJ:end.transport.inboundEnergy+end.transport.outEnergy}};
 const controlC={...c,id:'control:paid',facility:{id:'control:paid'},access:{paths:[paths]}};const controls=[controlMachine,groundChoice(ss,controlC,profile,'stockyard',reference,'control','paid',paths),groundChoice(ss,controlC,profile,'manual-yard',manual,'control','paid',paths)];
 return {schema:1,source,sourceReceiptHash:survey.hash,candidates:candidateRecords,groups,conditions,control:{options:controls,paidWork:h.paid.workSpent,support:h.proposal.hash,recordedRevision:study.recordedRevision,authority:'separate known dry commissioned control; no actual occupation'},policy:ALLOCATION_POLICY,canonicalChanges:false};
}
function spatialConflict(a,b){if(parcelOverlap(a.pad,b.pad,.05))return true;for(const p of a.paths)if(parcelPathSamples(p).some(([x,z])=>parcelClearance(x,z,b.pad)<ALLOCATION_POLICY.accessRadius))return true;for(const p of b.paths)if(parcelPathSamples(p).some(([x,z])=>parcelClearance(x,z,a.pad)<ALLOCATION_POLICY.accessRadius))return true;return false;}
export function allocationSchedule(options,policy){
 req(POLICIES.includes(policy),'allocation policy');const rank={machine:0,'manual-yard':1,stockyard:2},order=options.slice().sort((a,b)=>Number(b.eligible)-Number(a.eligible)||(policy==='work-first'?rank[a.use]-rank[b.use]:a.cost.work-b.cost.work)||a.cost.transportJ-b.cost.transportJ||stable(a.id,b.id));
 return order.map((o,i)=>({id:'request:'+i+':'+o.id,option:o.id}));
}
export function allocate(options,initial,policy,events=allocationSchedule(options,policy),count=events.length){
 req(Number.isInteger(count)&&count>=0&&count<=events.length&&RESOURCE_KEYS.every(k=>Number.isFinite(initial[k])&&initial[k]>=0),'finite budget and prefix');req(new Set(options.map(x=>x.id)).size===options.length&&new Set(options.map(x=>x.domain)).size===1&&options.every(o=>USES.includes(o.use)&&typeof o.eligible==='boolean'&&RESOURCE_KEYS.every(k=>Number.isFinite(o.cost[k])&&o.cost[k]>=0)&&o.pad.width>0&&o.pad.depth>0&&Array.isArray(o.paths)),'same domain unique finite proposals');
 const byId=new Map(options.map(x=>[x.id,x])),remaining={...initial},reserved=[],seen=new Set(),history=[],revisionState=()=>fp({reservations:reserved.map(x=>x.id),remaining});let revision=revisionState();
 for(const e of events.slice(0,count)){let reasons=[],o=byId.get(e.option),before=revision;if(typeof e.id!=='string'||!e.id)reasons.push('invalid event');else if(seen.has(e.id))reasons.push('duplicate event');else seen.add(e.id);if(e.expectedRevision!==undefined&&e.expectedRevision!==revision)reasons.push('stale allocation revision');if(!o)reasons.push('unknown proposal');
  if(o){if(!o.eligible)reasons.push(...o.reasons.map(x=>'admission: '+x));if(reserved.some(r=>r.id===o.id))reasons.push('already reserved');const blockers=reserved.filter(r=>spatialConflict(r,o));reasons.push(...blockers.map(r=>'foregone: '+r.id));for(const k of RESOURCE_KEYS)if(o.cost[k]>remaining[k]+EPS)reasons.push('finite '+k);}
  const accepted=!reasons.length;if(accepted){for(const k of RESOURCE_KEYS)remaining[k]-=o.cost[k];reserved.push(o);revision=revisionState();}history.push({id:e.id,option:e.option,use:o?.use??null,site:o?.site??null,accepted,reasons:[...new Set(reasons)],before,after:revision});
 }
 const spent=Object.fromEntries(RESOURCE_KEYS.map(k=>[k,sum(reserved.map(x=>x.cost[k]))])),balance=Object.fromEntries(RESOURCE_KEYS.map(k=>[k,initial[k]-remaining[k]-spent[k]]));req(RESOURCE_KEYS.every(k=>remaining[k]>=-EPS&&Math.abs(balance[k])<1e-7),'reservation budget imbalance');for(let i=0;i<reserved.length;i++)for(let j=i+1;j<reserved.length;j++)req(!spatialConflict(reserved[i],reserved[j]),'exclusive occupation overlap');
 const counts=Object.fromEntries(USES.map(k=>[k,reserved.filter(o=>o.use===k).length])),capacity=sum(reserved.filter(o=>o.use==='stockyard').map(o=>o.capacity??0)),quoted=reserved.find(o=>o.result)?.result??null;
 return {schema:1,policy,domain:options[0].domain,count,revision,initial,remaining,spent,balance,counts,capacity,quoted,reserved:reserved.map(x=>x.id),history,authority:'proposed reserved capacity only; no new work, possession, crop or canonical installation',canonicalChanges:false};
}
export function deriveFrame(base,condition){
 const heights=base.heights.slice(),depth=base.depth.slice(),ids=Object.keys(condition.depthValues),n=base.size;req(ids.length===Object.keys(condition.water.depthChanges).length,'depth receipt identity');for(const [k,d]of Object.entries(condition.earth.changes)){req(Number.isInteger(+k)&&+k>=0&&+k<heights.length&&Number.isFinite(d),'height receipt');heights[k]+=d;}for(const [k,v]of Object.entries(condition.depthValues)){const i=+k%n,j=Math.floor(+k/n),owners=condition.domains.filter(g=>g.status==='modeled'&&i>=g.grid.i0&&i<=g.grid.i1&&j>=g.grid.j0&&j<=g.grid.j1);req(owners.length===1&&!base.ocean[k]&&Number.isFinite(v)&&v>=0&&Math.abs(v-base.depth[k]-condition.water.depthChanges[k])<1e-9,'depth value/unique domain receipt');depth[k]=v;}return {...base,heights,depth:ids.length?depth:base.depth};
}
