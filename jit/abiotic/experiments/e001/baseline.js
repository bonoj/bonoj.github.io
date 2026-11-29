// E001a: conservative null chemistry; no copying or caching primitive.
// 64 sites, four symbols, adjacent reversible rewrites, external energy flux.
// Null: recurrence alone cannot demonstrate amortized computation.
function run(seed,mode="persistent"){
 let s=seed>>>0; const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>8)%n};
 let a=Array.from({length:64},()=>rand(4)), energy=0,input=0,spent=0,heat=0,events=0;
 let motifs=new Map(), previous=new Set(), overlap=0;
 for(let t=0;t<10000;t++){
  input+=3;energy+=3;
  if(energy>128){heat+=energy-128;energy=128}
  // Pay one unit for maintaining the lattice each tick.
  energy--;spent++;
  if(mode==="reset") a=a.map(()=>rand(4));
  if(mode==="shuffle") for(let i=63;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
  let i=rand(64),j=(i+1)%64;
  if(energy>=2 && a[i]!==a[j]){
   // Exchange is reversible; no symbol has preferential value.
   [a[i],a[j]]=[a[j],a[i]];energy-=2;spent+=2;events++;
  }
  if(t%100===0){
   let current=new Set();
   for(let k=0;k<64;k++){let m=Array.from({length:4},(_,d)=>a[(k+d)%64]).join("");current.add(m);motifs.set(m,(motifs.get(m)||0)+1)}
   overlap+=[...current].filter(m=>previous.has(m)).length;previous=current;
  }
  if(input!==energy+spent+heat)throw Error("accounting");
 }
 return {seed,mode,events,input,spent,heat,energy,distinct:motifs.size,overlap};
}
const results=[1,2,3,4,5].flatMap(s=>["persistent","reset","shuffle"].map(m=>run(s,m)));
if(JSON.stringify(results)!==JSON.stringify([1,2,3,4,5].flatMap(s=>["persistent","reset","shuffle"].map(m=>run(s,m)))))throw Error("replay");
console.log(JSON.stringify(results,null,2));
