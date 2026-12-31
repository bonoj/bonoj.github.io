import {createGeology} from './geology.mjs';
import {waterModel} from './hydrology.mjs';
// Coupled fixed-grid experiment. Soil moisture is a diagnostic, not a second water store.
export function evolveLandscape(descriptor,{erosion=.01,hydraulicOffsets=null,seaLevel=0}={}){
 if(!Number.isFinite(erosion)||erosion<0||erosion>.1)throw Error('erosion');
 const geology=createGeology(descriptor),region=descriptor.id??'region',options={region,seaLevel,hydraulicOffsets:hydraulicOffsets===null?null:Array.from(hydraulicOffsets)},A=descriptor.spacing**2;
 let water=waterModel(geology,options),history=[],moisture=Array(descriptor.size**2).fill(0);
 function step({rain=0,evap=0}={}){
 const w=water.step({rain,evap}),g=geology.snapshot().entities[region].data,transfers=[];
 // Only physical downhill relief permits entrainment. Deposit in immediate receiving cell.
 for(const {from,to,volume} of w.fluxes){const drop=g.heights[from]-g.heights[to];if(drop>0&&volume>0&&erosion>0){const depth=Math.min(drop*.05,erosion*volume/A*drop/descriptor.spacing);if(depth>0)transfers.push({from,to,depth})}}
 moisture=moisture.map((v,i)=>w.ocean[i]?1:Math.min(1,v*.9+w.depth[i]*10));
 if(transfers.length){geology.redistribute({id:'sediment-'+(history.length+1),tick:g.epoch+1,transfers});water=waterModel(geology,{...options,previous:w})}
 history.push({rain,evap});return snapshot();
 }
 function snapshot(){return {geology:geology.snapshot(),water:water.snapshot(),moisture:moisture.slice(),history:structuredClone(history)}}
 return {step,snapshot,verify:geology.verify};
}
