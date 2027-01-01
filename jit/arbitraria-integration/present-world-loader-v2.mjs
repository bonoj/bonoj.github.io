let worker=null,serial=0;const pending=new Map();
function send(kind,body={}){if(!worker){worker=new Worker(new URL('./present-world-worker-v2.mjs',import.meta.url),{type:'module'});worker.onmessage=e=>{const q=pending.get(e.data.request);if(!q)return;pending.delete(e.data.request);if(e.data.ok)q.resolve(e.data.packet);else q.reject(Error(e.data.error));};worker.onerror=e=>{for(const q of pending.values())q.reject(Error(e.message??'fresh present worker error'));pending.clear();};}
 return new Promise((resolve,reject)=>{const request=++serial;pending.set(request,{resolve,reject});worker.postMessage({request,kind,...body});});}
export const loadPresentRegion=mode=>send('init',{mode}),advancePresent=target=>send('advance',{target}),nativePresentQuery=(x,z)=>send('query',{x,z}),presentCheckpoint=()=>send('checkpoint');

export const nativePresentWorldQuery=(x,z)=>send('query-world',{x,z});
