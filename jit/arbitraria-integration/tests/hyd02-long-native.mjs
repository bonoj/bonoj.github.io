import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createMesoSurface,createGeologicalMeso} from '../meso-surface-v1.mjs';
import {mesoWaterModel,cellCapacity} from '../meso-water-v1.mjs';
import {geologicalRegion} from '../geological-region-input.mjs';
import {sedimentTransfers} from '../meso-landscape-v1.mjs';
import {diagnostic} from './hydraulic-edge-survey-hyd02-long.mjs';
import {createPairRelaxation} from '../hyd02-pairwise-candidate.mjs';
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex'),sum=a=>a.reduce((x,y)=>x+y,0),near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<=t,`${a} vs ${b} (${t})`);
const maxSteps=1024,checkpoints=new Set([0,2,8,32,64,128,256,512,1024]),scenario=process.env.HYD02_CASE||'controls';
const manifest=JSON.parse(readFileSync(new URL('../hyd02-long-qualification.json',import.meta.url)));
const prior=JSON.parse(readFileSync(new URL('../evidence/HYD01-water-grid-diagnosis.json',import.meta.url)));
const quant=a=>{a=a.slice().sort((x,y)=>x-y);return {n:a.length,min:a[0]??null,p50:a[Math.floor((a.length-1)*.5)]??null,p95:a[Math.floor((a.length-1)*.95)]??null,max:a.at(-1)??null};};
function compareFlux(before,now){
 const previous=new Map(before.fluxes.map(f=>[f.from+':'+f.to,f.volume]));let gross=0,reversal=0,reverseCount=0;for(const f of now.fluxes){gross+=f.volume;const reverse=previous.get(f.to+':'+f.from)??0;if(reverse>0){reversal+=Math.min(reverse,f.volume);reverseCount++;}}
 return {grossM3:gross,normalizedGross:now.storage?gross/now.storage:0,reverseAdjacentM3:reversal,reverseAdjacentCount:reverseCount,netStockChangeL1M3:sum(now.volumes.map((v,i)=>Math.abs(v-before.volumes[i]))),exportStepM3:now.exported-before.exported,evapStepM3:now.evaporated-before.evaporated,fluxCount:now.fluxes.length};
}
function regionProbe(mesh,w){
 const N=mesh.size-1,s=mesh.spacing,h=N*s/2,A=s*s,subsets={crater:{stock:0,wetArea:0,cells:0,heads:[]},rim:{stock:0,wetArea:0,cells:0,heads:[]},steep:{stock:0,wetArea:0,cells:0,heads:[]},gentle:{stock:0,wetArea:0,cells:0,heads:[]}};
 const add=(key,i)=>{const q=subsets[key];q.cells++;q.stock+=w.volumes[i];q.wetArea+=w.wetArea[i];if(w.volumes[i]>1e-8)q.heads.push(w.levels[i]);};
 for(let i=0;i<w.volumes.length;i++){if(w.ocean[i])continue;const x=i%N,z=Math.floor(i/N),X=(x+.5)*s-h,Z=(z+.5)*s-h,d=Math.hypot(X-76,Z-64);if(d<=52)add('crater',i);if(d>=40&&d<=68)add('rim',i);
  const xp=x<N-1?i+1:i,xm=x>0?i-1:i,zp=z<N-1?i+N:i,zm=z>0?i-N:i,dx=(w.meanBed[xp]-w.meanBed[xm])/((xp===i||xm===i)?s:2*s),dz=(w.meanBed[zp]-w.meanBed[zm])/((zp===i||zm===i)?s:2*s);add(Math.hypot(dx,dz)>.25?'steep':'gentle',i);
 }
 const centre=Math.floor((64+h)/s)*N+Math.floor((76+h)/s);return {centre:{index:centre,volumeM3:w.volumes[centre],datumM:w.levels[centre],areaM2:w.wetArea[centre],ocean:w.ocean[centre]},subsets:Object.fromEntries(Object.entries(subsets).map(([k,v])=>[k,{stockM3:v.stock,wetAreaM2:v.wetArea,cells:v.cells,wetDatumM:quant(v.heads)}])),wetCellsAbove1mmEquivalent:w.volumes.filter(x=>x>=.001*A).length,wetCellsAbove1cmEquivalent:w.volumes.filter(x=>x>=.01*A).length};
}
function compact(mesh,w,region){
 const d=diagnostic(mesh,w);return {storage:w.storage,exported:w.exported,evaporated:w.evaporated,input:w.input,residual:w.residual,capacityResidual:w.maxCellCapacityResidualM3,stock:d.stock,internal:{headJump:d.internal.headJump,crater:d.internal.craterHeadJump,rim:d.internal.rimHeadJump,steep:d.internal.steepHeadJump,unilateral:d.internal.unilateral,compatibleEdges:d.internal.compatibleEdges,blockedWetStockPairs:d.internal.blockedWetStockPairs,seaHeadJump:d.internal.seaHeadJump},connectivity:d.connectivity,geometry:{finiteVolume:d.geometry.finiteVolume,volumeErrorM3:Math.abs(d.geometry.finiteVolume-w.storage),maxCellGeometryError:d.geometry.maxCellGeometryError,maxFloat32BelowM:d.geometry.maximumFloat32BelowM,nearBedArea1cmM2:d.geometry.finiteWetAreaWithin1cmM2,waterTriangles:d.geometry.waterTriangles},...(region?{actualRegion:regionProbe(mesh,w)}:{})};
}
function makeControl(n,heights,volumes,closed=true){const mesh=createMesoSurface({size:n,spacing:4,heights}),m=mesoWaterModel(mesh,{region:'control',epoch:0,closed,initial:volumes});return {mesh,m};}
function basic(mesh,w){const inland=w.levels.filter((_,i)=>!w.ocean[i]&&w.volumes[i]>1e-8),span=inland.length?Math.max(...inland)-Math.min(...inland):0;return {storage:w.storage,input:w.input,exported:w.exported,evaporated:w.evaporated,residual:w.residual,wetCells:w.volumes.filter(x=>x>1e-8).length,headSpanM:span};}
function runControls(){
 const rows={};const flatHeights=Array(25).fill(2),flat=createMesoSurface({size:5,spacing:4,heights:flatHeights}),uniform=flat.cells.map((_,i)=>cellCapacity(flat,i).at(2.1).volume);
 for(const method of ['original','pair','pair-reverse']){
  const candidate=method!=='original',choose=(m)=>candidate?createPairRelaxation(m,m.snapshot(),{reverseFirst:method==='pair-reverse'}):m;
  const m=mesoWaterModel(flat,{region:'flat',epoch:0,closed:true,initial:uniform}),w0=m.snapshot(),sol=choose(m);let w=w0;
  for(let i=0;i<8;i++)w=sol.step({evap:0});near(w.storage,w0.storage);assert.ok(sum(w.fluxes.map(f=>f.volume))<1e-8);
  const basin=createMesoSurface({size:5,spacing:4,heights:Array.from({length:25},(_,i)=>(i%5-2)**2*.6+(Math.floor(i/5)-2)**2*.4)}),b=mesoWaterModel(basin,{region:'lake',epoch:0,closed:true,initial:basin.cells.map((_,i)=>cellCapacity(basin,i).at(2.8).volume)}),bs=choose(b);let bw;for(let i=0;i<8;i++)bw=bs.step({evap:0});near(bw.storage,b.snapshot().storage);assert.ok(sum(bw.fluxes.map(f=>f.volume))<1e-7);
  const ridge=createMesoSurface({size:5,spacing:4,heights:Array.from({length:25},(_,i)=>i%5===2?3:0)}),r=mesoWaterModel(ridge,{region:'split',epoch:0,closed:true,initial:ridge.cells.map((c,i)=>cellCapacity(ridge,i).at(c.cell[0]<2?1:.6).volume)}),rs=choose(r),r0=r.snapshot();let rw;for(let i=0;i<8;i++)rw=rs.step({evap:0});near(rw.storage,r0.storage);assert.equal(diagnostic(ridge,rw).connectivity.components,2);assert.ok(sum(rw.fluxes.map(f=>f.volume))<1e-7);
  const unequal=makeControl(3,Array(9).fill(2),[16,0,0,0]),u0=unequal.m.snapshot(),us=choose(unequal.m);let u=u0,last5=[],early=[];
  for(let i=1;i<=maxSteps;i++){const v=us.step({evap:0}),p={step:i,...basic(unequal.mesh,v),...compareFlux(u,v)};u=v;if(i<=8||checkpoints.has(i))early.push(p);last5.push(p);if(last5.length>5)last5.shift();}
  assert.ok(last5.every(x=>x.normalizedGross<1e-4&&x.headSpanM<.01),'small still convergence');near(u.storage,16);
  const slope=createMesoSurface({size:5,spacing:4,heights:Array.from({length:25},(_,i)=>(3-i%5)*.5)}),sm=mesoWaterModel(slope,{region:'sea',epoch:0}),initial=sm.step({rain:.3,evap:0}),ss=candidate?createPairRelaxation(sm,initial,{reverseFirst:method==='pair-reverse'}):sm;let sw=initial;for(let i=0;i<32;i++)sw=ss.step({evap:0});assert.ok(sw.exported>initial.exported);near(sw.storage+sw.exported,sw.input,1e-6);assert.ok(sw.ocean.every((o,i)=>!o||sw.volumes[i]===0));
  rows[method]={flat:basic(flat,w),commonUneven:basic(basin,bw),blockedSill:{...basic(ridge,rw),components:2},unequalClosed:{early,last5,final:basic(unequal.mesh,u),candidate:u.candidate??null},openCoast:{initial:basic(slope,initial),final:basic(slope,sw)}};
 }
 const off=mesoWaterModel(flat,{region:'offset',epoch:0,closed:true,hydraulicOffsets:Array.from({length:16},(_,i)=>(i%4)*.001)}),o=off.step({rain:.1,evap:0});assert.ok(o.fluxes.length>0);assert.deepEqual(sedimentTransfers(flat,o),[]);near(o.storage,25.6);
 assert.throws(()=>createPairRelaxation(off,o),/offset comparator remains original/);rows.offset={fluxes:o.fluxes.length,sediment:0,storage:o.storage,candidateUnsupported:'explicitly physical-only, original preserved'};
 console.log('HYD02_PROOF '+JSON.stringify({scenario,rows,acceptance:'true flat, unequal common datum, blocked sill, closed unequal-head convergence, actual open ocean exports, flat offset zero sediment; candidate not adopted'}));
}
if(scenario==='controls'){runControls();}
else{
 const candidate=scenario.startsWith('pair'),reverse=scenario==='pair-reverse',low=scenario==='low-noevap',zero=scenario==='zero',postEvap=scenario==='high-evap'?.008:0;
 assert.ok(['high-noevap','high-evap','low-noevap','zero','pair','pair-reverse'].includes(scenario));
 const r=geologicalRegion('impact-large'),mesh=createGeologicalMeso(r),g=sha(r.geology.canonical()),heightSHA=sha(r.frame.heights);assert.equal(heightSHA,prior.baseline.nativeCaseHashes['water-rain'].heightSHA);assert.equal(g,prior.baseline.nativeCaseHashes['water-rain'].canonicalSHA);
 const model=mesoWaterModel(mesh,{region:r.region,epoch:r.epoch}),rain=zero?0:low?.012:.12,forcing=Array.from({length:5},()=>({rain,evap:zero?0:.008}));let start=model.snapshot();for(const f of forcing)start=model.step(f);
 const high=!low&&!zero;if(high)near(start.storage,prior.native.rainHistory[4].storage,1e-7);
 const sol=candidate?createPairRelaxation(model,start,{reverseFirst:reverse}):model;let w=start,history=[],captures={},begin=performance.now(),grossCumulative=0,reverseCumulative=0;
 const capture=(k)=>{const t=performance.now();captures[k]={...compact(mesh,w,true),waterSHA:sha(w),candidate:w.candidate??null,surveyMs:performance.now()-t};};capture(0);
 // Zero control is deterministic dry, allow short horizon; all active runs use 128.
 const horizon=zero?8:maxSteps;
 for(let i=1;i<=horizon;i++){const t=performance.now(),v=sol.step({evap:postEvap}),p=compareFlux(w,v);assert.ok(v.volumes.every(x=>Number.isFinite(x)&&x>=0));assert.ok(Math.abs(v.residual)<1e-8*Math.max(1,v.input));near(v.input,start.input,1e-8);near(v.storage+v.exported+v.evaporated,v.input,1e-5);assert.ok(v.exported+1e-9>=w.exported&&v.evaporated+1e-9>=w.evaporated);if(postEvap===0)near(v.evaporated,start.evaporated,1e-8);
  w=v;grossCumulative+=p.grossM3;reverseCumulative+=p.reverseAdjacentM3;const basic={step:i,storage:w.storage,exported:w.exported,evaporated:w.evaporated,residual:w.residual,wetCells:w.volumes.filter(x=>x>1e-8).length,wetCellsAbove1mmEquivalent:w.volumes.filter(x=>x>=.001*mesh.spacing**2).length,wetAreaM2:sum(w.wetArea.filter((_,i)=>!w.ocean[i])),...p,stepMs:performance.now()-t};
  history.push(basic);if(i===2&&scenario==='high-evap')assert.equal(sha(w),prior.baseline.nativeCaseHashes['water-rain'].waterSHA);if(checkpoints.has(i))capture(i);if(i===128)assert.equal(sha(w),manifest.expected128WaterSHA);
 }
 if(zero){assert.equal(w.storage,0);assert.equal(w.input,0);assert.equal(grossCumulative,0);assert.equal(sum(w.wetArea.filter((_,i)=>!w.ocean[i])),0);}
 assert.equal(sha(r.frame.heights),heightSHA);assert.equal(sha(r.geology.canonical()),g);assert.ok(r.geology.verify());
 const last5=history.slice(-5),last=captures[horizon];const result={scenario:'long-high-noevap',source:{canonicalSHA:g,heightSHA,mesh:mesh.report,forcing,postEvapPerSweepM:postEvap,timeCalibration:'abstract relaxation sweeps, not seconds/days; candidate operations differ from original'},horizon,startWaterSHA:sha(start),captures,history:history.filter(x=>checkpoints.has(x.step)||x.step>horizon-5),grossCumulativeM3:grossCumulative,reverseCumulativeM3:reverseCumulative,convergence:{last5EveryNormalizedGrossBelow1e4:last5.every(x=>x.normalizedGross<1e-4),last5MaxNormalizedGross:Math.max(...last5.map(x=>x.normalizedGross)),lastGrossM3:last5.at(-1).grossM3,lastSharedHeadP95M:last.internal.headJump.p95,lastWetAreaM2:last.stock.wetAreaM2,stillnessClaim:false,reason:'Actual open, transient regional flow; significant movement or head differences require further characterization; no global static-body claim from volume stability or abstract iteration cap.'},elapsedMs:performance.now()-begin};
 console.log('HYD02_PROOF '+JSON.stringify(result));
}
