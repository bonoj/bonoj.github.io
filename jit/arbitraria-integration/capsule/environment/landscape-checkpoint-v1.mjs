import {createGeology} from './geology-site.mjs';
import {waterModel} from './hydrology-checkpoint-v1.mjs';
// Coupled fixed-grid experiment. Soil moisture is a diagnostic, not a second water store.
export function evolveLandscape(descriptor,{erosion=.01,hydraulicOffsets=null,seaLevel=0,checkpoint=null}={}){
 if(!Number.isFinite(erosion)||erosion<0||erosion>.1)throw Error('erosion');
 const geology=createGeology(descriptor),region=descriptor.id??'region',options={region,seaLevel,hydraulicOffsets:hydraulicOffsets===null?null:Array.from(hydraulicOffsets)},A=descriptor.spacing**2;
 let water=waterModel(geology,options),history=[],moisture=Array(descriptor.size**2).fill(0);
 if(checkpoint){if(erosion!==0||JSON.stringify(checkpoint.geology)!==JSON.stringify(geology.snapshot())||checkpoint.moisture.length!==descriptor.size**2)throw Error('landscape fixed-source checkpoint identity');water=waterModel(geology,{...options,checkpoint:checkpoint.water});history=structuredClone(checkpoint.history);moisture=structuredClone(checkpoint.moisture);}
 function step({rain=0,evap=0}={}){
 const w=water.step({rain,evap}),g=geology.snapshot().entities[region].data,transfers=[];
 // Only physical downhill relief permits entrainment. Deposit in immediate receiving cell.
 for(const {from,to,volume} of w.fluxes){const drop=g.heights[from]-g.heights[to];if(drop>0&&volume>0&&erosion>0){const depth=Math.min(drop*.05,erosion*volume/A*drop/descriptor.spacing);if(depth>0)transfers.push({from,to,depth})}}
 moisture=moisture.map((v,i)=>w.ocean[i]?1:Math.min(1,v*.9+w.depth[i]*10));
 if(transfers.length){geology.redistribute({id:'sediment-'+(history.length+1),tick:g.epoch+1,transfers});water=waterModel(geology,{...options,previous:w})}
 history.push({rain,evap});return snapshot();
 }
 function applySitePatch({id,changes,expectedEpoch,expectedHeights,receipt}){
  const before=water.snapshot(),g=geology.snapshot().entities[region].data;
  // This local control does not support changing the ocean boundary; no water is silently removed.
  for(const k of Object.keys(changes)){const i=Number(k);if(before.ocean[i]||(g.heights[i]<=options.seaLevel)!==(g.heights[i]+changes[k]<=options.seaLevel))throw Error('ocean boundary change not supported');}
  const event=geology.applySitePatch({id,changes,expectedEpoch,expectedHeights,receipt});water=waterModel(geology,{...options,previous:before});const after=water.snapshot();
  if(Math.abs(before.storage-after.storage)>1e-8||before.input!==after.input||before.exported!==after.exported||before.evaporated!==after.evaporated)throw Error('site remap water loss');
  return {event,water:{before:before.storage,after:after.storage,epoch:after.epoch,residual:after.input-after.exported-after.evaporated-after.storage},geologyVerified:geology.verify()};
 }
 function snapshot(){return {geology:geology.snapshot(),water:water.snapshot(),moisture:moisture.slice(),history:structuredClone(history)}}
 return {step,snapshot,applySitePatch,verify:geology.verify};
}
