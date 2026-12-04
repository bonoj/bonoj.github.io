/* JIT neural gaze adapter; upstream WebEyeTrack MIT, see WEBEYETRACK-LICENSE.txt.
   Camera frames and eye patches stay inside this disposable worker. */
const RELEASE='5c0a7548df1c70a6739debadd1e16ab795d1b5ee';
const WEIGHTS='https://cdn.jsdelivr.net/gh/RedForestAI/WebEyeTrack@'+RELEASE+'/js/example-app/public/web/';
const originalFetch=self.fetch.bind(self);
// The published 0.0.2 runtime requests /web/model.json at origin root.
// Remap only these two public static model assets, not arbitrary requests.
self.fetch=(input,init)=>{
 const u=new URL(typeof input==='string'||input instanceof URL?input:input.url,self.location.href);
 if(u.origin===self.location.origin&&(u.pathname==='/web/model.json'||u.pathname==='/web/group1-shard1of1.bin')){
  if((init?.method||input?.method||'GET').toUpperCase()!=='GET')return Promise.reject(Error('Unexpected model request'));
  return originalFetch(WEIGHTS+u.pathname.split('/').pop(),{method:'GET',credentials:'omit',referrerPolicy:'no-referrer'});
 }
 return originalFetch(input,init);
};
let tracker=null,busy=false,support=[],candidate=null;
const send=(type,data={})=>self.postMessage({type,...data});
const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
function scores(r){let c=r.faceBlendshapes?.[0]?.categories||[];return ['eyeBlinkLeft','eyeBlinkRight'].map(k=>c.find(x=>x.categoryName===k)?.score??null)}
function clear(r,b){return r.gazeState==='open'&&finite(r.normPog,2)&&finite(r.headVector,3)&&finite(r.faceOrigin3D,3)&&b.every(x=>Number.isFinite(x)&&x<.35)}
self.onmessage=async({data:m})=>{
 if(busy){send('error',{message:'Concurrent neural operation rejected'});return}
 busy=true;
 try{
  if(m.type==='init'){
   importScripts('https://cdn.jsdelivr.net/npm/webeyetrack@0.0.2/dist/index.js');
   const C=self.WebEyeTrack;
   if(typeof C!=='function')throw Error('Published bundle did not expose WebEyeTrack');
   tracker=new C(9,60);await tracker.initialize();
   if(!tracker.loaded)throw Error('Tracker did not finish initializing');
   send('ready');
  }else if(m.type==='step'){
   if(!tracker?.loaded)throw Error('Model not loaded');
   const t=performance.now(),r=await tracker.step(m.frame,m.time);
   const blink=scores(r),ok=clear(r,blink);
   if(m.capture!==null&&m.capture!==undefined){
    candidate=ok&&r.eyePatch?.width>1?{id:m.capture,patch:r.eyePatch,head:r.headVector.slice(),origin:r.faceOrigin3D.slice()}:null;
   }else candidate=null;
   send('sample',{capture:m.capture,ok,face:!!r.facialLandmarks?.length,blink,gaze:ok?r.normPog.slice():null,head:ok?r.headVector.slice():null,ms:performance.now()-t});
  }else if(m.type==='commit'){
   if(candidate?.id!==m.id||!finite(m.target,2)||support.length>=9)throw Error('No matching open-eye calibration frame');
   support.push({...candidate,target:m.target.slice()});candidate=null;send('committed',{count:support.length});
  }else if(m.type==='train'){
   if(support.length!==9)throw Error('Nine distinct guided targets required');
   // Original pretrained CNN and upstream few-shot adaptation; one batch.
   await tracker.adapt(support.map(s=>s.patch),support.map(s=>s.head),support.map(s=>s.origin),support.map(s=>s.target),1,1e-5,'calib');
   support=[];candidate=null;send('trained');
  }else if(m.type==='discard'){
   support=[];candidate=null;send('discarded');
  }else throw Error('Unknown neural operation');
 }catch(e){send('error',{message:String(e?.message||e).slice(0,240)})}
 finally{busy=false}
};
