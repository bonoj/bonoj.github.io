// LND03: conserved native-grid earthwork. A nodal edit uses its bilinear basis,
// not an invented fine-resolution measurement. Soil m³ equivalent, illustrative work.
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
import {mechanism} from '../arbitraria-machinery/portable/v1/index.mjs';
import {recoverStudy,proposeSupport} from './support.mjs';
import {patchDescriptor} from './survey.mjs';
const EPS=1e-8,req=(v,m)=>{if(!v)throw Error(m)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),clone=x=>JSON.parse(JSON.stringify(x)),norm=(a,b)=>Math.hypot(a,b),rot=(u,v,a)=>[u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a)],local=(p,x,z)=>{const a=p.angle??0,dx=x-p.x,dz=z-p.z;return [dx*Math.cos(a)-dz*Math.sin(a),dx*Math.sin(a)+dz*Math.cos(a)];},at=(p,u,v)=>{const [x,z]=rot(u,v,p.angle);return [p.x+x,p.z+z];};
export const EARTH_POLICY=Object.freeze({schema:1,unit:'bank soil equivalent m³; no calibrated physical mass',transitionCells:1,maxNewGrade:.35,dryWorkWaterLimit:.02,hypotheticalWetWorkLimit:.08,cutWork:1.4,fillWork:1.1,importWork:.35,exportWork:.30,soilType:'bulk-soil-equivalent'});
export const TARGETS=['balanced','route-datum'];
export const SCENARIOS=['observed','permitted','limited','no-import'];
function rectHit(a,b,margin=.05){const axes=[rot(1,0,a.angle??0),rot(0,1,a.angle??0),rot(1,0,b.angle??0),rot(0,1,b.angle??0)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],rad=(r,x)=>Math.abs(dot(rot(1,0,r.angle??0),x))*r.width/2+Math.abs(dot(rot(0,1,r.angle??0),x))*r.depth/2;return axes.every(x=>Math.abs(dot([a.x-b.x,a.z-b.z],x))<rad(a,x)+rad(b,x)+margin);}
function clearance(x,z,b){const [u,v]=local(b,x,z);return norm(Math.max(0,Math.abs(u)-b.width/2),Math.max(0,Math.abs(v)-b.depth/2));}
function frameHeight(frame,x,z,values=frame.heights){const n=frame.size,s=frame.spacing,half=(n-1)*s/2,u=clamp((x+half)/s,0,n-1),v=clamp((z+half)/s,0,n-1),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),a=u-i,b=v-j,k=j*n+i;return values[k]*(1-a)*(1-b)+values[k+1]*a*(1-b)+values[k+n]*(1-a)*b+values[k+n+1]*a*b;}
function influence(snap,frame,i,j){const n=frame.size,s=frame.spacing,half=(n-1)*s/2,x=i*s-half,z=j*s-half,box={x,z,width:2*s,depth:2*s,angle:0},reasons=[],collisions={buildings:[],plants:[],cultivation:0,extraction:0,road:0};let maxWater=0,ocean=false;
 for(const b of snap.buildings)if(rectHit(box,b))collisions.buildings.push(b.id);
 for(const o of snap.obstacles)if(clearance(o.x,o.z,box)<o.r){if(o.kind==='plant')collisions.plants.push(o.cell);else if(o.kind==='cultivation')collisions.cultivation++;else if(o.kind==='extraction')collisions.extraction++;}
 for(const o of snap.road)if(clearance(o.x,o.z,box)<o.r)collisions.road++;
 // A bilinear cell is a convex combination of its four nodes, so the nine source
 // nodes cover the entire isolated basis support; no fine measurement implied.
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const k=(j+dz)*n+i+dx;if(frame.ocean[k])ocean=true;maxWater=Math.max(maxWater,frame.depth[k]??0);}
 if(collisions.buildings.length)reasons.push('building influence');if(collisions.plants.length)reasons.push('plant influence');if(collisions.cultivation)reasons.push('cultivation influence');if(collisions.extraction)reasons.push('extraction influence');if(collisions.road)reasons.push('road influence');if(ocean)reasons.push('ocean influence');
 return {box,maxWater,reasons,collisions};
}
function deltaStats(nodes,field){return {cut:nodes.reduce((a,x)=>a+Math.max(0,-x[field])*x.area,0),fill:nodes.reduce((a,x)=>a+Math.max(0,x[field])*x.area,0)};}
function weightFor(p,r,x,z,transition){const [u,v]=local(p,x,z),d=norm(Math.max(r.x0-u,0,u-r.x1),Math.max(r.z0-v,0,v-r.z1));return Math.max(0,1-d/transition);}
export function compileEarthPlan(frame,snap,candidate,profile,rect,patch,target){
 req(TARGETS.includes(target),'target');const n=frame.size,s=frame.spacing,half=(n-1)*s/2,b=patch.sourceGrid;req(b.size===n&&b.spacing===s&&b.i0>0&&b.j0>0&&b.i1<n-1&&b.j1<n-1,'bounded interior patch');
 const nodes=[];for(let j=b.j0+1;j<b.j1;j++)for(let i=b.i0+1;i<b.i1;i++){const x=i*s-half,z=j*s-half,w=weightFor(candidate.pad,rect,x,z,s*EARTH_POLICY.transitionCells);if(w<=EPS)continue;const basis=influence(snap,frame,i,j),idx=j*n+i;nodes.push({id:'node:'+i+':'+j,index:idx,i,j,x,z,weight:w,base:frame.heights[idx],area:s*s,basis});}
 req(nodes.length>0,'empty plan');const clear=nodes.filter(x=>!x.basis.reasons.length),pool=clear.length?clear:nodes;
 const balanced=pool.reduce((a,x)=>a+x.weight*x.base,0)/pool.reduce((a,x)=>a+x.weight,0),routeDatum=snap.elevation(candidate.anchor[0],candidate.anchor[2]),plane=target==='balanced'?balanced:routeDatum;
 for(const v of nodes){v.target=v.base+v.weight*(plane-v.base);v.delta=v.target-v.base;v.volume=Math.abs(v.delta)*v.area;v.kind=v.delta>=0?'fill':'cut';}
 const all=deltaStats(nodes,'delta'),eligible=deltaStats(clear,'delta'),source={size:n,spacing:s,half,patch:patch.id,sourceCommit:patch.sourceCommit,sourceFrameHash:mechanism.fingerprint({heights:frame.heights,depth:frame.depth,ocean:frame.ocean,cover:frame.cover})};
 const data={schema:1,id:patch.id+':'+target,source,candidate:candidate.id,target,plane,balanced,routeDatum,pad:candidate.pad,rect,patch,nodes,planned:all,clearPlanned:eligible,unrestrictedNodes:nodes.length,hardClearNodes:clear.length,balanceTargetPool:clear.length?'hard-clear nodal basis supports':'all nodes (no hard-clear basis; study only)',policy:EARTH_POLICY,authority:'bounded proposal; original A007 unchanged; no canonical ownership'};
 return {...data,signature:mechanism.fingerprint(data)};
}
export function recoverEarthStudy(world,frame,receipt,site='support'){
 req(['support','dryer'].includes(site),'study site');const study=recoverStudy(world,frame,receipt),c=study.candidates[site],profile=study.profile(c),sup=proposeSupport(study.snapshot,c,profile,'pier','observed'),patch=site==='support'?study.patch:patchDescriptor(c,frame,receipt.patch.sourceCommit);
 return {site,snapshot:study.snapshot,candidate:c,profile,rect:sup.geometry.rect,patch,source:study.source,frame,world,supportReference:{level:sup.geometry.level,area:sup.geometry.area,ramp:sup.geometry.ramp.length,reasons:sup.reasons}};
}
export function scenarioConfig(name){
 req(SCENARIOS.includes(name)||name==='control','scenario');
 if(name==='observed')return {name,permission:false,soilKnown:false,wetLimit:EARTH_POLICY.dryWorkWaterLimit,work:0,workGrantLimit:0,importLimit:0,exportLimit:0};
 return {name,permission:true,soilKnown:true,wetLimit:name==='control'?EARTH_POLICY.dryWorkWaterLimit:EARTH_POLICY.hypotheticalWetWorkLimit,work:name==='limited'?12:180,workGrantLimit:name==='limited'?180:0,importLimit:name==='no-import'?0:35,exportLimit:35};
}
const volumeLimit=(n)=>Number.isFinite(n)&&n>=0&&n<=1e6;
function checkConfig(c){req(typeof c.permission==='boolean'&&typeof c.soilKnown==='boolean'&&['wetLimit','work','workGrantLimit','importLimit','exportLimit'].every(k=>volumeLimit(c[k])),'finite declared configuration');}
export function makeCommands(plan,{imports=true,exports=true}={}){
 const cut=plan.nodes.filter(x=>x.delta<-EPS).sort((a,b)=>a.index-b.index),fill=plan.nodes.filter(x=>x.delta>EPS).sort((a,b)=>a.index-b.index),events=[],push=(kind,volume,node=null)=>events.push({id:'op:'+String(events.length).padStart(3,'0'),plan:plan.signature,kind,volume,node,type:EARTH_POLICY.soilType});
 cut.forEach(x=>push('cut',x.volume,x.id));
 // Explicit outside stock only if the geometric hard-clear plan needs it.
 const deficit=Math.max(0,plan.clearPlanned.fill-plan.clearPlanned.cut),surplus=Math.max(0,plan.clearPlanned.cut-plan.clearPlanned.fill);
 if(imports&&deficit>EPS)push('import',deficit);
 fill.forEach(x=>push('fill',x.volume,x.id));
 if(exports&&surplus>EPS)push('export',surplus);
 return events;
}
export function resumeCommands(plan,frame,receipt,{imports=true,exports=true}={}){
 req(receipt.plan===plan.signature,'resume plan');const rem=plan.nodes.filter(x=>!x.basis.reasons.length).map(x=>({...x,delta:x.target-(frame.heights[x.index]+(receipt.changes[x.index]??0))})),stats=deltaStats(rem,'delta'),events=[],push=(kind,volume,node=null)=>events.push({id:'resume:'+receipt.revision+':'+events.length,plan:plan.signature,kind,volume,node,type:EARTH_POLICY.soilType});
 for(const x of rem.filter(x=>x.delta<-EPS).sort((a,b)=>a.index-b.index))push('cut',-x.delta*x.area,x.id);
 const deficit=Math.max(0,stats.fill-stats.cut-receipt.bankVolume),surplus=Math.max(0,receipt.bankVolume+stats.cut-stats.fill);
 if(imports&&deficit>EPS)push('import',deficit);for(const x of rem.filter(x=>x.delta>EPS).sort((a,b)=>a.index-b.index))push('fill',x.delta*x.area,x.id);if(exports&&surplus>EPS)push('export',surplus);return events;
}
function gradeBounds(plan,frame,state,node){
 const s=frame.spacing,n=frame.size,k=node.index,old=frame.heights[k];let lo=-Infinity,hi=Infinity;
 for(const [di,dj] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){const m=k+di+dj*n,dist=s*norm(di,dj),base=Math.abs(old-frame.heights[m]),max=Math.max(dist*EARTH_POLICY.maxNewGrade,base),h=state.heights[m];lo=Math.max(lo,h-max);hi=Math.min(hi,h+max);}
 return {lo,hi};
}
function bankVolume(lots){return lots.reduce((t,l)=>t+l.remaining,0);}
function take(state,volume){let remain=volume,out=[];for(const l of state.bank){if(remain<=EPS)break;const v=Math.min(remain,l.remaining);if(v<=EPS)continue;l.remaining-=v;remain-=v;out.push({lot:l.id,origin:l.origin,volume:v,type:l.type});}req(remain<1e-7,'bank withdrawal mismatch');return out;}
function revision(plan,state){return mechanism.fingerprint({plan:plan.signature,changes:state.changes,bank:state.bank,work:state.work,cut:state.cut,fill:state.fill,imported:state.imported,exported:state.exported,granted:state.granted});}
function initial(plan,frame,config){checkConfig(config);req(plan.source.sourceFrameHash===mechanism.fingerprint({heights:frame.heights,depth:frame.depth,ocean:frame.ocean,cover:frame.cover}),'source frame revision');const s={schema:1,plan:plan.signature,heights:frame.heights.slice(),changes:{},bank:[],cut:0,fill:0,imported:0,exported:0,work:config.work,spent:0,granted:0,events:[],seen:new Set()};s.revision=revision(plan,s);return s;}
function apply(plan,frame,state,config,event){
 const before=state.revision,bankBefore=bankVolume(state.bank),workBefore=state.work,reasons=[];let accepted=0,work=0,lot=null,allocations=[],node=null,from=null,to=null,origin=null,destination=null;
 if(!event||typeof event.id!=='string'||event.id.length===0)reasons.push('invalid event ID');
 else if(state.seen.has(event.id))reasons.push('duplicate event ID');
 if(!reasons.length)state.seen.add(event.id);
 if(event?.plan!==plan.signature)reasons.push('wrong plan');
 if(event?.expectedRevision!==undefined&&event.expectedRevision!==before)reasons.push('stale revision');
 const kind=event?.kind,v=event?.volume; if(!['cut','fill','import','export','grant-work'].includes(kind)||!volumeLimit(v)||v<=EPS)reasons.push('invalid operation');
 if(kind!=='grant-work'&&event?.type!==EARTH_POLICY.soilType)reasons.push('wrong soil type');
 if(!config.permission)reasons.push('no work permission');if(!config.soilKnown&&kind!=='grant-work')reasons.push('unknown substrate');
 const costs={cut:EARTH_POLICY.cutWork,fill:EARTH_POLICY.fillWork,import:EARTH_POLICY.importWork,export:EARTH_POLICY.exportWork};
 if(kind==='cut'||kind==='fill'){
  node=plan.nodes.find(x=>x.id===event.node);if(!node)reasons.push('node outside plan');
  if(node){reasons.push(...node.basis.reasons);if(node.basis.maxWater>config.wetLimit)reasons.push('wet influence');const k=node.index,cur=state.heights[k],delta=node.target-cur,direction=kind==='cut'?-1:1;from=cur;if(delta*direction<=EPS)reasons.push('target direction or completed');
   if(!reasons.length){const bounds=gradeBounds(plan,frame,state,node),slopeVol=Math.max(0,(direction>0?bounds.hi-cur:cur-bounds.lo)*node.area),targetVol=Math.max(0,Math.abs(delta)*node.area),bankCap=kind==='fill'?bankBefore:Infinity,workCap=state.work/costs[kind];accepted=Math.min(v,targetVol,slopeVol,bankCap,workCap);
    if(accepted<EPS){accepted=0;if(slopeVol<=EPS)reasons.push('grade limit');if(bankCap<=EPS)reasons.push('insufficient bank');if(workCap<=EPS)reasons.push('insufficient work');}
    else{if(accepted<v-EPS){if(targetVol<=accepted+EPS)reasons.push('target reached');if(slopeVol<=accepted+EPS)reasons.push('grade limit');if(bankCap<=accepted+EPS)reasons.push('insufficient bank');if(workCap<=accepted+EPS)reasons.push('insufficient work');}
     to=cur+direction*accepted/node.area;state.heights[k]=to;const change=to-frame.heights[k];if(Math.abs(change)>1e-12)state.changes[k]=change;else delete state.changes[k];
     if(kind==='cut'){state.cut+=accepted;lot={id:'cut:'+event.id,origin:{kind:'native-node',node:node.id,source:plan.source.sourceCommit,priorRevision:before},type:EARTH_POLICY.soilType,initial:accepted,remaining:accepted};state.bank.push(lot);origin=node.id;destination=lot.id;}
     else{allocations=take(state,accepted);state.fill+=accepted;origin=allocations.map(x=>x.lot);destination=node.id;}
    }
   }
  }
 }else if(kind==='import'||kind==='export'){
  if(!reasons.length){const capacity=kind==='import'?config.importLimit-state.imported:config.exportLimit-state.exported,available=kind==='export'?bankBefore:Infinity,workCap=state.work/costs[kind];accepted=Math.max(0,Math.min(v,capacity,available,workCap));
   if(accepted<v-EPS){if(capacity<=accepted+EPS)reasons.push(kind+' limit');if(available<=accepted+EPS)reasons.push('insufficient bank');if(workCap<=accepted+EPS)reasons.push('insufficient work');}
   if(accepted>EPS){if(kind==='import'){state.imported+=accepted;lot={id:'import:'+event.id,origin:{kind:'declared external bank',scenario:config.name},type:EARTH_POLICY.soilType,initial:accepted,remaining:accepted};state.bank.push(lot);origin='declared external bank';destination=lot.id;}else{allocations=take(state,accepted);state.exported+=accepted;origin=allocations.map(x=>x.lot);destination='declared external spoil receiver';}}else accepted=0;
  }
 }else if(kind==='grant-work'&&!reasons.length){accepted=Math.max(0,Math.min(v,config.workGrantLimit-state.granted));if(accepted<v-EPS)reasons.push('work grant limit');if(accepted>EPS){state.granted+=accepted;state.work+=accepted;origin='declared finite work reserve';destination='work budget';}}
 if(kind!=='grant-work'&&accepted>0){work=accepted*costs[kind];state.work=Math.max(0,state.work-work);state.spent+=work;}
 if(accepted>0)state.revision=revision(plan,state);
 const receipt={id:event?.id??null,kind,requested:v??null,accepted,unit:kind==='grant-work'?'work units':'soil m³ equivalent',status:accepted<=EPS?'rejected':accepted<v-EPS?'partial':'accepted',reasons:[...new Set(reasons)],node:node?.id??null,from,to,origin,destination,lot:lot?{...lot}:null,allocations,work,before,after:state.revision,bankBefore,bankAfter:bankVolume(state.bank),workBefore,workAfter:state.work};state.events.push(receipt);return receipt;
}
function integrate(plan,frame,heights){
 const n=frame.size,area=frame.spacing*frame.spacing,b=plan.patch.sourceGrid;let delta=0;
 for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++){const k=j*n+i;delta+=area/4*[k,k+1,k+n,k+n+1].reduce((a,m)=>a+heights[m]-frame.heights[m],0);}
 return delta;
}
function summarize(plan,frame,s,config){
 const stock=bankVolume(s.bank),bankBalance=s.cut+s.imported-s.fill-s.exported-stock,net=integrate(plan,frame,s.heights),volumeBalance=net-(s.fill-s.cut),workBalance=config.work+s.granted-s.spent-s.work,ids=new Set(s.bank.map(x=>x.id));
 req(Math.abs(bankBalance)<1e-7&&Math.abs(volumeBalance)<1e-7&&Math.abs(workBalance)<1e-7&&ids.size===s.bank.length,'earthwork ledger conservation');
 const b=plan.patch.sourceGrid,n=frame.size,allowed=new Set(plan.nodes.map(x=>x.index)),changed=Object.keys(s.changes).map(Number);for(const k of changed){const i=k%n,j=Math.floor(k/n);req(allowed.has(k)&&i>b.i0&&i<b.i1&&j>b.j0&&j<b.j1,'outside patch/border mutation');const node=plan.nodes.find(x=>x.index===k);req(!node.basis.reasons.length,'protected influence changed');}
 const rem=plan.nodes.map(x=>({id:x.id,delta:x.target-s.heights[x.index],area:x.area})),remaining=deltaStats(rem,'delta');
 const result={schema:1,plan:plan.signature,scenario:config.name,revision:s.revision,changes:s.changes,bank:s.bank,bankVolume:stock,cut:s.cut,fill:s.fill,imported:s.imported,exported:s.exported,netVolume:net,bankBalance,volumeBalance,work:{initial:config.work,granted:s.granted,spent:s.spent,remaining:s.work,balance:workBalance},remaining,events:s.events,changedNodes:changed.length,unchangedBoundary:true,waterDepthUnchanged:true,canonicalChanges:false,commissioned:false};
 return {...result,hash:mechanism.fingerprint(result)};
}
export function evaluateEarthwork(plan,frame,{config=scenarioConfig('observed'),commands=makeCommands(plan),count=commands.length}={}){
 req(Number.isInteger(count)&&count>=0&&count<=commands.length,'operation prefix');const state=initial(plan,frame,config);for(let i=0;i<count;i++)apply(plan,frame,state,config,commands[i]);const receipt=summarize(plan,frame,state,config);
 const derivedFrame={...frame,heights:state.heights};return {receipt,frame:derivedFrame};
}
function samplesOnRect(frame,pad,r){const out=[],nx=Math.ceil((r.x1-r.x0)/.4),nz=Math.ceil((r.z1-r.z0)/.4);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const [x,z]=at(pad,r.x0+(r.x1-r.x0)*i/nx,r.z0+(r.z1-r.z0)*j/nz);out.push(frameHeight(frame,x,z));}return {low:Math.min(...out),high:Math.max(...out),relief:Math.max(...out)-Math.min(...out),samples:out.length};}
export function siteOutcome(study,derived,receipt){
 const original=samplesOnRect(study.frame,study.candidate.pad,study.rect),after=samplesOnRect(derived,study.candidate.pad,study.rect),datum=frameHeight(derived,study.candidate.anchor[0],study.candidate.anchor[2]);
 const storage=(f)=>{const n=f.size,a=f.spacing*f.spacing,b=study.patch.sourceGrid;let v=0;for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++){const k=j*n+i;v+=a/4*[k,k+1,k+n,k+n+1].reduce((t,m)=>t+f.depth[m],0);}return v;};
 const support=study.world?(()=>{const snap=frozenSnapshot(study.world,derived,144),a=proposeSupport(snap,study.candidate,study.profile,'direct','observed');return {directEligible:a.eligible,reasons:a.reasons,naturalRelief:a.geometry.natural.relief,accessGrade:a.geometry.ramp.grade,authority:'actual sampled water and unknown substrate, derived geometry only'};})():null;
 return {original,after,datum,support,waterStorage:{original:storage(study.frame),after:storage(derived),balance:storage(derived)-storage(study.frame),authority:'unchanged stored depth integral; no hydrologic redistribution'},reliefDelta:after.relief-original.relief,referenceRise:after.high-datum,originalReferenceRise:original.high-frameHeight(study.frame,study.candidate.anchor[0],study.candidate.anchor[2]),waterDepthUnchanged:derived.depth===study.frame.depth,changedNodes:receipt.changedNodes,authority:'interpolated ground only; no support/admission or hydrological equilibration'};
}
export function independentEarthControl(){
 const n=15,s=4,half=(n-1)*s/2,heights=Array.from({length:n*n},(_,k)=>{const x=k%n*s-half,z=Math.floor(k/n)*s-half;return .075*x-.04*z+.3*Math.cos(x*.23)*Math.cos(z*.19);}),frame={size:n,spacing:s,heights,depth:Array(n*n).fill(0),ocean:Array(n*n).fill(false),cover:Array.from({length:n*n},()=>[0,0,0,0,0])},snap={buildings:[],obstacles:[],road:[],half,elevation:(x,z)=>frameHeight(frame,x,z),waterDepth:()=>0},candidate={id:'independent:cut-fill',pad:{x:0,z:0,angle:0,width:10.88,depth:6.4},anchor:[0,0,10]},rect={x0:-6,x1:6,z0:-4.5,z1:4.5},patch={id:'independent-grid',sourceCommit:'declared-control',sourceGrid:{size:n,spacing:s,i0:2,i1:12,j0:2,j1:12}};
 return {frame,snap,candidate,rect,patch,profile:{id:'reduction'}};
}
