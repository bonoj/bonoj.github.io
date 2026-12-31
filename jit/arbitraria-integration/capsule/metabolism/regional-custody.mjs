import {createCustody} from './custody.mjs';
import {regionalNetwork} from '../civilization/regional-network.mjs';
import {coveredCells} from '../architecture/relational-footprint.mjs';
import {routeBlocker} from '../architecture/route-blocker.mjs';
import {roleAt} from '../architecture/occupation.mjs';
const check=(v,m)=>{if(!v)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x));
const materialDefs=[{id:'logs',unit:'declared log quantum',meaning:'finite modeled harvest entitlement converted to custody; not kg or biological biomass'},{id:'stone',unit:'declared stone quantum',meaning:'finite scenario deposit; no geological composition or ore inference'}];
function context(frame,world){
 const g=frame.land.geology.entities.region.data,w=frame.land.water,n=g.size,s=g.spacing,half=(n-1)*s/2,tick=world.witnessTick;
 check(world.kind==='civilizations-staged-construction'&&world.componentFamilies&&world.stagedConstruction&&Number.isSafeInteger(tick),'regional witness identity');
 const point=i=>[i%n*s-half,g.heights[i],Math.floor(i/n)*s-half],dry=i=>Number.isSafeInteger(i)&&i>=0&&i<n*n&&!w.ocean[i]&&w.depth[i]<=.1;
 const adjacent=i=>[i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*(n-1)?i+n:-1].filter(j=>j>=0);
 const rect=b=>({x:b.x,z:b.z,width:b.size[0],depth:b.size[2],angle:b.angle??0}),grid={size:n,spacing:s};
 const active=world.buildings.filter(b=>{const e=b.stageHistory.findLast(e=>e.tick<=tick);return e&&!['cancelled','salvaged'].includes(e.stage);});
 const footprints=new Map(active.map(b=>[b.id,coveredCells(rect(b),grid)])),occupied=new Set([...footprints.values()].flat()),farms=new Set((world.cultivationFrames.findLast(f=>f.tick<=tick)?.plots??[]).map(p=>p[0]));
 const frameDepots=world.depotFrames.findLast(f=>f.tick<=tick),depots=frameDepots.sites.flatMap(r=>r.depots.map(d=>({id:d[0],site:r.site,priorAggregateQuantity:d[1],priorAggregateCapacity:d[2]}))).sort((a,b)=>a.id.localeCompare(b.id));
 const block=routeBlocker(grid,active,point),edge=(i,j,policy)=>dry(i)&&dry(j)&&Math.abs(g.heights[i]-g.heights[j])/s<=.2&&!block(i,j)&&!policy(i,j);
 const workfaces=b=>[...new Set((footprints.get(b.id)??[]).flatMap(adjacent))].filter(i=>dry(i)&&!occupied.has(i)).sort((a,c)=>Math.hypot(point(a)[0]-b.x,point(a)[2]-b.z)-Math.hypot(point(c)[0]-b.x,point(c)[2]-b.z)||a-c);
 const sourceCell=i=>dry(i)&&!occupied.has(i)&&!farms.has(i)&&adjacent(i).every(j=>Math.abs(g.heights[i]-g.heights[j])/s<=.2);
 const logQuota=i=>Math.floor((frame.cells[i].cover[0]+frame.cells[i].cover[1])*s*s*100);
 return {frame,world,g,w,n,s,tick,point,dry,adjacent,edge,workfaces,sourceCell,logQuota,depots,occupied,farms,active,block};
}
function reachable(c,start,site,radius=36){const seen=new Set([start]),q=[start];for(let k=0;k<q.length;k++){const i=q[k];for(const j of c.adjacent(i)){if(seen.has(j)||!c.edge(i,j,()=>false))continue;const p=c.point(j);if(Math.hypot(p[0]-site.x,p[2]-site.z)>radius+c.s)continue;seen.add(j);q.push(j);}}return q.filter(i=>{const p=c.point(i);return c.sourceCell(i)&&Math.hypot(p[0]-site.x,p[2]-site.z)<=radius;});}
export function selectScenario(frame,world,{depotFilter=()=>true,acceptScenario=()=>true}={}){
 const c=context(frame,world);for(const d of c.depots){if(!depotFilter(d))continue;const b=world.buildings.find(b=>b.id===d.id),site=world.sites.find(s=>s.id===d.site);if(!b||!site||roleAt(b,c.tick)!=='warehouse')continue;for(const workface of c.workfaces(b)){
  const cells=reachable(c,workface,site).filter(i=>i!==workface),dist=i=>Math.hypot(c.point(i)[0]-site.x,c.point(i)[2]-site.z),order=(a,b)=>dist(a)-dist(b)||a-b;
  const woods=cells.filter(i=>c.logQuota(i)>=12).sort(order).slice(0,2);const rock=cells.filter(i=>!woods.includes(i)).sort((a,b)=>c.logQuota(a)-c.logQuota(b)||order(a,b))[0];if(woods.length!==2||rock===undefined)continue;
  const sources=woods.map(i=>({id:'source:logs:'+i,material:'logs',cell:i,quantity:c.logQuota(i),provenance:{region:'region',cell:i,worldTick:c.tick,basis:'declared proxy entitlement: floor((willow cover + chestnut cover)*cell area*100)',cover:[...frame.cells[i].cover.slice(0,2)],area:c.s*c.s,coefficient:100,mode:'scenario declaration; not calibrated biomass'}}));
  sources.push({id:'source:stone:'+rock,material:'stone',cell:rock,quantity:24,provenance:{region:'region',cell:rock,worldTick:c.tick,basis:'explicit scenario reserve 24 stone quanta at reachable dry cell; no mineral inference from elevation or cover',mode:'declared scenario deposit'}});
  const scenario={schema:1,world:'A007',worldTick:c.tick,region:'region',depot:{id:'depot:'+d.id,building:d.id,site:d.site,workface,priorAggregateQuantity:d.priorAggregateQuantity,priorAggregateCapacity:d.priorAggregateCapacity,capacity:{logs:20,stone:12},capacityBasis:'separate declared typed test capacities; not a conversion of legacy aggregate depot volume'},sources,materials:copy(materialDefs),workOrder:{id:'work-order:fixture',reference:'fixture:typed-custody',kind:'work-order',capacity:null,qualification:'custody handoff comparator only; not a commissioned structure, bill or physical consumption'}};if(acceptScenario(scenario))return scenario;
 }}throw Error('no reachable A007 warehouse and distinct source cells');
}
export function createRegionalSession(frame,world,scenario,{blockedEdge=()=>false}={}){
 const c=context(frame,world),d=scenario.depot,b=world.buildings.find(b=>b.id===d.building),site=world.sites.find(s=>s.id===d.site);
 check(scenario.schema===1&&scenario.world==='A007'&&scenario.worldTick===c.tick&&scenario.region==='region'&&b&&site&&roleAt(b,c.tick)==='warehouse'&&c.depots.some(x=>x.id===b.id&&x.site===site.id&&x.priorAggregateQuantity===d.priorAggregateQuantity&&x.priorAggregateCapacity===d.priorAggregateCapacity)&&d.id==='depot:'+b.id&&c.workfaces(b).includes(d.workface),'historical depot/workface');
 check(JSON.stringify(scenario.materials)===JSON.stringify(materialDefs),'material definitions');
 const sources=new Map();for(const s of scenario.sources){check(!sources.has(s.id)&&s.id==='source:'+s.material+':'+s.cell&&['logs','stone'].includes(s.material)&&c.sourceCell(s.cell)&&s.cell!==d.workface&&!Array.from(sources.values()).some(x=>x.cell===s.cell)&&Number.isSafeInteger(s.quantity)&&s.quantity>0,'source identity or access');check(s.provenance?.region==='region'&&s.provenance.cell===s.cell&&s.provenance.worldTick===c.tick&&typeof s.provenance.basis==='string','source provenance');const p=c.point(s.cell);check(Math.hypot(p[0]-site.x,p[2]-site.z)<=36,'source catchment');if(s.material==='logs')check(s.quantity===c.logQuota(s.cell)&&JSON.stringify(s.provenance.cover)===JSON.stringify(frame.cells[s.cell].cover.slice(0,2))&&s.provenance.area===c.s*c.s&&s.provenance.coefficient===100,'forest proxy entitlement mismatch');if(s.material==='stone')check(s.provenance.mode==='declared scenario deposit','stone declaration required');sources.set(s.id,s);}
 const genesis={schema:1,materials:scenario.materials,accounts:[...scenario.sources.map(s=>({id:s.id,kind:'source',location:{region:'region',cell:s.cell,worldTick:c.tick},capacity:null})),{id:d.id,kind:'depot',location:{building:d.building,site:d.site,workface:d.workface,worldTick:c.tick},capacity:d.capacity,capacityBasis:d.capacityBasis},scenario.workOrder],lots:scenario.sources.map(s=>({id:'lot:'+s.id,material:s.material,source:s.id,quantity:s.quantity,provenance:s.provenance}))};
 const ledger=createCustody(genesis);
 function proof(source){const entry='workface:'+d.building,occup={state:{entities:{[source.id]:{type:'settlement',data:{id:source.id,cell:source.cell}},[entry]:{type:'settlement',data:{id:entry,cell:d.workface}}}}},routes=regionalNetwork(frame,occup,{blockedEdge:(i,j)=>c.block(i,j)||blockedEdge(i,j)}),r=routes[0];check(r&&r.path.length>1,'source unreachable');const path=r.from===source.id?r.path:r.path.slice().reverse();check(path[0]===source.cell&&path.at(-1)===d.workface&&path.slice(1).every((j,i)=>c.adjacent(path[i]).includes(j)&&c.edge(path[i],j,blockedEdge)),'invalid route');const p={mode:'reachable-source-to-store',source:source.id,destination:d.id,sourceCell:source.cell,workface:d.workface,path,distance:r.distance,worldTick:c.tick,qualification:'atomic source-to-store custody fixture; transit time and capacity deferred'};return p;}
 function execute(input){const cmd=copy(input);if(cmd.kind==='extract'){const s=sources.get(cmd.source);check(s&&s.material===cmd.material&&cmd.destination===d.id,'wrong source, material or depot');cmd.access=proof(s);}return ledger.transact(cmd);}
 return {execute,snapshot:ledger.snapshot,verify:ledger.verify,genesis:ledger.genesis,accessProof:source=>{const s=sources.get(source);check(s,'unknown source');return copy(proof(s));}};
}

