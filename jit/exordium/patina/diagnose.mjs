// P03: observations of the existing foundry; no changes to its dynamics.
export function diagnose(q,quotas){
 const bays=q.ships.map((s,bay)=>{
 const workers=q.workers.filter(w=>w.bay===bay),idle=workers.filter(w=>w.phase==="idle").length,returning=workers.filter(w=>w.phase==="return").length,carried=workers.filter(w=>w.phase==="deliver").length;
 let lo=0,stage=-1,need=0;for(let i=0;i<quotas.length;i++){const hi=lo+quotas[i];if(s.installed<hi){stage=i;need=hi-s.installed;break}lo=hi}
 const unreserved=Math.max(0,need-s.reserved);
 const condition=!s.active?"unallocated":s.depart>=0?"departure":unreserved===0&&need>0?"stage gate":unreserved>0&&idle===0?"courier saturated":unreserved>0&&q.stock===0?"stock exhausted":"available";
 return{bay,ship:s.id,stage,need,unreserved,idle,returning,carried,condition,installed:s.installed,reserved:s.reserved,parts:s.parts.slice()}
 });
 return{tick:q.tick,stock:q.stock,committed:q.committed,freeStock:q.stock-q.committed,exported:q.exported,carried:q.carried,installed:q.installed,launched:q.launched,ledger:q.ledger,bays};
}
