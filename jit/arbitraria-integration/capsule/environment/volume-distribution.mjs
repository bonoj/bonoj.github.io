// Deterministic integer allocation over weighted interior support; no matter created.
const check=(v,m)=>{if(!v)throw Error(m)};
export function distribute(total,weights){
 const sum=weights.reduce((s,w)=>s+BigInt(w.weight),0n);check(sum>0n,'empty deposition support');
 let used=0;const plan=weights.map(({index,weight})=>{const p=BigInt(total)*BigInt(weight),units=Number(p/sum);used+=units;return {index,units,rem:p%sum};});
 const order=plan.slice().sort((a,b)=>a.rem===b.rem?a.index-b.index:a.rem>b.rem?-1:1);
 check(total-used>=0&&total-used<=order.length,'deposition allocation');
 for(let j=0;j<total-used;j++)order[j].units++;
 return plan.filter(x=>x.units>0).map(({index,units})=>[index,units]);
}
