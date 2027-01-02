import {createRhythmDecoder} from './rhythm-packet-delta-v1.mjs';
const decoder=createRhythmDecoder();
let worker=null,serial=0;const pending=new Map();
function stage(text,progress){const el=document.getElementById('tm-status');if(progress){document.body.dataset.habitatProgress=JSON.stringify(progress);if(el)el.textContent=text;}else if(!document.body.dataset.presentState){document.body.dataset.presentBoot=text;if(el)el.textContent=text;}}
function fail(err){decoder.reset();if(worker){worker.terminate();worker=null;}for(const q of pending.values()){clearTimeout(q.timer);q.reject(err);}pending.clear();}
const arm=(kind)=>setTimeout(()=>fail(Error('Native '+kind+' stalled for 90 seconds')),90000);
function send(kind,body={},onPacket=null){if(!worker){worker=new Worker(new URL('./present-canonical-camp-habitation-traversal-worker-v14.mjs',import.meta.url),{type:'module'});worker.onmessage=e=>{const q=pending.get(e.data.request);if(!q)return;if(e.data.chunk){clearTimeout(q.timer);q.timer=arm(q.kind);try{const p=e.data.delta?decoder.decode(e.data.packet):e.data.packet;if(!e.data.delta)decoder.reset();q.onPacket?.(e.data.paint?{...p,paint:e.data.paint}:p);}catch(err){fail(err);}return;}if(e.data.phase){if(e.data.optimization)document.body.dataset.nativeCheckpoint=JSON.stringify(e.data.optimization);clearTimeout(q.timer);q.timer=arm(q.kind);stage(e.data.phase,e.data.progress);return;}pending.delete(e.data.request);clearTimeout(q.timer);if(e.data.ok)q.resolve(e.data.packet);else q.reject(Error(e.data.error));};worker.onerror=e=>fail(Error(e.message||'Native habitat worker failed to load'));worker.onmessageerror=()=>fail(Error('Invalid native habitat worker response'));}
 return new Promise((resolve,reject)=>{const request=++serial;pending.set(request,{resolve,reject,kind,onPacket,timer:arm(kind)});try{worker.postMessage({request,kind,...body});}catch(e){fail(e);}});}
export async function loadPresentRegion(pair,experiment,initialAt=0,careMode='off',intentMode='open',searchMode='open',foundingMode='open',placeMode='open',materialMode='open',fabricMode='open',rackMode='open'){let last;for(let attempt=1;attempt<=3;attempt++){try{return await send('init',{pair,experiment,initialAt,careMode,intentMode,searchMode,foundingMode,placeMode,materialMode,fabricMode,rackMode,checkpointMode:new URLSearchParams(location.search).get('checkpoint')??'auto'});}catch(err){last=err;const transient=/worker failed to load|failed to fetch|load failed|network|HTTP 50[234]/i.test(err.message||'');if(!transient||attempt===3)throw err;fail(err);stage('Temporary network error; retrying native startup ('+(attempt+1)+'/3)');await new Promise(r=>setTimeout(r,800*attempt));}}throw last;}
export const advancePresent=target=>send('advance',{target}),nativePresentQuery=(x,z)=>send('query',{x,z}),presentCheckpoint=()=>send('checkpoint'),nativePresentWorldQuery=(x,z)=>send('query-world',{x,z});

export const nativePresentPosition=entity=>send('position',{entity});

export const nativePortalSurvey=()=>send('portal');

export const nativeCanonicalQuery=(region,x,z)=>send('query-region',{region,x,z});

export const nativePresentPressure=query=>send('pressure',{query});

export const nativePresentCensus=query=>send('census',{query});

export const nativePresentResupply=query=>send('resupply',{query});

export const preparePresent=(target,onPacket,{fast=false,rate=8}={})=>send('prepare',{target,fast,rate},onPacket);
