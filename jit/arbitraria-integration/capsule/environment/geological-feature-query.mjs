// TS01: read-only view of the geological owner; does not refine, alter or replace it.
// Distinguish source capability, historical feature contribution and current sampled surface.
import {regionalAnalyticPrior} from './regional-analytic-prior.mjs';
import {analyticTectonicDelta} from './tectonic-response-v2.mjs?v=ts03';
import {fingerprint} from '../../kernel/identity.mjs';
const check=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,M=1e6;
export function sampledTerrain(d,x,z){
 const n=d.size,s=d.spacing,h=(n-1)*s/2,u=(x+h)/s,v=(z+h)/s;
 if(![x,z].every(finite)||u<0||v<0||u>n-1||v>n-1)return null;
 const a=Math.min(n-2,Math.floor(u)),b=Math.min(n-2,Math.floor(v)),i=u-a,j=v-b,k=b*n+a;
 const [A,B,C,D]=[d.heights[k],d.heights[k+1],d.heights[k+n],d.heights[k+n+1]];
 const bilinear=(1-j)*((1-i)*A+i*B)+j*((1-i)*C+i*D);
 // The existing Three.PlaneGeometry triangles have diagonal C--B,
 // verified from the projection index convention (not a second surface).
 const triangular=i+j<=1?A*(1-i-j)+B*i+C*j:B*(1-j)+C*(1-i)+D*(i+j-1);
 const exactNode=Math.abs(u-Math.round(u))<1e-10&&Math.abs(v-Math.round(v))<1e-10?Math.round(v)*n+Math.round(u):null;
 return {heightM:bilinear,projectedTriangleHeightM:triangular,node:exactNode,cell:[a,b],sourceSpacingM:s,sampleKind:exactNode===null?'interpolated':'recorded-node',finePhysicalShape:'unsupported beyond recorded grid; model components may provide separately qualified reference'};
}
const shape=f=>{
 if(f.kind==='uplift-fold'||f.kind==='rift')return f.tectonic?.schema===2?'analytic-component':'sampled-only';
 if(f.kind==='shear')return 'discrete-inverse-remap';
 if(f.naturalImpact||f.volcanic||f.sediment||f.kind==='redistribution'||f.kind==='paid-site-preparation')return 'discrete-ledger';
 if(f.kind==='observation')return 'no-displacement';
 return 'sampled-only';
};
const clone=structuredClone;
function describeFeature(e){
 const f=e.data,t=f.tectonic,n=f.naturalImpact,v=f.volcanic,m=f.sediment,representation=shape(f);
 const support=[f.x,f.z,f.radius].every(finite)?{x:f.x,z:f.z,radiusM:n?.supportRadiusM??f.radius}:null;
 return {id:e.id,kind:f.kind,epoch:f.tick,model:f.model??'unversioned-record',representation,support,
  source:t?{body:t.body,region:t.region,boundary:t.boundary.id,plates:[t.boundary.left,t.boundary.right],previous:t.previousFeature,operation:t.operation}:n?{body:n.body,region:n.region,naturalSource:n.sourceId,previous:n.previousFeature}:v?{body:v.body,region:v.region,vent:v.ventId,source:v.sourceId,previous:v.previousEruption}:m?{region:m.region,waterStepId:m.waterStepId}:null,
  ledger:n?{cutQuanta:n.cutQuanta,fillQuanta:n.fillQuanta,netQuanta:n.netQuanta,volumeQuantumM3:n.volumePerQuantumM3,material:n.materialIdentity}:v?{depositQuanta:v.depositQuanta,sourceBefore:v.sourceBeforeQuanta,sourceAfter:v.sourceAfterQuanta,thermalDebit:v.thermalDebit,material:v.material}:m?{cutQuanta:m.cutQuanta,fillQuanta:m.fillQuanta,netQuanta:m.netQuanta,volumeQuantumM3:m.volumeQuantumM3,grossMovedQuanta:m.grossMovedQuanta}:null,
  sharpness:representation==='analytic-component'?'known smooth bounded source response; not a declared discontinuity':representation==='no-displacement'?'no geometric response':'fine crest/scarp/edge shape not established from discrete history',
  currentForm:'historical feature; later geology may modify present shape'};
}
export function createFeatureSurvey(snapshot,regionId){
 const region=snapshot.entities[regionId];check(region?.owner==='geology'&&region.type==='region','survey region');
 const d=region.data,entities=Object.values(snapshot.entities).filter(e=>e.type==='feature'&&snapshot.links['feature:'+e.id]?.to===regionId).sort((a,b)=>a.data.tick-b.data.tick||a.id.localeCompare(b.id));
 const entries=entities.map(e=>({entity:e,descriptor:describeFeature(e),nodes:new Map((e.data.naturalImpact?.nodes??e.data.volcanic?.nodes??e.data.sediment?.nodes??[]).map(([i,u])=>[i,u])),horizontal:new Map((e.data.response?.horizontalDisplacement??[]).map(([i,x,z])=>[i,[x,z]]))}));
 const last=snapshot.events.at(-1),revision={region:regionId,epoch:d.epoch,event:last?.id??null,fingerprint:fingerprint({region:d,features:entities,sources:Object.values(snapshot.entities).filter(e=>e.type==='volcanic-source'&&e.data.region===regionId),links:snapshot.links})};
 // This is a diagnostic revision key; not a cryptographic identity proof.
 const key=JSON.stringify(revision),initial=snapshot.events[0]?.effects.find(e=>e.kind==='create'&&e.id===regionId)?.data;
 const origin=initial?.identity?.initialSurface;
 let prior=null;
 if(initial?.identity?.mode==='historical'&&origin?.source==='region-genesis-site analytic prior; micrometre canonical lattice'){
  const candidate=regionalAnalyticPrior(origin.seed,{size:d.size,spacing:d.spacing});
  if(candidate.heights.every((h,i)=>Math.round(h*M)/M===initial.heights[i]))prior=candidate;
 }
 const descriptor={schema:1,revision,key,body:d.identity?.body.id??null,ancestry:d.ancestry,grid:{size:d.size,spacingM:d.spacing,halfExtentM:(d.size-1)*d.spacing/2,heightQuantumM:prior?1/M:null},initialPrior:{representation:prior?'verified-analytic-model':'recorded-samples-only',source:origin?.source??'legacy unknown',seed:origin?.seed??null,qualification:prior?'exact micrometre-quantized initial model nodes':'fine source unavailable'},features:entries.map(e=>e.descriptor),capabilities:{currentSurface:'recorded grid; native bilinear interpolation',triangleProjection:'same nodes, piecewise linear renderer diagnostic',analyticReference:'separate source model component, not new authoritative future terrain',volumetricOccupancy:false,sharpFeatureReconstruction:false}};
 const match=given=>check(given===undefined||given===key,'stale geological survey');
 function query({x,z,expectedRevision,requestedSpacingM=d.spacing}){
  match(expectedRevision);check(finite(requestedSpacingM)&&requestedSpacingM>0,'query resolution');
  const sample=sampledTerrain(d,x,z);if(!sample)return {supported:false,reason:'outside region'};
  const candidates=entries.filter(e=>{const a=e.descriptor.support;return a&&Math.hypot(x-a.x,z-a.z)<=a.radiusM;}).map(e=>e.descriptor.id);
  return {...sample,supported:true,revision:key,requestedSpacingM,physicalResolution:requestedSpacingM<d.spacing?'unsupported finer physical detail; sampled interpolation only':'recorded grid',historicalFeaturesWithinSupport:candidates,initialModelReferenceM:prior?prior.sample(x,z):null};
 }
 function featureSample({id,x,z,expectedRevision}){
  match(expectedRevision);const e=entries.find(a=>a.descriptor.id===id);if(!e)return {supported:false,reason:'unknown feature'};
  const sample=sampledTerrain(d,x,z);if(!sample)return {supported:false,reason:'outside region'};
  const f=e.entity.data,info=e.descriptor,a=info.support;
  if(a&&Math.hypot(x-a.x,z-a.z)>=a.radiusM)return {supported:true,id,kind:'outside historical support',deltaM:0,currentSurface:false};
  if(info.representation==='analytic-component')return {supported:true,id,kind:'historical analytic geometric component',deltaM:analyticTectonicDelta(f,d.spacing,x,z),currentSurface:false,volumeConservation:'unsupported'};
  if(info.representation==='no-displacement')return {supported:true,id,kind:'historical observation',deltaM:0,currentSurface:false};
  if(info.representation==='discrete-ledger'&&e.nodes.size&&sample.node!==null)return {supported:true,id,kind:'exact historical ledger node',node:sample.node,deltaQuanta:e.nodes.get(sample.node)??0,deltaM:(e.nodes.get(sample.node)??0)/M,currentSurface:false};
  if(info.representation==='discrete-inverse-remap'&&sample.node!==null)return {supported:true,id,kind:'historical horizontal node displacement',node:sample.node,horizontalM:e.horizontal.get(sample.node)??[0,0],currentSurface:false};
  return {supported:false,id,reason:'discrete/unknown finer feature contribution; do not reconstruct or redistribute the ledger at another resolution'};
 }
 return {describe:()=>clone(descriptor),query,featureSample};
}
