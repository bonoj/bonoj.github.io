import {livingLandscape as legacyLandscape} from './ecology-site-v4.mjs';
import {advancePropagules,propagationGenesis,successionSummary,PROPAGATION_POLICY} from './propagation-v1.mjs';
import {GUILDS} from '../qualification/sylva/ecology.mjs';
import {evolveLandscape} from './landscape-site.mjs';
// Nutrient-equivalent pools, not calibrated carbon or species population.
export function livingLandscape(descriptor,options={}){
 if(!options.propagationLayout)return legacyLandscape(descriptor,options);
 const land=evolveLandscape(descriptor,options),N=descriptor.size**2;
 const habitatGrid=options.habitatGrid,layout=options.propagationLayout,scope=options.propagationScope;if(habitatGrid.length!==N||layout.n!==descriptor.size||!scope)throw Error('propagation grid extent/scope');let habitatFlux=null,seedFlux=null,disturbanceReceipt=null,seedHistory={transported:[0,0,0,0,0],blocked:[0,0,0,0,0],decayed:[0,0,0,0,0],germinated:[0,0,0,0,0],produced:[0,0,0,0,0],disturbedUnits:[0,0,0,0,0],transferEdges:0};
 let cells=propagationGenesis(layout),day=0,history=[],materialExports=[],exportedEquivalent=0;
 const coupled=options.coupledMaterials===true,unitsPerEquivalent=10000,minimumCanopy=.004,cropUnitsPerEquivalent=1000000;let cropAccounting=null;
 const cropStored=()=>cropAccounting?Object.values(cropAccounting.pools).reduce((a,b)=>a+b.units,0):0,cropExport=()=>cropAccounting?cropAccounting.exportedUnits/cropUnitsPerEquivalent:0;const total=()=>cells.reduce((s,p)=>s+p.nutrient+p.detritus+p.cover.reduce((a,b)=>a+b,0)+p.seeds.reduce((a,b)=>a+b,0)/PROPAGATION_POLICY.unitsPerEquivalent,0)+(cropStored()+(cropAccounting?Object.values(cropAccounting.organic).reduce((a,b)=>a+b,0):0))/cropUnitsPerEquivalent,initial=total();
 function step({rain=.01,evap=.005,temperature=15,light=.8,disturbance=0}={}){
 if(![temperature,light,disturbance].every(Number.isFinite)||light<0||light>1||disturbance<0||disturbance>1)throw Error('ecological forcing');
 const s=land.step({rain,evap});
 const actual=advancePropagules(cells,layout,habitatGrid,{scope,day:day+1,heights:descriptor.heights,water:s.water,moisture:s.moisture,forcing:{temperature,light,disturbance},disturbance:options.localDisturbance===true});cells=actual.cells;habitatFlux=actual.habitatFlux;seedFlux=actual.seedFlux;if(actual.disturbanceReceipt)disturbanceReceipt=actual.disturbanceReceipt;for(const k of ['transported','blocked','decayed','germinated','produced','disturbedUnits'])for(let j=0;j<5;j++)seedHistory[k][j]+=seedFlux[k][j];seedHistory.transferEdges+=seedFlux.transferEdges;
 day++;history.push({rain,evap,temperature,light,disturbance});
 if(Math.abs(total()+exportedEquivalent+cropExport()-initial)>1e-8||cells.some(p=>p.nutrient< -1e-12||p.detritus<0||p.cover.some(v=>v<0)||p.seeds.some(v=>!Number.isSafeInteger(v)||v<0)||p.cover.reduce((a,b)=>a+b,0)>1+1e-12))throw Error('ecology invariant');
 return snapshot();
 }
 // Coupled mode owns the actual living canopy pool. Export quanta map exactly to nutrient-equivalent cover, never kilograms.
 function planHarvest({id,cell,quantity}){
 if(!coupled||typeof id!=='string'||!id||materialExports.some(e=>e.id===id)||!Number.isSafeInteger(cell)||cell<0||cell>=N||!Number.isSafeInteger(quantity)||quantity<=0)throw Error('invalid coupled harvest');
 const water=land.snapshot().water;if(water.ocean[cell]||water.depth[cell]>.1)throw Error('wet harvest cell');
 const before=cells[cell].cover.slice(0,2),available=before.map(v=>Math.max(0,Math.floor((v-minimumCanopy)*unitsPerEquivalent+1e-9))),takes=[0,0];
 let left=quantity;for(const g of [0,1].sort((a,b)=>available[b]-available[a]||a-b)){takes[g]=Math.min(left,available[g]);left-=takes[g];}if(left)throw Error('insufficient actual canopy');
 const after=before.map((v,g)=>v-takes[g]/unitsPerEquivalent);
 return {id,cell,day,quantity,unitsPerEquivalent,before,after,takes,available,exportEquivalent:quantity/unitsPerEquivalent,sequence:materialExports.length+1,qualification:'dimensionless nutrient-equivalent guild cover; retained minimum .004 per guild'};
 }
 function commitHarvest(plan){
 if(plan.day!==day||plan.sequence!==materialExports.length+1)throw Error('stale harvest plan');const expected=planHarvest({id:plan.id,cell:plan.cell,quantity:plan.quantity});if(JSON.stringify(expected)!==JSON.stringify(plan))throw Error('stale harvest plan');
 const p=cells[plan.cell],old=p.cover.slice(),prior=exportedEquivalent;try{for(let g=0;g<2;g++)p.cover[g]=plan.after[g];exportedEquivalent+=plan.exportEquivalent;if(Math.abs(total()+exportedEquivalent+cropExport()-initial)>1e-8||p.cover.some(v=>v<0))throw Error('coupled ecology conservation');materialExports.push(structuredClone(plan));return structuredClone(plan);}catch(e){p.cover=old;exportedEquivalent=prior;throw e;}
 }
 // Exact dimensionless transfer into distinct actual crop pools; the warm
 // preexisting standing crop is deliberately not charged retrospectively.
 function commitCropBatch({day:batchDay,events}){
  if(!coupled||batchDay!==day||!Array.isArray(events)||cropAccounting?.lastDay===day)throw Error('stale crop nutrient batch');
  const q=cropAccounting?structuredClone(cropAccounting):{schema:1,unitsPerEquivalent:cropUnitsPerEquivalent,lastDay:-1,pools:{},organic:{},uptakeUnits:0,returnedUnits:0,exportedUnits:0,batches:0};
  const changed=new Map(),get=i=>{if(!changed.has(i))changed.set(i,structuredClone(cells[i]));return changed.get(i);};
  for(const e of events){if(!Number.isSafeInteger(e.cell)||e.cell<0||e.cell>=N||!Number.isSafeInteger(e.epoch)||e.epoch<1||!Number.isSafeInteger(e.units)||e.units<=0||!Number.isSafeInteger(e.at))throw Error('invalid crop nutrient event');
   const p=get(e.cell),key=e.cell+':'+e.epoch,old=q.pools[key]?.units??0;
   if(e.kind==='uptake'){if(p.nutrient+1e-12<e.units/cropUnitsPerEquivalent)throw Error('crop uptake exceeds actual nutrient');p.nutrient-=e.units/cropUnitsPerEquivalent;q.pools[key]={cell:e.cell,epoch:e.epoch,units:old+e.units};q.uptakeUnits+=e.units;}
   else if(e.kind==='release'){if(old<e.units||!Number.isSafeInteger(e.returnUnits)||!Number.isSafeInteger(e.exportUnits)||e.returnUnits<0||e.exportUnits<0||e.returnUnits+e.exportUnits+(e.recoverUnits??0)!==e.units||!Number.isSafeInteger(e.recoverUnits??0)||(e.recoverUnits??0)<0)throw Error('crop nutrient release without actual pool');p.detritus+=e.returnUnits/cropUnitsPerEquivalent;q.returnedUnits+=e.returnUnits;q.exportedUnits+=e.exportUnits;if(e.recoverUnits){if(!e.organicId||q.organic[e.organicId]!==undefined)throw Error('duplicate recovered organic lot');q.organic[e.organicId]=e.recoverUnits;}if(old===e.units)delete q.pools[key];else q.pools[key].units=old-e.units;}
   else if(e.kind==='organic-return'){if(q.organic[e.organicId]!==e.units)throw Error('organic return without actual new recovered lot');delete q.organic[e.organicId];p.detritus+=e.units/cropUnitsPerEquivalent;q.returnedUnits+=e.units;}else throw Error('unrecognized crop nutrient event');}
  const held=Object.values(q.pools).reduce((a,b)=>a+b.units,0);const organicHeld=Object.values(q.organic).reduce((a,b)=>a+b,0);if(q.uptakeUnits!==held+organicHeld+q.returnedUnits+q.exportedUnits)throw Error('exact crop nutrient ledger');const prev=cropAccounting,prior=new Map([...changed].map(([i])=>[i,cells[i]]));try{for(const [i,p] of changed)cells[i]=p;q.lastDay=day;q.batches++;cropAccounting=q;if(Math.abs(total()+exportedEquivalent+cropExport()-initial)>1e-8)throw Error('coupled crop ecology conservation');return {day,uptakeUnits:q.uptakeUnits,returnedUnits:q.returnedUnits,exportedUnits:q.exportedUnits,held,organicHeld,eventCount:events.length,residual:q.uptakeUnits-q.returnedUnits-q.exportedUnits-held-organicHeld};}catch(e){for(const [i,p]of prior)cells[i]=p;cropAccounting=prev;throw e;}
 }
 function snapshot(){return {day,habitatFlux:structuredClone(habitatFlux),succession:successionSummary(cells,layout,day,structuredClone(seedFlux),structuredClone(seedHistory),structuredClone(disturbanceReceipt)),cells:structuredClone(cells),land:land.snapshot(),history:structuredClone(history),poolError:total()+exportedEquivalent+cropExport()-initial,guilds:GUILDS.map((g,j)=>({id:g.id,cover:cells.reduce((s,p)=>s+p.cover[j],0)})),...(coupled?{materialExports:structuredClone(materialExports),exportedEquivalent,environmentEquivalent:total(),initialEquivalent:initial,unitsPerEquivalent,...(cropAccounting?{cropAccounting:structuredClone(cropAccounting),cropExportedEquivalent:cropExport()}:{} )}: {})}}
 return {step,snapshot,applySitePatch:land.applySitePatch,...(coupled?{planHarvest,commitHarvest,commitCropBatch}: {})};
}
