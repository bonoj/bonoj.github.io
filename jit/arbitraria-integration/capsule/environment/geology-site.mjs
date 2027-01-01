import {createWorld,replay} from '../substrate/world.mjs';
import {faultDisplacement,compressiveFold} from '../qualification/beyond/geological-history.mjs';
import {sedimentProposal} from './meso-sediment-v1.mjs';
import {createFeatureSurvey} from './geological-feature-query.mjs?v=ts04';
import {sourceAdmission,eruptionProposal,depositedMaterialAt} from './volcanic-source-v1.mjs';
import {proposeNaturalCrater} from './natural-crater-v1.mjs';
import {distinctResponse} from './tectonic-response-v2.mjs?v=ts03';
import {genesisIdentity,plateProposal} from './geological-provenance.mjs';
const cfg={domains:['geology'],frames:{regional:{unit:'m',metresPerUnit:1}},relations:{feature:{owner:'geology',from:'feature',to:'region'},'volcanic-source':{owner:'geology',from:'volcanic-source',to:'region'},'volcanic-origin':{owner:'geology',from:'feature',to:'volcanic-source'}},phases:['epoch'],secondsPerTick:31557600};
const finite=(x)=>typeof x==='number'&&Number.isFinite(x);
const check=(ok,m)=>{if(!ok)throw Error(m)};
const noise=()=>0;
export function createGeology({id='region',size=33,spacing=100,epoch=0,heights,ancestry='unknown',identity=null}){
 check(Number.isSafeInteger(size)&&size>=2&&size<=257&&finite(spacing)&&spacing>0,'grid');
 check(Number.isSafeInteger(epoch)&&epoch>=0&&['unknown','generated'].includes(ancestry),'ancestry/epoch');
 check(Array.isArray(heights)&&heights.length===size*size&&heights.every(h=>finite(h)&&Math.abs(h)<=20000),'heights');
 const w=createWorld(cfg),data={size,spacing,heights:heights.slice(),ancestry,epoch,units:'m'};
 if(identity!==null)data.identity=genesisIdentity(identity,ancestry,id);
 w.commit({id:'genesis',tick:epoch,phase:'epoch',ops:[{kind:'create',owner:'geology',id,type:'region',data}]});
 function applyFeature({id:feature,tick,kind,x=0,z=0,radius=500,amplitude=0,angle=0,tectonic=null}){
  const d=w.snapshot().entities[id].data;
  check(Number.isSafeInteger(tick)&&tick>d.epoch,'epoch order');
  check((['fault','fold','impact'].includes(kind)||kind==='observation'&&tectonic?.classification==='stationary'||tectonic?.schema===2&&['uplift-fold','rift','shear'].includes(kind))&&[x,z,radius,amplitude,angle].every(finite)&&radius>=spacing&&radius<=size*spacing&&amplitude>=0&&amplitude<=10000,'feature bounds');
  check(Math.abs(x)<=spacing*(size-1)/2&&Math.abs(z)<=spacing*(size-1)/2,'feature location');
  const response=tectonic?.schema===2?distinctResponse(d,{kind,x,z,radius,amplitude,angle,tectonic}):null;
  const h=response?.heights??d.heights.map((v,i)=>{const X=(i%size-(size-1)/2)*spacing-x,Z=(Math.floor(i/size)-(size-1)/2)*spacing-z,r=Math.hypot(X,Z)/radius;
   if(r>=1||kind==='observation')return v;
   const taper=(1-r*r)**2;
   const delta=kind==='fault'?faultDisplacement(X/spacing,Z/spacing,noise,{angle,offset:0,throwHeight:amplitude,warp:0}).delta:kind==='fold'?compressiveFold(X/spacing,Z/spacing,noise,{angle,wavelength:radius/spacing,amplitude,noisePhase:0}):amplitude*(-(1-r*r)+.35*Math.exp(-(((r-.8)/.12)**2)));
   return v+taper*delta;
  });
  check(h.every(v=>finite(v)&&Math.abs(v)<=20000),'elevation bounds');
  return w.commit({id:'epoch:'+feature,tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...d,epoch:tick,heights:h}},{kind:'create',owner:'geology',id:feature,type:'feature',data:{kind,tick,x,z,radius,amplitude,angle,provenance:'generated',model:tectonic?.schema===2?'regional-proxy-v2':'regional-proxy-v1',...(tectonic===null?{}:{tectonic,...(response?{response:response.receipt}:{})})}},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:id}]});
 }
 function apply({id,tick,kind,x,z,radius,amplitude,angle}){return applyFeature({id,tick,kind,x,z,radius,amplitude,angle});}
 function applyPlateBoundary(input){const state=w.snapshot(),region=state.entities[id],features=Object.values(state.entities).filter(e=>e.type==='feature'&&e.data.tectonic).sort((a,b)=>a.data.tick-b.data.tick);return applyFeature(plateProposal(region,features,input));}
 function applyNaturalImpact(input){
  const state=w.snapshot(),region=state.entities[id],history=Object.values(state.entities).filter(x=>x.type==='feature'),proposal=proposeNaturalCrater(region,history,input),f=proposal.feature,feature=f.naturalImpact.featureId;
  return w.commit({id:'epoch:'+feature,tick:f.tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...region.data,epoch:f.tick,heights:proposal.heights}},{kind:'create',owner:'geology',id:feature,type:'feature',data:f},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:id}]});
 }
 function admitVolcanicSource(input){
  const state=w.snapshot(),region=state.entities[id],q=sourceAdmission(region,Object.values(state.entities),input);
  return w.commit({id:'epoch:'+q.id,tick:input.tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...region.data,epoch:input.tick}},{kind:'create',owner:'geology',id:q.id,type:'volcanic-source',data:q.data},{kind:'link',owner:'geology',id:'source:'+q.id,type:'volcanic-source',from:q.id,to:id}]});
 }
 function applyVolcanicDeposit(input){
  const state=w.snapshot(),region=state.entities[id],q=eruptionProposal(region,Object.values(state.entities),input),feature=q.feature.volcanic.featureId;
  return w.commit({id:'epoch:'+feature,tick:input.tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...region.data,epoch:input.tick,heights:q.heights}},{kind:'replace',owner:'geology',id:q.sourceId,data:q.next},{kind:'create',owner:'geology',id:feature,type:'feature',data:q.feature},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:id},{kind:'link',owner:'geology',id:'origin:'+feature,type:'volcanic-origin',from:feature,to:q.sourceId}]});
 }
 function volcanicMaterialAt(x,z){const s=w.snapshot();return depositedMaterialAt(s.entities[id],Object.values(s.entities),x,z);}
 function applyMesoSediment(input){
  const state=w.snapshot(),region=state.entities[id],q=sedimentProposal(region,input),feature='sediment:'+input.id;
  return w.commit({id:'epoch:'+feature,tick:input.tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...region.data,epoch:input.tick,heights:q.heights}},{kind:'create',owner:'geology',id:feature,type:'feature',data:q.feature},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:id}]});
 }
 function redistribute({id:feature,tick,transfers}){
 const d=w.snapshot().entities[id].data,h=d.heights.slice(),dirty=new Set();
 check(Number.isSafeInteger(tick)&&tick>d.epoch&&Array.isArray(transfers),'redistribution chronology');
 for(const {from,to,depth} of transfers){check(Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&to>=0&&from<h.length&&to<h.length&&from!==to&&finite(depth)&&depth>0,'transfer');check(Math.abs(from-to)===size||Math.floor(from/size)===Math.floor(to/size)&&Math.abs(from-to)===1,'adjacency');h[from]-=depth;h[to]+=depth;dirty.add(from);dirty.add(to)}
 check(h.every(v=>finite(v)&&Math.abs(v)<=20000),'elevation bounds');
 return w.commit({id:'epoch:'+feature,tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...d,epoch:tick,heights:h}},{kind:'create',owner:'geology',id:feature,type:'feature',data:{kind:'redistribution',tick,transfers,dirty:[...dirty].sort((a,b)=>a-b),provenance:'generated'}},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:id}]});
 }
 function applySitePatch({id:feature,changes,expectedEpoch,expectedHeights,receipt}){
 const d=w.snapshot().entities[id].data,h=d.heights.slice(),nodes=Object.keys(changes).map(Number).sort((a,b)=>a-b);
 check(typeof feature==='string'&&nodes.length>0&&expectedEpoch===d.epoch&&Array.isArray(expectedHeights)&&expectedHeights.length===h.length&&expectedHeights.every((x,i)=>x===h[i]),'stale site geology');
 check(receipt&&receipt.imported===0&&receipt.exported===0&&Math.abs(receipt.bankVolume)<1e-7&&Math.abs(receipt.volumeBalance)<1e-7&&Math.abs(receipt.bankBalance)<1e-7&&Math.abs(receipt.cut-receipt.fill)<1e-7,'unbalanced site soil; typed import/export unsupported');
 check(nodes.every(i=>Number.isSafeInteger(i)&&i>size&&i<h.length-size&&i%size>0&&i%size<size-1&&finite(changes[i])&&Math.abs(changes[i])<=1.5),'site patch bounds');
 for(const i of nodes)h[i]+=changes[i];check(h.every(v=>finite(v)&&Math.abs(v)<=20000),'site height bounds');const volume=nodes.reduce((v,i)=>v+changes[i]*spacing**2,0);check(Math.abs(volume)<1e-7,'site volume mismatch');
 const tick=d.epoch+1;return w.commit({id:'epoch:'+feature,tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id,data:{...d,epoch:tick,heights:h}},{kind:'create',owner:'geology',id:feature,type:'feature',data:{kind:'paid-site-preparation',tick,changes,dirty:nodes,receipt:receipt.hash,volume,provenance:'modeled paid local redistribution; epoch is revision, not elapsed geologic time'}},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:id}]});
 }
 function surface(x,z){const d=w.snapshot().entities[id].data,u=x/spacing+(size-1)/2,v=z/spacing+(size-1)/2;if(!finite(u)||!finite(v)||u<0||v<0||u>size-1||v>size-1)return null;const i=Math.min(size-2,Math.floor(u)),j=Math.min(size-2,Math.floor(v)),a=u-i,b=v-j,H=(i,j)=>d.heights[i+j*size];return (1-b)*((1-a)*H(i,j)+a*H(i+1,j))+b*((1-a)*H(i,j+1)+a*H(i+1,j+1))}
 return {featureSurvey:()=>createFeatureSurvey(w.snapshot(),id),queryTerrain:input=>createFeatureSurvey(w.snapshot(),id).query(input),apply,applyPlateBoundary,applyNaturalImpact,admitVolcanicSource,applyVolcanicDeposit,volcanicMaterialAt,applyMesoSediment,redistribute,applySitePatch,surface,snapshot:w.snapshot,canonical:w.canonical,verify:()=>replay(cfg,w.snapshot().events).canonical()===w.canonical(),capabilities:{surface:true,occupancy:false,strata:false,thermal:false,volatile:false}};
}
