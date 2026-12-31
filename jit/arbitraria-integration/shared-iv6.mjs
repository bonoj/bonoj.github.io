// IV002: source-recovered ownership seam; only this coordinator advances time.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sawWorkfaceContext,scanSawWorkface,revalidateSaw,sawOperator} from './saw-workface.mjs';
import {SAW_LOAN} from './compact-saw.mjs';
import {registerRegionalConstruction,regionalConstructionHost} from './regional-build-host-v6.mjs';
import {TRIAL} from './iv6-supply.mjs';
import {recoverMET,frameView} from './recovery-iv6.mjs';
import {roleAt} from './capsule/architecture/occupation.mjs';
import {coveredCells} from './capsule/architecture/relational-footprint.mjs';
import {routeBlocker} from './capsule/architecture/route-blocker.mjs';
import {farmland} from './capsule/civilization/regional-farmland.mjs';
import {allocateLabor} from './capsule/civilization/regional-labor.mjs';
import {allocateCultivation} from './capsule/civilization/cultivation.mjs';
import {advanceEconomy} from './capsule/civilization/regional-economy.mjs';
import {roleDemand} from './capsule/civilization/functional-roles.mjs';
import {regionalNetwork} from './capsule/civilization/regional-network.mjs';
import {compileIntent,makeCandidate,inspectCandidate,observedConditions} from './construction-intent.mjs';
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
const cp=x=>JSON.parse(JSON.stringify(x)),hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex'),req=(v,m)=>{if(!v)throw Error(m)},sum=xs=>xs.reduce((a,b)=>a+b,0),roles=['home','warehouse','workshop','market'],sort=(a,b)=>a.localeCompare(b,'en');
const roleCounts=(active,site)=>Object.fromEntries(roles.map(r=>[r,active.filter(b=>b.site===site&&b.role===r).length]));
export const CLOCK=Object.freeze({anchorRegionalTick:144,anchorMetInterval:30,anchorEnvironmentDay:42,declaredMapping:'starting after exact MET005 replay, one forward civic interval per environmental step; historical A007/MET005 prefixes are not retroactively simultaneous; no calibrated calendar duration',horizon:480});
export function activeFabric(world){const t=world.witnessTick;return world.buildings.filter(b=>b.stageHistory.some(e=>e.tick<=t)&&!['cancelled','salvaged'].includes(b.stageHistory.findLast(e=>e.tick<=t).stage));}
function graph(frame,physical){
 const g=frame.land.geology.entities.region.data,w=frame.land.water,n=g.size,s=g.spacing,N=n*n,half=(n-1)*s/2,point=i=>[i%n*s-half,g.heights[i],Math.floor(i/n)*s-half],block=routeBlocker({size:n,spacing:s},physical,point),dry=i=>Number.isSafeInteger(i)&&i>=0&&i<N&&!w.ocean[i]&&w.depth[i]<=.1;
 const adj=i=>[i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*(n-1)?i+n:-1].filter(j=>j>=0);
 const edge=(i,j)=>adj(i).includes(j)&&dry(i)&&dry(j)&&Math.abs(g.heights[i]-g.heights[j])/s<=.2&&!block(i,j);
 const footprints=new Map(physical.map(b=>[b.id,coveredCells({x:b.x,z:b.z,width:b.size[0],depth:b.size[2],angle:b.angle??0},{size:n,spacing:s})])),occupied=new Set([...footprints.values()].flat());
 return {g,w,n,s,N,point,block,dry,adj,edge,footprints,occupied};
}
// Same cardinal dry/grade/footprint graph as the public regional network. Single-source,
 // rather than recomputing every pair of all workface candidates.
