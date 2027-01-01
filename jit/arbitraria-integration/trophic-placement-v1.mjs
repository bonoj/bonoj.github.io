// Shared display-only packing of all accepted native heads and active carcasses inside their actual cells.
// No simulation position is modified; per-head slots are cohort representatives, not individuals.
export function nativeTrophicPlacement(frame,herb,trophic){
 const byCell=new Map(),append=(cell,item)=>{const arr=byCell.get(cell)??[];arr.push(item);byCell.set(cell,arr);};
 // Put trophic slots and carcasses at the cell perimeter before interior herbivore slots.
 for(const c of trophic.cohorts.filter(c=>c.heads>0))for(let j=0;j<c.heads;j++)append(c.cell,{id:c.id+':representative:'+j,role:'trophic'});
 for(const c of trophic.carcasses.filter(c=>c.remainingUnits>0))append(c.cell,{id:c.id,role:'carcass'});
 for(const c of herb.cohorts.filter(c=>c.heads>0))for(let j=0;j<c.heads;j++)append(c.cell,{id:c.id+':representative:'+j,role:'herbivore'});
 const out=new Map(),n=frame.size,s=frame.spacing;
 for(const [cell,a] of byCell){const cx=(cell%n-(n-1)/2)*s,cz=(Math.floor(cell/n)-(n-1)/2)*s,cols=Math.ceil(Math.sqrt(a.length)),rows=Math.ceil(a.length/cols),spacing=Math.min(1.42,3.12/Math.max(cols,rows)),scale=Math.min(1,spacing/1.34),slots=Array.from({length:cols*rows},(_,i)=>({i,x:i%cols-(cols-1)/2,z:Math.floor(i/cols)-(rows-1)/2})).sort((a,b)=>Math.max(Math.abs(b.x),Math.abs(b.z))-Math.max(Math.abs(a.x),Math.abs(a.z))||a.i-b.i);
  for(let i=0;i<a.length;i++){const z=slots[i];out.set(a[i].id,{x:cx+z.x*spacing,z:cz+z.z*spacing,scale,cell,role:a[i].role});}}
 return out;
}
