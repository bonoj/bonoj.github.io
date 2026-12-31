import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {generateRegion} from './capsule/environment/region-genesis.mjs';
import {grow} from './capsule/civilization/regional-growth.mjs';
import {createCargoMill} from './capsule/metabolism/cargo-construction.mjs';
import {weatherCalendar} from './capsule/metabolism/season.mjs';
const read=p=>readFileSync(new URL('./capsule/'+p,import.meta.url)),h=b=>createHash('sha256').update(b).digest('hex'),copy=x=>JSON.parse(JSON.stringify(x));
export const A007_OPTIONS=Object.freeze({ticks:144,stock:80000,expansion:true,maxSites:7,foundingInterval:12,foundingPopulation:20,foundingFood:45,materialProduction:2,productivity:1.18,localizedStock:true,reserveCorridors:true,relationalAdmission:true,functionalFabric:true,spatialDepots:true,stagedConstruction:true,componentFamilies:true,lineages:[{family:'woodland',pressure:{survey:.1,industry:2,institution:2,reuse:3}},{family:'industrial',pressure:{survey:1,industry:3,institution:1,reuse:2}},{family:'citadel',pressure:{survey:1.5,industry:1,institution:3,reuse:3}},{family:'tidemarrow',pressure:{survey:.5,industry:2,institution:2,reuse:3}},{family:'glasswake',pressure:{survey:2,industry:1,institution:2,reuse:2}}],farmRadius:36});
export function frameView(f){const g=f.land.geology.entities.region.data,w=f.land.water;return {size:g.size,spacing:g.spacing,heights:g.heights,ocean:w.ocean,depth:w.depth,cover:f.cells.map(c=>c.cover)}}
export function recoverA007(){
 const transport=read('jit/civilizations-data.json'),wrap=JSON.parse(transport),raw=gunzipSync(Buffer.from(wrap.data,'base64')),world=JSON.parse(raw);
 assert.equal(h(transport),'31a94ea8ac19f271aef80e2590ef53ed5c83663fa783191baefda1d9a1c12ee7');assert.equal(h(raw),wrap.rawSHA256);assert.equal(raw.length,wrap.rawBytes);
 const {frame}=generateRegion(world.seed,{size:127}),view=frameView(frame),base=JSON.parse(read('jit/growth-data.json')).frame;assert.deepEqual(view,base);assert.equal(h(JSON.stringify(base)),world.frameSHA256);
 const history=grow(frame,copy(A007_OPTIONS));
 const reduced=history.history.map(q=>({tick:q.tick,population:q.population,count:q.count,food:Object.values(q.economy).reduce((a,s)=>a+s.food,0),construction:q.construction,reservedStock:q.reservedStock,activeRoutes:q.activeRoutes,sitePopulation:Object.fromEntries(Object.entries(q.economy).map(([id,s])=>[id,s.population]))}));
 assert.deepEqual(reduced,world.history);assert.deepEqual(history.sites,world.sites);assert.deepEqual(history.infrastructure,world.infrastructure);assert.deepEqual(history.occupationEvents,world.occupationEvents);
 const buildings=history.fabric.map(b=>{const {conditionHistory,...rest}=b,bands=[];let last=null;for(const e of conditionHistory){const band=Math.min(4,Math.floor(e.condition*4));if(band!==last){bands.push([e.tick,band]);last=band;}}return {...rest,conditionBands:bands};});
 assert.deepEqual(buildings,world.buildings);
 const farms=[];let prior='';for(const fr of history.cultivationHistory){const plots=fr.plots.map(p=>[p.cell,p.coverage]),s=JSON.stringify(plots);if(s!==prior){farms.push({tick:fr.tick,plots});prior=s;}}
 assert.deepEqual(farms,world.cultivationFrames);
 const depots=history.depotLedger.history.map(h=>({tick:h.tick,sites:h.sites.map(s=>({site:s.site,total:s.total,unallocated:s.unallocated,reserved:s.reserved,depots:s.depots.map(d=>[d.id,d.quantity,d.capacity])}))}));
 assert.deepEqual(depots,world.depotFrames);assert.deepEqual(history.extraction.map(e=>[e.tick,e.cell,e.site,e.amount]),world.extractionEvents);
 assert.deepEqual(history.population,history.history.at(-1).economy);
 return {world,history,frame,source:{transportSHA256:h(transport),rawSHA256:h(raw),frameSHA256:world.frameSHA256,regionalTicks:reduced.length,projects:buildings.length,depotFrames:depots.length,cultivationFrames:farms.length}};
}
export const extensionCalendar=()=>{const c=weatherCalendar('seasonal');c.segments.push({id:'iv002-observe',intervals:6,forcing:{...c.segments[1].forcing}});c.segments.push({id:'iv003-summer',intervals:12,forcing:{...c.segments[2].forcing}},{id:'iv003-wet',intervals:8,forcing:{...c.segments[3].forcing}},{id:'iv003-shoulder',intervals:10,forcing:{...c.segments[1].forcing}},{id:'iv005-summer',intervals:16,forcing:{...c.segments[2].forcing}},{id:'iv005-wet',intervals:8,forcing:{...c.segments[3].forcing}},{id:'iv005-shoulder',intervals:12,forcing:{...c.segments[1].forcing}},{id:'iv005-summer-final',intervals:18,forcing:{...c.segments[2].forcing}});for(let year=0;year<8;year++){c.segments.push({id:'iv006-dry-'+year,intervals:32,forcing:{...c.segments[2].forcing}},{id:'iv006-shoulder-'+year,intervals:16,forcing:{...c.segments[1].forcing}},{id:'iv006-wet-'+year,intervals:8,forcing:{...c.segments[3].forcing}});}return c};
export function recoverMET(world,{calendar=extensionCalendar(),factoryOptions={}}={}){
 const data=JSON.parse(read('jit/season-cargo-data.json')),old=data.cases.find(c=>c.kind==='seasonal'),book=createCargoMill(world,{construction:true,calendar,...factoryOptions});
 assert.deepEqual(book.snapshot().config.binding,data.config.binding);
 function compare(s,fr){
  assert.equal(s.environmentDay,fr.environmentDay);assert.equal(s.state.interval,fr.interval);assert.deepEqual(s.counts,fr.counts);assert.equal(s.state.used,fr.workUsed);assert.deepEqual(s.season,fr.season);assert.deepEqual(s.sourceCells,fr.sourceCells);assert.deepEqual(s.destinationDepth,fr.destinationDepth);assert.deepEqual(s.state.construction.orders,fr.orders);
  assert.deepEqual(s.state.shipments.map(q=>({id:q.id,from:q.from,to:q.to,quantity:q.quantity,status:q.status,cell:q.cell,index:q.index,path:q.path,routeVersion:q.routeVersion,obstruction:q.obstruction,arrivedInterval:q.arrivedInterval})),fr.shipments);
  assert.equal(s.exportedEquivalent,fr.exportedEquivalent);
 }
 const initial=book.frame();compare(book.snapshot(),old.frames[0]);for(const fr of old.frames.slice(1)){const e=book.execute(fr.event.command);assert.deepEqual(e,fr.event);compare(book.snapshot(),fr);}
 const s=book.snapshot();assert.equal(s.state.interval,30);assert.equal(s.counts.depot,80);assert.equal(s.state.shipments[0].arrivedInterval,28);assert.equal(s.state.lots.length,1);assert.equal(s.state.holdings[s.config.binding.depot.id][s.state.lots[0].id],80);assert.equal(s.counts.harvested,80);assert.ok(book.verify());
 return {book,initial,anchor:s,source:{transportSHA256:h(read('jit/season-cargo-data.json')),frames:old.frames.length,commands:old.frames.length-1,arrivedInterval:28,lot:s.state.lots[0].id}};
}
