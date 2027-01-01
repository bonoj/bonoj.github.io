// BIO03B actual registered seam and conservative seasonal habitat admission.
// A physical corridor is not a material, arrival, or regional migration authorization.
import {createAtlasMesoSurface} from './atlas-meso-surface-v1.mjs';
import {localNeighbors,PROPAGATION_POLICY} from './capsule/environment/propagation-v1.mjs';
import {RESOURCE_POLICY} from './capsule/environment/community-resources-v1.mjs';
import {habitatEdge} from './capsule/environment/habitat-search-v1.mjs';
const req=(v,m)=>{if(!v)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sum=a=>a.reduce((n,x)=>n+x,0),cp=x=>structuredClone(x),Q=PROPAGATION_POLICY.unitsPerEquivalent,R=RESOURCE_POLICY;
export const PORTAL_POLICY=Object.freeze({id:'native-seasonal-seam-v1',maxDepthM:R.maxDepthM,maxGrade:R.maxGrade,dailyEdges:2,geometryToleranceM:1e-9,qualification:'read-only registered surface and independently closed regional snapshots; no global habitat pool or cross-region stock authority'});
export const REGIONAL_PAIRS=Object.freeze({
 'basin-east':{a:'historical',b:'historical-east',axis:0},
 'basin-north':{a:'historical',b:'historical-north',axis:1},
 'east-northeast':{a:'historical-east',b:'historical-northeast',axis:1},
 'north-northeast':{a:'historical-north',b:'historical-northeast',axis:0}
});
const tileOrder=[['world:basin',[0,0]],['world:east',[504,0]],['world:north',[0,504]],['world:northeast',[504,504]]];
export function canonicalNodeOwner(x,z){const hits=tileOrder.filter(([,o])=>Math.abs(x-o[0])<=252&&Math.abs(z-o[1])<=252);return hits.length?hits[0][0]:null;}
const node=(n,axis,k,edge)=>axis===0?k*n+edge:edge*n+k;
const coord=(f,i)=>[f.origin[0]+(i%f.size-(f.size-1)/2)*f.spacing,f.origin[1]+(Math.floor(i/f.size)-(f.size-1)/2)*f.spacing];
export function qualifySeam(pair,sa,sb){
 const spec=REGIONAL_PAIRS[pair];req(spec,'unsupported non-adjacent, authored or diagonal region pair');const A=sa.descriptor,B=sb.descriptor,fa=A.frame,fb=B.frame,n=fa.size,s=fa.spacing,axis=spec.axis,other=1-axis,half=(n-1)*s/2;
 req(A.source.mode===spec.a&&B.source.mode===spec.b&&A.body===B.body&&A.epoch===B.epoch&&A.source.atlasSHA===B.source.atlasSHA&&A.source.revision==='final'&&B.source.revision==='final','wrong registered seam source');
 req(n===127&&fb.size===n&&s===4&&fb.spacing===s&&fb.origin[axis]-fa.origin[axis]===2*half&&fb.origin[other]===fa.origin[other],'incompatible seam frame');
 const a=sa.heights,b=sb.heights,ca=sa.collarFrame,cb=sb.collarFrame,cn=n+2,ma=createAtlasMesoSurface({...fa,heights:a},ca),mb=createAtlasMesoSurface({...fb,heights:b},cb),rows=[];let maxAnchor=0,maxCollar=0,maxSurface=0;
 for(let k=0;k<n;k++){const ai=node(n,axis,k,n-1),bi=node(n,axis,k,0),from=node(n,axis,k,n-2),to=node(n,axis,k,1),x=coord(fa,ai),y=coord(fb,bi);req(same(x,y),'world seam address mismatch');
  maxAnchor=Math.max(maxAnchor,Math.abs(a[ai]-b[bi]));
  const aOuter=node(cn,axis,k+1,cn-1),bOuter=node(cn,axis,k+1,0);
  maxCollar=Math.max(maxCollar,Math.abs(ca.heights[aOuter]-b[to]),Math.abs(cb.heights[bOuter]-a[from]));
  const owner=canonicalNodeOwner(...x);rows.push({id:pair+':seam:'+k,k,world:x,owner,source:{region:A.region,interior:from,boundary:ai,height:a[from]},target:{region:B.region,interior:to,boundary:bi,height:b[to]},seamHeight:a[ai],gradeA:Math.abs(a[ai]-a[from])/s,gradeB:Math.abs(b[to]-b[bi])/s,metricM:Math.hypot(s,a[ai]-a[from])+Math.hypot(s,b[to]-b[bi]),junction:k===0||k===n-1});
 }
 for(let k=0;k<=2*half*4;k++){const q=-half+k/4,xy=axis===0?[half,q]:[q,half],uv=axis===0?[-half,q]:[q,-half];maxSurface=Math.max(maxSurface,Math.abs(ma.sample(...xy)-mb.sample(...uv)));}
 req(maxAnchor<=1e-9&&maxCollar<=1e-9&&maxSurface<=1e-9,'incompatible actual anchor/collar/physical seam');
 return {schema:1,id:'portal-geometry:'+pair,pair,axis,body:A.body,epoch:A.epoch,atlasSHA:A.source.atlasSHA,source:{mode:spec.a,region:A.region,descriptorSHA:sa.descriptorSHA,heightSHA:A.source.heightSHA,collarSHA:A.source.collarSHA,origin:fa.origin,triangles:ma.report.triangles},target:{mode:spec.b,region:B.region,descriptorSHA:sb.descriptorSHA,heightSHA:B.source.heightSHA,collarSHA:B.source.collarSHA,origin:fb.origin,triangles:mb.report.triangles},spacingM:s,n,rows,anchorSamples:n,collarSamples:2*n,physicalSamples:2*half*4+1,maxAnchorErrorM:maxAnchor,maxCollarErrorM:maxCollar,maxSurfaceErrorM:maxSurface,centralJunctionOwner:canonicalNodeOwner(252,252),ownership:'geometry address only: west/south stable tile order. Local ecological cells remain separate independent owners until reconciled.'};
}
const ctx=packet=>({n:packet.frame.size,s:packet.frame.spacing,heights:packet.frame.heights,water:{depth:packet.frame.depth,ocean:packet.frame.ocean}});
function pool(q){return q.soilPool.nutrient+q.soilPool.detritus+sum(q.guildCover)+sum(q.propagules.seedUnits)/Q;}
function claim(q){return {browse:q.community.claims.browse.accessible,forage:q.community.claims.forage.accessible,seed:q.community.claims['seed-forage'].accessible};}
// Derive the analytic metric from the completed path, not an intermediate BFS scalar.
// Whole micrometres per 4m edge make the receipt reproducible across browser/native runtimes.
export function pathMetricMicrometres(path,spacing,heights){
 req(Array.isArray(path)&&path.length>0&&Number.isFinite(spacing)&&spacing>0,'invalid path metric');let total=0;
 for(let i=1;i<path.length;i++){const dy=heights[path[i]]-heights[path[i-1]],edge=Math.round(Math.sqrt(spacing*spacing+dy*dy)*1000000);req(Number.isSafeInteger(edge)&&edge>=Math.round(spacing*1000000),'invalid analytical edge metric');total+=edge;}
 req(Number.isSafeInteger(total)&&total>=Math.round((path.length-1)*spacing*1000000),'invalid analytical path metric');return total;
}
function pathToPortal(co,c,open){
 const targets=new Map(open.map(r=>[r.source.interior,r]));const start=co.cell,q=[start],prev=new Int32Array(c.n*c.n).fill(-2);prev[start]=-1;let end=null;
 for(let i=0;i<q.length;i++){const k=q[i];if(targets.has(k)){end=k;break;}for(const v of localNeighbors(k,c.n).sort((a,b)=>a-b)){if(prev[v]!==-2||!habitatEdge(k,v,c))continue;prev[v]=k;q.push(v);}}if(end===null)return {cohort:co.id,ordinal:co.ordinal,heads:co.heads,cell:start,reachable:false,visitedNodes:q.length};
 const path=[];for(let k=end;k!==-1;k=prev[k])path.push(k);path.reverse();
 return {cohort:co.id,ordinal:co.ordinal,heads:co.heads,cell:start,reachable:true,portal:targets.get(end).id,path,edges:path.length-1,metricM:null,minimumDays:Math.ceil((path.length-1)/PORTAL_POLICY.dailyEdges),qualification:'analyst shortest cardinal dry path on actual current snapshot, not cohort knowledge or admitted journey'};
}
export function surveySeam(geometry,a,b,queryA,queryB,{includeRoutes=true}={}){
 req(a.descriptor.region===geometry.source.region&&b.descriptor.region===geometry.target.region&&a.descriptor.source.heightSHA===geometry.source.heightSHA&&b.descriptor.source.heightSHA===geometry.target.heightSHA&&a.clock.now===b.clock.now&&a.summary.day===b.summary.day,'wrong scope or asynchronous seasonal snapshots');
 const A=ctx(a),B=ctx(b),day=a.summary.day,rows=[],counts={dry:0,wet:0,steep:0,junction:0,unknown:0},boundary={sourcePool:0,targetPool:0,noncanonicalPool:0,sharedNodes:geometry.rows.length,differingDepth:0,differingCover:0,sourceWaterDepthSumM:0,targetWaterDepthSumM:0,maxDepthDifferenceM:0};
 for(const g of geometry.rows){const sa=g.source.boundary,sb=g.target.boundary,ia=g.source.interior,ib=g.target.interior,qa=queryA(sa),qb=queryB(sb),pa=pool(qa),pb=pool(qb),da=A.water.depth[sa],db=B.water.depth[sb];boundary.sourcePool+=pa;boundary.targetPool+=pb;boundary.noncanonicalPool+=g.owner===geometry.source.region?pb:g.owner===geometry.target.region?pa:pa+pb;boundary.sourceWaterDepthSumM+=da;boundary.targetWaterDepthSumM+=db;if(Math.abs(da-db)>1e-12)boundary.differingDepth++;if(!same(qa.guildCover,qb.guildCover))boundary.differingCover++;boundary.maxDepthDifferenceM=Math.max(boundary.maxDepthDifferenceM,Math.abs(da-db));
  let reason='dry';const wet=[A.water.depth[ia],da,db,B.water.depth[ib]],ocean=[A.water.ocean[ia],A.water.ocean[sa],B.water.ocean[sb],B.water.ocean[ib]];
  if(g.junction)reason='junction';else if(wet.some(x=>!Number.isFinite(x))||ocean.some(x=>x===undefined))reason='unknown';else if(wet.some(v=>v>R.maxDepthM)||ocean.some(Boolean))reason='wet';else if(g.gradeA>R.maxGrade||g.gradeB>R.maxGrade||!habitatEdge(ia,sa,A)||!habitatEdge(sb,ib,B))reason='steep';counts[reason]++;
  const r={...g,reason,wet,sourceBoundaryPool:pa,targetBoundaryPool:pb,actualA:claim(queryA(ia)),actualB:claim(queryB(ib)),admission:'not-admitted: independent ecological and water owners'};rows.push(r);
 }
 const dry=rows.filter(r=>r.reason==='dry'),cohorts=[];if(includeRoutes)for(const c of a.wildlifeFrame.cohorts){if(c.heads<=0)continue;const result=pathToPortal(c,A,dry);if(result.reachable){result.metricM=pathMetricMicrometres(result.path,A.s,A.heights)/1000000;req(result.metricM>=result.edges*A.s,'analytical path length below cardinal lower bound');}cohorts.push(result);}
 const authority={surfaceQualified:true,physicalCorridors:dry.length,canonicalGeometryAddress:true,finiteSharedEcologicalPool:false,duplicateBoundaryPoolExcluded:false,globalOriginRegistry:false,atomicCrossScopeCustody:false,crossRegionHydrology:false,canTransfer:false,reason:'independent present owners each contain actual finite ecological shares at the same canonical boundary; local custody accepts only its own scope and local pool is closed. Do not add regional totals or admit migration.'};
 return {schema:1,id:geometry.id+':day:'+day,pair:geometry.pair,day,at:a.clock.now,sourceDigest:a.environmentDigest??a.summary.environmentDigest,targetDigest:b.environmentDigest??b.summary.environmentDigest,counts,boundary,rows,cohorts,authority,sourceHeads:a.summary.ecology.wildlife.headcount,targetHeads:b.summary.ecology.wildlife.headcount,sourceWater:a.summary.water,targetWater:b.summary.water};
}
export function createPortalInspection(geometry,getState){
 let sequence=0,open=new Map(),journal=[];
 function prepare({portal,cohort,expectedAt,expectedSourceDigest,expectedTargetDigest}){const q=getState();req(q.pair===geometry.pair&&expectedAt===q.at&&q.sourceDigest===expectedSourceDigest&&q.targetDigest===expectedTargetDigest,'stale or wrong regional inspection');const row=q.rows.find(x=>x.id===portal);req(row,'unknown regional portal');req(row.reason==='dry','physically blocked portal: '+row.reason);const c=q.cohorts.find(x=>x.cohort===cohort&&x.reachable&&x.portal===portal);req(c,'no actual cohort path to this workface');const id=geometry.id+':inspection:'+sequence++,r={id,portal,cohort,expectedAt,expectedSourceDigest,expectedTargetDigest,sourceCell:c.cell,approachCell:row.source.interior,targetCell:row.target.interior,atApproach:c.cell===row.source.interior,owning:false,authorization:'no stock authority; inspection only'};open.set(id,r);journal.push({operation:'prepare-inspection',...r});return cp(r);}
 function commit(token){const p=open.get(token.id);req(p&&same(p,token),'unknown, aborted or different inspection');const q=getState();req(q.at===p.expectedAt&&q.sourceDigest===p.expectedSourceDigest&&q.targetDigest===p.expectedTargetDigest,'stale regional inspection');req(q.rows.find(x=>x.id===p.portal)?.reason==='dry','physically blocked portal');req(q.authority.canTransfer===true,'denied: duplicate boundary pool and cross-scope custody unqualified');req(p.atApproach,'native source has not arrived');throw Error('regional commit deliberately unavailable until admitted joint owner');}
 function abort(token){const p=open.get(token.id);req(p&&same(p,token),'unknown or aborted inspection');open.delete(token.id);journal.push({operation:'abort-inspection',id:token.id});return {id:token.id,aborted:true,materialMutation:false};}
 return {prepare,commit,abort,inspect:()=>({pending:[...open.values()].map(cp),journal:cp(journal)})};
}
