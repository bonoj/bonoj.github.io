// AGR04. One local detailed crop owner, in native farm scheduler state.
// Units are existing generic food quanta (potential, not calibrated biomass);
// no food enters custody until an accepted farm-end harvest event.
const req=(v,m)=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),sum=a=>a.reduce((s,v)=>s+v,0),integer=n=>Number.isSafeInteger(n)&&n>=0,clamp=x=>Math.max(0,Math.min(1,x));
export const CROP_POLICY=Object.freeze({development:1000,cerealPerDay:620,broadleafPerDay:1000,standingWaterLimit:.1,weightedAreaPerUnit:12,productivity:1.18,quantaPerFood:1000,policy:'illustrative accelerated generic-food development; continuing admitted cultivation establishes a new epoch at the daily boundary; no physical seed stock or species calibration'});
export function cropForm(cell,size=127,spacing=4){const h=(size-1)*spacing/2,x=cell%size*spacing-h,z=Math.floor(cell/size)*spacing-h;return Math.sin(x*.13+z*.17)+.6*Math.cos(x*.21-z*.12)>.03?'cereal':'broadleaf';}
export function cropPotential(area,score){req(Number.isFinite(area)&&area>=0&&Number.isFinite(score),'native crop area/score');return Math.floor(area/CROP_POLICY.weightedAreaPerUnit*(CROP_POLICY.productivity*(score>0?1.5:1.2))*CROP_POLICY.quantaPerFood);}
const wet=(depth,cell)=>{const d=depth[cell];req(Number.isFinite(d)&&d>=0,'native crop water sample');return d>CROP_POLICY.standingWaterLimit;};
const rate=(form,blocked)=>blocked?0:form==='cereal'?CROP_POLICY.cerealPerDay:CROP_POLICY.broadleafPerDay;
function normalized(plots,site){const a=plots.filter(p=>p.site===undefined||p.site===site).slice().sort((a,b)=>a.cell-b.cell);req(new Set(a.map(p=>p.cell)).size===a.length&&a.every(p=>integer(p.cell)&&p.cell<127**2&&Number.isFinite(p.coverage)&&p.coverage>0&&p.coverage<=1&&Number.isFinite(p.area)&&p.area>=0),'actual admitted local crop parcels');return a;}
function openingRecord(p,epoch,day,start,end,depth,score,warm=false){
 const form=cropForm(p.cell),blocked=wet(depth,p.cell),capacity=cropPotential(p.area,score),progress=warm?1000:0,standing=warm?capacity:0;
 return {cell:p.cell,epoch,form,area:p.area,coverage:p.coverage,capacity,standing,stage:warm?'mature':'growing',progress,nextProgress:Math.min(1000,progress+rate(form,blocked)),wet:blocked,establishedAt:warm?null:start,establishedDay:warm?null:day,provenance:warm?'existing cultivated warm anchor; maturity inferred, no earlier establishment date claimed':'native continuing/new admitted cultivation at daily boundary; modelled establishment policy',harvestedAt:null,lot:null};
}
export function createCropOpening({plots,site,score,day,start,end,depth,priorHarvest=0}){
 req(integer(day)&&integer(start)&&integer(end)&&end>start&&integer(priorHarvest)&&Number.isFinite(score),'crop lifecycle anchor');
 const records=Object.fromEntries(normalized(plots,site).map(p=>[p.cell,openingRecord(p,1,day,start,end,depth,score,true)]));const initialStanding=sum(Object.values(records).map(r=>r.standing));
 const state={schema:1,site,score,day,start,end,revision:0,priorHarvest,initialStanding,grown:0,harvested:0,lost:0,records,retired:{},established:0,harvests:0,losses:0};verifyCrop(state);return state;
}
export function availableCrop(state,cell){const r=state.records[cell];return r&&r.stage==='mature'&&!r.wet?r.standing:0;}
export function verifyCrop(s){
 req(s?.schema===1&&integer(s.day)&&integer(s.start)&&integer(s.end)&&s.end>s.start&&[s.revision,s.initialStanding,s.grown,s.harvested,s.lost,s.established,s.harvests,s.losses,s.priorHarvest].every(integer),'crop owner schema');
 let stock=0;for(const [k,r] of Object.entries(s.records)){req(String(r.cell)===k&&integer(r.epoch)&&r.epoch>0&&r.form===cropForm(r.cell)&&integer(r.capacity)&&integer(r.standing)&&r.standing<=r.capacity&&integer(r.progress)&&integer(r.nextProgress)&&r.progress<=r.nextProgress&&r.nextProgress<=1000&&typeof r.wet==='boolean','crop record bounds '+k);
  req(['growing','mature','residue'].includes(r.stage)&&((r.stage==='mature'&&r.progress===1000&&r.harvestedAt===null)||(r.stage==='growing'&&r.progress<1000&&r.standing===0&&r.harvestedAt===null)||(r.stage==='residue'&&r.standing===0&&integer(r.harvestedAt)&&r.lot)),'crop phase '+k);stock+=r.standing;}
 req(stock+s.harvested+s.lost===s.initialStanding+s.grown,'standing crop quanta conservation');return {stock,initial:s.initialStanding,grown:s.grown,harvested:s.harvested,lost:s.lost,residual:stock+s.harvested+s.lost-s.initialStanding-s.grown};
}
export function harvestCrop(s,job,at){
 const r=s.records[job.plot];req(job.kind==='harvest'&&integer(at)&&at===job.end&&at>=s.start&&at<s.end&&r&&job.cropEpoch===r.epoch&&job.lot==='crop:'+s.day+':'+r.cell&&integer(job.quantity)&&job.quantity>0&&job.quantity===availableCrop(s,r.cell),'unavailable, stale or duplicate standing crop harvest');
 r.standing-=job.quantity;req(r.standing===0,'native plan must take the single bounded parcel lot');r.stage='residue';r.harvestedAt=at;r.lot=job.lot;s.harvested+=job.quantity;s.harvests++;s.revision++;verifyCrop(s);return {cell:r.cell,epoch:r.epoch,lot:job.lot,at,quantity:job.quantity,standing:r.standing};
}
export function advanceCropDay(prior,plots,depth,start,end){
 verifyCrop(prior);req(start===prior.end&&integer(end)&&end>start,'crop boundary continuity');const s=cp(prior),date=prior.day+1,next={},admitted=normalized(plots,prior.site),keys=new Set(admitted.map(p=>p.cell));
 for(const r of Object.values(prior.records))if(!keys.has(r.cell)){s.lost+=r.standing;if(r.standing)s.losses++;s.retired[r.cell]={epoch:r.epoch,at:start,standingLost:r.standing,reason:'native cultivation admission withdrawn'};}
 for(const p of admitted){const old=prior.records[p.cell],capacity=cropPotential(p.area,prior.score),blocked=wet(depth,p.cell);let r;
  if(!old||old.stage==='residue'){const epoch=(old?.epoch??s.retired[p.cell]?.epoch??0)+1;r=openingRecord(p,epoch,date,start,end,depth,prior.score,false);s.established++;delete s.retired[p.cell];}
  else{r=cp(old);r.area=p.area;r.coverage=p.coverage;r.capacity=capacity;r.wet=blocked;
   if(old.stage==='growing'){r.progress=old.nextProgress;if(r.progress===1000){r.stage='mature';r.standing=capacity;s.grown+=capacity;}}
   else if(r.standing>capacity){s.lost+=r.standing-capacity;s.losses++;r.standing=capacity;}
   r.nextProgress=Math.min(1000,r.progress+rate(r.form,blocked));}
  next[p.cell]=r;
 }
 s.records=next;s.day=date;s.start=start;s.end=end;s.revision++;verifyCrop(s);return s;
}
export function cropView(s,t){
 const u=clamp((t-s.start)/(s.end-s.start)),counts={growing:0,mature:0,residue:0,wet:0};const records=Object.values(s.records).map(r=>{counts[r.stage]++;if(r.wet)counts.wet++;return {cell:r.cell,epoch:r.epoch,form:r.form,stage:r.stage,development:r.stage==='residue'?0:(r.progress+(r.nextProgress-r.progress)*u)/1000,committedDevelopment:r.progress/1000,available:availableCrop(s,r.cell),standing:r.standing,wet:r.wet,harvestedAt:r.harvestedAt,establishedAt:r.establishedAt};});
 return {site:s.site,day:s.day,revision:s.revision,time:t,counts,records,balance:verifyCrop(s),harvests:s.harvests,established:s.established,losses:s.losses,available:sum(records.map(r=>r.available)),policy:CROP_POLICY.policy,scope:'local operational farm site only; other regional sites retain original aggregate food owner'};
}