function distanceField(c,start){
 const dist=new Float64Array(c.N).fill(Infinity),prev=new Int32Array(c.N).fill(-1),done=new Uint8Array(c.N),heap=[],less=(a,b)=>a.d<b.d||a.d===b.d&&a.i<b.i;
 function push(v){let k=heap.length;heap.push(v);while(k){const p=(k-1)>>1;if(!less(v,heap[p]))break;heap[k]=heap[p];k=p}heap[k]=v}
 function pop(){const v=heap[0],last=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&less(heap[j+1],heap[j]))j++;if(!less(heap[j],last))break;heap[k]=heap[j];k=j}heap[k]=last}return v}
 if(c.dry(start)&&!c.occupied.has(start)){dist[start]=0;push({i:start,d:0});}while(heap.length){const {i,d}=pop();if(done[i]||d!==dist[i])continue;done[i]=1;for(const j of c.adj(i)){if(!c.edge(i,j)||c.occupied.has(j))continue;const v=d+Math.hypot(c.s,c.g.heights[i]-c.g.heights[j]);if(v<dist[j]){dist[j]=v;prev[j]=i;push({i:j,d:v});}}}
 return {dist,path(end){if(!Number.isFinite(dist[end]))return [];const p=[];for(let i=end;i!==-1;i=prev[i])p.push(i);return p.reverse();},reached:done.reduce((a,b)=>a+b,0)};
}
function checkPaidRoutes(world,c){
 return world.infrastructure.map(r=>{let blocked=null;for(let i=0;i<r.path.length;i++){const j=r.path[i];if(!c.dry(j)){blocked={cell:j,reason:'wet route cell',depth:c.w.depth[j]};break;}if(i&&!c.edge(r.path[i-1],j)){blocked={cell:j,from:r.path[i-1],reason:'grade or occupied corridor'};break;}}return {id:r.key,from:r.from,to:r.to,path:r.path,distance:r.distance,status:blocked?'blocked':'open',blocked};});
}
// Food routes may use any actual traversable path, as in A007. Paid roads are a
// comparator, not an artificial monopoly on travel. Anchor at an actual dry
// market/warehouse workface, preferring market access then distance then identity.
function currentFoodNetwork(world,active,population,c,frame){
 const endpoints=[];
 for(const site of world.sites){if(population[site.id].population<=0)continue;const choices=[];
  for(const b of active.filter(b=>b.site===site.id&&['market','warehouse'].includes(b.role))){
   for(const cell of new Set((c.footprints.get(b.id)??[]).flatMap(c.adj))){if(!c.dry(cell)||c.occupied.has(cell))continue;const pos=c.point(cell);choices.push({id:site.id,cell,facility:b.id,role:b.role,distance:Math.hypot(pos[0]-site.x,pos[2]-site.z)});}
  }
  choices.sort((a,b)=>Number(b.role==='market')-Number(a.role==='market')||a.distance-b.distance||sort(a.facility,b.facility)||a.cell-b.cell);if(choices.length)endpoints.push(choices[0]);
 }
 const network=regionalNetwork(frame,{state:{entities:Object.fromEntries(endpoints.map(e=>[e.id,{type:'settlement',data:e}]))}},{blockedEdge:(i,j)=>c.block(i,j)||c.occupied.has(i)||c.occupied.has(j)});
 const routes=network.map(r=>{const a=endpoints.find(e=>e.id===r.from),b=endpoints.find(e=>e.id===r.to);if(r.path.length){assert.equal(r.path[0],a.cell);assert.equal(r.path.at(-1),b.cell);assert.ok(r.path.slice(1).every((j,i)=>c.edge(r.path[i],j)&&!c.occupied.has(j)));}return {...r,id:[r.from,r.to].sort().join('|'),status:r.path.length?'open':'blocked',endpoints:[a,b]};});return {endpoints,routes};
}
export function evaluateReuse(world,active,population,frame,stock,plots,{exclude=[]}={}){
 const c=graph(frame,activeFabric(world)),b=stock.config.binding,from=b.depot.workface,dist=distanceField(c,from),farmCells=new Set(plots.map(x=>Array.isArray(x)?x[0]:x.cell));
 const candidates=active.filter(x=>x.role==='workshop').map(shop=>{
  const cells=[...new Set((c.footprints.get(shop.id)??[]).flatMap(c.adj))].filter(i=>!c.occupied.has(i)).sort((i,j)=>Math.hypot(c.point(i)[0]-shop.x,c.point(i)[2]-shop.z)-Math.hypot(c.point(j)[0]-shop.x,c.point(j)[2]-shop.z)||i-j);
  const faces=cells.map(cell=>({cell,depth:c.w.depth[cell],dry:c.dry(cell),farm:farmCells.has(cell),distance:Number.isFinite(dist.dist[cell])?dist.dist[cell]:null}));
  const available=population[shop.site].population>0&&!exclude.includes(shop.id),reachable=faces.filter(f=>available&&f.dry&&!f.farm&&f.distance!==null).sort((a,b)=>a.distance-b.distance||a.cell-b.cell);
  const selected=reachable[0]??null,reason=!available?'no active available owner or controlled closure':!c.dry(from)?'wet depot workface':!faces.some(f=>f.dry&&!f.farm)?'no dry unoccupied non-cultivated workface':!selected?'no dry traversable route':'reachable existing workshop; recipe/fit and typed custody rebind still required';
  return {id:shop.id,site:shop.site,family:shop.family,position:[shop.x,shop.base,shop.z],faces,selected,reason,path:selected?dist.path(selected.cell):[],sameSite:shop.site===b.site};
 }).sort((a,b)=>Number(!!b.selected)-Number(!!a.selected)||Number(b.sameSite)-Number(a.sameSite)||(a.selected?.distance??Infinity)-(b.selected?.distance??Infinity)||sort(a.id,b.id));
 const chosen=candidates.find(x=>x.selected)??null;
 if(chosen){assert.equal(chosen.path[0],from);assert.equal(chosen.path.at(-1),chosen.selected.cell);assert.ok(chosen.path.slice(1).every((j,i)=>c.edge(chosen.path[i],j)&&!c.occupied.has(j)));const [r]=regionalNetwork(frame,{state:{entities:{depot:{type:'settlement',data:{id:'depot',cell:from}},workshop:{type:'settlement',data:{id:'workshop',cell:chosen.selected.cell}}}}},{blockedEdge:(i,j)=>c.block(i,j)||c.occupied.has(i)||c.occupied.has(j)});assert.ok(r.path.length);assert.ok(Math.abs(r.distance-chosen.selected.distance)<1e-8);}
 return {depot:b.depot,oldWorkshop:b.workshop,oldWorkfaceDepth:c.w.depth[b.workshop.workface],depotDepth:c.w.depth[from],searchCells:dist.reached,available:candidates.filter(x=>x.selected).length,localAvailable:candidates.filter(x=>x.sameSite&&x.selected).length,candidates,chosen,authority:'actual current environment and existing role/footprint + route feasibility; not machine certification, not a committed cargo reroute'};
}
function storageNeed(live,stock){const b=stock.config.binding;return {stock:stock.counts.depot,capacity:stock.config.stockCap[b.depot.id],remaining:stock.config.stockCap[b.depot.id]-stock.counts.depot,requested:0}}
function openNeeds(world,history,pop,active,frame,stock,plots,control=false){
 const site=stock.config.binding.site,counts=roleCounts(active,site),q=pop[site],legacy={population:q.population,food:q.food,materials:history.balances[site],materialFlow:history.extraction.filter(e=>e.site===site&&e.tick>=138).reduce((n,e)=>n+e.amount,0),counts,suggested:null};
 const civic={population:q.population,food:q.food,materials:0,materialFlow:0,counts,suggested:null},legacyProxy=roleDemand(legacy),civicDemand=roleDemand(civic),reuse=evaluateReuse(world,active,pop,frame,stock,plots,{exclude:control?active.filter(b=>b.role==='workshop').map(b=>b.id):[]});
 const requestUnits=Math.min(Math.max(0,40-sum(stock.state.products.map(p=>p.quantity))),stock.counts.depot+stock.counts.mill+stock.counts.transit),storage=storageNeed(q,stock),needs=[];
 if(civicDemand.role)needs.push({id:'iv2:need:'+site+':'+civicDemand.role,site,role:civicDemand.role,reason:civicDemand.reason,status:'measured civic role demand',authority:'live population/food and existing role counts; no legacy stock conversion',inputs:civic});
 if(storage.requested>storage.remaining)needs.push({id:'iv2:need:'+site+':warehouse',site,role:'warehouse',reason:'typed storage shortage',status:'needs-capacity',authority:'typed log capacity'});
 if(requestUnits>0)needs.push({id:'iv2:need:'+site+':timber',site,role:'workshop',reason:'continue prior MET005 manual sawing intent on arrived raw lot',requestedRaw:requestUnits,lot:stock.state.lots[0].id,status:reuse.chosen?'reuse-candidate':'no-reachable-existing-workface',authority:control?'declared matched closure of all existing workshops (no state mutation)':'actual physical candidate search; no recipe or fit authority',reuse:reuse.chosen?{id:reuse.chosen.id,site:reuse.chosen.site,cell:reuse.chosen.selected.cell,path:reuse.chosen.path}:null});
 return {site,population:q.population,counts,civic:{input:civic,result:civicDemand},legacyProxy:{input:legacy,result:legacyProxy,authority:'read-only A007 proxy comparator, not spendable typed stock'},storage,reuse,needs};
}
function laborSlots(site,headcount,labor,routeAssignments,metUsed){
 const pool=Array.from({length:headcount},(_,i)=>site+':slot:'+String(i+1).padStart(3,'0')),take=(n,kind)=>pool.splice(0,n).map(id=>({id,kind})),farm=take(labor.farm,'farm'),construction=take(labor.construction,'construction-hold'),cargo=take(metUsed,'typed-cargo'),food=routeAssignments.flatMap(id=>take(1,'food-transfer').map(x=>({...x,route:id}))),available=take(pool.length,'available-industry');
 const all=[...farm,...construction,...cargo,...food,...available];assert.equal(all.length,headcount);assert.equal(new Set(all.map(x=>x.id)).size,headcount);assert.ok(metUsed+routeAssignments.length<=labor.extraction,'no duplicate extraction/industry labor');return all;
}
function planCivic(history,world,active,physical,prior,frame,stock,tick,farmPhysical=physical){
 const c=graph(frame,physical),allRoutes=checkPaidRoutes(world,c),parcels={},land=farmland(frame,world.sites,farmPhysical,{radius:36,parcels,corridors:world.infrastructure}),labor=allocateLabor(world.sites,prior,land,active,{},1.18),site=stock.config.binding.site,metUsed=stock.state.used,foodNetwork=currentFoodNetwork(world,active,prior,c,frame);
 const remaining=Object.fromEntries(world.sites.map(s=>[s.id,labor[s.id].extraction-(s.id===site?metUsed:0)]));req(Object.values(remaining).every(x=>x>=0),'actual regional industry labor insufficient for typed cargo');
 // Food remains the original aggregate regional interval model. A pair of worker-equivalent
 // slots is reserved for each admitted open paid route; no typed log cargo or actor is duplicated.
 const assignments=Object.fromEntries(world.sites.map(s=>[s.id,[]])),routes=[];
 const projected=Object.fromEntries(world.sites.map(s=>{const id=s.id,units=Math.min(labor[id].farm,4+active.filter(b=>b.site===id).length*2,Math.floor(land[id]/12));return [id,prior[id].food+Math.floor(units*1.18*(s.score>0?1.5:1.2))];}));
 for(const r of foodNetwork.routes.filter(r=>r.status==='open').sort((a,b)=>a.distance-b.distance||sort(a.id,b.id))){const a=prior[r.from],b=prior[r.to],af=projected[r.from],bf=projected[r.to];const possible=(af>a.population*2&&bf<b.population)||(bf>b.population*2&&af<a.population);if(!possible||remaining[r.from]<=0||remaining[r.to]<=0)continue;remaining[r.from]--;remaining[r.to]--;assignments[r.from].push(r.id);assignments[r.to].push(r.id);routes.push(r);}
 const slots=Object.fromEntries(world.sites.map(s=>[s.id,laborSlots(s.id,prior[s.id].population,labor[s.id],assignments[s.id],s.id===site?metUsed:0)]));
 const population=cp(prior),plots=[],productions=[],events=advanceEconomy(population,world.sites,active,routes,tick,{productivity:1.18,land,labor,onProduction:o=>{productions.push(o);plots.push(...allocateCultivation(o.site,parcels[o.site]??[],o.units,o.capital));},capacityFor:r=>Math.max(1,Math.floor(100/r.distance)),foodTrade:true,foodReserve:1});
 for(const s of world.sites){const a=prior[s.id],b=population[s.id];assert.equal(b.food,a.food+b.produced-a.produced-(b.consumed-a.consumed)+b.imports-a.imports-(b.exports-a.exports));assert.equal(b.population,a.population+b.births-a.births-(b.deaths-a.deaths));}
 assert.equal(new Set(plots.map(p=>p.cell)).size,plots.length);assert.ok(plots.every(p=>!c.occupied.has(p.cell)&&c.dry(p.cell)));
 return {population,plots,land,labor,slots,events,productions,routes:allRoutes,foodRoutes:routes.map(r=>r.id),foodNetwork,foodAuthority:'original aggregate interval food production/consumption and transfer; workers assigned per route but individual trip simulation deferred to IV004'};
}
function proposalForNeed(world,physical,current,frame,need,control){
 const precedents=physical.filter(b=>(b.originalRole??b.role)===need.role&&b.grammar==='grounded-v1'&&b.commissioned!==null).sort((a,b)=>Number(b.site===need.site)-Number(a.site===need.site)||sort(a.id,b.id)),p=precedents[0];if(!p)return {need:need.id,status:'no qualified precedent'};
 const intent={id:need.id+':fabric',source:'2cb0f54707621ed24a2b5e0b0dfab996224ee42a',need:{role:need.role,reason:need.reason,authority:need.authority,order:need.id},family:p.family,parameters:p.parameters,precedent:{id:p.id,site:p.site},accessWidth:need.role==='home'?.65:.9,load:{basis:'declared per permanent component',perPart:3},features:[]},proposal=compileIntent(intent);
 if(proposal.status!=='qualified-proposal')return {need:need.id,proposal,status:'fabric rejected'};
 const view=frameView(frame),derived={...world,cultivationFrames:[...world.cultivationFrames,{tick:current.tick,plots:current.plots.map(p=>Array.isArray(p)?p:[p.cell,p.coverage])}]},snapshot=frozenSnapshot(derived,view,current.tick),routes=snapshot.routes.filter(r=>[r.from,r.to].includes(need.site)).sort((a,b)=>sort(a.id,b.id));
 // Bounded deterministic survey offers, not a site selection. Probe two ends of real
 // connected actual paid routes, closest to the affected settlement.
 const offers=[];for(const r of routes.slice(0,3))for(const side of [-1,1]){const cycle=r.from===need.site ? .12 : .88,candidate=makeCandidate(snapshot,proposal,{routeId:r.id,cycle,side,landRef:{source:current.revision,tick:current.tick}}),a=inspectCandidate(snapshot,proposal,candidate,observedConditions(snapshot),view);offers.push({candidate,verdict:a.verdict,hard:a.hard,direct:a.direct.reasons,pier:a.pier.reasons,revision:a.revision});}
 return {need:need.id,control,status:'proposal only',fabric:{id:proposal.id,signature:proposal.signature,intent:proposal.intent,request:proposal.request,extent:proposal.fabric.extent,parts:proposal.fabric.parts.length,materialBillStatus:proposal.materialBill.status},offers};
}
function receiptFrame(world,history,population,plots,frame,stock,tick,extra){
 const baseActive=activeFabric(world).filter(b=>roleAt(b,144)).map(b=>({...b,role:roleAt(b,144)})),needs=openNeeds(world,history,population,[...baseActive,...(extra.iv6Buildings??[]).filter(b=>b.stage==='commissioned')],frame,stock,plots);
 const frameDigest=hash(frameView(frame)),environmentDigest=hash(frame),stateDigest=hash({worldSource:world.frameSHA256,environmentDigest,clock:[tick,stock.state.interval,stock.environmentDay],frameDigest,population,plots,holdings:stock.state.holdings,shipments:stock.state.shipments,products:stock.state.products,events:stock.state.events,...(stock.state.machine?{machine:stock.state.machine}:{}),...(stock.state.iv6?{iv6:stock.state.iv6,general:stock.state.general??null,iv6Buildings:extra.iv6Buildings??[]}:{}),needs:needs.needs,slots:extra.slots??null});
 return {tick,metInterval:stock.state.interval,environmentDay:stock.environmentDay,revision:stateDigest,frameDigest,environmentDigest,population,plots,counts:stock.counts,lot:stock.state.lots[0],holdings:stock.state.holdings,shipments:stock.state.shipments,water:stock.season.water,weather:stock.season.weather,needs,...extra};
}
export function createSharedSession(recovered){
 const {world,history}=recovered,physical=activeFabric(world),active=physical.filter(b=>roleAt(b,144)).map(b=>({...b,role:roleAt(b,144)})),frozen=hash({world,legacy:history.balances,resources:history.resources,depotLedger:history.depotLedger,projects:history.fabric});let mode='prefix',fixedCap=4,pendingLimits=[],replayLimits=null,replayingCmd=null,replayCivic=null,physicalEvents=[],sitePlans=new Map();
 const buildingsFor=(stock)=>stock.iv6?(stock.general?.orders??[]).filter(o=>o.stage!=='cancelled').map(o=>{const p=sitePlans.get(o.plan);req(p,'missing registered native plan');return {id:o.id,site:p.ownerSite,role:p.proposal.intent.need.role,originalRole:p.proposal.intent.need.role,stage:o.stage,commissioned:o.commissioned,grammar:'grounded-v1',family:p.proposal.intent.family,parameters:p.proposal.intent.parameters,x:p.candidate.pad.x,z:p.candidate.pad.z,angle:p.candidate.pad.angle,size:p.fabric.extent,base:p.level,plan:p.id};}):[];
 const activeWithBuilt=stock=>[...active,...buildingsFor(stock).filter(b=>b.stage==='commissioned')];
 const physicalWithSaw=(stock)=>stock.machine?.placement?[...physical,...[stock.machine.placement.pad,stock.machine.placement.rack].map((p,i)=>({id:'iv5:portable-active:'+i,x:p.x,z:p.z,angle:p.angle,size:[p.width,1,p.depth]}))]:physical;
 const physicalWithProjects=stock=>[...physicalWithSaw(stock),...buildingsFor(stock)];
 const physicalForFarms=stock=>{const base=physicalWithProjects(stock);if(!stock.iv6)return base;const s=recovered.frame.land.geology.entities.region.data.spacing,n=recovered.frame.land.geology.entities.region.data.size,half=(n-1)*s/2;for(const o of stock.general?.orders??[]){if(o.stage==='cancelled')continue;const p=sitePlans.get(o.plan),r=p.proposal.request.supportRect,c=p.candidate.pad,dx=(r.x0+r.x1)/2,dz=(r.z0+r.z1)/2;base.push({id:o.id+':reserved-site',x:c.x+dx*Math.cos(c.angle)+dz*Math.sin(c.angle),z:c.z-dx*Math.sin(c.angle)+dz*Math.cos(c.angle),angle:c.angle,size:[r.x1-r.x0,1,r.z1-r.z0]});if(o.stage!=='commissioned')for(const k of Object.keys(p.preparation?.changes??{}).map(Number))base.push({id:o.id+':reserved-earth:'+k,x:k%n*s-half,z:Math.floor(k/n)*s-half,angle:0,size:[2*s,1,2*s]});}return base;};
 const workerLimitFor=(frame,stock)=>{let v;if(mode==='replay')v=replayLimits.shift();else if(mode==='prefix')v=4;else if(mode==='act')v=fixedCap;else{const land=farmland(frame,world.sites,physicalForFarms(stock),{radius:36,corridors:world.infrastructure});v=allocateLabor(world.sites,population,land,activeWithBuilt(stock),{},1.18)[stockBindingSite].extraction;}req(Number.isSafeInteger(v)&&v>=0,'worker limit');pendingLimits.push(v);return v;};
 const stockBindingSite='site:11300',validateRebind=(frame,binding,cmd,stock)=>mode==='replay'?JSON.stringify(cmd)===JSON.stringify(replayingCmd):last().needs.reuse.chosen?.id===cmd.workshop&&last().needs.reuse.chosen?.selected.cell===cmd.cell&&binding.workshop.workface===cmd.oldCell;
 let ref=null;const reference=()=>ref??={cover:frameView(recovered.frame).cover,obstacles:frozenSnapshot({...world,cultivationFrames:[]},frameView(recovered.frame),144).obstacles.filter(o=>o.kind==='plant')};
 const generalHost=(physical,binding,state,limit,landscape)=>regionalConstructionHost({world,civic:mode==='replay'?replayCivic:last(),physical,binding,state,plans:sitePlans,limit,landscape,referencePlants:state.iv6?reference():null});
 let referencePlants=null;const plants=()=>referencePlants??=(frozenSnapshot({...world,cultivationFrames:[]},frameView(recovered.frame),144).obstacles.filter(o=>o.kind==='plant'));const sawHost=(physical,binding,state,limit,landscape)=>{const ctx=sawWorkfaceContext(world,mode==='replay'?replayCivic:last(),physical,binding,plants()),authorize=cmd=>mode==='replay'?cmd.id===replayingCmd.id&&cmd.actor===replayingCmd.actor&&cmd.kind===replayingCmd.kind:last().slots[binding.site].find(s=>s.kind==='available-industry')?.id===cmd.actor;return {authorize,admit:cmd=>{const scan=scanSawWorkface(ctx);if(!scan.best.accepted||scan.best.revision!==cmd.placementRevision)return {...scan.best,accepted:false,reasons:[...scan.best.reasons,'stale or unadmitted placement']};return scan.best;},revalidate:p=>revalidateSaw(ctx,p),operator:(p,cmd,kind,live)=>{req(authorize(cmd),'actual operator slot not available');return sawOperator(ctx,p,cmd.actor,{id:cmd.id,at:state.machine?.time??0},kind,cmd.angle??state.machine?.angle??0);}};};
 const factoryOptions={workerLimitFor,validateRebind,generalHost,sawHost};let met=recoverMET(world,{factoryOptions}),book=met.book;
 let population=cp(history.population),plots=cp(history.cultivationHistory.at(-1).plots),frames=[receiptFrame(world,history,population,plots,book.frame(),book.snapshot(),144,{anchor:true,routes:checkPaidRoutes(world,graph(book.frame(),physical)),slots:null,events:[],productions:[]})],commands=[];
 const last=()=>frames.at(-1),snapshot=()=>cp(last()),frame=()=>book.frame();
 function bookExecute(cmd,nextMode){mode=nextMode;pendingLimits=[];const e=book.execute(cmd);physicalEvents.push({command:cp(cmd),limits:pendingLimits.slice(),civic:cp(last())});return e;}
 function restorePhysical(){mode='prefix';book=recoverMET(world,{factoryOptions}).book;for(const x of physicalEvents){mode='replay';replayLimits=x.limits.slice();replayingCmd=x.command;replayCivic=x.civic;book.execute(x.command);req(!replayLimits.length,'labor replay mismatch');}mode='prefix';}
 function additional(r,stock){return {...r,products:stock.state.products,general:stock.state.general??null,binding:stock.config.binding,typedWorkUsed:stock.state.used,...(stock.state.iv6?{iv6:stock.state.iv6,iv6Buildings:buildingsFor(stock.state)}:{}),...(stock.state.machine?{machine:stock.state.machine,construction:stock.state.construction}: {})};}
 function step(input){const before=last();req(input?.kind==='advance'&&typeof input.id==='string'&&/^[a-z0-9:-]+$/.test(input.id),'only shared advance authorized in IV002');req(input.expectedRevision===before.revision,'stale shared revision');req(!commands.some(c=>c.id===input.id),'duplicate shared event');req(commands.filter(c=>c.kind==='advance').length<CLOCK.horizon,'shared horizon');req(input.tick===before.tick+1,'nonsequential shared tick');
  const held=physicalEvents.length;try{const e=bookExecute({id:input.id,kind:'advance'},before.tick<150?'prefix':'advance'),s=book.snapshot();assert.equal(s.state.interval,before.metInterval+1);assert.equal(s.environmentDay,before.environmentDay+1);assert.equal(e.interval,CLOCK.anchorMetInterval+input.tick-CLOCK.anchorRegionalTick);
   const next=planCivic(history,world,activeWithBuilt(s.state),physicalWithProjects(s.state),population,book.frame(),s,input.tick,physicalForFarms(s.state));assert.ok(book.verify());if(!s.state.iv6)assert.equal(s.counts.harvested,80);assert.equal(s.state.lots[0].id,'raw:harvest');
   const {population:p,plots:f,...extra}=next,result=receiptFrame(world,history,p,f,book.frame(),s,input.tick,{...extra,...(s.state.iv6?{iv6Buildings:buildingsFor(s.state)}:{}),anchor:false,cargoEvent:e});
   population=p;plots=f;commands.push(cp(input));const out=input.tick>150?additional(result,s):result;frames.push(out);return cp(out);
  }catch(e){physicalEvents.length=held;restorePhysical();throw e;}
 }
 function act(input){const before=last();req(before.tick>=150,'IV003 begins after IV002 replay');req(input?.kind==='typed'&&input.tick===before.tick&&input.expectedRevision===before.revision&&input.command?.id===input.id&&!commands.some(c=>c.id===input.id),'typed identity or stale revision');const cmd=cp(input.command);req(['rebind-workface','dispatch','reroute','process','general-reserve','general-dispatch','general-prepare','general-install','general-cancel','general-reroute','general-store','saw-declare','saw-equip','saw-feed','saw-run','saw-stop','saw-service','reserve-components','install-components','cancel-components','iv6-open','iv6-extract','iv6-send','iv6-reroute','harvest'].includes(cmd.kind),'unsupported IV003 typed command');
 const held=physicalEvents.length,prior=book.snapshot();if(cmd.kind==='iv6-open')req(before.tick>=214,'exact IV005 end required');if(['iv6-extract','iv6-send','iv6-reroute','harvest'].includes(cmd.kind))req(prior.state.iv6,'trial not declared');if(cmd.kind==='dispatch'&&!prior.state.iv6){req((cmd.shipment==='cargo:iv3:mill'&&!prior.state.machine||cmd.shipment==='cargo:iv5:mill'&&prior.state.machine?.loan.id===SAW_LOAN.id)&&cmd.from===prior.config.binding.depot.id&&cmd.to===prior.config.binding.workshop.id&&cmd.quantity===40,'dispatch only explicit open 40-unit intent');}if(cmd.kind==='process'&&!prior.state.iv6)req(!prior.state.machine&&cmd.quantity>0&&sum(prior.state.products.map(x=>x.quantity))+cmd.quantity<=40,'process only actual open intent');
 const site=prior.config.binding.site,oldSlots=before.slots?.[site]??[],available=oldSlots.filter(x=>x.kind==='available-industry'),free=available.length;if(cmd.kind.startsWith('saw-')||cmd.order==='rack:iv5:saw')req(before.tick>=169&&cmd.actor===available[0]?.id,'actual first available saw operator required');fixedCap=Math.min(prior.state.iv6?TRIAL.workerCeiling:4,prior.state.used+free);
 try{const e=bookExecute(cmd,'act'),st=book.snapshot(),used=st.state.used-prior.state.used,slots=cp(before.slots);req(used>=0&&used<=free,'typed crew overrun');let left=used;for(const x of slots[site])if(left&&x.kind==='available-industry'){x.kind='typed-cargo';left--;}req(left===0,'crew identity');
 const {tick,metInterval,environmentDay,revision,frameDigest,environmentDigest,population:pop,plots:ps,counts,lot,holdings,shipments,water,weather,needs,products,general,binding,typedWorkUsed,machine,construction,iv6,iv6Buildings,...extra}=before;
 const result=receiptFrame(world,history,population,plots,book.frame(),st,before.tick,{...extra,...(st.state.iv6?{iv6Buildings:buildingsFor(st.state)}:{}),slots,typedEvent:e,cargoEvent:before.cargoEvent??null,anchor:false});
 const out=additional(result,st);commands.push(cp(input));frames.push(out);return cp(out);
 }catch(e){if(physicalEvents.length!==held||JSON.stringify(book.snapshot())!==JSON.stringify(prior)){physicalEvents.length=held;restorePhysical();req(JSON.stringify(book.snapshot())===JSON.stringify(prior),'rollback divergence');}throw e;}
 }
 function registerPlan(input){const stock=book.snapshot();return registerRegionalConstruction({world,civic:last(),physical:book.frame(),binding:stock.config.binding,state:stock.state,plans:sitePlans,input,referencePlants:stock.state.iv6?reference():null});}
 function verify(){req(hash({world,legacy:history.balances,resources:history.resources,depotLedger:history.depotLedger,projects:history.fabric})===frozen,'legacy state mutated');return book.verify();}
 function observe(){const current=last(),stock=book.snapshot(),f=book.frame(),actual=current.needs,control=openNeeds(world,history,population,active,f,stock,plots,true),actualProposals=actual.needs.filter(n=>n.role!=='workshop'||!n.reuse).map(n=>proposalForNeed(world,physical,current,f,n,false)),controlProposals=control.needs.filter(n=>n.role==='workshop'&&!n.reuse).map(n=>proposalForNeed(world,physical,current,f,n,true));return {actual:actualProposals,matchedClosure:{needs:control.needs,available:control.reuse.available,proposals:controlProposals,authority:'counterfactual closure, not actual world state'},sourceUnchanged:verify()};}
 return {snapshot,frame,step,act,registerPlan,verify,observe,scanSaw:()=>scanSawWorkface(sawWorkfaceContext(world,last(),book.frame(),book.snapshot().config.binding,plants())),history:()=>cp(frames),commands:()=>cp(commands),prefix:met.source,legacy:{authority:'A007 proxy accounts, legacy reserved projects and extraction are frozen; never spent by new typed owner',balances:cp(history.balances),remaining:history.remaining,pending:physical.filter(b=>['reserved','foundation','frame','shell'].includes(b.stage)).map(b=>({id:b.id,stage:b.stage,reserved:b.reserved,spent:b.spent})),source:recovered.source}};
}

export function resumeSharedSession(recovered,commands){const session=createSharedSession(recovered);for(const c of commands)c.kind==='typed'?session.act(c):session.step(c);return session;}
