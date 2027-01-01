import {openHabitatWorld} from './present-habitat-search-owner-v1.mjs';
let owner=null,lastEvents=null,chain=Promise.resolve(),activeRequest=0;
async function handle(e){const {request,kind,mode,experiment,target,x,z,entity}=e.data;activeRequest=request;try{if(kind==='init'){if(owner)throw Error('present world already initialized');self.postMessage({request,phase:'Admitting verified geological region'});owner=await openHabitatWorld({entry:'fresh',mode,experiment,onProgress:q=>self.postMessage({request:activeRequest,phase:'Advancing native day '+q.day+' / '+q.horizonDays,progress:q})});self.postMessage({request,phase:'Surveying actual living landscape'});const packet=owner.observation({includeHistory:false});lastEvents=packet.clock.events;self.postMessage({ok:true,request,packet});return;}
 if(!owner)throw Error('present owner unavailable');let packet;
 if(kind==='advance'){await owner.advanceTo(target);const count=owner.inspect().events;packet=owner.observation({includeFrame:count!==lastEvents,includeHistory:false});lastEvents=count;}
 else if(kind==='query')packet=owner.query(x,z);
 else if(kind==='query-world')packet=owner.queryWorld(x,z);
 else if(kind==='position')packet=owner.position(entity);
 else if(kind==='checkpoint')packet=owner.checkpoint();
 else throw Error('unknown present owner request');self.postMessage({ok:true,request,packet});
}catch(err){self.postMessage({ok:false,request,error:err.message??String(err)});}}
self.onmessage=e=>{chain=chain.then(()=>handle(e));};
