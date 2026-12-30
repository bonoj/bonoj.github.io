import assert from 'node:assert/strict';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {createCargoMill} from '../metabolism/cargo.mjs';import {rackSpec,COMPONENT_BILL} from '../metabolism/construction.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex'),base=readFileSync('jit/civilizations-data.json'),prior=readFileSync('jit/cargo-data.json'),old=JSON.parse(prior),world=JSON.parse(gunzipSync(Buffer.from(JSON.parse(base).data,'base64'))),before=JSON.stringify(world);
assert.equal(hash(base),old.baseTransportSHA256);assert.equal(hash(prior),'edeabd81fd33f408491e8d36eee517e2fdf5728c3d5c7f76c3a503905bc45533');assert.equal(world.witnessTick,144);
const negatives=[],spec=rackSpec(),order='rack:local',sum=a=>a.reduce((a,b)=>a+b,0);const strip=({installed,reservedTimber,availableTimber,...rest})=>rest;
function run(kind,{cancel=false}={}){
 const original=old.cases.find(c=>c.kind===kind);let closed=false;const b=createCargoMill(world,{forcing:original.forcing,blockedEdge:()=>closed,construction:true}),cfg=b.snapshot().config;
 const bound=cfg.binding,records=[],snapshots=[b.snapshot()],observations=[];assert.deepEqual(bound,old.config.binding);assert.deepEqual(strip(snapshots[0].counts),original.frames[0].counts);
 function advance(cmd){const e=b.execute(cmd);assert.ok(b.verify());records.push({cmd,closed});snapshots.push(b.snapshot());return e;}
 function reject(name,cmd,pattern,observe=false){const prior=JSON.stringify(b.snapshot()),frame=hash(JSON.stringify(b.frame()));assert.throws(()=>b.execute(cmd),pattern);assert.equal(JSON.stringify(b.snapshot()),prior);assert.equal(hash(JSON.stringify(b.frame())),frame);negatives.push((cancel?'cancel-control':kind)+': '+name);if(observe)observations.push({index:snapshots.length-1,reason:name,command:cmd});}
 function reserve(id='reserve',extras={}){return {id,kind:'reserve-components',order,material:'timber',spec,...extras}}
 if(kind==='dry'&&!cancel)reject('cannot reserve unproduced timber',reserve('early'),/insufficient arrived finished timber/);
 for(const frame of original.frames.slice(1)){const e=frame.event;closed=kind==='controlled'&&e.kind==='advance'&&e.detail.movements.some(m=>m.obstruction?.reason==='closed edge');const got=advance(e.command);assert.equal(got.environmentDay,frame.environmentDay);assert.deepEqual(strip(got.counts),frame.counts);assert.deepEqual(b.snapshot().state.shipments.map(q=>[q.id,q.cell,q.status,q.index]),frame.shipments.map(q=>[q.id,q.cell,q.status,q.index]));}
 closed=false;const prefix=snapshots.length-1,finalCargo=b.snapshot();
 if(kind==='natural'){reject('no delivered timber; no build',reserve(),/insufficient arrived finished timber/,true);assert.equal(finalCargo.counts.transit,80);assert.equal(finalCargo.counts.installed,0);}
 else{
  assert.equal(finalCargo.counts.timber,30);assert.equal(finalCargo.counts.residue,10);assert.equal(finalCargo.counts.mill,40);assert.equal(finalCargo.counts.availableTimber,30);
  if(!cancel&&kind==='dry'){
   reject('raw logs cannot pay',reserve('raw',{material:'logs'}),/finished timber/);
   reject('residue cannot pay',reserve('residue',{material:'residue'}),/finished timber/);
   reject('unsupported deck',reserve('unsupported',{spec:{...spec,joints:[]}}),/unsupported/);
   const overlap=structuredClone(spec);overlap.parts[1].min=[...overlap.parts[0].min];overlap.parts[1].max=[...overlap.parts[0].max];reject('overlapping parts',reserve('overlap',{spec:overlap}),/intersection/);
   const oversized=structuredClone(spec);for(const p of oversized.parts){if(p.interface==='bearing')p.max[1]=3;else{p.min[1]=3;p.max[1]=3.25;}}reject('bill larger than actual timber',reserve('overbill',{spec:oversized}),/insufficient arrived finished timber/);
   const outside=structuredClone(spec);outside.parts[0].min[0]=-2;reject('outside local workface parcel',reserve('outside',{spec:outside}),/footprint/);
  }
  const r=advance(reserve());assert.equal(r.detail.reserved,18);assert.equal(r.counts.timber,30);assert.equal(r.counts.reservedTimber,18);assert.equal(r.counts.availableTimber,12);assert.equal(r.counts.installed,0);assert.equal(r.detail.order.workface.cell,bound.workshop.workface);
  if(!cancel&&kind==='dry'){reject('same workface cannot reserve twice',reserve('second',{order:'rack:second'}),/workface occupied/);reject('cannot install same interval',{id:'too-fast',kind:'install-components',order,phase:'supports'},/later interval/);}
  advance({id:'build-interval-1',kind:'advance'});
  if(cancel){const e=advance({id:'cancel-order',kind:'cancel-components',order});assert.equal(e.detail.released,18);assert.equal(e.counts.availableTimber,30);assert.equal(e.counts.installed,0);}
  else{
   if(kind==='dry')reject('deck cannot precede supports',{id:'wrong-phase',kind:'install-components',order,phase:'deck'},/out of order/);
   const supports=advance({id:'install-supports',kind:'install-components',order,phase:'supports'});assert.equal(supports.counts.installed,12);assert.equal(supports.counts.reservedTimber,6);assert.equal(supports.counts.timber,18);assert.equal(supports.detail.geometry.parts.length,2);
   advance({id:'build-interval-2',kind:'advance'});if(kind==='dry')reject('installed supports cannot be released as stock',{id:'bad-cancel',kind:'cancel-components',order},/installed fabric/);
   const deck=advance({id:'install-deck',kind:'install-components',order,phase:'deck'});assert.equal(deck.detail.order.stage,'commissioned');assert.equal(deck.detail.geometry.contacts,2);assert.equal(deck.counts.installed,18);assert.equal(deck.counts.timber,12);assert.equal(deck.counts.reservedTimber,0);assert.equal(deck.counts.availableTimber,12);
   if(kind==='dry'){reject('cannot spend installed product again',{id:'repeat-deck',kind:'install-components',order,phase:'deck'},/not active/);reject('occupied workface cannot commission another rack',reserve('again',{order:'rack:again'}),/workface occupied/);}
  }
 }
 const final=b.snapshot();for(const s of snapshots){const c=s.counts;assert.equal(c.source+c.depot+c.mill+c.transit+c.timber+c.residue+c.installed,c.harvested);assert.equal(c.timber,c.availableTimber+c.reservedTimber);assert.ok(s.state.used<=cfg.workers);assert.ok(Math.abs(s.poolError)<1e-8);}
 let reClosed=false;const replay=createCargoMill(world,{forcing:original.forcing,blockedEdge:()=>reClosed,construction:true});assert.deepEqual(replay.snapshot(),snapshots[0]);for(let i=0;i<records.length;i++){reClosed=records[i].closed;replay.execute(records[i].cmd);assert.deepEqual(replay.snapshot(),snapshots[i+1]);}
 const frames=snapshots.map((s,i)=>({index:i,interval:s.state.interval,environmentDay:s.environmentDay,counts:s.counts,workUsed:s.state.used,workRemaining:s.config.workers-s.state.used,sourceCells:s.sourceCells,destinationDepth:s.destinationDepth,shipments:s.state.shipments.map(q=>({id:q.id,from:q.from,to:q.to,quantity:q.quantity,status:q.status,cell:q.cell,index:q.index,path:q.path,routeVersion:q.routeVersion,obstruction:q.obstruction,arrivedInterval:q.arrivedInterval})),orders:s.state.construction.orders,event:i?s.state.events.at(-1):null,observations:observations.filter(o=>o.index===i),exportedEquivalent:s.exportedEquivalent}));
 const o=final.state.construction.orders[0];return {config:cfg,frames,summary:{kind,prefixChecks:prefix,replayChecks:records.length,final:final.counts,environmentDay:final.environmentDay,workface:o?.workface??null,stage:o?.stage??'not admitted',bill:o?.bill??[],installed:o?.installed??[],history:o?.history??[],observations,poolError:final.poolError},records};
}
const n=run('natural'),d=run('dry'),c=run('controlled'),released=run('dry',{cancel:true});assert.equal(JSON.stringify(world),before);assert.deepEqual(d.summary.installed.map(a=>[a.part,a.quantity,a.origin]),c.summary.installed.map(a=>[a.part,a.quantity,a.origin]));assert.equal(released.summary.stage,'cancelled');assert.equal(released.summary.final.availableTimber,30);
const witness={schema:1,kind:'metabolism-construction-history',worldTick:144,baseTransportSHA256:hash(base),priorCargoSHA256:hash(prior),config:d.config,defaultCase:'controlled',cases:[n,d,c].map(x=>({kind:x.summary.kind,frames:x.frames,summary:x.summary}))};
const summary={status:'passed',world:'A007',worldTick:144,site:d.config.binding.site,mill:d.config.binding.workshop.id,baseTransportSHA256:hash(base),priorCargoSHA256:hash(prior),bill:COMPONENT_BILL,cases:[n,d,c].map(x=>x.summary),cancelControl:released.summary,negatives,qualification:'actual ecological/payed transport prefix, exact finished product origin and same mill workface; local level assembly datum, not calibrated mass, terrain foundation or strength; no A007 aggregate debit, no second stock authority'};
mkdirSync('out',{recursive:true});writeFileSync('out/met004-summary.json',JSON.stringify(summary,null,2)+'\n');writeFileSync('jit/component-cargo-data.json',JSON.stringify(witness));console.log('MET004_CONSTRUCTION '+JSON.stringify(summary));
