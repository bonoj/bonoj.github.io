import {openHabitatWorld} from './present-habitat-owner-v1.mjs';
let owner=null,lastDay=null,chain=Promise.resolve(),activeRequest=0;
async function handle(e){const {request,kind,mode,response,climate,target,x,z}=e.data;activeRequest=request;try{if(kind==='init'){if(owner)throw Error('present world already initialized');self.postMessage({request,phase:'Admitting verified geological region'});owner=await openHabitatWorld({entry:'fresh',mode,response,climate,onProgress:q=>self.postMessage({request:activeRequest,phase:'Advancing native day '+q.day+' / '+q.horizonDays,progress:q})});self.postMessage({request,phase:'Surveying actual living landscape'});const packet=owner.observation();lastDay=packet.summary.day;self.postMessage({ok:true,request,packet});return;}
 if(!owner)throw Error('present owner unavailable');let packet;
 if(kind==='advance'){await owner.advanceTo(target);const day=owner.observation({includeFrame:false}).summary.day;packet=owner.observation({includeFrame:day!==lastDay});lastDay=day;}
 else if(kind==='query')packet=owner.query(x,z);
 else if(kind==='query-world')packet=owner.queryWorld(x,z);
 else if(kind==='checkpoint')packet=owner.checkpoint();
 else throw Error('unknown present owner request');self.postMessage({ok:true,request,packet});
}catch(err){self.postMessage({ok:false,request,error:err.message??String(err)});}}
self.onmessage=e=>{chain=chain.then(()=>handle(e));};
