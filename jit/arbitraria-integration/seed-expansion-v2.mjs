import {cropForm,seedSources} from './cultivation-work-v3.mjs';
import {allocateCultivation} from './capsule/civilization/cultivation.mjs';
const req=(x,m)=>{if(!x)throw Error(m)};
export function planSeedExpansion({prior,basePlots,parcels,site,capacity,maximumNew=3}){
 const base=basePlots.filter(p=>p.site===site),other=basePlots.filter(p=>p.site!==site),existing=new Set(base.map(p=>p.cell)),full=allocateCultivation(site,parcels,capacity,0),potential=full.filter(p=>!existing.has(p.cell)),next=[...base],retained=[],newPlots=[],used=new Set();
 // Existing expansion is retained only where today's native land admits it.
 for(const p of potential)if(prior.records[p.cell]){retained.push(p);next.push(p);existing.add(p.cell);}
 const sources=seedSources(prior).filter(q=>existing.has(q.cell)&&q.kind==='cache'),local=prior.retainedTransfers===0?seedSources(prior).filter(q=>existing.has(q.cell)&&q.kind==='local'):[],match=(form,allowLocal)=>{let q=sources.find(q=>!used.has(q.seed.id)&&q.seed.form===form);if(!q&&allowLocal&&!Array.from(used).some(x=>local.some(a=>a.seed.id===x)))q=local.find(q=>!used.has(q.seed.id)&&q.seed.form===form);if(q)used.add(q.seed.id);return q;};
 // Prior unseeded claims receive the available entitlements before more area.
 for(const p of next.filter(p=>prior.records[p.cell]?.stage==='unplanted'&&!prior.records[p.cell]?.seed))match(cropForm(p.cell),true);
 for(const p of potential.filter(p=>!existing.has(p.cell))){if(newPlots.length>=maximumNew)break;const q=match(cropForm(p.cell),true);if(!q)continue;newPlots.push({cell:p.cell,source:q.cell,seedId:q.seed.id,sourceKind:q.kind,form:q.seed.form});next.push(p);existing.add(p.cell);}
 req(new Set(next.map(p=>p.cell)).size===next.length,'unique expanded native plot admission');
 const remainingTargets=potential.filter(p=>!existing.has(p.cell)).map(p=>({cell:p.cell,form:cropForm(p.cell)}));const unseeded=next.filter(p=>prior.records[p.cell]?.stage==='unplanted'&&!prior.records[p.cell]?.seed).map(p=>({cell:p.cell,form:cropForm(p.cell)}));
 const targetDemand=[...remainingTargets,...unseeded].filter(p=>!newPlots.some(q=>q.cell===p.cell));const demand={cereal:0,broadleaf:0};for(const p of targetDemand)demand[p.form]++;for(const q of sources)if(!used.has(q.seed.id))demand[q.seed.form]=Math.max(0,demand[q.seed.form]-1);
 return {plots:[...other,...next],newPlots,retained:retained.map(p=>p.cell),potential:potential.length,demand,authority:'native weighted area limited by certified available labor; new parcels require existing matching seed entitlement, no instant crop'};
}
