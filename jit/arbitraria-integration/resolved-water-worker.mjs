import {geologicalRegion} from './geological-region-input.mjs?v=ts04';
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
self.onmessage=async e=>{
 try{
  const mode=e.data?.mode;if(!['water-rain','water-eroded','water-dry'].includes(mode))throw Error('unsupported resolved worker mode');
  const start=performance.now(),r=geologicalRegion(mode),source=r.geology.featureSurvey().describe(),w=r.resolvedWater;
  if(source.features.every(x=>['analytic-component','no-displacement'].includes(x.representation)))throw Error('expected discrete region source');
  const waterSHA=await digest(JSON.stringify(w)),canonicalSHA=await digest(r.geology.canonical());
  const water={schema:w.schema,region:w.region,epoch:w.epoch,size:w.size,spacing:w.spacing,closed:w.closed,seaLevel:w.seaLevel,hydraulicOffsets:w.hydraulicOffsets,ocean:w.ocean,volumes:w.volumes,levels:w.levels,wetArea:w.wetArea,input:w.input,exported:w.exported,evaporated:w.evaporated,storage:w.storage,residual:w.residual,maxCellCapacityResidualM3:w.maxCellCapacityResidualM3};
  const features=r.features.map(f=>({id:f.id,kind:f.kind,...(f.naturalImpact?{naturalImpact:f.naturalImpact}:{}),...(f.volcanic?{volcanic:f.volcanic}:{}),...(f.sediment?{sediment:{grossMovedM3:f.sediment.grossMovedM3,cutM3:f.sediment.cutM3,fillM3:f.sediment.fillM3}}:{})}));
  self.postMessage({ok:true,packet:{mode:r.mode,region:r.region,body:r.body,epoch:r.epoch,frame:r.frame,features,sources:r.sources,water,resolvedWater:water,landscape:r.landscape,world:{frame:r.frame,buildings:[],sites:[],history:[],infrastructure:[],population:0},projectionSource:{schema:1,owner:'native-resolved-landscape-worker',representation:'discrete-conservative',region:r.region,epoch:r.epoch,revision:source.revision,canonicalSHA,waterSHA,compileMs:performance.now()-start},limitations:r.limitations}});
 }catch(e){self.postMessage({ok:false,error:e.message??String(e)});}
};
