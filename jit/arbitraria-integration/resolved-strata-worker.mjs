import {geologicalStrataRegion,STRATA_CASES} from './geological-strata-v1.mjs';
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
self.onmessage=async e=>{try{
 const mode=e.data?.mode;if(!STRATA_CASES.includes(mode))throw Error('unknown strata worker mode');
 const start=performance.now(),r=geologicalStrataRegion(mode),w=r.resolvedWater;
 const canonicalSHA=await digest(r.geology.canonical()),waterSHA=await digest(JSON.stringify(w)),materialSHA=await digest(JSON.stringify(r.materialView));
 const water={schema:w.schema,region:w.region,epoch:w.epoch,size:w.size,spacing:w.spacing,closed:w.closed,seaLevel:w.seaLevel,hydraulicOffsets:w.hydraulicOffsets,ocean:w.ocean,volumes:w.volumes,levels:w.levels,wetArea:w.wetArea,input:w.input,exported:w.exported,evaporated:w.evaporated,storage:w.storage,residual:w.residual,maxCellCapacityResidualM3:w.maxCellCapacityResidualM3};
 self.postMessage({ok:true,packet:{mode:r.mode,region:r.region,body:r.body,epoch:r.epoch,frame:r.frame,features:r.features,sources:r.sources,water,resolvedWater:water,landscape:r.landscape,materialView:r.materialView,world:r.world,projectionSource:{schema:1,owner:'native-resolved-landscape-worker',representation:'discrete-conservative',region:r.region,epoch:r.epoch,canonicalSHA,waterSHA,materialSHA,compileMs:performance.now()-start},limitations:r.limitations}});
}catch(e){self.postMessage({ok:false,error:e.message??String(e)});}};
