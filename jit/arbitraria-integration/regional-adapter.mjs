// A007-specific read-only recovery. Generic core never reads world histories.
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
import {roleDemand} from './donors/functional-roles.mjs';
import {compileIntent,makeCandidate,inspectCandidate,observedConditions,declaredConditions,knownSlopedControl,proposeEarthPreparation} from './construction-intent.mjs';
import {scenarioConfig} from './kernel/earthwork.mjs';
import {fingerprint} from './kernel/identity.mjs';
const stable=(a,b)=>a.localeCompare(b,'en'),req=(v,m)=>{if(!v)throw Error(m)};
export function sourceIntents(world,snapshot,source){
 const candidates=world.buildings.filter(b=>b.grammar==='grounded-v1'&&b.commissioned!=null&&b.commissioned<=144&&(b.abandonedTick==null||b.abandonedTick>144));
 const intents=[];
 // These two explicit shortage controls exercise the original civic rule.
 // They are not fabricated evidence of current canonical need.
 const demands=[
  {population:16,food:24,materials:100,materialFlow:0,counts:{home:0,warehouse:0,workshop:0},suggested:'home'},
  {population:16,food:40,materials:600,materialFlow:0,counts:{home:2,warehouse:0,workshop:0},suggested:'warehouse'}
 ];
 for(const d of demands){const need=roleDemand(d),role=need.role,p=candidates.filter(b=>b.originalRole===role||b.originalRole==null&&b.role===role).sort((a,b)=>Number(b.site==='site:11300')-Number(a.site==='site:11300')||Number(b.family==='woodland')-Number(a.family==='woodland')||stable(a.id,b.id))[0];req(p&&p.parameters,'actual qualified '+role+' precedent');
  const intent={id:'iv1:'+role,source,need:{role,reason:need.reason,authority:'declared shortage control passed to existing regional roleDemand, not measured canonical demand',inputs:d},family:p.family,parameters:p.parameters,precedent:{id:p.id,site:p.site,family:p.family,originalRole:p.originalRole??p.role,size:p.size},accessWidth:role==='home'?.65:.9,load:{basis:'declared per permanent component',perPart:3},features:[]},proposal=compileIntent(intent);req(proposal.status==='qualified-proposal','qualified '+role+' fabric intent');intents.push(proposal);
 }
 return intents;
}
export function actualAnchors(survey){
 const result=new Map();for(const s of survey.surveys.filter(s=>s.profile.actual))for(const id of s.paretoIds){const m=id.match(/:(\d+)\/(\d+):(left|right)$/);req(m,'source route cycle');const routeId=id.slice(id.indexOf(':')+1,m.index),cycle=Number(m[1])/Number(m[2]),side=m[3]==='left'?-1:1,key=routeId+':'+m[1]+'/'+m[2]+':'+side;if(!result.has(key))result.set(key,{routeId,cycle,side,precedent:id});}
 return [...result.values()].sort((a,b)=>stable(a.precedent,b.precedent));
}
const shortSupport=q=>({hash:q.hash,id:q.id,method:q.method,eligible:q.eligible,reasons:q.reasons,authority:q.authority,substrateCapacity:q.substrateCapacity,geometry:{pad:q.geometry.pad,rect:q.geometry.rect,level:q.geometry.level,natural:q.geometry.natural,area:q.geometry.area,occupancy:q.geometry.occupancy,ramp:{start:q.geometry.ramp.start,end:q.geometry.ramp.end,width:q.geometry.ramp.width,length:q.geometry.ramp.length,grade:q.geometry.ramp.grade,reasons:q.geometry.ramp.reasons},contact:{maxError:q.geometry.contact.maxError,maxPenetration:q.geometry.contact.maxPenetration,unsupported:q.geometry.contact.unsupported,front:q.geometry.contact.front,rear:q.geometry.contact.rear,route:q.geometry.contact.route},grid:q.geometry.grid?{feet:q.geometry.grid.feet.length,beams:q.geometry.grid.beams.length,loadBalance:q.geometry.grid.loadBalance,maxSpan:q.geometry.grid.maxSpan}:null},bill:q.bill,paid:q.paid,commissioned:q.commissioned});
const compact=a=>({...a,direct:shortSupport(a.direct),pier:shortSupport(a.pier)});
const prepCompact=p=>p.status==='preparation-proposal'?{status:p.status,candidate:p.candidate,plan:p.plan,patch:p.patch,receipt:p.receipt,before:p.before,after:p.after,installed:p.installed,paid:p.paid}:p;
export function recoverGeneralStudy(world,frame,survey,source){
 const snapshot=frozenSnapshot(world,frame,144),proposals=sourceIntents(world,snapshot,source),anchors=actualAnchors(survey),actual=[],preparation=[],controls=[];
 for(const proposal of proposals){
  for(const anchor of anchors){const c=makeCandidate(snapshot,proposal,{...anchor,landRef:{source,tick:144}}),a=inspectCandidate(snapshot,proposal,c,observedConditions(snapshot),frame);actual.push({role:proposal.intent.need.role,proposal:proposal.id,candidate:c,assessment:compact(a)});}
  const candidates=actual.filter(x=>x.proposal===proposal.id).sort((a,b)=>a.assessment.hard.length-b.assessment.hard.length||a.assessment.pier.reasons.length-b.assessment.pier.reasons.length||a.assessment.footprint.relief-b.assessment.footprint.relief||stable(a.candidate.id,b.candidate.id));
  const chosen=candidates[0],a=inspectCandidate(snapshot,proposal,chosen.candidate,observedConditions(snapshot),frame),observed=proposeEarthPreparation(snapshot,frame,proposal,chosen.candidate,a,{config:scenarioConfig('observed'),conditions:observedConditions(snapshot),sourceCommit:source});
  const hypothetical=proposeEarthPreparation(snapshot,frame,proposal,chosen.candidate,a,{config:scenarioConfig('permitted'),conditions:observedConditions(snapshot),sourceCommit:source});preparation.push({role:proposal.intent.need.role,candidate:chosen.candidate.id,observed:prepCompact(observed),hypothetical:prepCompact(hypothetical)});
  const control=knownSlopedControl(),c=makeCandidate(control.snapshot,proposal,{routeId:control.snapshot.routes[0].id,cycle:.5,side:-1,landRef:{source:control.source,tick:0}}),condition=declaredConditions(control.snapshot),before=inspectCandidate(control.snapshot,proposal,c,condition,control.frame),
  earth=proposeEarthPreparation(control.snapshot,control.frame,proposal,c,before,{config:scenarioConfig('control'),conditions:condition,sourceCommit:control.source}),blockedSnapshot={...control.snapshot,buildings:[{id:'declared occupied control',x:c.pad.x,z:c.pad.z,width:c.pad.width,depth:c.pad.depth,angle:c.pad.angle}]},blocked=inspectCandidate(blockedSnapshot,proposal,c,declaredConditions(blockedSnapshot),control.frame),unknown=inspectCandidate(control.snapshot,proposal,c,observedConditions(control.snapshot),control.frame),stale=proposeEarthPreparation(control.snapshot,control.frame,proposal,c,before,{config:scenarioConfig('control'),conditions:condition,sourceCommit:control.source,expectedRevision:'stale'});
  controls.push({role:proposal.intent.need.role,candidate:c,assessment:compact(before),earth:prepCompact(earth),blocked:compact(blocked),unknown:compact(unknown),stale});
 }
 return {schema:1,source,frameFingerprint:fingerprint({heights:frame.heights,depth:frame.depth,ocean:frame.ocean,cover:frame.cover}),anchors,proposals:proposals.map(x=>({id:x.id,signature:x.signature,intent:x.intent,request:x.request,fabric:{extent:x.fabric.extent,envelope:x.fabric.envelope,parts:x.fabric.parts.length,bearings:x.fabric.bearings.length,originalRole:x.fabric.originalRole,plan:x.fabric.plan,provenance:x.fabric.provenance},materialBill:x.materialBill})),actual,preparation,controls,canonicalChanges:false,authority:'actual read-only proposal survey plus independent declared nonideal control'};
}
