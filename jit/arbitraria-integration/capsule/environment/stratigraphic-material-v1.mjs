// DT004B: finite node-basis surface stratigraphy on the existing geological event owner.
// Dated deposits become active material inventory, not a second stock. Unknown
// substrate remains unmeasured and cannot be consumed by this material-aware path.
import {replay} from '../substrate/world.mjs';
import {createFeatureSurvey} from './geological-feature-query.mjs?v=ts04';
import {sedimentProposal} from './meso-sediment-v1.mjs';
import {fingerprint} from '../../kernel/identity.mjs';
const M=1e6,check=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,validId=v=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(v);
const cfg={domains:['geology'],frames:{regional:{unit:'m',metresPerUnit:1}},relations:{feature:{owner:'geology',from:'feature',to:'region'},'volcanic-source':{owner:'geology',from:'volcanic-source',to:'region'},'volcanic-origin':{owner:'geology',from:'feature',to:'volcanic-source'}},phases:['epoch'],secondsPerTick:31557600};
const sum=a=>a.reduce((a,b)=>a+b,0),sortPairs=m=>[...m].filter(([,v])=>v>0).sort((a,b)=>a[0].localeCompare(b[0]));
const add=(m,k,v)=>m.set(k,(m.get(k)??0)+v);
const classes={weatherable:{resistancePpm:150000,mobilityPpm:915217},resistant:{resistancePpm:850000,mobilityPpm:519565},reworked:{resistancePpm:0,mobilityPpm:1000000}};
const classFor=(policy,serial)=>serial===0||policy==='weatherable-upper'?'weatherable':'resistant';
const Q=(h)=>{const q=Math.round(h*M);check(Number.isSafeInteger(q)&&Math.abs(q/M-h)<1e-9,'strata requires native micrometre lattice');return q;};
const layerQ=l=>sum(l.parts.map(x=>x[1]));
function totals(columns){const m=new Map();for(const c of columns)for(const l of c.layers)for(const [lot,q] of l.parts)add(m,lot,q);return sortPairs(m);}
const pairMap=p=>new Map(p);
const top=c=>c?.layers.at(-1)??null;
// Integer proportional split of a mixed reworked layer; exact source counts,
// deterministic largest-remainder ties, never convert to floating mass.
function take(parts,q){
 const all=sum(parts.map(x=>x[1]));check(Number.isSafeInteger(q)&&q>=0&&q<=all,'material top stock');
 const denom=BigInt(all),rows=parts.map(([lot,n])=>{const p=BigInt(q)*BigInt(n);return {lot,n,k:Number(p/denom),r:p%denom};});
 let left=q-sum(rows.map(x=>x.k));rows.sort((a,b)=>a.r===b.r?a.lot.localeCompare(b.lot):a.r>b.r?-1:1);
 for(let i=0;i<left;i++){check(rows[i].k<rows[i].n,'material remainder');rows[i].k++;}
 const paid=rows.filter(x=>x.k>0).map(x=>[x.lot,x.k]).sort((a,b)=>a[0].localeCompare(b[0]));const remaining=rows.filter(x=>x.n>x.k).map(x=>[x.lot,x.n-x.k]).sort((a,b)=>a[0].localeCompare(b[0]));
 check(sum(paid.map(x=>x[1]))===q&&sum(remaining.map(x=>x[1]))===all-q,'mixed material allocation');return {paid,remaining};
}
function validate(d,st){
 const n=d.size;check(st?.schema===1&&st.region&&st.columns.length<=n*n,'material state');
 const lotIds=new Set(st.lots.map(x=>x.id)),seen=new Set();check(lotIds.size===st.lots.length,'unique material lot');
 for(const c of st.columns){check(Number.isSafeInteger(c.index)&&c.index>=0&&c.index<n*n&&!seen.has(c.index)&&Number.isSafeInteger(c.baseQuanta),'material column');seen.add(c.index);
  let depth=0;for(const l of c.layers){check(classes[l.resistanceClass]&&Number.isSafeInteger(l.epoch)&&l.epoch<=d.epoch&&l.parts.length>0,'material layer');const ls=new Set();for(const [lot,q] of l.parts){check(lotIds.has(lot)&&!ls.has(lot)&&Number.isSafeInteger(q)&&q>0,'material parts');ls.add(lot);}depth+=layerQ(l);}
  check(c.baseQuanta+depth===Q(d.heights[c.index]),'material geometry mismatch');
 }
 check(JSON.stringify(totals(st.columns))===JSON.stringify(st.initialTotals),'finite source lot balance');
}
function summary(d,st){
 validate(d,st);let exposed={},deposited=0,knownNodes=0,unknownInFormerColumn=0,original=0,reworked=0,topQuantaByClass={};
 for(const c of st.columns){const l=top(c);if(!l){unknownInFormerColumn++;continue;}knownNodes++;const key=l.form==='reworked'?'reworked':l.parts[0][0];exposed[key]=(exposed[key]??0)+1;topQuantaByClass[l.resistanceClass]=(topQuantaByClass[l.resistanceClass]??0)+layerQ(l);for(const a of c.layers){let q=layerQ(a);if(a.form==='reworked')reworked+=q;else original+=q;deposited+=q;}}
 return {region:st.region,epoch:d.epoch,policy:st.policy,revision:st.revision,volumeQuantumM3:st.volumeQuantumM3,knownNodes,unknownNodes:d.heights.length-knownNodes,formerKnownNowUnknown:unknownInFormerColumn,exposedNodes:exposed,topQuantaByClass,knownStockM3:deposited*st.volumeQuantumM3,originalLayerM3:original*st.volumeQuantumM3,reworkedLayerM3:reworked*st.volumeQuantumM3,lotTotals:st.initialTotals.map(([lot,q])=>({lot,quanta:q,volumeM3:q*st.volumeQuantumM3})),materialIdentity:'modeled deposit provenance; not actual mineralogy',underlyingMaterial:'unknown',bearingStrength:null,extractionAuthorized:false};
}
// Exact base event replay is the *same* native owner/history. Original snapshot
// is immutable after handoff; no independent material simulation or geometry.
export function openStratigraphicGeology(base,regionId){
 const before=base.snapshot(),w=replay(cfg,before.events);check(w.canonical()===base.canonical(),'geology replay identity');
 const get=()=>{const s=w.snapshot();return {s,region:s.entities[regionId],d:s.entities[regionId].data};};
 function admit({id,tick,expectedEpoch,policy,control=null}){
  const {s,region,d}=get();check(validId(id)&&Number.isSafeInteger(tick)&&tick>d.epoch&&expectedEpoch===d.epoch&&!d.stratigraphy,'strata admission chronology');
  check(['weatherable-upper','resistant-upper'].includes(policy),'declared resistance class');
  const n=d.size,A=d.spacing*d.spacing,columns=new Map(),lots=[];
  const addLot=(lot,serial,nodes)=>{lots.push(lot);for(const [i,q] of nodes){check(Number.isSafeInteger(i)&&i>=0&&i<n*n&&Number.isSafeInteger(q)&&q>0,'known deposit node');let c=columns.get(i);if(!c){c={index:i,baseQuanta:Q(d.heights[i]),layers:[]};columns.set(i,c);}c.baseQuanta-=q;c.layers.push({id:lot.id,epoch:lot.epoch,form:'deposited',resistanceClass:classFor(policy,serial),parts:[[lot.id,q]]});}};
  if(control!==null){
   // Only a clearly identified finite analytical/native control specimen,
   // never a permission to invent known material in the actual world.
   check(regionId==='strand-mesa-control'&&control.kind==='declared-mesa-control'&&Array.isArray(control.lower)&&Array.isArray(control.upper),'control inventory restricted');
   for(const [serial,nodes] of [control.lower,control.upper].entries()){check(new Set(nodes.map(x=>x[0])).size===nodes.length,'control duplicate node');const lot={id:'control:layer:'+serial,source:'declared-test-inventory',material:'modeled-control-solid',epoch:d.epoch,initialQuanta:sum(nodes.map(x=>x[1])),qualification:'finite initial test inventory within recorded source geometry; underlying unknown'};addLot(lot,serial,nodes);}
  }else{
   const fs=Object.values(s.entities).filter(e=>e.type==='feature').sort((a,b)=>a.data.tick-b.data.tick),deposits=fs.filter(e=>e.data.volcanic);
   check(deposits.length>=2,'need actual dated source deposits');
   check(fs.filter(e=>e.data.tick>deposits[0].data.tick).every(e=>e.data.volcanic||e.data.kind==='observation'),'historical layer changed by unqualified later geology');
   const stockBySource=new Map();
   for(const [serial,e] of deposits.entries()){const v=e.data.volcanic;check(v.region===regionId&&v.nodeBasisAreaM2===A&&sum(v.nodes.map(x=>x[1]))===v.depositQuanta,'deposit source ledger');add(stockBySource,v.sourceId,v.depositQuanta);addLot({id:e.id,source:v.sourceId,material:v.material,epoch:e.data.tick,initialQuanta:v.depositQuanta,qualification:'exact dated deposited node volume; source already debited'},serial,v.nodes);}
   for(const [source,q] of stockBySource){const e=s.entities['volcanic-source:'+source]?.data;check(e&&e.depositedQuanta===q&&e.initialQuanta===e.remainingQuanta+q,'volcanic inventory not reconciled');}
  }
  const st={schema:1,region:regionId,revision:0,policy,volumeQuantumM3:A/M,classes,columns:[...columns.values()].sort((a,b)=>a.index-b.index),lots,initialTotals:lots.map(l=>[l.id,l.initialQuanta]).sort((a,b)=>a[0].localeCompare(b[0])),limitations:'finite exact source-node volume only, no mineralogy/density/strength/underground occupancy; resistance coefficients declared proxy, not measured; original unknown material cannot be eroded by material-aware policy'};
  const next={...d,epoch:tick,stratigraphy:st};validate(next,st);
  const feature='strata:'+id;
  w.commit({id:'epoch:'+feature,tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id:regionId,data:next},{kind:'create',owner:'geology',id:feature,type:'feature',data:{kind:'strata-admission',tick,model:'finite-source-strata-v1',provenance:control?'declared native mesa control':'exact dated volcanic source layers',strata:{policy,initialTotals:st.initialTotals,lotIds:lots.map(l=>l.id),volumeQuantumM3:st.volumeQuantumM3,geometryChanged:false,underlyingMaterial:'unknown',resistanceClass:'declared dimensionless erosion response only'}}},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:regionId}]});
  return summary(next,st);
 }
 function applyWaterSediment({id,tick,expectedEpoch,expectedRevision,waterStepId,water,erosion=.16,maxCellDepthM=.06}){
  const {s,region,d}=get(),st=d.stratigraphy;check(st&&expectedEpoch===d.epoch&&expectedRevision===st.revision&&validId(id)&&validId(waterStepId)&&Number.isSafeInteger(tick)&&tick>d.epoch,'stale material sediment');
  check(!s.entities['sediment:'+id]&&!Object.values(s.entities).some(e=>e.data?.sediment?.waterStepId===waterStepId),'duplicate sediment event');
  check(water?.region===regionId&&water.epoch===d.epoch&&water.size===d.size&&water.spacing===d.spacing&&water.volumes.length===(d.size-1)**2&&Math.abs(water.residual)<1e-5&&Array.isArray(water.fluxes),'stale or unqualified hydraulic state');
  check(finite(erosion)&&erosion>0&&erosion<=.25&&finite(maxCellDepthM)&&maxCellDepthM>0&&maxCellDepthM<=.1,'material erosion policy');validate(d,st);
  const n=d.size,N=n-1,sq=d.spacing,A=sq*sq,cap=Math.floor(maxCellDepthM*M);
  const nodes=i=>{const x=i%N,z=Math.floor(i/N),k=z*n+x;return [k,k+1,k+n,k+n+1];};
  const valid=i=>Number.isSafeInteger(i)&&i>=0&&i<N*N&&i%N>0&&i%N<N-1&&Math.floor(i/N)>0&&Math.floor(i/N)<N-1;
  const mean=i=>{const [a,b,c,e]=nodes(i).map(j=>d.heights[j]);return(a+e+2*b+2*c)/6;};
  const cols=new Map(st.columns.map(c=>[c.index,structuredClone(c)])),reservations=new Map(),incoming=new Map(),donor=new Map(),transfers=[],nodeMoves=[],movesByLot=new Map(),classGross=new Map(),geomDelta=new Map(),seen=new Set(),flowTotals={inputFluxes:water.fluxes.length,excludedBoundary:0,nonDescending:0,unknownDenied:0,exhaustedDenied:0,subQuantum:0,admitted:0,uniformPotentialQuanta:0,materialConstrainedQuanta:0,donorStockConstrainedQuanta:0};
  for(const [i,c] of cols){const l=top(c);if(l)reservations.set(i,{parts:structuredClone(l.parts),resistanceClass:l.resistanceClass,startQ:layerQ(l)});}
  for(const f of water.fluxes){const {from,to,volume,destinationOcean}=f;check(Number.isSafeInteger(from)&&Number.isSafeInteger(to)&&finite(volume)&&volume>0&&!seen.has(from+':'+to),'hydraulic flux identity');seen.add(from+':'+to);
   if(!valid(from)||!valid(to)||destinationOcean){flowTotals.excludedBoundary++;continue;}check(Math.abs(from-to)===N||Math.floor(from/N)===Math.floor(to/N)&&Math.abs(from-to)===1,'hydraulic adjacency');
   const a=mean(from),b=mean(to);check(Math.abs(a-f.sourceMeanBedM)<1e-8&&Math.abs(b-f.receiverMeanBedM)<1e-8,'physical mean mismatch');if(a<=b+1e-9){flowTotals.nonDescending++;continue;}
   const allowed=Math.floor(Math.min(erosion*volume*(a-b)/sq,maxCellDepthM*A)*M/A/4)*4;if(allowed<=0){flowTotals.subQuantum++;continue;}
   flowTotals.uniformPotentialQuanta+=allowed;
   const fn=nodes(from),tn=nodes(to),rs=fn.map(i=>reservations.get(i));if(rs.some(x=>!x)){flowTotals.unknownDenied++;continue;}if(rs.some(x=>x.parts.length===0)){flowTotals.exhaustedDenied++;continue;}
   // Beyond's bounded resistance influence, normalized to [0,1] mobility.
   // Conservative common donor: most resistant participating exposed node limits
   // the four-node transfer, then finite shared node reserves cap it.
   const limiting=rs.map(x=>x.resistanceClass).sort((a,b)=>classes[a].mobilityPpm-classes[b].mobilityPpm||a.localeCompare(b))[0],mobility=classes[limiting].mobilityPpm;
   const permitted=Math.floor(allowed*mobility/M/4)*4;flowTotals.materialConstrainedQuanta+=allowed-permitted;
   const remaining=Math.max(0,cap-(donor.get(from)??0)),finiteQ=4*Math.min(...rs.map(x=>sum(x.parts.map(a=>a[1]))));
   const q=Math.min(permitted,Math.floor(remaining/4)*4,finiteQ);flowTotals.donorStockConstrainedQuanta+=permitted-q;
   if(q<=0){flowTotals.subQuantum++;continue;}donor.set(from,(donor.get(from)??0)+q);flowTotals.admitted++;add(classGross,limiting,q);
   const each=q/4;
   const materialEdges=[];
   for(let k=0;k<4;k++){
    const i=fn[k],j=tn[k],res=rs[k],split=take(res.parts,each);res.parts=split.remaining;
    let target=incoming.get(j);if(!target){target=new Map();incoming.set(j,target);}
    for(const [lot,num] of split.paid){add(target,lot,num);add(movesByLot,lot,num);}add(geomDelta,i,-each);add(geomDelta,j,each);materialEdges.push({fromNode:i,toNode:j,parts:split.paid});
   }
   transfers.push({from,to,quanta:q,waterVolumeM3:volume,sourceMeanBedM:a,receiverMeanBedM:b,limitingResistanceClass:limiting});nodeMoves.push({from,to,quanta:q,edges:materialEdges});
  }
  if(!transfers.length)return {committed:false,stats:flowTotals,grossMovedQuanta:0,grossMovedM3:0};
  // Existing owner validates exact same physical flux budget and signed cut/fill.
  const q=sedimentProposal(region,{id,tick,region:regionId,expectedEpoch:d.epoch,expectedHeights:d.heights,waterStepId,erosion,maxCellDepthM,transfers});
  const moved=q.feature.sediment.grossMovedQuanta;check(moved===sum([...movesByLot.values()])&&sum([...geomDelta.values()])===0,'material transfer sum');
  const observed=new Map(q.feature.sediment.nodes);for(const [i,u] of geomDelta)check((observed.get(i)??0)===u,'material delta vs geometry');for(const [i,u] of observed)check(geomDelta.get(i)===u,'unaccounted geom change');
  let depletedTopLayers=0,newKnownNodes=0;
  for(const [i,res] of reservations){const c=cols.get(i),l=top(c);if(sum(res.parts.map(x=>x[1]))!==res.startQ){if(!res.parts.length){c.layers.pop();depletedTopLayers++;}else l.parts=res.parts;}}
  for(const [i,received] of incoming){let c=cols.get(i);if(!c){c={index:i,baseQuanta:Q(d.heights[i]),layers:[]};cols.set(i,c);newKnownNodes++;}const parts=sortPairs(received);if(parts.length)c.layers.push({id:'reworked:'+id,epoch:tick,form:'reworked',resistanceClass:'reworked',parts});}
  const ns={...st,revision:st.revision+1,columns:[...cols.values()].sort((a,b)=>a.index-b.index)},next={...d,epoch:tick,heights:q.heights,stratigraphy:ns};validate(next,ns);
  const mat={schema:1,revisionBefore:st.revision,revisionAfter:ns.revision,policy:st.policy,waterStepId,waterFingerprint:fingerprint({epoch:water.epoch,volumes:water.volumes,levels:water.levels,fluxes:water.fluxes}),transferredByLot:sortPairs(movesByLot),nodeMoves,transferredByResistance:sortPairs(classGross),grossMovedQuanta:moved,grossMovedM3:moved*st.volumeQuantumM3,depletedTopLayers,newKnownNodes,stats:flowTotals,exactLotBalance:true,unknownSourceErosionDenied:true,materialClasses:classes,limitations:'LIFO exposed top only per batch; shared-node reserve; incoming cannot be spent until next step; incoming mixtures exact lot proportions, reworked response declared; unknown substrate not eroded; no calibrated erosion time/strength'};
  const feature='sediment:'+id,sed={...q.feature,model:'stratified-meso-sediment-v1',provenance:'actual native adjacent water flux and finite declared exposed material',stratigraphic:mat};
  w.commit({id:'epoch:'+feature,tick,phase:'epoch',ops:[{kind:'replace',owner:'geology',id:regionId,data:next},{kind:'create',owner:'geology',id:feature,type:'feature',data:sed},{kind:'link',owner:'geology',id:'feature:'+feature,type:'feature',from:feature,to:regionId}]});
  return {committed:true,stats:flowTotals,...q.feature.sediment,stratigraphic:mat};
 }
 function queryMaterial({x,z,expectedEpoch,expectedRevision}){
  const {d}=get(),st=d.stratigraphy;check(st&&expectedEpoch===d.epoch&&expectedRevision===st.revision,'stale material query');const h=(d.size-1)*d.spacing/2,u=(x+h)/d.spacing,v=(z+h)/d.spacing;
  if(![x,z].every(finite)||u<0||v<0||u>d.size-1||v>d.size-1)return {supported:false,reason:'outside region'};
  if(Math.abs(u-Math.round(u))>1e-9||Math.abs(v-Math.round(v))>1e-9)return {supported:false,reason:'exact recorded node required for material stock; interpolation is presentation only'};
  const i=Math.round(v)*d.size+Math.round(u),c=st.columns.find(c=>c.index===i),l=top(c),lots=new Map(st.lots.map(a=>[a.id,a]));
  return {supported:true,index:i,region:regionId,epoch:d.epoch,revision:st.revision,surfaceHeightM:d.heights[i],exposure:l?{form:l.form,resistanceClass:l.resistanceClass,declaredMobility:classes[l.resistanceClass].mobilityPpm/M,material:l.form==='reworked'?'reworked-modeled-material':lots.get(l.parts[0][0]).material,parts:l.parts.map(([lot,q])=>({lot,quanta:q,volumeM3:q*st.volumeQuantumM3}))}:null,layers:c?.layers.map(l=>({...l,volumeM3:layerQ(l)*st.volumeQuantumM3,modeledThicknessM:layerQ(l)/M}))??[],knownStockM3:sum((c?.layers??[]).map(layerQ))*st.volumeQuantumM3,underlyingMaterial:'unknown',bearingStrength:null,density:null,extractionAuthorized:false,qualification:l?'exact finite modeled source-node stock, not extraction permission or actual strength':'unknown substrate; material erosion denied'};
 }
 function materialView(){
  const {d}=get(),st=d.stratigraphy,colors=Array(d.heights.length).fill(0);for(const c of st.columns){const l=top(c);if(l)colors[c.index]=l.form==='reworked'?3:st.lots.findIndex(x=>x.id===l.parts[0][0])+1;}
  return {schema:1,region:regionId,epoch:d.epoch,revision:st.revision,classes:colors,legend:{0:'unknown substrate',1:'earlier modeled deposit',2:'later modeled deposit',3:'reworked known material'},summary:summary(d,st),qualification:'same exact node exposure, visual interpolation only; no inferred subgrid material'};
 }
 return {admit,applyWaterSediment,queryMaterial,materialView,snapshot:w.snapshot,canonical:w.canonical,verify:()=>replay(cfg,w.snapshot().events).canonical()===w.canonical(),featureSurvey:()=>createFeatureSurvey(w.snapshot(),regionId),capabilities:{surface:true,strata:'finite known node columns only',occupancy:false,thermal:false,volatile:false,strength:false,extraction:false}};
}
