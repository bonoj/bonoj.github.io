import {openCanonicalMobileWorld} from './present-canonical-civic-trophic-owner-v1.mjs';
let owner=null,lastEvents=null,lastCompanion=null,lastDay=null,lastVisual=null,chain=Promise.resolve(),activeRequest=0;
async function handle(e){const {request,kind,pair,experiment,target,x,z,entity,initialAt,region}=e.data;activeRequest=request;try{if(kind==='init'){if(owner)throw Error('present world already initialized');self.postMessage({request,phase:'Admitting one canonical ecological address ledger'});owner=await openCanonicalMobileWorld({entry:'fresh',pair,experiment,onProgress:q=>self.postMessage({request:activeRequest,phase:'Advancing native day '+q.day+' / '+q.horizonDays,progress:q})});if(initialAt!==undefined&&initialAt>0)await owner.advanceTo(initialAt);self.postMessage({request,phase:'Projecting two read-only native regional views'});const packet=await owner.observation({includeHistory:false,includeCompanion:true,includePortal:true,includeAtlas:true});lastEvents=packet.clock.events;lastCompanion=owner.companionInspect().events;lastDay=packet.summary.day;lastVisual=owner.visualRevision();self.postMessage({ok:true,request,packet});return;}
 if(!owner)throw Error('present owner unavailable');let packet;
 if(kind==='advance'){await owner.advanceTo(target);const count=owner.inspect().events,other=owner.companionInspect().events,day=Math.floor(owner.inspect().now/owner.calendar.dayTicks),visual=owner.visualRevision(),changedVisual=visual!==lastVisual;packet=await owner.observation({includeFrame:count!==lastEvents,includeHistory:false,includeCompanion:changedVisual,includeAtlas:changedVisual,includePortal:day!==lastDay});lastEvents=count;lastCompanion=other;lastDay=day;lastVisual=visual;}
 else if(kind==='query')packet=owner.query(x,z);
 else if(kind==='query-world')packet=owner.queryWorld(x,z);
 else if(kind==='query-region')packet=owner.queryRegion(region,x,z);
 else if(kind==='position')packet=owner.position(entity);
 else if(kind==='portal')packet=await owner.actualSurvey();
 else if(kind==='checkpoint')packet=owner.checkpoint();
 else throw Error('unknown present owner request');self.postMessage({ok:true,request,packet});
}catch(err){self.postMessage({ok:false,request,error:err.message??String(err)});}}
self.onmessage=e=>{chain=chain.then(()=>handle(e));};
