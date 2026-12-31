import {surveyLand} from './survey.mjs';
self.onmessage=e=>{try{const start=performance.now(),{world,frame,sourceCommit}=e.data,{report,hash}=surveyLand(world,frame,sourceCommit);self.postMessage({report,hash,elapsedMs:performance.now()-start});}catch(error){self.postMessage({error:error.message});}};
