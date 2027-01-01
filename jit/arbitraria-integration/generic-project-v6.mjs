// IV003 generic typed construction. This mutates the host's single product ledger,
// never creates material; independent controls declare their own input lots explicitly.
const req=(v,m)=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),sum=a=>a.reduce((s,x)=>s+x,0),pos=x=>Number.isSafeInteger(x)&&x>0,phaseOrder=['support','foundation','frame','shell','commissioned'];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const BILL_POLICY=Object.freeze({schema:1,quantaPerVolume:24,skinThickness:.06,supportBeamSection:.15,supportPostSection:.18,footWidth:.50,footHeight:.10,crewWork:8,authority:'declared geometry-to-commodity recipe; timber/stone quanta and connector kits, not mass, engineered strength or material inferred from palettes'});
function volume(p){const a=p.args;if(p.operator==='prism')return Math.abs(dot(a[1],cross(a[2],a[3])));if(p.operator==='beam')return Math.hypot(...sub(a[1],a[0]))*a[2]**2;if(p.operator==='face'){const v=a[0];let area=0;for(let i=1;i<v.length-1;i++)area+=Math.hypot(...cross(sub(v[i],v[0]),sub(v[i+1],v[0])))/2;return area*BILL_POLICY.skinThickness;}throw Error('unqualified material primitive '+p.operator);}
const quanta=v=>Math.max(1,Math.ceil(v*BILL_POLICY.quantaPerVolume-1e-9));
export function compileBill(fabric,occupation,support){
 const rows=[],push=(part,phase,material,measure,quantity,kind)=>{req(part&&phaseOrder.includes(phase)&&pos(quantity)&&Number.isFinite(measure)&&measure>0,'bill row geometry');rows.push({part,phase,material,measure,quantity,kind});};
 for(const p of [...fabric.parts,...occupation]){const v=volume(p);req(v>0,'empty physical part');push(p.id,p.stage,p.kind==='foundation'?'stone':'timber',v,quanta(v),p.kind);}
 if(support.method!=='direct'){
  const {grid,ramp}=support.geometry,feet=[...grid.feet,...ramp.footings],prefix=fabric.fabricId+':support:';
  for(const f of feet){push(prefix+f.id+':footing','support','stone',BILL_POLICY.footWidth**2*BILL_POLICY.footHeight,quanta(BILL_POLICY.footWidth**2*BILL_POLICY.footHeight),'footing');if(f.column>1e-8)push(prefix+f.id+':post','support','timber',f.column*BILL_POLICY.supportPostSection**2,quanta(f.column*BILL_POLICY.supportPostSection**2),'post');if(f.lowShoeHeight!==undefined)push(prefix+f.id+':shoe','support','connector',1,1,'shoe');if(f.blocks>0)push(prefix+f.id+':blocks','support','stone',f.blocks,f.blocks,'stack blocks');}
  for(const b of grid.beams)push(prefix+'beam:'+b.from+':'+b.to,'support','timber',b.length*BILL_POLICY.supportBeamSection**2,quanta(b.length*BILL_POLICY.supportBeamSection**2),'beam');
  for(let i=0;i<2;i++)push(prefix+'ramp-stringer:'+i,'support','timber',ramp.length*BILL_POLICY.supportBeamSection**2,quanta(ramp.length*BILL_POLICY.supportBeamSection**2),'ramp beam');
  push(prefix+'deck','support','timber',grid.area*support.policy.deckThickness,quanta(grid.area*support.policy.deckThickness),'deck');
  push(prefix+'ramp','support','timber',ramp.length*ramp.width*support.policy.deckThickness,quanta(ramp.length*ramp.width*support.policy.deckThickness),'ramp');
  // The ramp entrance bears on a separate contact in the support proposal.
  if(ramp.entrance)push(prefix+'ramp-entry','support','connector',1,1,'entry shoe');
 }
 req(new Set(rows.map(x=>x.part)).size===rows.length,'duplicate bill identities');
 const totals=Object.fromEntries([...new Set(rows.map(x=>x.material))].sort().map(k=>[k,sum(rows.filter(x=>x.material===k).map(x=>x.quantity))]));
 return {schema:1,rows,totals,policy:BILL_POLICY};
}
const legacyClaim=(s,p)=>sum((s.construction?.orders??[]).flatMap(o=>[...o.remaining,...o.installed].filter(a=>a.product===p.id).map(a=>a.quantity)));
const orders=s=>s.general?.orders??[];
const claim=(s,p)=>sum(orders(s).flatMap(o=>o.allocations.filter(a=>a.product===p.id&&a.custody!=='released').map(a=>a.quantity)));
export const generalInstalled=(s,kind='timber')=>sum(orders(s).flatMap(o=>o.allocations.filter(a=>a.material===kind&&a.custody==='installed').map(a=>a.quantity)));
export const generalStock=(s,kind,account=null)=>sum(s.products.filter(p=>p.kind===kind&&!p.custody.startsWith('transit:iv6:storage:')&&(!account||p.custody===account)).map(p=>p.quantity-legacyClaim(s,p)-claim(s,p)));
export function verifyGeneral(s){
 const all=orders(s);req(new Set(all.map(o=>o.id)).size===all.length,'duplicate generic order');req(new Set(s.products.map(p=>p.id)).size===s.products.length,'duplicate material product');
 for(const p of s.products)req(pos(p.quantity)&&legacyClaim(s,p)+claim(s,p)<=p.quantity,'product overcommit '+p.id);
 for(const o of all){
  const paidStages=phaseOrder.slice(0,phaseOrder.indexOf(o.stage)+1),bill=o.bill.rows,alloc=o.allocations;
  req(new Set(bill.map(b=>b.part)).size===bill.length&&Number.isSafeInteger(o.lastInterval),'bill identity');
  for(const b of bill){const a=alloc.filter(a=>a.part===b.part);req(sum(a.map(x=>x.quantity))===b.quantity,'part allocation '+b.part);req(a.every(x=>x.material===b.material&&x.phase===b.phase),'part type');const paid=sum(a.filter(x=>x.custody==='installed').map(x=>x.quantity));req(paid===(paidStages.includes(b.phase)?b.quantity:0),'unpaid geometry '+b.part);}
  for(const a of alloc){const p=s.products.find(x=>x.id===a.product);req(p&&p.kind===a.material&&p.parent===a.origin&&p.custody===o.source&&pos(a.quantity),'origin or source mismatch');req(['reserved','transit','site','installed','released'].includes(a.custody),'allocation custody');}
  const unpaid=alloc.filter(a=>a.custody!=='installed');const permitted=o.stage==='reserved'?['reserved']:o.stage==='in-transit'?['reserved','transit','site']:o.stage==='awaiting-delivery'?['reserved','site']:o.stage==='cancelled'?['released']:['site'];req(unpaid.every(a=>permitted.includes(a.custody)),'unpaid custody phase mismatch');if(o.stage==='in-transit')req(unpaid.some(a=>a.custody==='transit'),'empty delivery');
  if(o.stage==='commissioned')req(alloc.every(a=>a.custody==='installed')&&o.commissioned===o.lastInterval,'commission before payment');
  if(o.stage==='cancelled')req(alloc.every(a=>a.custody==='released'),'cancellation lost product');
  if(o.delivery)req(o.delivery.path[o.delivery.index]===o.delivery.cell,'delivery position');
 }
 for(const q of s.iv6?.storage??[]){req(q.path[q.index]===q.cell&&sum(q.lots.map(l=>l.quantity))===q.quantity,'storage shipment identity');for(const l of q.lots){const p=s.products.find(x=>x.id===l.id);req(p&&p.parent===l.origin&&p.quantity===l.quantity&&p.custody===(q.status==='arrived'?'warehouse:'+q.order:'transit:iv6:storage:'+q.id),'storage lot custody');}}
 return true;
}
function workUnits(units){return Math.max(1,Math.ceil(units/BILL_POLICY.crewWork));}
export function generalCommand(s,cmd,host,work){
 req(host&&typeof host.plan==='function','general construction host required');const all=orders(s);
 if(cmd.kind==='general-reserve'){
  req(typeof cmd.order==='string'&&cmd.order.length>0&&!all.some(o=>o.id===cmd.order),'duplicate order');const p=host.plan(cmd.plan,s);req(p&&p.authorized&&p.id===cmd.plan&&host.check(p,s,'reserve'),'site not authorized');req(!all.some(o=>o.site===p.site&&o.stage!=='cancelled'),'site already reserved');
  const allocations=[];for(const b of p.bill.rows){let left=b.quantity;for(const product of s.products.filter(x=>x.kind===b.material&&x.custody===p.source).sort((a,b)=>a.id.localeCompare(b.id))){let n=Math.min(left,product.quantity-legacyClaim(s,product)-claim(s,product)-sum(allocations.filter(a=>a.product===product.id).map(a=>a.quantity)));if(n>0){allocations.push({product:product.id,origin:product.parent,part:b.part,phase:b.phase,material:b.material,quantity:n,custody:'reserved'});left-=n;}if(!left)break;}req(left===0,'insufficient arrived '+b.material+' for '+b.part);}
  work(s,1);const o={id:cmd.order,plan:p.id,site:p.site,source:p.source,bill:cp(p.bill),allocations,stage:'reserved',lastInterval:s.interval,commissioned:null,delivery:null,history:[{phase:'reserved',interval:s.interval,paid:0}]};s.general??={orders:[]};s.general.orders.push(o);verifyGeneral(s);return {order:cp(o)};
 }
 const o=all.find(x=>x.id===cmd.order);
 if(cmd.kind==='general-store'){req(s.iv6&&o?.stage==='commissioned','storage requires commissioned project');const p=host.plan(o.plan,s);req(p.proposal.intent.need.role==='warehouse'&&pos(cmd.quantity)&&cmd.quantity<=80,'actual warehouse capacity or material');const store=s.iv6.storage??=[];req(!store.some(x=>x.id===cmd.id)&&sum(store.filter(x=>x.order===o.id).map(x=>x.quantity))+cmd.quantity<=80,'finite warehouse slot capacity');const path=host.route(p,s);req(path.length>=2&&path.every((j,i)=>!i||host.edge(path[i-1],j,s,p)),'actual storage delivery route');const lots=[];let left=cmd.quantity;for(const product of s.products.filter(x=>x.kind==='timber'&&x.custody===p.source).sort((a,b)=>a.id.localeCompare(b.id))){const q=Math.min(left,product.quantity-legacyClaim(s,product)-claim(s,product));if(q<=0)continue;const id='iv6:storage:'+cmd.id+':'+lots.length;lots.push({id,origin:product.parent,quantity:q});s.products.push({...product,id,quantity:q,custody:'transit:iv6:storage:'+cmd.id});product.quantity-=q;left-=q;if(!left)break;}req(!left,'insufficient unclaimed arrived timber for storage');s.products=s.products.filter(p=>p.quantity>0);work(s,2);const sh={id:cmd.id,order:o.id,quantity:cmd.quantity,material:'timber',lots,path,index:0,cell:path[0],status:'in-transit',arrivedInterval:null};store.push(sh);verifyGeneral(s);return {order:cp(o),storage:cp(sh)};}
 req(o&&o.stage!=='cancelled'&&o.stage!=='commissioned','inactive order');const p=host.plan(o.plan,s);req(p&&p.authorized&&host.check(p,s,cmd.kind),'site not authorized');req(s.interval>o.lastInterval,'one stage per interval');
 if(cmd.kind==='general-reroute'){req(o.stage==='in-transit','no in-transit generic delivery');const path=host.route(p,s,o.delivery.cell);req(path.length>=2&&path[0]===o.delivery.cell&&path.every((j,i)=>!i||host.edge(path[i-1],j,s,p)),'no current delivery reroute');work(s,1);o.delivery.path=path;o.delivery.index=0;o.delivery.status='in-transit';o.lastInterval=s.interval;o.history.push({phase:'reroute',interval:s.interval,paid:0,cell:o.delivery.cell,path});verifyGeneral(s);return {order:cp(o)};}
 if(cmd.kind==='general-cancel'){req(o.stage==='reserved','cannot release dispatched or installed materials');work(s,1);for(const a of o.allocations)a.custody='released';o.stage='cancelled';o.lastInterval=s.interval;o.history.push({phase:o.stage,interval:s.interval,paid:0});verifyGeneral(s);return {order:cp(o)};}
 if(cmd.kind==='general-dispatch'){req(['reserved','awaiting-delivery'].includes(o.stage),'dispatch out of order');const path=host.route(p,s);req(Array.isArray(path)&&path.length>=2&&path.every((j,i)=>!i||host.edge(path[i-1],j,s,p)),'no authorized delivery path');const capacity=host.capacity(p,s);req(capacity&&Object.values(capacity).every(v=>Number.isSafeInteger(v)&&v>=0),'delivery typed capacity');let left={...capacity},load={};const res=o.allocations.filter(a=>a.custody==='reserved');
 for(const a of res){const n=Math.min(a.quantity,left[a.material]??0);if(n<=0)continue;left[a.material]-=n;load[a.material]=(load[a.material]??0)+n;if(n===a.quantity)a.custody='transit';else{a.quantity-=n;o.allocations.push({...a,quantity:n,custody:'transit'});}}
 req(Object.keys(load).length>0,'empty finite delivery');work(s,host.carryWork??1);o.delivery={path,capacity,load,index:0,cell:path[0],status:'in-transit',arrivedInterval:null,number:(o.delivery?.number??0)+1};o.stage='in-transit';o.lastInterval=s.interval;o.history.push({phase:o.stage,interval:s.interval,paid:0,load,trip:o.delivery.number});verifyGeneral(s);return {order:cp(o)};}
 if(cmd.kind==='general-prepare'){
  req(o.stage==='arrived','prepare before delivery');const prep=host.prepare(p,s);req(prep&&prep.eligible&&prep.work>=0,'earthwork not authorized');const units=workUnits(prep.work);work(s,units);const receipt=host.commitPreparation(p,prep,s);req(receipt,'preparation failed');o.stage='prepared';o.lastInterval=s.interval;o.preparation=receipt;o.history.push({phase:o.stage,interval:s.interval,paid:0,crew:units,earthwork:receipt});verifyGeneral(s);return {order:cp(o)};
 }
 req(cmd.kind==='general-install','unknown generic construction operation');const next=o.stage==='prepared'?'support':phaseOrder[phaseOrder.indexOf(o.stage)+1];req(next===cmd.phase&&phaseOrder.includes(next),'phase out of order');req(o.stage==='prepared'||phaseOrder.includes(o.stage),'not prepared');const rows=o.bill.rows.filter(x=>x.phase===next),install=o.allocations.filter(a=>a.phase===next);
 req(install.every(a=>a.custody==='site')&&sum(install.map(a=>a.quantity))===sum(rows.map(a=>a.quantity)),'parts not delivered');
 const units=workUnits(next==='support'?p.supportWork:Math.max(1,rows.length));work(s,units);
 for(const a of install)a.custody='installed';o.stage=next;o.lastInterval=s.interval;if(next==='commissioned')o.commissioned=s.interval;o.history.push({phase:next,interval:s.interval,paid:sum(install.map(a=>a.quantity)),crew:units,parts:rows.map(x=>x.part)});
 verifyGeneral(s);return {order:cp(o)};
}
export function advanceGeneral(s,host,work,available=()=>true){
 const moves=[];for(const o of orders(s).filter(o=>o.stage==='in-transit')){
 const p=host.plan(o.plan,s),d=o.delivery,start=d.cell;let edges=0,reason=null;const visited=[start];
 const crew=host.carryWork??1;if(!available(crew)){reason='no crew';}else{work(s,crew);for(let n=0;n<(host.edgesPerInterval??2)&&d.index<d.path.length-1;n++){const next=d.path[d.index+1];if(!host.edge(d.cell,next,s,p)){reason='closed delivery edge';break;}d.cell=next;d.index++;edges++;visited.push(next);}
 if(d.index===d.path.length-1){d.status='arrived';d.arrivedInterval=s.interval;for(const a of o.allocations)if(a.custody==='transit')a.custody='site';o.stage=o.allocations.some(a=>a.custody==='reserved')?'awaiting-delivery':'arrived';o.lastInterval=s.interval;o.history.push({phase:o.stage,interval:s.interval,paid:0,load:d.load,trip:d.number});}}
 moves.push({order:o.id,from:start,to:d.cell,visited,edges,reason,stage:o.stage});}
 for(const q of s.iv6?.storage??[]){if(q.status==='arrived')continue;const o=orders(s).find(x=>x.id===q.order),p=host.plan(o.plan,s),start=q.cell,visited=[start];let reason=null;if(!available(1))reason='no crew';else{work(s,1);for(let i=0;i<8&&q.index<q.path.length-1;i++){const j=q.path[q.index+1];if(!host.edge(q.cell,j,s,p)){reason='closed storage delivery edge';break;}q.index++;q.cell=j;visited.push(j);}if(q.index===q.path.length-1){q.status='arrived';q.arrivedInterval=s.interval;for(const lot of q.lots){const product=s.products.find(x=>x.id===lot.id);req(product?.custody==='transit:iv6:storage:'+q.id,'storage transit custody');product.custody='warehouse:'+o.id;}}}moves.push({order:o.id,shipment:'storage:'+q.id,from:start,to:q.cell,visited,edges:visited.length-1,reason,stage:q.status,quantity:q.quantity});}
 verifyGeneral(s);return moves;
}
