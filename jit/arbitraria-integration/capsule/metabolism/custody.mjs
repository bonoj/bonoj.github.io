// Typed material custody, MET001. Quantity is an explicitly declared integer quantum, not an inferred mass.
// A source lot is immutable provenance; custody changes, not its origin. Reservations are claims, not stores.
const copy=x=>JSON.parse(JSON.stringify(x));
const positive=x=>Number.isSafeInteger(x)&&x>0,nonnegative=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:._-]*$/.test(x);
const fail=m=>{throw Error(m);},check=(ok,m)=>{if(!ok)fail(m);};
const sum=x=>x.reduce((a,b)=>{const n=a+b;check(nonnegative(n),'unsafe quantity');return n;},0);
const ordered=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
export function createCustody(genesis){
 const g=copy(genesis);check(g.schema===1&&Array.isArray(g.materials)&&Array.isArray(g.accounts)&&Array.isArray(g.lots),'genesis');
 const materials={},lots={},accounts={},events=[];for(const m of g.materials){check(id(m.id)&&!materials[m.id]&&typeof m.unit==='string'&&m.unit.trim(),'material identity');materials[m.id]=m;}
 for(const a of g.accounts){check(id(a.id)&&!accounts[a.id]&&['source','depot','work-order'].includes(a.kind),'account identity');check(a.capacity===null||a.capacity&&Object.entries(a.capacity).every(([k,v])=>materials[k]&&nonnegative(v)),'typed capacity');if(a.kind==='depot')check(a.capacity&&a.location&&id(a.location.building)&&id(a.location.site),'depot identity');if(a.kind==='work-order')check(id(a.reference),'work-order identity');accounts[a.id]={...a,stock:{}};}
 for(const l of g.lots){check(id(l.id)&&!lots[l.id]&&materials[l.material]&&positive(l.quantity)&&accounts[l.source]?.kind==='source'&&l.provenance&&id(l.provenance.region)&&nonnegative(l.provenance.cell)&&accounts[l.source].location?.region===l.provenance.region&&accounts[l.source].location?.cell===l.provenance.cell,'lot genesis');lots[l.id]=l;accounts[l.source].stock[l.id]=l.quantity;}
 let state={accounts:ordered(accounts),reservations:{},lastTick:0};const initial=Object.fromEntries(Object.keys(materials).sort().map(m=>[m,sum(Object.values(lots).filter(l=>l.material===m).map(l=>l.quantity))]));
 const quantity=(s,account,m)=>sum(Object.entries(s.accounts[account].stock).filter(([lot])=>lots[lot].material===m).map(([,n])=>n));
 const reservedLot=(s,account,lot)=>sum(Object.values(s.reservations).filter(r=>r.account===account&&r.status==='reserved').flatMap(r=>r.allocations.filter(x=>x.lot===lot).map(x=>x.quantity)));
 function verify(s){for(const a of Object.values(s.accounts)){for(const [l,q] of Object.entries(a.stock)){check(lots[l]&&nonnegative(q),'invalid holding');check(reservedLot(s,a.id,l)<=q,'reservation exceeds lot');}if(a.capacity!==null)for(const m of Object.keys(materials))check(quantity(s,a.id,m)<=(a.capacity[m]??0),'capacity exceeded '+m);}
  for(const l of Object.values(lots))check(sum(Object.values(s.accounts).map(a=>a.stock[l.id]??0))===l.quantity,'lot conservation '+l.id);
  for(const r of Object.values(s.reservations)){check(s.accounts[r.account]?.kind==='depot'&&['reserved','released','fulfilled'].includes(r.status)&&r.allocations.length>0&&r.allocations.every(x=>lots[x.lot].material===r.material&&positive(x.quantity)&& (r.status!=='reserved'||reservedLot(s,r.account,x.lot)<=(s.accounts[r.account].stock[x.lot]??0)))&&sum(r.allocations.map(x=>x.quantity))===r.quantity,'reservation identity');}
  return true;}
 verify(state);
 function account(s,a){check(id(a)&&s.accounts[a],'unknown account');return s.accounts[a];}
 function allocate(s,accountId,m,amount){check(materials[m]&&positive(amount),'material or quantity');const a=account(s,accountId),out=[];let remaining=amount;for(const [l,q] of Object.entries(a.stock).sort(([x],[y])=>x.localeCompare(y))){if(lots[l].material!==m)continue;const n=Math.min(remaining,q-reservedLot(s,a.id,l));if(n){out.push({lot:l,quantity:n});remaining-=n;}if(!remaining)break;}check(remaining===0,'insufficient available '+m);return out;}
 function move(s,src,dst,allocations){check(src!==dst,'same account');const a=account(s,src),b=account(s,dst);for(const {lot,quantity:q} of allocations){check(positive(q)&&a.stock[lot]>=q,'insufficient holding');a.stock[lot]-=q;b.stock[lot]=(b.stock[lot]??0)+q;if(a.stock[lot]===0)delete a.stock[lot];}a.stock=ordered(a.stock);b.stock=ordered(b.stock);}
 function totals(s){const totals={};for(const m of Object.keys(materials).sort()){const stock=sum(Object.values(s.accounts).map(a=>quantity(s,a.id,m))),reserved=sum(Object.values(s.reservations).filter(r=>r.material===m&&r.status==='reserved').map(r=>r.quantity));totals[m]={holding:stock,reserved,unreserved:stock-reserved,initial:initial[m],unit:materials[m].unit};}return totals;}
 function transact(input){const cmd=copy(input);check(id(cmd.id)&&!events.some(e=>e.id===cmd.id)&&nonnegative(cmd.tick)&&cmd.tick>=state.lastTick,'event identity or chronology');const s=copy(state);let allocations;
  if(cmd.kind==='extract'){const src=account(s,cmd.source),dst=account(s,cmd.destination);check(src.kind==='source'&&dst.kind==='depot','source/destination kind');check(cmd.access?.source===src.id&&cmd.access?.destination===dst.id&&Array.isArray(cmd.access.path)&&cmd.access.path.length>1&&cmd.access.mode==='reachable-source-to-store','spatial proof required');allocations=allocate(s,src.id,cmd.material,cmd.quantity);move(s,src.id,dst.id,allocations);}
  else if(cmd.kind==='reserve'){const a=account(s,cmd.account);check(a.kind==='depot'&&id(cmd.reservation)&&!s.reservations[cmd.reservation]&&id(cmd.reference),'reservation identity');allocations=allocate(s,a.id,cmd.material,cmd.quantity);s.reservations[cmd.reservation]={id:cmd.reservation,account:a.id,material:cmd.material,quantity:cmd.quantity,reference:cmd.reference,status:'reserved',allocations};}
  else if(cmd.kind==='release'||cmd.kind==='fulfill'){const r=s.reservations[cmd.reservation];check(r&&r.status==='reserved'&&cmd.reference===r.reference,'reservation not active or wrong reference');allocations=r.allocations;if(cmd.kind==='fulfill'){const d=account(s,cmd.destination);check(d.kind==='work-order'&&d.reference===r.reference,'wrong work order');move(s,r.account,d.id,allocations);}r.status=cmd.kind==='release'?'released':'fulfilled';}
  else fail('unknown command');
  s.lastTick=cmd.tick;verify(s);const event={seq:events.length+1,id:cmd.id,tick:cmd.tick,kind:cmd.kind,command:cmd,allocations,totals:totals(s)};state=s;events.push(event);return copy(event);}
 function snapshot(){return copy({schema:1,accounts:state.accounts,reservations:state.reservations,lastTick:state.lastTick,totals:totals(state),lots:ordered(lots),events});}
 return {transact,snapshot,verify:()=>verify(state),genesis:()=>copy(g)};
}
export function replayCustody(genesis,events){const b=createCustody(genesis);for(const e of events){const observed=b.transact(e.command);check(JSON.stringify(observed)===JSON.stringify(e),'journal replay mismatch');}return b;}
