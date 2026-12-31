// L01B: original regional civic operators, same dry/grade/footprint graph and food owner.
// Port of shared-iv5 graph/civic kernel; only new policy is stable explicit detailed-worker reservation.
import {coveredCells} from './capsule/architecture/relational-footprint.mjs';
import {routeBlocker} from './capsule/architecture/route-blocker.mjs';
import {farmland} from './capsule/civilization/regional-farmland.mjs';
import {allocateLabor} from './capsule/civilization/regional-labor.mjs';
import {allocateCultivation} from './capsule/civilization/cultivation.mjs';
import {advanceEconomy} from './regional-economy-detailed-v2.mjs';
import {RESERVE_DAYS} from './reserve-policy-v1.mjs';
import {regionalNetwork} from './capsule/civilization/regional-network.mjs';
const req=(v,m)=>{if(!v)throw Error(m??'native civic invariant')},assert={ok:req,equal:(a,b)=>req(a===b,'native civic equality '+a+' != '+b)},cp=x=>JSON.parse(JSON.stringify(x)),sort=(a,b)=>a.localeCompare(b,'en');
function graph(frame,physical){
 const g=frame.land.geology.entities.region.data,w=frame.land.water,n=g.size,s=g.spacing,N=n*n,half=(n-1)*s/2,point=i=>[i%n*s-half,g.heights[i],Math.floor(i/n)*s-half],block=routeBlocker({size:n,spacing:s},physical,point),dry=i=>Number.isSafeInteger(i)&&i>=0&&i<N&&!w.ocean[i]&&w.depth[i]<=.1;
 const adj=i=>[i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*(n-1)?i+n:-1].filter(j=>j>=0);
 const edge=(i,j)=>adj(i).includes(j)&&dry(i)&&dry(j)&&Math.abs(g.heights[i]-g.heights[j])/s<=.2&&!block(i,j);
 const footprints=new Map(physical.map(b=>[b.id,coveredCells({x:b.x,z:b.z,width:b.size[0],depth:b.size[2],angle:b.angle??0},{size:n,spacing:s})])),occupied=new Set([...footprints.values()].flat());
 return {g,w,n,s,N,point,block,dry,adj,edge,footprints,occupied};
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
function laborSlots(site,headcount,labor,routeAssignments,reserved){
 const ids=Array.from({length:headcount},(_,i)=>site+':slot:'+String(i+1).padStart(3,'0')),pool=ids.filter(x=>!reserved.includes(x)),take=(n,kind)=>{req(pool.length>=n,'insufficient labor '+kind);return pool.splice(0,n).map(id=>({id,kind}));},farm=take(labor.farm,'farm'),construction=take(labor.construction,'construction-hold'),cargo=reserved.map(id=>({id,kind:'temporal-industry'})),food=routeAssignments.flatMap(id=>take(1,'food-transfer').map(x=>({...x,route:id}))),available=take(pool.length,'available-industry');
 const all=[...farm,...construction,...cargo,...food,...available];assert.equal(all.length,headcount);assert.equal(new Set(all.map(x=>x.id)).size,headcount);assert.ok(reserved.length+routeAssignments.length<=labor.extraction);return all;
}
export function prepareDailyCivic(world,active,physical,prior,frame){const c=graph(frame,physical),allRoutes=checkPaidRoutes(world,c),parcels={},land=farmland(frame,world.sites,physical,{radius:36,parcels,corridors:world.infrastructure}),foodNetwork=currentFoodNetwork(world,active,prior,c,frame);return {c,allRoutes,parcels,land,foodNetwork};}
export function advanceDailyCivic(world,active,physical,prior,frame,site,reserved,tick,work,farms,prepared=null,nextReserved=reserved){
 const {c,allRoutes,parcels,land,foodNetwork}=prepared??prepareDailyCivic(world,active,physical,prior,frame),labor=allocateLabor(world.sites,prior,land,active,{},1.18),metUsed=reserved.length;
 req(work?.site===site&&Number.isSafeInteger(work.units)&&work.units>=0&&Array.isArray(farms),'sealed actual farm input');
 // Reserve the same two actual operational slots for the local detailed owner.
 const l=labor[site],p=prior[site].population;req(reserved.every(id=>Number(id.split(':').at(-1))<=p),'reserved industry slot no longer exists');const trade=work.reserveWorkers??[],cropWorkers=work.cropFarmWorkers??farms;req(new Set([...trade,...cropWorkers]).size===trade.length+cropWorkers.length&&cropWorkers.every(id=>farms.includes(id))&&trade.every(id=>!reserved.includes(id)&&Number(id.split(':').at(-1))<=p)&&trade.length<=2,'actual disjoint crop and procurement labor');const cap=Math.min(cropWorkers.length,Math.max(0,p-metUsed-trade.length));l.farm=cap;l.construction=Math.min(l.construction,p-cap-metUsed-trade.length);l.extraction=p-cap-l.construction;
 const deficit=Math.max(0,metUsed-l.extraction),fromConstruction=Math.min(deficit,l.construction);l.construction-=fromConstruction;l.farm-=deficit-fromConstruction;l.extraction+=deficit;req(l.farm>=0,'insufficient people for finite reservation');
 const remaining=Object.fromEntries(world.sites.map(s=>[s.id,labor[s.id].extraction-(s.id===site?metUsed:0)]));req(Object.values(remaining).every(x=>x>=0),'actual regional industry labor insufficient for typed cargo');
 // Food remains the original aggregate regional interval model. A pair of worker-equivalent
 // slots is reserved for each admitted open paid route; no typed log cargo or actor is duplicated.
 const assignments=Object.fromEntries(world.sites.map(s=>[s.id,[]])),routes=[],wanted=new Set((work.reserveIntent?.routes??[]).map(r=>r.id)),reserveTargets={[site]:trade.length?RESERVE_DAYS:1};
 const projected=Object.fromEntries(world.sites.map(s=>{const id=s.id,units=Math.min(labor[id].farm,4+active.filter(b=>b.site===id).length*2,Math.floor(land[id]/12));return [id,prior[id].food+(id===site?work.units:Math.floor(units*1.18*(s.score>0?1.5:1.2)))];}));
 for(const r of foodNetwork.routes.filter(r=>r.status==='open').sort((a,b)=>Number(wanted.has(b.id))-Number(wanted.has(a.id))||a.distance-b.distance||sort(a.id,b.id))){const a=prior[r.from],b=prior[r.to],af=projected[r.from],bf=projected[r.to];const near=r.from===site||r.to===site;if(near&&(!wanted.has(r.id)||assignments[site].length>=trade.length))continue;const fa=Math.max(2,reserveTargets[r.from]??1),fb=Math.max(2,reserveTargets[r.to]??1),possible=(af>a.population*fa&&bf<b.population*(reserveTargets[r.to]??1))||(bf>b.population*fb&&af<a.population*(reserveTargets[r.from]??1));if(!possible||remaining[r.from]<=0||remaining[r.to]<=0)continue;remaining[r.from]--;remaining[r.to]--;assignments[r.from].push(r.id);assignments[r.to].push(r.id);routes.push(r);}
 const slots=Object.fromEntries(world.sites.map(s=>[s.id,laborSlots(s.id,prior[s.id].population,labor[s.id],assignments[s.id],s.id===site?reserved:[])]));
 const population=cp(prior),plots=[],productions=[],events=advanceEconomy(population,world.sites,active,routes,tick,{productivity:1.18,land,labor,onProduction:o=>{productions.push({...o,authority:o.site===site?'actually delivered crop units, not aggregate projection':'native aggregate owner'});if(o.site!==site)plots.push(...allocateCultivation(o.site,parcels[o.site]??[],o.units,o.capital));},capacityFor:r=>Math.min(Math.max(1,Math.floor(100/r.distance)),(work.reserveIntent?.routes??[]).find(q=>q.id===r.id)?.quantity??Infinity),foodTrade:true,foodReserve:reserveTargets,productionOverride:{[site]:work.units}});
 for(const s of world.sites){const a=prior[s.id],b=population[s.id];assert.equal(b.food,a.food+b.produced-a.produced-(b.consumed-a.consumed)+b.imports-a.imports-(b.exports-a.exports));assert.equal(b.population,a.population+b.births-a.births-(b.deaths-a.deaths));}
 // Next day's target plans are new commitments, not receipts of this day's work.
 const nextLabor=allocateLabor(world.sites,population,land,active,{},1.18)[site],head=population[site].population,count=Math.min(nextLabor.farm,farms.length,Math.max(0,head-nextReserved.length)),units=Math.min(count,4+active.filter(b=>b.site===site).length*2,Math.floor(land[site]/12));
 const aliveFarms=farms.filter(id=>Number(id.split(':').at(-1))<=head).slice(0,count),assigned=farms.filter(id=>Number(id.split(':').at(-1))<=head).map(id=>({id,kind:aliveFarms.includes(id)?'farm':'farm-idle'})),others=Array.from({length:head},(_,i)=>site+':slot:'+String(i+1).padStart(3,'0')).filter(id=>!farms.includes(id)&&!nextReserved.includes(id)),industry=nextReserved.filter(id=>Number(id.split(':').at(-1))<=head).map(id=>({id,kind:'temporal-industry'}));
 slots[site]=[...assigned,...industry,...others.map(id=>({id,kind:'available-industry'}))];req(new Set(slots[site].map(s=>s.id)).size===head,'next day finite slot registry');
 plots.push(...allocateCultivation(site,parcels[site]??[],Math.min(units,aliveFarms.length,15),0));
 assert.equal(new Set(plots.map(p=>p.cell)).size,plots.length);assert.ok(plots.every(p=>!c.occupied.has(p.cell)&&c.dry(p.cell)));
 const imports=events.filter(e=>e.type==='food-transfer'&&e.dst===site);const actualProcurement={intent:work.reserveIntent,assignedWorkers:trade,acceptedRoutes:routes.filter(r=>r.from===site||r.to===site).map(r=>r.id),delivered:imports.reduce((n,e)=>n+e.amount,0),transfers:imports,reserveTarget:reserveTargets[site]*prior[site].population,afterConsumption:population[site].food,authority:'actual aggregate native transport and donor stock; crop output remains detailed custody'};return {population,plots,land,labor,slots,events,productions,procurement:actualProcurement,routes:allRoutes,foodRoutes:routes.map(r=>r.id),foodNetwork,foodAuthority:'target-site intake is actual delivered crop units; other sites use original aggregate food owner; once per day, no double crop/industrial production'};
}
