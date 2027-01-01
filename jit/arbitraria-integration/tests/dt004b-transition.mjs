import assert from 'node:assert/strict';
import {strandMesaControl} from '../geological-strata-v1.mjs';
import {createGeology} from '../capsule/environment/geology-site.mjs';
import {openStratigraphicGeology} from '../capsule/environment/stratigraphic-material-v1.mjs';
import {createMesoSurface} from '../meso-surface-v1.mjs';
import {mesoWaterModel} from '../meso-water-v1.mjs';
const reference=strandMesaControl('weatherable-upper',{dry:true}),id='strand-mesa-control',size=reference.frame.size,spacing=reference.frame.spacing,heights=reference.frame.heights,M=1e6;
const original=createGeology({id,size,spacing,heights,ancestry:'unknown'}),g=openStratigraphicGeology(original,id),lower=[],upper=[];
for(let i=0;i<heights.length;i++){if(i%size===0||i%size===size-1||i<size||i>=size*(size-1))continue;lower.push([i,10]);if(heights[i]>=2.5)upper.push([i,5]);}
const initial=g.admit({id:'thin-layer-control',tick:1,expectedEpoch:0,policy:'weatherable-upper',control:{kind:'declared-mesa-control',lower,upper}});
let d=g.snapshot().entities[id].data,mesh=createMesoSurface(d),model=mesoWaterModel(mesh,{region:id,epoch:1,closed:true}),w=model.snapshot(),lowerExposed=null,unknownExposed=null,steps=[];
const q=i=>g.queryMaterial({x:(i%size-(size-1)/2)*spacing,z:(Math.floor(i/size)-(size-1)/2)*spacing,expectedEpoch:d.epoch,expectedRevision:d.stratigraphy.revision});
for(let k=0;k<12;k++){w=model.step({rain:k<4?.1:0,evap:0});const before=w,receipt=g.applyWaterSediment({id:'thin:'+k,waterStepId:'thin-water:'+k,tick:d.epoch+1,expectedEpoch:d.epoch,expectedRevision:d.stratigraphy.revision,water:w});
 if(receipt.committed){d=g.snapshot().entities[id].data;mesh=createMesoSurface(d,{previous:mesh});model=mesoWaterModel(mesh,{region:id,epoch:d.epoch,closed:true,previous:before});w=model.snapshot();}
 const m=g.materialView();assert.ok(Math.abs(m.summary.knownStockM3-initial.knownStockM3)<1e-10&&Math.abs(w.residual)<1e-7);
 if(!lowerExposed){const node=upper.map(a=>a[0]).find(i=>m.classes[i]===1);if(node!==undefined)lowerExposed={step:k+1,query:q(node)};}
 if(!unknownExposed){const node=lower.map(a=>a[0]).find(i=>m.classes[i]===0);if(node!==undefined)unknownExposed={step:k+1,query:q(node)};}
 steps.push({step:k+1,knownStockM3:m.summary.knownStockM3,formerKnownNowUnknown:m.summary.formerKnownNowUnknown,exposedLower:m.summary.exposedNodes['control:layer:0']??0,exposedUpper:m.summary.exposedNodes['control:layer:1']??0,unknownDenied:receipt.stats.unknownDenied,receiptMovedM3:receipt.grossMovedM3});
}
assert.ok(lowerExposed&&lowerExposed.query.exposure.parts[0].lot==='control:layer:0'&&unknownExposed&&unknownExposed.query.knownStockM3===0&&unknownExposed.query.exposure===null);
assert.ok(steps.some(s=>s.unknownDenied>0)&&g.verify());
console.log('DT004B_TRANSITION '+JSON.stringify({initial,lowerExposed,unknownExposed,steps,final:g.materialView().summary,qualification:'actual Strand geometry, deliberately thin declared control layers only, real water flux, exact finite stock; tests lower exposure and unknown substrate denial, no actual regional new stock'}));
