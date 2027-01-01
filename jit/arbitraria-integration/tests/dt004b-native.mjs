import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {geologicalRegion} from '../geological-region-input.mjs';
import {geologicalStrataRegion,strandMesaControl,STRATA_FORCING} from '../geological-strata-v1.mjs';
import {createMesoSurface} from '../meso-surface-v1.mjs';
import {clipFlatWaterTriangle} from '../meso-water-projection-v1.mjs';
import {openStratigraphicGeology} from '../capsule/environment/stratigraphic-material-v1.mjs';
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex'),sum=a=>a.reduce((a,b)=>a+b,0),near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
function proof(r){
 const s=r.geology.snapshot(),d=s.entities[r.region].data,st=d.stratigraphy,n=d.size,A=d.spacing*d.spacing,half=(n-1)*d.spacing/2,view=r.materialView,lotTotals=new Map(),retainedOriginal=new Map(),reworked=new Map(),byNode=new Map(),layersBefore=r.initialView.summary,stage=r.landscape.material;
 assert.ok(r.geology.verify());assert.equal(view.epoch,r.epoch);assert.equal(view.revision,st.revision);
 let maxThicknessError=0;for(const c of st.columns){byNode.set(c.index,c);let q=0;for(const a of c.layers)for(const [lot,num] of a.parts){assert.ok(num>0&&Number.isSafeInteger(num));q+=num;lotTotals.set(lot,(lotTotals.get(lot)||0)+num);const m=a.form==='reworked'?reworked:retainedOriginal;m.set(lot,(m.get(lot)||0)+num);}maxThicknessError=Math.max(maxThicknessError,Math.abs((c.baseQuanta+q)/1e6-d.heights[c.index]));}
 assert.equal(maxThicknessError,0);assert.deepEqual([...lotTotals].sort((a,b)=>a[0].localeCompare(b[0])),st.initialTotals);
 const priorUnknown=r.initialView.classes.findIndex((x,i)=>x===0&&view.classes[i]===0);assert.ok(priorUnknown>=0);const X=i=>i%n*d.spacing-half,Z=i=>Math.floor(i/n)*d.spacing-half;
 const query=i=>r.geology.queryMaterial({x:X(i),z:Z(i),expectedEpoch:r.epoch,expectedRevision:st.revision});
 const unknown=query(priorUnknown);assert.equal(unknown.exposure,null);assert.equal(unknown.knownStockM3,0);assert.equal(unknown.bearingStrength,null);assert.equal(unknown.extractionAuthorized,false);
 assert.equal(r.geology.queryMaterial({x:X(priorUnknown)+.125*d.spacing,z:Z(priorUnknown),expectedEpoch:r.epoch,expectedRevision:st.revision}).supported,false);
 assert.equal(r.geology.queryMaterial({x:half+1,z:0,expectedEpoch:r.epoch,expectedRevision:st.revision}).supported,false);
 assert.throws(()=>r.geology.queryMaterial({x:0,z:0,expectedEpoch:r.epoch-1,expectedRevision:st.revision}),/stale/);
 assert.throws(()=>r.geology.queryMaterial({x:0,z:0,expectedEpoch:r.epoch,expectedRevision:st.revision+1}),/stale/);
 const known=view.classes.findIndex(x=>x>0),exposed=query(known);assert.ok(exposed.knownStockM3>0&&exposed.exposure&&exposed.bearingStrength===null&&exposed.extractionAuthorized===false&&exposed.underlyingMaterial==='unknown');
 const old=r.geology.canonical();assert.throws(()=>r.geology.applyWaterSediment({id:'invalid',tick:r.epoch+1,expectedEpoch:r.epoch-1,expectedRevision:st.revision,waterStepId:'invalid',water:r.resolvedWater}),/stale/);assert.equal(old,r.geology.canonical());
 const invalid={...r.resolvedWater,epoch:r.epoch-1};assert.throws(()=>r.geology.applyWaterSediment({id:'invalid2',tick:r.epoch+1,expectedEpoch:r.epoch,expectedRevision:st.revision,waterStepId:'invalid2',water:invalid}),/stale/);assert.equal(old,r.geology.canonical());
 if(r.landscape.steps>0){const first=r.landscape.sedimentReceipts.find(x=>x.committed);assert.ok(first);assert.throws(()=>r.geology.applyWaterSediment({id:'duplicate',tick:r.epoch+1,expectedEpoch:r.epoch,expectedRevision:st.revision,waterStepId:'strata-water-'+first.step,water:r.resolvedWater}),/duplicate/);assert.equal(old,r.geology.canonical());}
 const fs=Object.values(s.entities).filter(e=>e.data?.stratigraphic),incidences=fs.reduce((a,e)=>a+e.data.stratigraphic.nodeMoves.reduce((b,m)=>{const q=sum(m.edges.flatMap(x=>x.parts.map(x=>x[1])));assert.equal(q,m.quanta);assert.equal(m.edges.length,4);return b+q;},0),0);near(incidences*st.volumeQuantumM3,r.landscape.grossMovedM3,1e-6);
 for(const e of fs){const a=e.data.stratigraphic,b=e.data.sediment;assert.equal(a.exactLotBalance,true);assert.equal(b.netQuanta,0);assert.equal(b.cutQuanta,b.fillQuanta);assert.equal(sum(a.transferredByLot.map(x=>x[1])),b.grossMovedQuanta);assert.ok(b.transfers.every(t=>t.physicalDropM>0));}
 const mesh=createMesoSurface(r.frame),w=r.resolvedWater;let geoVol=0,maxCellVolError=0,area=0;
 for(let i=0;i<mesh.cells.length;i++){if(!w.ocean[i]&&w.volumes[i]<=0)continue;const c=mesh.cells[i];let q=0;for(let k=0;k<c.indices.length;k+=3){const p=clipFlatWaterTriangle(...c.indices.slice(k,k+3).map(j=>c.verts[j]),w.levels[i]);q+=p.volume;area+=p.area;}if(!w.ocean[i]){geoVol+=q;maxCellVolError=Math.max(maxCellVolError,Math.abs(q-w.volumes[i]));}}
 near(geoVol,w.storage,1e-5);assert.ok(maxCellVolError<1e-7);near(area,sum(w.wetArea),1e-5);assert.ok(Math.abs(w.residual)<1e-5);
 const capNodes=r.initialView.classes.map((v,i)=>v===2?i:-1).filter(i=>i>=0),capHeightDrop=capNodes.map(i=>r.initialHeights[i]-r.frame.heights[i]),capOriginalRetained=retainedOriginal.get(st.lots[1].id)||0;
 const center=capNodes[Math.floor(capNodes.length/2)],newlyKnown=view.classes.findIndex((x,i)=>x>0&&r.initialView.classes[i]===0),reworkedNode=view.classes.findIndex(x=>x===3),unknownExposed=view.classes.findIndex((x,i)=>x===0&&r.initialView.classes[i]>0);
 return {mode:r.mode,policy:st.policy,sourceHeightSHA:sha(r.initialHeights),heightSHA:sha(r.frame.heights),canonicalSHA:sha(r.geology.canonical()),materialSHA:sha(r.materialView),waterSHA:sha(w),material:summary(r),initial:layersBefore,cap:{nodes:capNodes.length,topLot:st.lots[1].id,initialQ:st.lots[1].initialQuanta,retainedOriginalQ:capOriginalRetained,retainedOriginalM3:capOriginalRetained*st.volumeQuantumM3,meanHeightDropM:sum(capHeightDrop)/capHeightDrop.length,maxHeightDropM:Math.max(...capHeightDrop),highSummitAfter:capNodes.filter(i=>r.frame.heights[i]>=2.6).length,highSummitBefore:capNodes.filter(i=>r.initialHeights[i]>=2.6).length,center:{x:X(center),z:Z(center),start:r.initialHeights[center],end:r.frame.heights[center],query:query(center)}},query:{known:exposed,unknown,newlyKnown:newlyKnown<0?null:query(newlyKnown),reworked:reworkedNode<0?null:query(reworkedNode),unknownExposed:unknownExposed<0?null:query(unknownExposed)},geoVol,maxCellVolError,waterAreaM2:area,forcing:r.landscape.forcing,steps:r.landscape.sedimentReceipts,aggregate:{grossMovedM3:r.landscape.grossMovedM3,transfers:r.landscape.transfers,depletedTopLayers:sum(r.landscape.sedimentReceipts.map(s=>s.depletedTopLayers)),newKnownNodes:sum(r.landscape.sedimentReceipts.map(s=>s.newKnownNodes)),changedNodes:r.landscape.changedNodes,exposureChanges:stage.exposureChanges,maxChangeM:r.landscape.maxChangeM,netHeightQuanta:r.landscape.netHeightQuanta,unknownDenied:sum(r.landscape.sedimentReceipts.map(s=>s.stats.unknownDenied)),water:r.landscape.water},mesh:mesh.report,originalSourceReceipts:r.sources.map(s=>({id:s.id,initialQuanta:s.initialQuanta,remainingQuanta:s.remainingQuanta,depositedQuanta:s.depositedQuanta,remainingHeatUnits:s.remainingHeatUnits}))};
 function summary(r){const a=r.materialView.summary;return {...a,retainedOriginalByLotM3:[...retainedOriginal].map(([k,v])=>[k,v*st.volumeQuantumM3]),reworkedByLotM3:[...reworked].map(([k,v])=>[k,v*st.volumeQuantumM3])};}
}
const actual=process.env.DT004B_CASE||'actual';
if(actual==='actual'){
 const base=geologicalRegion('volcano-repeat'),raw=base.geology.canonical();
 const a=geologicalStrataRegion('strata-initial'),weak=geologicalStrataRegion('strata-weak'),resistant=geologicalStrataRegion('strata-resistant'),p=[a,weak,resistant].map(proof);
 assert.equal(p[0].heightSHA,sha(base.frame.heights));assert.equal(p[0].material.knownStockM3,56000);assert.deepEqual(p[0].originalSourceReceipts,p[1].originalSourceReceipts);assert.deepEqual(p[0].originalSourceReceipts,p[2].originalSourceReceipts);assert.equal(base.geology.canonical(),raw);
 assert.equal(p[1].sourceHeightSHA,p[2].sourceHeightSHA);assert.deepEqual(p[1].forcing,p[2].forcing);near(p[1].aggregate.water.input,p[2].aggregate.water.input,1e-6);
 assert.equal(p[0].aggregate.grossMovedM3,0);assert.ok(p[1].steps[0].waterBefore===p[2].steps[0].waterBefore&&p[1].steps[0].grossMovedM3>p[2].steps[0].grossMovedM3,'matched first forcing');
 assert.ok(p[1].aggregate.grossMovedM3>p[2].aggregate.grossMovedM3&&p[2].cap.retainedOriginalM3>p[1].cap.retainedOriginalM3,'differentiated material retention');
 assert.ok(p[1].aggregate.unknownDenied>0&&p[2].aggregate.unknownDenied>0&&p[1].aggregate.exposureChanges>0&&p[2].aggregate.exposureChanges>0);
 const unqualified=openStratigraphicGeology(geologicalRegion('impact-large').geology,'world:basin');assert.throws(()=>unqualified.admit({id:'denied',tick:40001,expectedEpoch:40000,policy:'weatherable-upper'}),/actual dated/);
 console.log('DT004B_NATIVE '+JSON.stringify({scenario:'actual',sourceBaseSHA:sha(raw),results:p}));
}else if(actual==='mesa'){
 const a=strandMesaControl('weatherable-upper',{dry:true}),b=strandMesaControl('weatherable-upper'),c=strandMesaControl('resistant-upper'),p=[a,b,c].map(proof);
 assert.equal(p[0].heightSHA,p[0].sourceHeightSHA);assert.equal(p[1].sourceHeightSHA,p[2].sourceHeightSHA);assert.deepEqual(p[1].forcing,p[2].forcing);near(p[1].aggregate.water.input,p[2].aggregate.water.input);
 assert.ok(p[1].steps[0].grossMovedM3>p[2].steps[0].grossMovedM3&&p[2].cap.retainedOriginalM3>p[1].cap.retainedOriginalM3,'resistant actual crest retains cap');assert.ok(p[0].aggregate.grossMovedM3===0);
 console.log('DT004B_NATIVE '+JSON.stringify({scenario:'mesa',source:'known Strand reference geometry at 1m recorded nodes; separately declared finite control layers, not a causal mesa genesis or new world',results:p}));
}else throw Error('invalid DT004B case');
