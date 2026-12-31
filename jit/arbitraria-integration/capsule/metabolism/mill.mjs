import {createRegionLandscape} from '../environment/region-genesis.mjs';
import {selectMillScenario,localMaterialPath} from './regional-custody.mjs';
const check=(ok,m)=>{if(!ok)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x)),pos=x=>Number.isSafeInteger(x)&&x>0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:._-]*$/.test(x),sum=a=>a.reduce((s,v)=>s+v,0);
const scale=10000,capacities={rawLogs:240,timber:240,residue:120},recipe={id:'manual-sawing-v1',basis:'one shared dimensionless nutrient-equivalent quantum; 4 input equivalents -> 3 timber + 1 residue, rounded by origin portion',manualWorkPerInterval:30,harvestWorkPerInterval:40};
const forcing={rain:.012,evap:.008,temperature:15,light:.8,disturbance:0};
// Independent continuation from frozen A007 geography and actual site/workshop identity.
// No MET001 source quota is instantiated: each raw lot exists only after actual ecology exports it.
export function createMillSession(world,{workerLimit=null,blockedEdge=()=>false}={}){
 const {landscape}=createRegionLandscape(world.seed,{size:127,coupledMaterials:true}),initial=landscape.snapshot();
 const {scenario,binding}=selectMillScenario(initial,world);
 const ceiling=Math.min(4,Math.max(1,Math.floor(binding.actualPopulation/4))),workers=workerLimit??ceiling;
 check(Number.isSafeInteger(workers)&&workers>=0&&workers<=ceiling,'labor limit exceeds dedicated scenario capacity');
 const config={schema:1,world:'A007',worldTick:world.witnessTick,environmentStartDay:initial.day,unitsPerEquivalent:scale,binding,scenarioSource:'MET001 selection algorithm; quota ignored; actual canopy owns export',capacities:{...capacities},recipe:{...recipe},forcing:{...forcing},workers,workerCeiling:ceiling,laborBasis:'dedicated manual work fixture, bounded by actual local headcount; no simultaneous A007 simulation or claim regarding regional farm allocation'};
 let state={interval:0,used:0,raw:[],products:[],events:[]};
 const rawCount=s=>sum(s.raw.map(l=>l.remaining)),productCount=(s,k)=>sum(s.products.filter(x=>x.kind===k).map(x=>x.quantity));
 function verify(s,expectedExportQuanta){
  check(s.used>=0&&s.used<=workers&&Number.isSafeInteger(s.used),'work capacity');
  check(rawCount(s)<=capacities.rawLogs&&productCount(s,'timber')<=capacities.timber&&productCount(s,'residue')<=capacities.residue,'typed storage capacity');
  check(new Set(s.raw.map(l=>l.id)).size===s.raw.length&&new Set(s.products.map(l=>l.id)).size===s.products.length,'lot identity');
  for(const l of s.raw){check(pos(l.quantity)&&Number.isSafeInteger(l.remaining)&&l.remaining>=0&&l.remaining<=l.quantity,'raw lot balance');check(l.remaining+sum(s.products.filter(p=>p.parent===l.id).map(p=>p.quantity))===l.quantity,'origin lot conservation');}
  for(const p of s.products){const l=s.raw.find(l=>l.id===p.parent);check(l&&l.sourceCell===p.sourceCell&&pos(p.quantity)&&['timber','residue'].includes(p.kind),'product provenance');}
  const harvested=sum(s.raw.map(l=>l.quantity)),held=rawCount(s)+productCount(s,'timber')+productCount(s,'residue');check(harvested===expectedExportQuanta&&held===harvested,'ecological/material boundary conservation');
  return {harvested,held,raw:rawCount(s),timber:productCount(s,'timber'),residue:productCount(s,'residue')};
 }
 function ecological(){const f=landscape.snapshot();check(Math.abs(f.poolError)<1e-8&&f.unitsPerEquivalent===scale,'ecology pool conservation');const quanta=sum(f.materialExports.map(e=>e.quantity));check(Math.abs(f.exportedEquivalent-quanta/scale)<1e-10,'export units');return {f,quanta};}
 function work(s,cost){check(pos(cost)&&s.used+cost<=workers,'insufficient dedicated manual work');s.used+=cost;}
 function finish(s,cmd,detail,f,quanta){const counts=verify(s,quanta);const event={id:cmd.id,seq:s.events.length+1,kind:cmd.kind,interval:s.interval,environmentDay:f.day,command:copy(cmd),detail:copy(detail),workUsed:s.used,workRemaining:workers-s.used,counts};s.events.push(event);state=s;return copy(event);}
 function execute(input){
  const cmd=copy(input);check(id(cmd.id)&&!state.events.some(e=>e.id===cmd.id),'event identity');const {f,quanta}=ecological(),s=copy(state);
  if(cmd.kind==='harvest'){
   check(pos(cmd.quantity),'harvest quantity');const source=binding.sources.find(x=>x.id===cmd.source);check(source,'unknown renewable source');work(s,Math.ceil(cmd.quantity/recipe.harvestWorkPerInterval));check(rawCount(s)+cmd.quantity<=capacities.rawLogs,'raw log storage full');
   const path=localMaterialPath(f,world,binding,{source:source.id,blockedEdge}),plan=landscape.planHarvest({id:cmd.id,cell:source.cell,quantity:cmd.quantity});
   const lot={id:'raw:'+cmd.id,source:source.id,sourceCell:source.cell,worldTick:binding.worldTick,environmentDay:f.day,quantity:cmd.quantity,remaining:cmd.quantity,custody:binding.depot.id,exportId:plan.id,guildTakes:plan.takes};
   s.raw.push(lot);verify(s,quanta+cmd.quantity); // complete preflight; no ledger write before the biological debit.
   const receipt=landscape.commitHarvest(plan);const after=ecological();return finish(s,cmd,{route:path,lot,harvest:receipt},after.f,after.quanta);
  }
  if(cmd.kind==='process'){
   check(pos(cmd.quantity),'process quantity');check(rawCount(s)>=cmd.quantity,'insufficient raw logs');work(s,Math.ceil(cmd.quantity/recipe.manualWorkPerInterval));
   const route=localMaterialPath(f,world,binding,{toMill:true,blockedEdge});let remaining=cmd.quantity;const transformed=[];
   for(const l of s.raw){if(!remaining)break;const n=Math.min(l.remaining,remaining);if(!n)continue;l.remaining-=n;remaining-=n;const timber=Math.floor(n*3/4),residue=n-timber;const children=[];for(const [kind,quantity] of [['timber',timber],['residue',residue]])if(quantity){const p={id:kind+':'+cmd.id+':'+l.id,kind,quantity,parent:l.id,sourceCell:l.sourceCell,processId:cmd.id,custody:binding.workshop.id,environmentDay:f.day};s.products.push(p);children.push(p);}transformed.push({parent:l.id,input:n,timber,residue,children});
   }
   check(remaining===0,'incomplete recipe');verify(s,quanta);return finish(s,cmd,{route,recipe:recipe.id,facility:binding.workshop.id,transformed},f,quanta);
  }
  if(cmd.kind==='advance'){s.interval++;s.used=0;verify(s,quanta);const after=landscape.step(forcing);check(after.day===f.day+1&&Math.abs(after.poolError)<1e-8,'step conservation');return finish(s,cmd,{forcing:copy(forcing),previousDay:f.day},after,quanta);}
  throw Error('unknown mill command');
 }
 function snapshot(){const {f,quanta}=ecological(),counts=verify(state,quanta);return copy({config,state,counts,environmentDay:f.day,environmentEquivalent:f.environmentEquivalent,exportedEquivalent:f.exportedEquivalent,initialEquivalent:f.initialEquivalent,poolError:f.poolError,sourceCells:binding.sources.map(s=>({id:s.id,cell:s.cell,cover:f.cells[s.cell].cover,nutrient:f.cells[s.cell].nutrient,detritus:f.cells[s.cell].detritus,depth:f.land.water.depth[s.cell]})),exports:f.materialExports});}
 return {execute,snapshot,frame:()=>landscape.snapshot(),verify:()=>{const {quanta}=ecological();verify(state,quanta);return true;}};
}

// Reusable validated metabolic coefficients; MET003 inherits the exact recipe and unit contract.
export const MILL_CONTRACT=Object.freeze({scale,capacities:Object.freeze({...capacities}),recipe:Object.freeze({...recipe}),forcing:Object.freeze({...forcing})});
