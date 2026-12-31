import {livingLandscape} from './capsule/environment/ecology-site.mjs';
import {intervalWeather} from './capsule/metabolism/season.mjs';
import {advanceDailyCivic,prepareDailyCivic} from './daily-civic-v3.mjs';
import {planFarmDay,FARM_POLICY} from './farm-planner.mjs';
import {makeCalendar} from './time-kernel-v2.mjs';
const req=(v,m)=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),sum=q=>q.reduce((a,b)=>a+b,0),sha=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof x==='string'?new TextEncoder().encode(x):x)),v=>v.toString(16).padStart(2,'0')).join(''),digest=x=>sha(JSON.stringify(x));
export {digest};
function quantized(depth){return depth.map(x=>Math.round(x*10000)/10000);}
function waterReceipt(frame){const w=frame.land.water;return {input:w.input,exported:w.exported,evaporated:w.evaporated,storage:w.storage,residual:w.input-w.exported-w.evaporated-w.storage};}
function ecologyReceipt(frame){return {poolError:frame.poolError,environmentEquivalent:frame.environmentEquivalent,exportedEquivalent:frame.exportedEquivalent,initialEquivalent:frame.initialEquivalent,guilds:frame.guilds};}
function checkLane(anchor,physical,plots){
 const {water:w,geology:g}=physical.land,n=g.entities.region.data.size,sp=g.entities.region.data.spacing,half=(n-1)*sp/2,H=g.entities.region.data.heights;
 const blocked=[];const dry=i=>!w.ocean[i]&&w.depth[i]<=.1;
 for(const l of anchor.lanes)for(const i of l.cells)if(!dry(i))blocked.push({cell:i,reason:'wet route',depth:w.depth[i]});
 const farm=plots.map(p=>({cell:p.cell,x:p.cell%n*sp-half,z:Math.floor(p.cell/n)*sp-half,r:sp*.46*Math.sqrt(Math.max(0,Math.min(1,p.coverage)))}));
 // Revalidate exact approved microlane against actual new five-row cultivated surface.
 for(const l of anchor.lanes)for(let i=1;i<l.route.points.length;i++){const a=l.route.points[i-1],b=l.route.points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.1);for(let j=0;j<=steps;j++){const x=a[0]+(b[0]-a[0])*j/steps,z=a[2]+(b[2]-a[2])*j/steps;const hit=farm.find(p=>Math.abs(x-p.x)<p.r+.13&&Array.from({length:5},(_,k)=>p.z-p.r+2*p.r*(k+1)/6).some(zz=>Math.abs(z-zz)<.13));if(hit&&!blocked.some(q=>q.cell===hit.cell&&q.reason==='cultivated row'))blocked.push({cell:hit.cell,reason:'cultivated row'});}}
 const face=anchor.placement.cell,origin=anchor.placement.originCell,workface=dry(face)&&dry(origin);
 return {open:blocked.length===0&&workface,workface,blocked,originDepth:w.depth[origin],stationDepth:w.depth[face]};
}
export async function createDailyOwner(recipe,anchor,plants,{wetControl=false,suppressFarm=false,daySeconds=600,startMinute=480}={}){
 req(recipe.anchorRevision===anchor.revision&&recipe.environmentDigest===anchor.environmentDigest&&recipe.terrainEpoch===0,'exact owner anchor');
 req(recipe.initialHeights?.length===127**2,'exact native initial elevations');
 // Transcendental terrain genesis is not bit-identical across V8 versions. Use its actual paid-for source heights, then execute unchanged live environmental operators.
 const landscape=livingLandscape({size:127,spacing:4,heights:recipe.initialHeights,ancestry:'generated'},{erosion:0,coupledMaterials:true});
 let f=landscape.snapshot(),n=f.day;
 req(JSON.stringify(f.history)===JSON.stringify(recipe.weatherHistory.slice(0,n)),'genesis weather prefix');
 function harvestAtDay(){for(const e of recipe.exports.filter(x=>x.day===n)){const plan=landscape.planHarvest({id:e.id,cell:e.cell,quantity:e.quantity});req(JSON.stringify(e)===JSON.stringify(plan),'native historical harvest plan identity');landscape.commitHarvest(plan);}}
 harvestAtDay();while(n<recipe.day){landscape.step(recipe.weatherHistory[n]);n++;harvestAtDay();}
 f=landscape.snapshot();req(await digest(f)===recipe.environmentDigest,'exact environment owner reconstruction');
 const reserved=[anchor.operator.slot,...anchor.lanes.map((_,i)=>anchor.availableSlots[i+1])];
 req(reserved.every(id=>recipe.slots[anchor.binding.site].some(s=>s.id===id&&s.kind==='available-industry')),'actual stable worker reservations');
 let population=cp(recipe.population),environmentDigest=recipe.environmentDigest,day=recipe.day,interval=recipe.interval,tick=recipe.tick,priorRevision=recipe.anchorRevision,credit=0,tracedHarvest=0,tracedDelivered=0,prepared=null;
 const calendar=makeCalendar({daySeconds,startMinute,startDay:recipe.day}),eligible=recipe.slots[anchor.binding.site].filter(x=>x.kind==='farm').map(x=>x.id);let plan=planFarmDay({recipe,anchor,plants,frame:f,plots:recipe.plots,eligible:suppressFarm?[]:eligible,day,dayStart:0,dayEnd:calendar.validUntil,first:true});plan.digest=await digest(plan);const initialPlan=cp(plan),farms=plan.actors.map(a=>a.id);let priorRoster=plan.actors.map(a=>({...a,lots:[]}));
 const history=[],checkpoint=()=>cp({day,interval,tick,population,environmentDigest,priorRevision,history,reserved,credit,tracedHarvest,tracedDelivered,planDigest:plan.digest});
 async function prepare(){req(!prepared,'daily environment already prepared');const weather=intervalWeather(recipe.calendar,interval+1);
 // Optional matched control uses the already declared wet forcing instead of summer.
 // It is a new explicit counterfactual, never a recorded weather or arbitrary route closure.
 if(wetControl){weather.phase='matched-native-wet-control';weather.forcing=cp(recipe.calendar.segments[0].forcing);}
 const before=f;const next=landscape.step(weather.forcing);
 req(next.day===day+1&&next.land.geology.entities.region.data.epoch===recipe.terrainEpoch,'daily owner terrain identity');
 req(next.land.geology.entities.region.data.heights.every((x,i)=>x===before.land.geology.entities.region.data.heights[i]),'ambient daily horizon must not regenerate terrain');
 const w=waterReceipt(next),e=ecologyReceipt(next);
 req(Math.abs(w.residual)<=1e-8*Math.max(1,w.input)&&Math.abs(e.poolError)<1e-8&&next.exportedEquivalent===before.exportedEquivalent,'native water/ecological custody balance');
 prepared={next,weather,w,e,staticCivic:prepareDailyCivic(recipe.world,recipe.active,recipe.physical,population,next)};return {day:next.day,phase:weather.phase};}
 async function commit(work){
 req(prepared&&work?.day===day&&work.site===anchor.binding.site&&work.planDigest===plan.digest&&work.creditedBefore===credit,'exact sealed work and prepared environment');req(work.totalHarvest===work.totalDelivered+work.held&&work.units===Math.floor((work.totalDelivered-credit)/FARM_POLICY.quantaPerFood)&&work.creditQuanta===work.units*FARM_POLICY.quantaPerFood,'actual crop credit conservation');
 const available=new Map(priorRoster.flatMap(a=>a.lots).map(l=>[l.id,l])),newExpected=new Map(plan.assignments.flatMap(a=>a.jobs.filter(j=>j.kind==='harvest').map(j=>[j.lot,{quantity:j.quantity,plot:j.plot,actor:a.id,area:j.area}]))),seen=new Set();let added=0,delivered=0;
 function own(l){req(!seen.has(l.id),'duplicate crop custody '+l.id);seen.add(l.id);const old=available.get(l.id),q=newExpected.get(l.id);if(old){req(JSON.stringify(old)===JSON.stringify(l),'held crop identity');available.delete(l.id);}else{req(q&&q.quantity===l.quantity&&q.plot===l.plot&&q.actor===l.actor&&q.area===l.area,'unearned crop lot');added+=l.quantity;}}
 for(const d of work.deliveries){const a=plan.assignments.find(a=>a.id===d.actor),job=a?.jobs.find(j=>j.kind==='unload'&&j.end===d.at&&j.facility===d.facility&&j.face===d.face);req(job&&JSON.stringify(job.to)===JSON.stringify(d.point)&&d.quantity===sum(d.lots.map(l=>l.quantity)),'unadmitted actual crop delivery face');for(const l of d.lots)own(l);delivered+=d.quantity;}
 for(const a of work.roster){const a0=plan.actors.find(x=>x.id===a.id),jobs=plan.assignments.find(x=>x.id===a.id).jobs;req(a0&&JSON.stringify(a.point)===JSON.stringify(jobs.at(-1)?.to??a0.point)&&sum(a.lots.map(l=>l.quantity))<=a.capacity,'farm actor endpoint/capacity');for(const l of a.lots)own(l);}
 req(available.size===0&&work.totalHarvest-tracedHarvest===added&&work.totalDelivered-tracedDelivered===delivered&&work.completedPlots===Array.from(seen).filter(id=>newExpected.has(id)).length,'actual work lot sequence and total');req(added>=0&&work.roster.length===farms.length&&new Set(work.roster.map(a=>a.id)).size===farms.length,'actual farm registry');
 const {next,weather,w,e,staticCivic}=prepared;
 const civic=advanceDailyCivic(recipe.world,recipe.active,recipe.physical,population,next,anchor.binding.site,reserved,tick+1,work,farms,staticCivic);req(civic.population[anchor.binding.site].produced-population[anchor.binding.site].produced===work.units,'no double aggregate crop credit');
 const nextPlan=planFarmDay({recipe,anchor,plants,frame:next,plots:civic.plots,roster:work.roster,eligible:suppressFarm?[]:civic.slots[anchor.binding.site].filter(s=>s.kind==='farm').map(s=>s.id),day:day+1,dayStart:plan.dayEnd,dayEnd:plan.dayEnd+calendar.dayTicks});nextPlan.digest=await digest(nextPlan);
 const delta={production:0,consumption:0,imports:0,exports:0,births:0,deaths:0,food:0,population:0};
 for(const [id,p]of Object.entries(civic.population)){const q=population[id];for(const [field,key]of [['produced','production'],['consumed','consumption'],['imports','imports'],['exports','exports'],['births','births'],['deaths','deaths'],['food','food'],['population','population']])delta[key]+=p[field]-q[field];}
 req(delta.food===delta.production-delta.consumption+delta.imports-delta.exports&&delta.imports===delta.exports&&delta.population===delta.births-delta.deaths,'regional balance');
 const env=await digest(next),depth=quantized(next.land.water.depth),depthDigest=await digest(depth);
 const report={schema:1,day:day+1,tick:tick+1,interval:interval+1,priorRevision,priorEnvironmentDigest:environmentDigest,environmentDigest:env,weather,water:w,ecology:e,delta,food:sum(Object.values(civic.population).map(x=>x.food)),population:sum(Object.values(civic.population).map(x=>x.population)),populationBySite:civic.population,plots:civic.plots.map(p=>[p.cell,p.coverage]),slots:civic.slots,route:checkLane(anchor,next,civic.plots),regionalRoutes:{open:civic.routes.filter(x=>x.status==='open').length,total:civic.routes.length,foodRoutes:civic.foodRoutes},reserved,depthDigest,workSeal:cp(work),farmPlan:nextPlan,foodAuthority:civic.foodAuthority,authority:'native living landscape and original regional economy advanced once; local typed custody remains in temporal owner'};
 const revision=await digest(report);const packet={...report,revision,depth};
 day++;interval++;tick++;f=next;population=civic.population;environmentDigest=env;priorRevision=revision;credit+=work.creditQuanta;tracedHarvest=work.totalHarvest;tracedDelivered=work.totalDelivered;priorRoster=cp(work.roster);plan=nextPlan;prepared=null;history.push({day,revision,environmentDigest:env});
 return packet;}
 return {prepare,commit,checkpoint,initialPlan,initial:{day,environmentDigest,water:waterReceipt(f),ecology:ecologyReceipt(f),population:cp(population),reserved}};
}
