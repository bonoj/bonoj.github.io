export function frontier(records){
 const owners=new Map();for(const r of records)for(const c of r.owned){if(owners.has(c))throw Error('duplicate owner');owners.set(c,r.id)}
 const by=new Map(records.map(r=>[r.id,r]));
 const deps=r=>[...new Set([...r.dependencies,...r.consumed.map(c=>owners.get(c)||'missing:'+c)])].filter(x=>x!==r.id);
 const qualified=new Set();let changed=true;while(changed){changed=false;for(const r of records)if(r.status==='qualified'&&!qualified.has(r.id)&&deps(r).every(d=>qualified.has(d))){qualified.add(r.id);changed=true}}
 return records.filter(r=>!qualified.has(r.id)).map(r=>({id:r.id,action:r.status==='unassessed'?'derive-contract':r.candidates.some(c=>c.status==='unqualified')?'qualify-candidate':'implement-and-verify',blocked:deps(r).filter(d=>!qualified.has(d)),unlocks:records.filter(s=>deps(s).includes(r.id)).length})).sort((a,b)=>a.blocked.length-b.blocked.length||b.unlocks-a.unlocks||a.id.localeCompare(b.id));
}