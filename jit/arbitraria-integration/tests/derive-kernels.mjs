// IV001 deterministic extraction/adaptation of qualified land source.
// No copied numerical rule is silently changed. Legacy consumers remain immutable.
export function deriveKernels({survey,support,earth,water,identity}){
 const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0)throw Error('missing extraction anchor '+a);return s.slice(i,j);};
 const rep=(s,a,b)=>{if(!s.includes(a))throw Error('missing adaptation anchor '+a);return s.replace(a,b);};
 const head='// IV001 generic core, deterministically adapted from pinned LND source. No consumer-specific authority.\n';
 const id=head+cut(identity,'export function canonical','export class AssemblyError');
 let surveyCore=head+"import {fingerprint} from './identity.mjs';\n"+cut(survey,'const EPS=','export function deriveProfiles')+cut(survey,'function indices(snapshot)','function stations(snapshot)')+cut(survey,'function facts(snapshot','function access(snapshot')+cut(survey,'export function patchDescriptor','export function surveyLand');
 surveyCore=rep(surveyCore,'mechanism.fingerprint(descriptor)','fingerprint(descriptor)');
 surveyCore=rep(surveyCore,'facilityId:candidate.facility.id','facilityId:candidate.facility?.id??null');
 surveyCore=rep(surveyCore,'export function patchDescriptor(candidate,frame,sourceCommit){','export function patchDescriptor(candidate,frame,sourceCommit,tick=144){if(!Number.isSafeInteger(tick)||tick<0)throw Error(\'source tick\');');
 surveyCore=rep(surveyCore,'sourceCommit,tick:144,sourceGrid','sourceCommit,tick,sourceGrid');
 let supportCore=head+"import {fingerprint} from './identity.mjs';\nimport * as motion from '../../arbitraria-visual/portable/v2/visual-route-motion.mjs';\n"+cut(support,'const EPS=','export function recoverStudy');
 supportCore=rep(supportCore,cut(support,'function supportRect','function coords'),'');
 const conditions=`function declared(snapshot,c){
 req(c&&typeof c.scenario==='string'&&typeof c.authority==='string'&&(c.capacity===null||Number.isFinite(c.capacity)&&c.capacity>0),'explicit substrate/authority');
 req(c.budget===null||c.budget&&Object.values(c.budget).every(v=>Number.isFinite(v)&&v>=0),'finite proposed budget');
 const waterAt=c.waterAt??((x,z)=>snapshot.waterDepth(x,z));req(typeof waterAt==='function','water source');
 return {scenario:c.scenario,actual:c.actual===true,waterAt:(x,z)=>{const v=waterAt(x,z);req(Number.isFinite(v)&&v>=0,'invalid measured depth');return v;},capacity:c.capacity,budget:c.budget,authority:c.authority};
}
`;
 supportCore=rep(supportCore,cut(support,'function declared(','function footing('),conditions);
 supportCore=rep(supportCore,'const end=at(pad,clamp(profile.controlX,r.x0+.5,r.x1-.5),r.z1),variants=[];','const end=at(pad,...profile.access.deckEntry),variants=[];');
 supportCore=rep(supportCore,'const pad=c.pad,side=c.access?.side??1,x=profile.controlX,zfront=profile.frontZ,zrear=profile.serviceZ,edge=side*(pad.width/2+.74),xy=[at(pad,x,zfront),at(pad,edge,zfront),at(pad,edge,zrear),at(pad,x,zrear)],sf=','const pad=c.pad,xy=profile.access.servicePoints.map(v=>at(pad,...v)),sf=');
 supportCore=supportCore.replaceAll('xy[3]','xy.at(-1)');
 supportCore=rep(supportCore,"export function proposeSupport(snapshot,c,profile,method,scenario='observed'){","export function proposeSupport(snapshot,c,profile,method,conditions){");
 supportCore=rep(supportCore,"req(c.profile===profile.id&&profile.actual,'actual qualified footprint');","req(c.profile===profile.id&&profile.geometryQualified===true,'qualified generic footprint');req(Number.isFinite(profile.load)&&profile.load>0&&profile.loadAuthority,'explicit modeled load');req(Array.isArray(profile.access?.deckEntry)&&profile.access.deckEntry.length===2&&profile.access.deckEntry.every(Number.isFinite)&&Array.isArray(profile.access.servicePoints)&&profile.access.servicePoints.length>=1&&profile.access.servicePoints.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)),'explicit access geometry');");
 supportCore=rep(supportCore,'const P=SUPPORT_POLICY,pad=c.pad,host=declared(snapshot,scenario),idx=indices(snapshot),r=supportRect(pad,profile,c.access?.side??1),','const q=profile.supportRect,p=c.pad;req(p&&[p.x,p.z,p.angle,p.width,p.depth].every(Number.isFinite)&&p.width>0&&p.depth>0&&q&&[q.x0,q.x1,q.z0,q.z1].every(Number.isFinite)&&q.x0<=-p.width/2+EPS&&q.x1>=p.width/2-EPS&&q.z0<=-p.depth/2+EPS&&q.z1>=p.depth/2-EPS&&inside(q,...profile.access.deckEntry)&&profile.access.servicePoints.every(v=>inside(q,...v)),"explicit support envelope and deck access");const P=SUPPORT_POLICY,pad=c.pad,host=declared(snapshot,conditions),scenario=host.scenario,idx=indices(snapshot),r=profile.supportRect,');
 supportCore=rep(supportCore,'f=mechanics.buildProcessFixture({mode:profile.mode}),load=f.assembly.components.length*3,','load=profile.load,');
 supportCore=rep(supportCore,"const geometry={pad,rect:r,level,profile:profile.id,natural:facts,area,occupancy,grid,ramp,contact};","const geometry={pad,rect:r,level,profile:profile.id,natural:facts,area,occupancy,grid,ramp,contact};");
 supportCore=rep(supportCore,'mechanism.fingerprint(result)','fingerprint(result)');
 let soil=head+"import {fingerprint} from './identity.mjs';\n"+cut(earth,'const EPS=','export function recoverEarthStudy')+cut(earth,'export function scenarioConfig','function samplesOnRect')+earth.slice(earth.indexOf('export function independentEarthControl'));
 soil=soil.replaceAll('mechanism.fingerprint','fingerprint');
 let fluid=head+cut(water,'export const WATER_POLICY','export function recoverWaterStudy');
 return {'identity.mjs':id,'survey.mjs':surveyCore,'support.mjs':supportCore,'earthwork.mjs':soil,'hydrology.mjs':fluid};
}
