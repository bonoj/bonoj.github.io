// MET005: calendar is an exogenous experiment input, never a response to cargo or a rendering setting.
// Rain/evap are the existing model's per-step depth proxies, not calibrated local climatology.
import {MILL_CONTRACT} from './mill.mjs';
const copy=x=>JSON.parse(JSON.stringify(x)),check=(ok,m)=>{if(!ok)throw Error(m);},fields=['rain','evap','temperature','light','disturbance'];
export const SEASON_BASIS='predeclared local interval schedule; rain/evap depth proxies, no calibrated geography or year length; no drainage, road repair or forced closures';
export function weatherCalendar(mode){
 const wet={...MILL_CONTRACT.forcing},segments=mode==='seasonal'?[{id:'wet-prefix',intervals:10,forcing:wet},{id:'shoulder',intervals:4,forcing:{rain:.008,evap:.010,temperature:17,light:.76,disturbance:0}},{id:'summer',intervals:8,forcing:{rain:.004,evap:.016,temperature:20,light:.88,disturbance:0}},{id:'wet-return',intervals:8,forcing:wet}]:mode==='constant-wet'?[{id:'wet-prefix',intervals:10,forcing:wet},{id:'wet-control',intervals:20,forcing:wet}]:null;
 check(segments,'unknown weather calendar');return {schema:1,id:mode,basis:SEASON_BASIS,segments};
}
export function validateCalendar(input,initial){
 const q=copy(input);check(q.schema===1&&typeof q.id==='string'&&q.basis===SEASON_BASIS&&Array.isArray(q.segments)&&q.segments.length>0&&q.segments.length<=48,'weather calendar identity');
 const ids=new Set();let horizon=0;for(const s of q.segments){check(typeof s.id==='string'&&/^[a-z0-9-]+$/.test(s.id)&&!ids.has(s.id)&&Number.isSafeInteger(s.intervals)&&s.intervals>0,'calendar phase');ids.add(s.id);horizon+=s.intervals;const f=s.forcing;check(f&&Object.keys(f).length===fields.length&&fields.every(k=>Number.isFinite(f[k]))&&f.rain>=0&&f.rain<=.1&&f.evap>=0&&f.evap<=.1&&f.temperature>=-40&&f.temperature<=60&&f.light>=0&&f.light<=1&&f.disturbance>=0&&f.disturbance<=1,'calendar forcing bounds');}
 check(horizon<=600&&fields.every(k=>q.segments[0].forcing[k]===initial[k]),'calendar horizon or unmatched prefix');return {calendar:q,horizon};
}
export function intervalWeather(calendar,interval){check(Number.isSafeInteger(interval)&&interval>0,'weather interval');let at=interval;for(const s of calendar.segments){if(at<=s.intervals)return {phase:s.id,offset:at,forcing:copy(s.forcing)};at-=s.intervals;}throw Error('weather calendar horizon exhausted');}
export function seasonDiagnostics(frame,state,binding,calendar){
 const w=frame.land.water,sp=frame.land.geology.entities.region.data.spacing,area=sp*sp,waterError=w.input-w.exported-w.evaporated-w.storage;check(Math.abs(waterError)<=1e-8*Math.max(1,w.input),'water budget closure');
 const cells=new Set([binding.depot.workface,binding.workshop.workface,...binding.sources.map(s=>s.cell)]);for(const q of state.shipments){cells.add(q.cell);if(q.path[q.index+1]!==undefined)cells.add(q.path[q.index+1]);for(const h of q.history)if(h.obstruction){cells.add(h.obstruction.from);cells.add(h.obstruction.to);}}
 const local=Object.fromEntries([...cells].sort((a,b)=>a-b).map(i=>[i,{cell:i,depth:w.depth[i],moisture:frame.land.moisture[i],cover:frame.cells[i].cover.slice(),nutrient:frame.cells[i].nutrient,detritus:frame.cells[i].detritus,incoming:w.fluxes.filter(x=>x.to===i).reduce((v,x)=>v+x.volume,0),outgoing:w.fluxes.filter(x=>x.from===i).reduce((v,x)=>v+x.volume,0),catchment:w.catchment[i],ocean:w.ocean[i]}]));
 const weather=state.interval===0?{phase:'initial',offset:0,forcing:null}:intervalWeather(calendar,state.interval);
 return {interval:state.interval,day:frame.day,weather,water:{input:w.input,exported:w.exported,evaporated:w.evaporated,storage:w.storage,residual:waterError,cellArea:area},local,ecology:{environmentEquivalent:frame.environmentEquivalent,exportedEquivalent:frame.exportedEquivalent,initialEquivalent:frame.initialEquivalent,poolError:frame.poolError}};
}
