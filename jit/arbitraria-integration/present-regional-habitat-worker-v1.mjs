import {openRegionalHabitat} from './present-regional-habitat-owner-v1.mjs';
let owner=null,lastEvents=null,lastCompanion=null,lastDay=null,chain=Promise.resolve(),activeRequest=0;
async function handle(e){const {request,kind,pair,experiment,target,x,z,entity}=e.data;activeRequest=request;try{if(kind==='init'){if(owner)throw Error('present world already initialized');self.postMessage({request,phase:'Admitting verified geological region'});owner=await openRegionalHabitat({entry:'fresh',pair,experiment,onProgress:q=>self.postMessage({request:activeRequest,phase:'Advancing native day '+q.day+' / '+q.horizonDays,progress:q})});self.postMessage({request,phase:'Surveying actual living landscape'});const packet=owner.observation({includeHistory:false,includeCompanion:true,includePortal:true});lastEvents=packet.clock.events;lastCompanion=owner.companionInspect().events;lastDay=packet.summary.day;self.postMessage({ok:true,request,packet});return;}
 if(!owner)throw Error('present owner unavailable');let packet;
 if(kind==='advance'){await owner.advanceTo(target);const count=owner.inspect().events,other=owner.companionInspect().events,day=Math.floor(owner.inspect().now/owner.calendar.dayTicks);packet=owner.observation({includeFrame:count!==lastEvents,includeHistory:false,includeCompanion:other!==lastCompanion,includePortal:day!==lastDay});lastEvents=count;lastCompanion=other;lastDay=day;}
 else if(kind==='query')packet=owner.query(x,z);
 else if(kind==='query-world')packet=owner.queryWorld(x,z);
 else if(kind==='position')packet=owner.position(entity);
 else if(kind==='portal')packet=owner.actualSurvey();
 else if(kind==='checkpoint')packet=owner.checkpoint();
 else throw Error('unknown present owner request');self.postMessage({ok:true,request,packet});
}catch(err){self.postMessage({ok:false,request,error:err.message??String(err)});}}
self.onmessage=e=>{chain=chain.then(()=>handle(e));};
