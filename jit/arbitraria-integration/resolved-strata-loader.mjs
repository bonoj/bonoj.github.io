import {loadGeologicalRegion as loadOriginal} from './resolved-region-loader.mjs';
import {geologicalStrataRegion,STRATA_CASES} from './geological-strata-v1.mjs';
const cache=new Map();
export async function loadGeologicalRegion(mode){
 if(!STRATA_CASES.includes(mode))return loadOriginal(mode);
 if(typeof Worker==='undefined')return geologicalStrataRegion(mode);
 if(cache.has(mode))return cache.get(mode);
 const promise=new Promise((resolve,reject)=>{const w=new Worker(new URL('./resolved-strata-worker.mjs',import.meta.url),{type:'module'}),done=(fn,v)=>{w.terminate();fn(v);};w.onmessage=e=>e.data?.ok?done(resolve,e.data.packet):done(reject,Error(e.data?.error??'strata worker failed'));w.onerror=e=>done(reject,Error(e.message??'strata worker error'));w.postMessage({mode});});
 cache.set(mode,promise);try{return await promise;}catch(e){cache.delete(mode);throw e;}
}