// Same historical site/depot/source geometry, but no MET001 quota ledger is instantiated.
// MET002 uses these queries to bind real workfaces and current dry access to actual ecology exports.
function pathBetween(c,from,to,blockedEdge=()=>false){
 check(from.cell!==to.cell&&c.dry(from.cell)&&c.dry(to.cell),'invalid transfer endpoints');
 const occ={state:{entities:{[from.id]:{type:'settlement',data:from},[to.id]:{type:'settlement',data:to}}}},r=regionalNetwork(c.frame,occ,{blockedEdge:(i,j)=>c.block(i,j)||blockedEdge(i,j)})[0];check(r&&r.path.length>1,'local route unreachable');
 const path=r.from===from.id?r.path:r.path.slice().reverse();check(path[0]===from.cell&&path.at(-1)===to.cell&&path.slice(1).every((j,i)=>c.adjacent(path[i]).includes(j)&&c.edge(path[i],j,blockedEdge)),'local route invalid');
 return {from:from.id,to:to.id,path,distance:r.distance,worldTick:c.tick};
}
export function bindLocalMill(frame,world,scenario){
 const c=context(frame,world),d=scenario.depot,b=world.buildings.find(b=>b.id===d.building),site=world.sites.find(s=>s.id===d.site);
 check(b&&site&&roleAt(b,c.tick)==='warehouse'&&c.depots.some(r=>r.id===b.id&&r.site===site.id)&&c.workfaces(b).includes(d.workface),'historical warehouse');
 const candidates=world.buildings.filter(x=>x.site===site.id&&roleAt(x,c.tick)==='workshop');
 candidates.sort((a,x)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(x.x-b.x,x.z-b.z)||a.id.localeCompare(x.id));
 const pop=world.history.find(h=>h.tick===c.tick)?.sitePopulation?.[site.id];check(Number.isSafeInteger(pop)&&pop>0,'actual local headcount missing');
 for(const workshop of candidates)for(const workface of c.workfaces(workshop)){
 if(workface===d.workface)continue;try{const path=pathBetween(c,{id:d.id,cell:d.workface},{id:workshop.id,cell:workface});return {site:site.id,actualPopulation:pop,depot:{id:d.id,building:b.id,workface:d.workface},workshop:{id:workshop.id,workface,role:'workshop'},sources:scenario.sources.filter(s=>s.material==='logs').map(s=>({id:s.id,cell:s.cell})),initialPath:path,worldTick:c.tick};}catch(e){if(e.message!=='local route unreachable')throw e;}
 }throw Error('no actual reachable same-site workshop for MET001 depot');
}
export function localMaterialPath(frame,world,binding,{source=null,toMill=false,blockedEdge=()=>false}={}){
 const c=context(frame,world),d=binding.depot,w=binding.workshop,b=world.buildings.find(x=>x.id===d.building),m=world.buildings.find(x=>x.id===w.id);
 check(binding.worldTick===c.tick&&b&&m&&b.site===binding.site&&m.site===binding.site&&roleAt(b,c.tick)==='warehouse'&&roleAt(m,c.tick)==='workshop'&&c.workfaces(b).includes(d.workface),'historical site or wet depot workface');
 if(toMill){check(c.workfaces(m).includes(w.workface),'wet mill workface');return pathBetween(c,{id:d.id,cell:d.workface},{id:w.id,cell:w.workface},blockedEdge);}
 const s=binding.sources.find(s=>s.id===source);check(s&&c.sourceCell(s.cell)&&Math.hypot(c.point(s.cell)[0]-world.sites.find(x=>x.id===binding.site).x,c.point(s.cell)[2]-world.sites.find(x=>x.id===binding.site).z)<=36,'source cell absent, wet or occupied');
 return pathBetween(c,{id:s.id,cell:s.cell},{id:d.id,cell:d.workface},blockedEdge);
}

