import {geologicalRegion} from './geological-region-input.mjs?v=ts04';
const cache=new Map();
export async function loadGeologicalRegion(mode){
 if(!mode?.startsWith('water-')||typeof Worker==='undefined')return geologicalRegion(mode);
 if(cache.has(mode))return cache.get(mode);
 const promise=new Promise((resolve,reject)=>{
  const w=new Worker(new URL('./resolved-water-worker.mjs',import.meta.url),{type:'module'});
  const finish=(fn,v)=>{w.terminate();fn(v);};
  w.onmessage=e=>e.data?.ok?finish(resolve,e.data.packet):finish(reject,new Error(e.data?.error??'native water worker failed'));
  w.onerror=e=>finish(reject,new Error(e.message??'native water worker error'));w.postMessage({mode});
 });
 cache.set(mode,promise);try{return await promise;}catch(e){cache.delete(mode);throw e;}
}
