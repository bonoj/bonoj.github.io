// Generic regional host, no press or particular role authority. Source world
// and live physical frame are supplied by the shared session; only the cargo
// owner's generalCommand can reserve, deliver, or pay. Schema intentionally
// distinguishes declared modeled bearing capacity from a measured fact.
import {compileIntent,inspectCandidate,snapshotWithFrame,observedConditions,proposeEarthPreparation,fabricAtSite} from './construction-intent.mjs';
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
import {frameView} from './recovery.mjs';
import {occupationParts} from './capsule/architecture/family-grammar.mjs';
import {compileBill,BILL_POLICY} from './generic-project.mjs';
import {regionalNetwork} from './capsule/civilization/regional-network.mjs';
import {coveredCells,overlap} from './capsule/architecture/relational-footprint.mjs';
import {routeBlocker} from './capsule/architecture/route-blocker.mjs';
import {runoff} from './kernel/hydrology.mjs';
const cp=x=>JSON.parse(JSON.stringify(x)),req=(v,m)=>{if(!v)throw Error(m)},sameBill=(a,b)=>JSON.stringify(a.rows)===JSON.stringify(b.rows);
function view(world,civic,physical,plans,state,ignore){
 const tick=144+state.interval-30,frame=frameView(physical),derived={...world,cultivationFrames:[...world.cultivationFrames,{tick,plots:civic.plots.map(p=>Array.isArray(p)?p:[p.cell,p.coverage])}]},snapshot=frozenSnapshot(derived,frame,tick);
 const existing=(state.general?.orders??[]).filter(o=>o.stage!=='cancelled'&&o.plan!==ignore).map(o=>plans.get(o.plan)).filter(Boolean);
 for(const o of existing){const c=o.candidate,p=c.pad,r=o.proposal.request.supportRect,dx=(r.x0+r.x1)/2,dz=(r.z0+r.z1)/2;const x=p.x+dx*Math.cos(p.angle)+dz*Math.sin(p.angle),z=p.z-dx*Math.sin(p.angle)+dz*Math.cos(p.angle);snapshot.buildings.push({id:o.id,x,z,width:r.x1-r.x0,depth:r.z1-r.z0,angle:p.angle});}
 return {frame,snapshot,tick};
}
function conditions(snapshot,authority){
 if(authority.mode==='observed')return observedConditions(snapshot);
 req(authority.mode==='declared'&&authority.scenario&&authority.permission===true&&Number.isFinite(authority.capacity)&&authority.capacity>0,'explicit modeled substrate permission');return {scenario:'declared-regional',actual:false,capacity:authority.capacity,budget:null,waterAt:snapshot.waterDepth,authority:'explicit modeled support declaration '+authority.scenario+'; not geotechnical measurement'};
}
function evaluate(p,v,{alreadyPrepared=false,work=0}={}){
 const {snapshot,frame}=v,cond=conditions(snapshot,p.authority),before=inspectCandidate(snapshot,p.proposal,p.candidate,cond,frame);let earth=null,post=before,afterFrame=frame;
 if(p.earth&&!alreadyPrepared&&!before.hard.length){const config={name:'regional-paid',permission:p.authority.permission===true,soilKnown:p.authority.mode==='declared',wetLimit:.02,work,workGrantLimit:0,importLimit:0,exportLimit:0};earth=proposeEarthPreparation(snapshot,frame,p.proposal,p.candidate,before,{config,conditions:cond,sourceCommit:p.candidate.source});if(earth.status==='preparation-proposal'){afterFrame=earth.frame;const after=snapshotWithFrame(snapshot,afterFrame);post=inspectCandidate(after,p.proposal,p.candidate,conditions(after,p.authority),afterFrame);}}
 const support=post[p.method],fabric=fabricAtSite(p.proposal,p.candidate,support.geometry.level),bill=compileBill(fabric,occupationParts(fabric,p.proposal.intent.need.role),support);
 const earthOK=!p.earth||alreadyPrepared||earth?.receipt&&earth.receipt.imported===0&&earth.receipt.exported===0&&earth.receipt.bankVolume<1e-7&&earth.receipt.remaining.cut+earth.receipt.remaining.fill<1e-6;
 return {before,post,support,fabric,bill,earth,afterFrame,eligible:p.authority.permission===true&&p.authority.mode==='declared'&&support.eligible&&!post.hard.length&&Boolean(earthOK)};
}
export function registerRegionalConstruction({world,civic,physical,state,plans,binding,input}){
 req(input?.candidate&&input.intent&&input.candidate.source===civic.revision&&input.candidate.tick===civic.tick,'stale regional site registration');const proposal=compileIntent(input.intent);req(proposal.status==='qualified-proposal'&&input.candidate.intent===proposal.signature,'qualified fabric required');
 const authority=input.authority??{mode:'observed',permission:false,capacity:null},p={id:input.id,site:input.candidate.id,ownerSite:input.ownerSite,source:binding.workshop.id,proposal,candidate:cp(input.candidate),authority:cp(authority),earth:input.earth===true,method:input.method??'pier',registration:civic.revision};req(!plans.has(p.id)&&world.sites.some(s=>s.id===p.ownerSite)&&['pier','direct'].includes(p.method),'plan identity');
 const v=view(world,civic,physical,plans,state,p.id),result=evaluate(p,v,{work:input.earth?64:0});p.authorized=result.eligible;p.bill=result.bill;p.supportWork=result.support.bill.work;p.level=result.support.geometry.level;p.geometry=result.support.geometry;p.reasons=result.support.reasons;p.hard=result.post.hard;p.preparation=result.earth?.receipt??null;plans.set(p.id,p);
 return {id:p.id,site:p.site,authorized:p.authorized,bill:p.bill.totals,reasons:p.reasons,hard:p.hard,authority:p.authority,source:p.source,registration:p.registration,preparation:p.preparation?{changed:p.preparation.changedNodes,work:p.preparation.work.spent}:null};
}
export function regionalConstructionHost({world,civic,physical,binding,state,plans,landscape,limit}){
 const get=id=>plans.get(id)??null;
 const current=(p,s)=>view(world,civic,physical,plans,s,p.id);
 function check(p,s,phase){if(!p.authorized||p.source!==binding.workshop.id)return false;if(phase==='reserve'&&p.registration!==civic.revision)return false;const o=s.general?.orders.find(o=>o.plan===p.id),already=!!o&&['prepared','support','foundation','frame','shell','commissioned'].includes(o.stage),r=evaluate(p,current(p,s),{alreadyPrepared:already,work:64});return r.eligible&&sameBill(r.bill,p.bill)&&Math.abs(r.support.geometry.level-p.level)<1e-8;}
 const g=physical.land.geology.entities.region.data,w=physical.land.water,n=g.size,spacing=g.spacing,half=(n-1)*spacing/2,point=i=>[i%n*spacing-half,g.heights[i],Math.floor(i/n)*spacing-half];
 function physicalRects(p){const v=current(p,state).snapshot;return v.buildings.map(b=>({...b,size:[b.width,1,b.depth]}));}
 const cache=new Map();function routing(p){if(cache.has(p.id))return cache.get(p.id);const rects=physicalRects(p),block=routeBlocker({size:n,spacing},rects,point),occupied=new Set(rects.flatMap(b=>coveredCells({x:b.x,z:b.z,width:b.size[0],depth:b.size[2],angle:b.angle??0},{size:n,spacing}))),dry=i=>Number.isSafeInteger(i)&&i>=0&&i<n*n&&!w.ocean[i]&&w.depth[i]<=.1&&!occupied.has(i),edge=(i,j)=>dry(i)&&dry(j)&&(Math.abs(i-j)===n||Math.floor(i/n)===Math.floor(j/n)&&Math.abs(i-j)===1)&&Math.abs(g.heights[i]-g.heights[j])/spacing<=.2&&!block(i,j);
 // Use the exact current native route (which retains the original paid coordinates).
 const snap=current(p,state).snapshot,r=snap.routes.find(x=>x.id===p.candidate.route);req(r,'candidate staging route gone');const a=p.candidate.anchor;const choices=r.points.map(x=>({cell:Math.round((x[0]+half)/spacing)+Math.round((x[2]+half)/spacing)*n,d:Math.hypot(x[0]-a[0],x[2]-a[2])})).filter(x=>x.d<=spacing&&dry(x.cell)).sort((a,b)=>a.d-b.d||a.cell-b.cell);const to=choices[0]?.cell,from=binding.workshop.workface;const result={from,to,edge,block:(i,j)=>!edge(i,j),dry};cache.set(p.id,result);return result;}
 return {plan:get,check,capacity:()=>({timber:80,stone:40,connector:12}),carryWork:2,edgesPerInterval:8,route:p=>{const r=routing(p);if(r.to===undefined||r.from===r.to||!r.dry(r.from))return [];const route=regionalNetwork(physical,{state:{entities:{source:{type:'settlement',data:{id:'source',cell:r.from}},target:{type:'settlement',data:{id:'target',cell:r.to}}}}},{blockedEdge:r.block})[0];return route?.path.length?(route.from==='source'?route.path:route.path.slice().reverse()):[];},
 edge:(i,j,s,p)=>!!p&&routing(p).edge(i,j),
 prepare:(p,s)=>{const r=evaluate(p,current(p,s),{work:Math.max(0,limit-s.used)*BILL_POLICY.crewWork});req(r.eligible&&sameBill(r.bill,p.bill),'site preparation conditions or bill changed');return {eligible:true,work:r.earth?.receipt?.work.spent??0,earth:r.earth,frame:current(p,s).frame};},
 commitPreparation:(p,prep,s)=>{if(!prep.earth)return {mode:'raised or direct without earth displacement',changed:0};const r=prep.earth.receipt,g=physical.land.geology.entities.region.data;if(!r.changedNodes)return {mode:'no displacement',changed:0};const runoffPreview=runoff(prep.frame,prep.earth.frame,prep.earth.patch,{boundary:'sealed',forcing:'dry',steps:10});const receipt=landscape.applySitePatch({id:'site:'+p.id,changes:r.changes,expectedEpoch:g.epoch,expectedHeights:g.heights,receipt:r});return {soil:r,water:receipt.water,geologyEvent:receipt.event.id,runoffPreviewBalance:runoffPreview.maxBalance};}};
}