export function selectMillScenario(frame,world){let binding=null;const scenario=selectScenario(frame,world,{depotFilter:d=>world.buildings.some(b=>b.site===d.site&&roleAt(b,world.witnessTick)==='workshop'),acceptScenario:s=>{try{binding=bindLocalMill(frame,world,s);return true;}catch(e){if(e.message==='no actual reachable same-site workshop for MET001 depot')return false;throw e;}}});return {scenario,binding};}

// Per-interval traversal of actual current environmental edges; no teleport on route failure.
export function cargoAccess(frame,world,binding,{blockedEdge=()=>false}={}){const c=context(frame,world),d=binding.depot,m=binding.workshop,warehouse=world.buildings.find(x=>x.id===d.building),workshop=world.buildings.find(x=>x.id===m.id);check(binding.worldTick===c.tick&&warehouse&&workshop&&roleAt(warehouse,c.tick)==='warehouse'&&roleAt(workshop,c.tick)==='workshop','cargo binding');const endpoints=new Map([...binding.sources.map(s=>[s.id,s.cell]),[d.id,d.workface],[m.id,m.workface]]);function edge(i,j){if(!c.adjacent(i).includes(j))return {accepted:false,reason:'noncardinal edge'};if(!c.dry(i))return {accepted:false,reason:'wet departure cell',depth:c.w.depth[i]};if(!c.dry(j))return {accepted:false,reason:'wet next cell',depth:c.w.depth[j]};if(Math.abs(c.g.heights[i]-c.g.heights[j])/c.s>.2)return {accepted:false,reason:'grade'};if(c.block(i,j))return {accepted:false,reason:'occupied corridor'};if(blockedEdge(i,j))return {accepted:false,reason:'closed edge'};return {accepted:true};}function endpoint(account){const cell=endpoints.get(account);check(cell!==undefined,'unknown cargo endpoint');return cell;}function route(from,to,{current=null}={}){const a=current??endpoint(from),b=endpoint(to);check(a!==b&&c.dry(a)&&c.dry(b),'wet cargo endpoint');return pathBetween(c,{id:current===null?from:'cargo:current',cell:a},{id:to,cell:b},blockedEdge);}return {edge,route,endpoint,dry:c.dry,depth:i=>c.w.depth[i]};}
