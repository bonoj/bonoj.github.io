// IV001: generic host intent and exact supported grammar. No machine import.
import {composeFamily,families,roles,projectFamily} from '../arbitraria/family-grammar.mjs';
import {fingerprint} from './kernel/identity.mjs';
import {inspectGroundFootprint,inspectGroundApproach,patchDescriptor} from './kernel/survey.mjs';
import {proposeSupport,SUPPORT_POLICY} from './kernel/support.mjs';
import {compileEarthPlan,makeCommands,evaluateEarthwork,scenarioConfig} from './kernel/earthwork-v6.mjs';
import * as motion from '../arbitraria-visual/portable/v2/visual-route-motion.mjs';
const EPS=1e-8,req=(ok,m)=>{if(!ok)throw Error(m)},stable=(a,b)=>a.localeCompare(b,'en'),finite=Number.isFinite,rot=(u,v,a)=>[u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a)],at=(p,u,v)=>{const [x,z]=rot(u,v,p.angle);return [p.x+x,p.z+z];};
export const CONTRACT=Object.freeze({schema:1,basis:'modeled building envelope, declared loads and access; not structural engineering or typed bill',frontTerrace:.90,sideClearance:.30,roadGap:.75,loadPerPermanentPart:3,minimumWalkingWidth:.60,maximumSupportedAccessWidth:SUPPORT_POLICY.rampWidth});
function deny(id,reasons){return {schema:1,status:'rejected',id,reasons,canonicalChanges:false};}
export function compileIntent(intent){
 const bad=[];if(!intent||typeof intent.id!=='string'||!intent.id)bad.push('intent identity required');if(typeof intent?.source!=='string'||!intent.source)bad.push('fabric source required');if(!intent?.need||!roles.includes(intent.need.role)||typeof intent.need.reason!=='string'||!intent.need.reason)bad.push('unsupported or absent functional need');if(!families.includes(intent?.family))bad.push('unsupported family');
 if(!intent?.parameters||!['width','length','height'].every(k=>finite(intent.parameters[k])&&intent.parameters[k]>0))bad.push('invalid fabric parameters');
 if(!finite(intent?.accessWidth)||intent.accessWidth<CONTRACT.minimumWalkingWidth||intent.accessWidth>CONTRACT.maximumSupportedAccessWidth)bad.push('unsupported access width');
 if(!intent?.load||intent.load.basis!=='declared per permanent component'||!finite(intent.load.perPart)||intent.load.perPart<=0)bad.push('explicit modeled load required');
 if(intent?.features?.length)bad.push('unqualified additional affordance: '+intent.features.join(', '));if(bad.length)return deny(intent?.id??null,bad);
 let fabric;try{fabric=composeFamily({id:intent.id+':fabric-proposal',family:intent.family,parameters:intent.parameters,originalRole:intent.need.role});}catch(e){return deny(intent.id,['fabric: '+e.message]);}
 if(fabric.plan.entryWidth+EPS<intent.accessWidth)return deny(intent.id,['entry narrower than requested access']);
 const b=fabric.envelope,cx=(b.min[0]+b.max[0])/2,cz=(b.min[2]+b.max[2])/2,w=fabric.extent[0],d=fabric.extent[2],entryX=-cx,entryZ=fabric.plan.frontZ-cz,rect={x0:-w/2-CONTRACT.sideClearance,x1:w/2+CONTRACT.sideClearance,z0:-d/2-CONTRACT.frontTerrace,z1:d/2+CONTRACT.sideClearance},deckEntry=[entryX,rect.z0],servicePoints=[[entryX,rect.z0+.25],[entryX,-d/2-.20]],anchorLocal=[entryX,rect.z0-CONTRACT.roadGap];
 const request={schema:1,id:intent.id+':land',geometryQualified:true,width:w,depth:d,centerLocal:[cx,cz],supportRect:rect,load:fabric.parts.length*intent.load.perPart,loadAuthority:'declared modeled load per permanent component; no calibrated mass/strength',access:{deckEntry,servicePoints,anchorLocal,door:[entryX,entryZ],entryWidth:fabric.plan.entryWidth,requiredWidth:intent.accessWidth},fabricFingerprint:fingerprint({family:fabric.family,originalRole:fabric.originalRole,parameters:fabric.parameters,envelope:fabric.envelope,parts:fabric.parts}),source:intent.source,authority:CONTRACT.basis};
 const signature=fingerprint({intent,request});return {schema:1,status:'qualified-proposal',id:intent.id,signature,intent,fabric,request:{...request,signature},materialBill:{status:'unresolved typed component recipes',parts:fabric.parts.map(p=>({id:p.id,phase:p.phase,kind:p.kind,envelope:p.envelope}))},canonicalChanges:false};
}
export function makeCandidate(snapshot,proposal,{routeId,cycle,side,landRef}){
 req(proposal.status==='qualified-proposal','qualified fabric intent required');req(landRef&&typeof landRef.source==='string'&&landRef.source&&Number.isSafeInteger(landRef.tick)&&landRef.tick>=0,'explicit land source and tick');req(Number.isFinite(cycle)&&cycle>=0&&cycle<=1&&[-1,1].includes(side),'route anchor');
 const r=snapshot.routes.find(x=>x.id===routeId);req(r,'actual or declared route ID');const station=motion.evaluateTerrainMotion({route:r,cycle,motion:'idle',elevation:snapshot.elevation}),request=proposal.request,angle=station.heading+side*Math.PI/2+Math.PI,[dx,dz]=rot(...request.access.anchorLocal,angle),pad={x:station.root[0]-dx,z:station.root[2]-dz,angle,width:request.width,depth:request.depth},paths=[[[station.root[0],station.root[2]],at(pad,...request.access.deckEntry),...request.access.servicePoints.map(v=>at(pad,...v))]];
 const id=proposal.id+':'+routeId+':'+cycle.toFixed(8)+':'+side;return {schema:1,id,profile:request.id,route:r.id,cycle,side,anchor:station.root,pad,access:{side,paths},intent:proposal.signature,source:landRef.source,tick:landRef.tick};
}
const frameRevision=frame=>fingerprint({heights:frame.heights,depth:frame.depth,ocean:frame.ocean,cover:frame.cover});
export function inspectCandidate(snapshot,proposal,c,conditions,frame=null){
 req(c.intent===proposal.signature&&c.profile===proposal.request.id,'stale candidate intent');
 const p=proposal.request,footprint=inspectGroundFootprint(snapshot,c.pad,{waterLimit:SUPPORT_POLICY.waterLimit,reliefLimit:.55,directLimit:SUPPORT_POLICY.directTolerance*2}),approach=inspectGroundApproach(snapshot,c.access.paths,{waterLimit:SUPPORT_POLICY.waterLimit,gradeLimit:SUPPORT_POLICY.maxAccessGrade});
 const direct=proposeSupport(snapshot,c,p,'direct',conditions),pier=proposeSupport(snapshot,c,p,'pier',conditions),hard=[...new Set([...footprint.reasons.filter(r=>['bounds','building','plant','cultivation','extraction','route'].includes(r)),...approach.reasons.filter(r=>r==='access bounds'||r==='occupied access')])],verdict=hard.length?'hard-blocked':direct.eligible?'direct-proposal':pier.eligible?'raised-proposal':'blocked';
 const fr=frame?frameRevision(frame):null,revision=fingerprint({source:c.source,tick:c.tick,fabricSource:proposal.intent.source,proposal:proposal.signature,candidate:c.id,pad:c.pad,footprint,approach,direct:direct.hash,pier:pier.hash,frame:fr});
 return {schema:1,id:c.id,source:c.source,tick:c.tick,fabricSource:proposal.intent.source,request:proposal.signature,revision,frameRevision:fr,verdict,hard,footprint,approach,direct,pier,admitted:false,paid:false,commissioned:false,canonicalChanges:false};
}
export function snapshotWithFrame(original,frame){
 const n=frame.size,s=frame.spacing,half=(n-1)*s/2,depth=frame.depth.map((v,i)=>frame.ocean[i]?Math.max(0,-frame.heights[i]):v),sample=(values,x,z)=>{const u=Math.max(0,Math.min(n-1,(x+half)/s)),v=Math.max(0,Math.min(n-1,(z+half)/s)),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),p=u-i,q=v-j,k=j*n+i;return values[k]*(1-p)*(1-q)+values[k+1]*p*(1-q)+values[k+n]*(1-p)*q+values[k+n+1]*p*q;},elevation=(x,z)=>sample(frame.heights,x,z),waterDepth=(x,z)=>Math.abs(x)>half||Math.abs(z)>half?0:sample(depth,x,z),routes=original.routes.map(r=>motion.makeRoute({id:r.id,from:r.from,to:r.to,points:r.points.map(([x,_,z])=>[x,elevation(x,z),z])}));
 return {...original,half,elevation,waterDepth,routes};
}
export function proposeEarthPreparation(snapshot,frame,proposal,c,assessment,{config,conditions,sourceCommit=c.source,expectedRevision=assessment.revision}){
 if(sourceCommit!==c.source||expectedRevision!==assessment.revision||assessment.request!==proposal.signature||assessment.id!==c.id||assessment.frameRevision!==frameRevision(frame)||inspectCandidate(snapshot,proposal,c,conditions,frame).revision!==assessment.revision)return deny(c.id,['stale site assessment']);
 if(assessment.hard.length)return deny(c.id,assessment.hard.map(x=>'protected: '+x));
 const patch=patchDescriptor(c,frame,sourceCommit,c.tick),plan=compileEarthPlan(frame,snapshot,c,proposal.request,proposal.request.supportRect,patch,'balanced',{protectedFixed:true}),commands=makeCommands(plan),result=evaluateEarthwork(plan,frame,{config,commands}),derived=snapshotWithFrame(snapshot,result.frame),next=inspectCandidate(derived,proposal,c,conditions,result.frame);
 return {schema:1,status:'preparation-proposal',candidate:c.id,plan:plan.signature,patch,receipt:result.receipt,assessmentBefore:assessment.revision,assessmentAfter:next.revision,after:{direct:next.direct.reasons,pier:next.pier.reasons,verdict:next.verdict,relief:next.footprint.relief},before:{direct:assessment.direct.reasons,pier:assessment.pier.reasons,verdict:assessment.verdict,relief:assessment.footprint.relief},frame:result.frame,installed:false,paid:false,canonicalChanges:false};
}
export function fabricAtSite(proposal,c,level){
 return composeFamily({id:proposal.fabric.id,fabricId:proposal.fabric.fabricId,family:proposal.fabric.family,parameters:proposal.fabric.parameters,originalRole:proposal.fabric.originalRole,angle:c.pad.angle,x:c.pad.x,z:c.pad.z,base:level,size:proposal.fabric.extent});
}
export const observedConditions=snapshot=>({scenario:'observed',actual:true,capacity:null,budget:null,authority:'actual A007 sampled water; substrate unknown; no construction authority',waterAt:snapshot.waterDepth});
export const declaredConditions=snapshot=>({scenario:'declared-control',actual:false,capacity:200,budget:{footings:1000,beamM:1000,deckM2:1000,postM:1000,blocks:1000,work:1000},authority:'independently declared dry/adequate modeled substrate and finite budget; not actual land',waterAt:snapshot.waterDepth});
export function knownSlopedControl(){
 const n=25,s=4,half=(n-1)*s/2,elevation=(x,z)=>.037*x+.012*z,heights=Array.from({length:n*n},(_,k)=>elevation(k%n*s-half,Math.floor(k/n)*s-half)),frame={size:n,spacing:s,heights,depth:Array(n*n).fill(0),ocean:Array(n*n).fill(false),cover:Array.from({length:n*n},()=>[0,0,0,0,0])},route=motion.makeRoute({id:'control:approach',from:'west',to:'east',points:[[-12,elevation(-12,8),8],[0,elevation(0,8),8],[12,elevation(12,8),8]]}),snapshot={half,elevation,waterDepth:()=>0,buildings:[],obstacles:[],road:[],routes:[route],facilities:[],authority:'existing LND02 declared slope, independent comparator'};
 return {snapshot,frame,source:'declared-LND02-slope'};
}
