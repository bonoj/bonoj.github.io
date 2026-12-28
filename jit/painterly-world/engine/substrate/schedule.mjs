export function schedule(records){
 const by=new Map(records.map(r=>[r.id,r])), owners=new Map();
 if(by.size!==records.length)throw Error('duplicate system');
 for(const r of records)for(const c of r.owned){if(owners.has(c))throw Error('duplicate owner');owners.set(c,r.id)}
 const edges=new Map(records.map(r=>[r.id,new Set([...r.dependencies,...r.consumed.map(c=>{if(!owners.has(c))throw Error('unowned component');return owners.get(c)})].filter(d=>d!==r.id))]));
 for(const deps of edges.values())for(const d of deps)if(!by.has(d))throw Error('unknown dependency');
 let order=[],remaining=new Set(by.keys());while(remaining.size){let ready=[...remaining].filter(id=>[...edges.get(id)].every(d=>!remaining.has(d))).sort();if(!ready.length)throw Error('dependency cycle');for(const id of ready){remaining.delete(id);order.push(id)}}
 let qualified=new Set();for(const id of order)if(by.get(id).status==='qualified'&&[...edges.get(id)].every(d=>qualified.has(d)))qualified.add(id);
 return {order,ready:[...qualified],affected(changed){let dirty=new Set(changed);for(const id of order)if([...edges.get(id)].some(d=>dirty.has(d)))dirty.add(id);return order.filter(id=>dirty.has(id))}};
}