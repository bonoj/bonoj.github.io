// DT004C one sparse body atlas over an exact inherited native regional history.
// Connected source/feature/lot authority; tiles and overlapping windows are
// projections, not independently seeded regional worlds or duplicated material.
import {createWorld,replay} from './capsule/substrate/world.mjs';
import {regionalAnalyticPrior} from './capsule/environment/regional-analytic-prior.mjs';
import {plateProposal} from './capsule/environment/geological-provenance.mjs';
import {analyticTectonicDelta} from './capsule/environment/tectonic-response-v2.mjs';
import {fingerprint} from './kernel/identity.mjs';
import {geologicalStrataRegion} from './geological-strata-v1.mjs';
import {createAtlasMesoSurface} from './atlas-meso-surface-v1.mjs';
const M=1e6,S=4,N=127,W=504,H=252,check=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,round=v=>Math.round(v*M)/M,id='atlas:body-one',body='body:one';
const cfg={domains:['atlas'],frames:{regional:{unit:'m',metresPerUnit:1}},relations:{feature:{owner:'atlas',from:'feature',to:'atlas'}},phases:['epoch'],secondsPerTick:31557600};
const tiles=[{id:'world:basin',name:'Inherited volcanic basin',ix:0,iz:0},{id:'world:east',name:'East range',ix:1,iz:0},{id:'world:north',name:'North valley',ix:0,iz:1},{id:'world:northeast',name:'Northeast upland',ix:1,iz:1}].map(t=>({...t,origin:[t.ix*W,t.iz*W],bounds:{minX:t.ix*W-H,maxX:t.ix*W+H,minZ:t.iz*W-H,maxZ:t.iz*W+H},nativeSpacingM:S,size:N,extentM:W}));
const byName=new Map(tiles.map(t=>[t.id,t]));
const names={centre:'world:basin',east:'world:east',north:'world:north',northeast:'world:northeast'};
const rect=(x,z,h)=>({minX:x-h,maxX:x+h,minZ:z-h,maxZ:z+h});
const hit=(b,x,z,r,halo=0)=>Math.hypot(x-Math.max(b.minX-halo,Math.min(b.maxX+halo,x)),z-Math.max(b.minZ-halo,Math.min(b.maxZ+halo,z)))<r;
const inside=(b,x,z)=>x>=b.minX-1e-9&&x<=b.maxX+1e-9&&z>=b.minZ-1e-9&&z<=b.maxZ+1e-9;
const bounds=rect(252,252,504),center=tiles[0],nodeIndex=(x,z)=>{const u=(x+H)/S,v=(z+H)/S;return Math.abs(u-Math.round(u))<1e-9&&Math.abs(v-Math.round(v))<1e-9&&u>=0&&u<=N-1&&v>=0&&v<=N-1?Math.round(v)*N+Math.round(u):null;};
const lattice=(x,z)=>Math.abs(x/S-Math.round(x/S))<1e-9&&Math.abs(z/S-Math.round(z/S))<1e-9;
export const ATLAS_WINDOWS=['overview','centre','east','north','northeast','seam'];
export const ATLAS_STAGES=['base','cross','final'];
export function createConnectedAtlas(anchor=geologicalStrataRegion('strata-resistant')){
 const anchorCanonical=anchor.geology.canonical(),anchorSnapshot=anchor.geology.snapshot(),native=anchorSnapshot.entities[anchor.region].data;
 check(anchor.region===center.id&&anchor.body===body&&anchor.frame.size===N&&anchor.frame.spacing===S&&native.stratigraphy,'exact inherited atlas anchor');
 const anchorFeatures=Object.values(anchorSnapshot.entities).filter(e=>e.type==='feature').map(e=>({id:e.id,x:e.data.x??null,z:e.data.z??null,radius:e.data.naturalImpact?.supportRadiusM??e.data.radius??null,nodes:new Set((e.data.sediment?.nodes??[]).map(x=>x[0]))}));
 const prior=regionalAnalyticPrior(73,{size:N,spacing:S}),anchorHeights=anchor.frame.heights.slice(),known=new Map(native.stratigraphy.columns.filter(c=>c.layers.length>0).map(c=>[c.index,c])),anchorClasses=anchor.materialView.classes.slice(),lots=native.stratigraphy.lots,stock=native.stratigraphy.initialTotals,volumeQuantum=native.stratigraphy.volumeQuantumM3;
 const priorAt=(x,z)=>round(prior.sample(x,z));
 // Import one exact historical region (all pre-atlas effects live inside it).
 // No stitched seam: all sampled border and one interior collar anchors equal
 // the same global prior extended into neighboring registered regions.
 let checkedCollar=0;for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(x>1&&x<N-2&&z>1&&z<N-2)continue;const i=z*N+x,X=x*S-H,Z=z*S-H;check(anchorHeights[i]===priorAt(X,Z),'inherited source has unqualified seam change');check(!known.has(i),'known material at shared anchor collar requires seam stock rule');checkedCollar++;}
 const atlas=createWorld(cfg),descriptor={schema:1,id,body,frame:{id:'regional',units:'m',origin:[0,0],datum:'same native regional zero; bounded planar tangent atlas, not planet-wide curvature'},bounds,nativeSpacingM:S,sourcePrior:{seed:73,size:N,spacing:S,method:'one global evaluation of exact existing regional analytic prior for non-imported ground'},anchor:{region:center.id,epoch:anchor.epoch,sourceFingerprint:fingerprint(anchorCanonical),qualification:'actual frozen DT004B resistant native source; hash verified separately; anchor historical events retained without reapplying',checkedCollar,knownMaterialOwner:center.id},tiles,epoch:anchor.epoch,regionRevision:Object.fromEntries(tiles.map(t=>[t.id,'base'])),materialOwnership:{sourceRegion:center.id,volumeQuantumM3:volumeQuantum,totals:stock,knownColumnCount:known.size,rule:'owned once by exact native central lot, shared node assigned west/south canonical tile; other regions/overlap observe only; unknown substrate elsewhere',density:null,strength:null,extractionAuthorized:false},waterAuthority:'unqualified across registered boundaries; no cross-flow, available/zero stock, route or fresh settlement claims'};
 atlas.commit({id:'atlas-genesis',tick:anchor.epoch,phase:'epoch',ops:[{kind:'create',owner:'atlas',id,type:'atlas',data:descriptor}]});
 const stages=new Map([['base',{revision:'base',epoch:anchor.epoch,events:[],regionRevision:{...descriptor.regionRevision},eventId:'atlas-genesis'}]]),cache=new Map(),compiled=new Set(),knownCoords=[...known.keys()].map(i=>[i%N*S-H,Math.floor(i/N)*S-H]);
 let latest='base',macro=[];
 const state=()=>atlas.snapshot().entities[id].data;
 function ownerAt(x,z){if(!finite(x)||!finite(z)||!inside(bounds,x,z))return null;return tiles.filter(t=>inside(t.bounds,x,z)).sort((a,b)=>a.ix-b.ix||a.iz-b.iz)[0]?.id??null;}
 function applyMacro({stage,expectedRevision,tick,boundary,maxAmplitudeM,durationYears}){
  check(expectedRevision===latest&&!stages.has(stage)&&ATLAS_STAGES.includes(stage),'stale atlas macro revision');const cur=state();
  // A virtual bounding descriptor for the existing plate proposal. No actual
  // dense grid allocated. One event identity operates in global metre coordinates.
  const virtual={id,data:{size:381,spacing:S,epoch:cur.epoch,identity:{schema:1,body:{id:body}}}};
  check(inside(bounds,boundary.x,boundary.z)&&boundary.radius<=240,'bounded macro support');
  const proposal=plateProposal(virtual,macro.map(x=>({id:x.id,data:{tectonic:x.tectonic}})),{region:id,body,tick,expectedEpoch:cur.epoch,durationYears,maxAmplitudeM,boundary,responseModel:'distinct-v2'});
  check(['uplift-fold','rift','observation'].includes(proposal.kind),'atlas discrete shear/material remap unsupported');
  check(!knownCoords.some(([x,z])=>Math.hypot(x-proposal.x,z-proposal.z)<proposal.radius),'macro event intersects finite known material; conservative strata remap unsupported');
  const dirty=tiles.filter(t=>hit(t.bounds,proposal.x,proposal.z,proposal.radius)).map(t=>t.id),haloDirty=tiles.filter(t=>hit(t.bounds,proposal.x,proposal.z,proposal.radius,S)).map(t=>t.id);check(dirty.length>0,'macro event outside valid atlas');
  const revision={...cur.regionRevision};for(const t of haloDirty)revision[t]=proposal.id;
  const event={...proposal,body,atlas:id,worldSupport:{x:proposal.x,z:proposal.z,radiusM:proposal.radius},affectedRegions:dirty,collarAffectedRegions:haloDirty,qualified:'existing bounded analytic uplift/rift component, no crustal mass balance claim',stage};
  macro.push(event);atlas.commit({id:'epoch:'+proposal.id,tick,phase:'epoch',ops:[{kind:'replace',owner:'atlas',id,data:{...cur,epoch:tick,regionRevision:revision}},{kind:'create',owner:'atlas',id:proposal.id,type:'feature',data:event},{kind:'link',owner:'atlas',id:'feature:'+proposal.id,type:'feature',from:proposal.id,to:id}]});
  latest=stage;const record={revision:stage,epoch:tick,events:macro.slice(),regionRevision:revision,eventId:proposal.id};stages.set(stage,record);return structuredClone(event);
 }
 function nodeHeight(x,z,record,{collar=false}={}){
  check(lattice(x,z),'exact atlas source lattice required');check(inside(bounds,x,z)||collar&&inside(rect(252,252,504+8),x,z),'atlas node outside bounded source');
  const i=nodeIndex(x,z);let h=i!==null?anchorHeights[i]:priorAt(x,z);
  for(const e of record.events){const d=analyticTectonicDelta(e,S,x,z)??0;if(d!==0)h=round(h+d);}
  return h;
 }
 const getRecord=(revision=latest,expectedRevision=revision)=>{check(expectedRevision===revision&&stages.has(revision),'stale or unsupported atlas revision');return stages.get(revision);};
 function windowSpec(key){
  if(names[key]){const t=byName.get(names[key]);return {key,region:t.id,owner:t.id,origin:t.origin,bounds:t.bounds,size:N,spacing:S,kind:'owned-native-tile'};}
  if(key==='seam')return {key,region:'view:central-east-seam',owner:null,origin:[252,0],bounds:rect(252,0,H),size:N,spacing:S,kind:'overlap-native-view'};
  if(key==='overview')return {key,region:'view:atlas-overview',owner:null,origin:[252,252],bounds, size:N,spacing:8,kind:'coarse-presentation-only'};
  throw Error('unknown atlas window');
 }
 function keyFor(spec,r){const nearby=r.events.filter(e=>hit(spec.bounds,e.x,e.z,e.radius,spec.spacing)).map(e=>e.id);return spec.key+':'+nearby.join('|');}
 function compile(key,{revision=latest,expectedRevision=revision,withMesh=true}={}){
  const r=getRecord(revision,expectedRevision),spec=windowSpec(key),cacheKey=keyFor(spec,r);let core=cache.get(cacheKey),reused=!!core;
  if(!core){
   const n=spec.size,s=spec.spacing,half=(n-1)*s/2,hs=[],classes=[],size=n+2,corner=half+s,collarHeights=[];
   for(let z=0;z<size;z++)for(let x=0;x<size;x++){const X=spec.origin[0]+x*s-corner,Z=spec.origin[1]+z*s-corner;collarHeights.push(nodeHeight(X,Z,r,{collar:true}));}
   for(let z=0;z<n;z++)for(let x=0;x<n;x++){const X=spec.origin[0]+x*s-half,Z=spec.origin[1]+z*s-half,i=nodeIndex(X,Z);hs.push(collarHeights[(z+1)*size+x+1]);classes.push(i===null?0:anchorClasses[i]);}
   const frame={size:n,spacing:s,heights:hs,depth:Array(n*n).fill(0),ocean:Array(n*n).fill(false),cover:Array.from({length:n*n},()=>[0,0,0,0,0])},collarFrame={size,spacing:s,heights:collarHeights};const previous=[...cache.values()].reverse().find(c=>c.spec.key===key&&c.mesh)?.mesh??null,mesh=withMesh?createAtlasMesoSurface(frame,collarFrame,previous):null;
   const knownOwned=spec.owner===center.id?anchor.materialView.summary.knownStockM3:0;
   const material={owner:spec.owner,ownedKnownVolumeM3:spec.owner?knownOwned:null,atlasLedgerOwner:center.id,atlasKnownVolumeM3:anchor.materialView.summary.knownStockM3,classes,legend:anchor.materialView.legend,qualification:spec.owner?'native source inventory attribution only; noncentral material unknown':'view only, no additive material inventory'};
   core={spec,frame,collarFrame,mesh,material,meshFingerprint:fingerprint({heights:hs,collar:collarHeights}),localRevision:cacheKey};cache.set(cacheKey,core);compiled.add(key);
  }
  if(withMesh&&!core.mesh){const previous=[...cache.values()].reverse().find(c=>c!==core&&c.spec.key===key&&c.mesh)?.mesh??null;core.mesh=createAtlasMesoSurface(core.frame,core.collarFrame,previous);}
  cache.delete(cacheKey);cache.set(cacheKey,core);while(cache.size>4)cache.delete(cache.keys().next().value);
  return {...core,revision:r.revision,epoch:r.epoch,sourceFingerprint:descriptor.anchor.sourceFingerprint,globalFeatures:r.events.map(e=>e.id),windowFeatures:r.events.filter(e=>hit(spec.bounds,e.x,e.z,e.radius)).map(e=>e.id),cacheReused:reused,waterAuthority:descriptor.waterAuthority};
 }
 function query({x,z,revision=latest,expectedRevision=revision,requestedSpacingM=S}){
  const r=getRecord(revision,expectedRevision);check(finite(requestedSpacingM)&&requestedSpacingM>0,'atlas query spacing');
  const owner=ownerAt(x,z);if(!owner)return {supported:false,reason:'outside admitted atlas; collar not an owned region'};
  const t=byName.get(owner),nativeNode=lattice(x,z),key=Object.keys(names).find(k=>names[k]===owner),i=nodeIndex(x,z);
  let height;if(nativeNode)height=nodeHeight(x,z,r);else{const p=compile(key,{revision});height=p.mesh.sample(x-t.origin[0],z-t.origin[1]);}
  const c=nativeNode&&i!==null?known.get(i):null;
  const knownQuanta=c?c.layers.reduce((a,l)=>a+l.parts.reduce((s,x)=>s+x[1],0),0):0;
  const material=nativeNode?{knownStockM3:knownQuanta*volumeQuantum,exposureClass:i===null?0:anchorClasses[i],stockOwner:c?center.id:null,sourceLots:c?c.layers.map(l=>({form:l.form,parts:l.parts})):[],underlyingMaterial:'unknown',density:null,bearingStrength:null,extractionAuthorized:false}:{supported:false,reason:'exact native source node required; no interpolated material inventory'};
  return {supported:true,atlas:id,body,region:owner,revision,epoch:r.epoch,world:[x,z],local:[x-t.origin[0],z-t.origin[1]],heightM:height,sourceNode:nativeNode,physicalResolutionM:S,requestedSpacingM,qualification:requestedSpacingM!==S?'same native query; requested spacing is not a second authority':'native collared meso query',macroFeatures:r.events.filter(e=>Math.hypot(x-e.x,z-e.z)<e.radius).map(e=>e.id),inheritedFeatures:i===null?[]:anchorFeatures.filter(e=>finite(e.radius)&&finite(e.x)&&finite(e.z)&&Math.hypot(x-e.x,z-e.z)<e.radius||e.nodes.has(i)).map(e=>e.id),source:i===null?'global analytic prior and shared macro events':'exact inherited recorded regional source and shared macro events',material,water:{supported:false,reason:descriptor.waterAuthority}};
 }
 const adjacency=[];for(let a=0;a<tiles.length;a++)for(let b=a+1;b<tiles.length;b++){const x=tiles[a],y=tiles[b];if(Math.abs(x.ix-y.ix)+Math.abs(x.iz-y.iz)!==1)continue;const axis=x.ix!==y.ix?'x':'z',coord=axis==='x'?Math.max(x.bounds.minX,y.bounds.minX):Math.max(x.bounds.minZ,y.bounds.minZ),range=axis==='x'?[x.bounds.minZ,x.bounds.maxZ]:[x.bounds.minX,x.bounds.maxX];adjacency.push({id:'edge:'+x.id+':'+y.id,regions:[x.id,y.id],axis,coordinateM:coord,rangeM:range,owner:ownerAt(axis==='x'?coord:(range[0]+range[1])/2,axis==='z'?coord:(range[0]+range[1])/2),orientation:'increasing global coordinate',sampleSpacingM:S,sharedNodes:N,water:'unsupported boundary exchange'});}
 function describe(){return {...structuredClone(state()),adjacency:structuredClone(adjacency),latest,stages:[...stages.values()].map(r=>({revision:r.revision,epoch:r.epoch,eventId:r.eventId,regionRevision:r.regionRevision})),features:macro.map(e=>structuredClone(e)),cache:{compiledWindows:[...compiled].sort(),geometryEntries:cache.size,maxResidentWindows:4},qualification:'one sparse global source and event owner, on-demand collared windows, existing native central owner preserved as frozen anchor; no dense global grid'};}
 return {applyMacro,compile,query,describe,ownerAt,anchorCanonical,atlasCanonical:atlas.canonical,verify:()=>replay(cfg,atlas.snapshot().events).canonical()===atlas.canonical()&&anchor.geology.canonical()===anchorCanonical};
}
export function connectedAtlas(anchor){
 const a=createConnectedAtlas(anchor),epoch=a.describe().epoch;
 // One seam-crossing uplift, then one independent northern rift, exact existing
 // tectonic component and declared kinematic source, no feature duplication.
 a.applyMacro({stage:'cross',expectedRevision:'base',tick:epoch+10000,durationYears:10000,maxAmplitudeM:55,boundary:{id:'atlas:seam-ridge',left:{id:'plate:west',velocity:[0,0]},right:{id:'plate:east',velocity:[-.005,0]},normal:[1,0],x:252,z:0,radius:160}});
 a.applyMacro({stage:'final',expectedRevision:'cross',tick:epoch+20000,durationYears:10000,maxAmplitudeM:45,boundary:{id:'atlas:north-rift',left:{id:'plate:north-west',velocity:[0,0]},right:{id:'plate:north-east',velocity:[.004,0]},normal:[1,0],x:-90,z:504,radius:110}});
 return a;
}
