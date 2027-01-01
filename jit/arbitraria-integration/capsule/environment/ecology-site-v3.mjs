import {GUILDS} from '../qualification/sylva/ecology.mjs';
import {evolveLandscape} from './landscape-site.mjs';
// Nutrient-equivalent pools, not calibrated carbon or species population.
export function livingLandscape(descriptor,options={}){
 const land=evolveLandscape(descriptor,options),N=descriptor.size**2;
 let cells=Array.from({length:N},(_,i)=>({id:'plot:'+i,nutrient:1,detritus:.15,cover:[.02,.02,.02,.02,.02]})),day=0,history=[],materialExports=[],exportedEquivalent=0;
 const coupled=options.coupledMaterials===true,unitsPerEquivalent=10000,minimumCanopy=.004,cropUnitsPerEquivalent=1000000;let cropAccounting=null;
 const cropStored=()=>cropAccounting?Object.values(cropAccounting.pools).reduce((a,b)=>a+b.units,0):0,cropExport=()=>cropAccounting?cropAccounting.exportedUnits/cropUnitsPerEquivalent:0;const total=()=>cells.reduce((s,p)=>s+p.nutrient+p.detritus+p.cover.reduce((a,b)=>a+b,0),0)+(cropStored()+(cropAccounting?Object.values(cropAccounting.organic).reduce((a,b)=>a+b,0):0))/cropUnitsPerEquivalent,initial=total();
 function step({rain=.01,evap=.005,temperature=15,light=.8,disturbance=0}={}){
 if(![temperature,light,disturbance].every(Number.isFinite)||light<0||light>1||disturbance<0||disturbance>1)throw Error('ecological forcing');
 const s=land.step({rain,evap});
 cells=cells.map((p,i)=>{
 const q=structuredClone(p),wet=s.moisture[i],ocean=s.water.ocean[i];
 const decay=q.detritus*.012*Math.max(.1,Math.min(1,(temperature+8)/28))*wet;q.detritus-=decay;q.nutrient+=decay;
 for(let j=0;j<5;j++){const loss=q.cover[j]*(ocean?1:disturbance);q.cover[j]-=loss;q.detritus+=loss}
 if(!ocean){
 const space=Math.max(0,1-q.cover.reduce((a,b)=>a+b,0)),shade=Math.min(.85,(q.cover[0]+q.cover[1])*.8);
 const suitability=GUILDS.map((g,j)=>Math.max(0,1-Math.abs(temperature-g.opt)/g.span)*light*(j>=2?1-shade:1)*Math.min(1,wet*2));
 const growth=GUILDS.map((g,j)=>space*g.rate*suitability[j]*(.02+q.cover[j]));
 const sum=growth.reduce((a,b)=>a+b,0),scale=Math.min(1,q.nutrient/Math.max(sum,1e-30),space/Math.max(sum,1e-30));
 for(let j=0;j<5;j++){const gain=growth[j]*scale,loss=q.cover[j]*GUILDS[j].turnover*(1+.8*(1-suitability[j]));q.cover[j]+=gain-loss;q.nutrient-=gain;q.detritus+=loss}
 }return q});
 day++;history.push({rain,evap,temperature,light,disturbance});
 if(Math.abs(total()+exportedEquivalent+cropExport()-initial)>1e-8||cells.some(p=>p.nutrient< -1e-12||p.detritus<0||p.cover.some(v=>v<0)||p.cover.reduce((a,b)=>a+b,0)>1+1e-12))throw Error('ecology invariant');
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
 function snapshot(){return {day,cells:structuredClone(cells),land:land.snapshot(),history:structuredClone(history),poolError:total()+exportedEquivalent+cropExport()-initial,guilds:GUILDS.map((g,j)=>({id:g.id,cover:cells.reduce((s,p)=>s+p.cover[j],0)})),...(coupled?{materialExports:structuredClone(materialExports),exportedEquivalent,environmentEquivalent:total(),initialEquivalent:initial,unitsPerEquivalent,...(cropAccounting?{cropAccounting:structuredClone(cropAccounting),cropExportedEquivalent:cropExport()}:{} )}: {})}}
 return {step,snapshot,applySitePatch:land.applySitePatch,...(coupled?{planHarvest,commitHarvest,commitCropBatch}: {})};
}
