// AGR04B bounded procurement uses the same native aggregate food routes,
// observed opening stocks/land/labor, and actual farm assignment tradeoff.
// No emergency phantom stock, no route/food credit from the forecast.
import {allocateLabor} from './capsule/civilization/regional-labor.mjs';
import {planFarmDay} from './farm-planner-v10.mjs';
export const RESERVE_DAYS=3,MAX_RESERVE_WORKERS=2;
const sum=a=>a.reduce((s,v)=>s+v,0),cap=r=>Math.max(1,Math.floor(100/r.distance));
export function chooseReservePlan(args,population,prepared,{enabled=true}={}){
 const {recipe,anchor,eligible}=args,site=anchor.binding.site,q=population[site],p=planFarmDay({...args,reserveWorkers:[]}),base=p.diagnostics.plannedQuanta/1000,need=Math.max(0,RESERVE_DAYS*q.population-q.food-base);
 const labor=allocateLabor(recipe.world.sites,population,prepared.land,recipe.active,{},1.18),routes=[];
 if(enabled&&need>0){for(const route of prepared.foodNetwork.routes.filter(r=>r.status==='open'&&(r.from===site||r.to===site))){const src=route.from===site?route.to:route.from,other=population[src],spec=recipe.world.sites.find(s=>s.id===src);if(!other||labor[src].extraction<1)continue;
  const units=Math.min(labor[src].farm,4+recipe.active.filter(b=>b.site===src).length*2,Math.floor(prepared.land[src]/12)),expected=Math.floor(units*1.18*(spec.score>0?1.5:1.2)),surplus=Math.max(0,other.food+expected-2*other.population),quantity=Math.min(surplus,cap(route),Math.ceil(need));if(quantity>0)routes.push({id:route.id,src,dst:site,quantity,capacity:cap(route),distance:route.distance,observedStock:other.food,projectedProduction:expected,donorReserve:2*other.population});}}
 routes.sort((a,b)=>b.quantity-a.quantity||a.distance-b.distance||a.id.localeCompare(b.id));
 const held=new Set(args.roster.filter(a=>a.lots?.length).map(a=>a.id)),candidates=[...(args.externalSlots??[]).map(id=>({id,planned:0,external:true})),...p.assignments.filter(a=>eligible.includes(a.id)&&!held.has(a.id)&&!args.roster.some(x=>x.id===a.id&&x.admission)).map(a=>({id:a.id,planned:sum(a.jobs.filter(j=>j.kind==='harvest').map(j=>j.quantity)),external:false}))].sort((a,b)=>a.planned-b.planned||Number(b.external)-Number(a.external)||a.id.localeCompare(b.id));
 let best=p,bestNet=0,chosen=[],reserved=[];for(let n=1;n<=Math.min(MAX_RESERVE_WORKERS,routes.length,candidates.length);n++){const workers=candidates.slice(0,n).map(a=>a.id),trial=planFarmDay({...args,reserveWorkers:workers}),lost=(p.diagnostics.plannedQuanta-trial.diagnostics.plannedQuanta)/1000,importPotential=Math.min(need+Math.max(0,lost),sum(routes.slice(0,n).map(r=>r.quantity))),gain=importPotential-lost;if(trial.assignments.some(a=>workers.includes(a.id)&&a.jobs.length)||trial.diagnostics.planting<p.diagnostics.planting||trial.diagnostics.seedTransfers<p.diagnostics.seedTransfers||trial.diagnostics.nurseryHarvests<p.diagnostics.nurseryHarvests)continue;if(gain>bestNet+1e-8){best=trial;bestNet=gain;chosen=routes.slice(0,n);reserved=workers;}}
 best.reserveIntent={schema:1,enabled,targetDays:RESERVE_DAYS,openingFood:q.food,population:q.population,baselinePlannedQuanta:p.diagnostics.plannedQuanta,chosenPlannedQuanta:best.diagnostics.plannedQuanta,forecastGap:need,workers:reserved,externalWorkers:reserved.filter(id=>(args.externalSlots??[]).includes(id)),routes:chosen,importPotential:sum(chosen.map(r=>r.quantity)),farmOpportunityQuanta:p.diagnostics.plannedQuanta-best.diagnostics.plannedQuanta,netExpected:bestNet,authority:'planning only; actual route, donor surplus, endpoint labor, and conserved transfer rechecked at daily gate'};
 return best;
}
