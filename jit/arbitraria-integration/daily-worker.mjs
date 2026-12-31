import {createDailyOwner} from './daily-owner.mjs';
let owner=null,busy=false;
self.onmessage=async({data:m})=>{try{if(busy)throw Error('overlapping daily owner request');busy=true;if(m.kind==='init'){owner=await createDailyOwner(m.recipe,m.anchor);self.postMessage({kind:'ready',initial:owner.initial});}else if(m.kind==='next'&&owner){const packet=await owner.advance();self.postMessage({kind:'day',packet});}else throw Error('unknown daily owner operation');}catch(e){self.postMessage({kind:'error',message:e.message,stack:e.stack});}finally{busy=false;}};
