// Read-only local perception and durable intent; custody alone authorizes movement/intake.
import {localNeighbors} from './propagation-v1.mjs';
import {RESOURCE_POLICY as R} from './community-resources-v1.mjs';
export const SEARCH=Object.freeze({id:'native-habitat-search-canonical-v1',observeEdges:3,journeyEdges:8,legEdges:2,memoryDays:12,visitPenalty:12000,edgePenalty:2000});
const P=SEARCH,cp=x=>structuredClone(x),sum=a=>a.reduce((n,x)=>n+x,0),dry=(i,c)=>Number.isSafeInteger(i)&&i>=0&&i<c.n*c.n&&!c.water.ocean[i]&&c.water.depth[i]<=R.maxDepthM;
export function habitatEdge(a,b,c){return dry(a,c)&&dry(b,c)&&localNeighbors(a,c.n).includes(b)&&Math.abs(c.heights[a]-c.heights[b])/c.s<=R.maxGrade;}
function paths(start,c,limit,edgeAllowed){const rows=[{cell:start,path:[start],cost:0}],seen=new Set([start]);if(!dry(start,c))return rows;for(let q=0;q<rows.length;q++){const r=rows[q];if(r.path.length-1>=limit)continue;for(const k of localNeighbors(r.cell,c.n).sort((a,b)=>a-b)){if(seen.has(k)||!habitatEdge(r.cell,k,c)||!edgeAllowed(r.cell,k))continue;seen.add(k);rows.push({cell:k,path:[...r.path,k],cost:r.cost+Math.hypot(c.s,c.heights[k]-c.heights[r.cell])});}}return rows;}
function valid(path,c,edgeAllowed){return path.length>0&&dry(path[0],c)&&path.slice(1).every((k,i)=>habitatEdge(path[i],k,c)&&edgeAllowed(path[i],k));}
export function selectHabitatLeg(co,c,available,need,edgeAllowed=()=>true){
 const day=c.day,start=co.cell,s=co.search??={intent:null,memory:{},visits:{},history:[],nextID:0};s.visits[start]=(s.visits[start]??0)+1;
 const visible=paths(start,c,P.observeEdges,edgeAllowed),here=available(start);for(const r of visible)s.memory[r.cell]={day,units:available(r.cell)};
 for(const [id,o] of Object.entries(s.memory))if(day-o.day>P.memoryDays)delete s.memory[id];
 const record=(kind,extra={})=>s.history.push({day,cell:start,kind,localUnits:here,need,...extra});
 // Existing intent is not a resource lease. Validate current physical graph each day.
 if(s.intent){
   const i=s.intent.path.indexOf(start),rest=i>=0?s.intent.path.slice(i):[];
   if(!valid(rest,c,edgeAllowed)){record('blocked',{id:s.intent.id,destination:s.intent.destination});s.intent=null;}
   else if(rest.length===1){record('arrived',{id:s.intent.id,destination:start,observedUnits:here});s.intent=null;}
   else if(s.intent.kind==='explore'&&here>=need){record('opportunity',{id:s.intent.id,destination:s.intent.destination});s.intent=null;}
   else if(s.intent.kind==='seek'&&s.memory[s.intent.destination]?.day===day&&s.memory[s.intent.destination].units<need/4){record('depleted-target',{id:s.intent.id,destination:s.intent.destination});s.intent=null;}
   else {record('continue',{id:s.intent.id,destination:s.intent.destination});return rest.slice(0,P.legEdges+1);}
 }
 if(!dry(start,c)){record('blocked-local');return [start];}
 // Observe stock only within local radius. Farther graph is a physical survey, not clairvoyant resources.
 const local=visible.filter(r=>r.path.length<=P.legEdges+1).map(r=>({...r,score:s.memory[r.cell].units-(r.path.length-1)*P.edgePenalty})).sort((a,b)=>b.score-a.score||a.cell-b.cell)[0];
 if(local&&s.memory[local.cell].units>=need){record('local',{destination:local.cell,observedUnits:s.memory[local.cell].units});return local.path;}
 const reachable=paths(start,c,P.journeyEdges,edgeAllowed);
 const remembered=reachable.filter(r=>r.cell!==start&&s.memory[r.cell]?.units>=need&&s.memory[r.cell].day>=day-P.memoryDays).map(r=>({...r,score:s.memory[r.cell].units-(r.path.length-1)*P.edgePenalty-(day-s.memory[r.cell].day)*4000})).sort((a,b)=>b.score-a.score||a.cell-b.cell)[0];
 const frontier=reachable.filter(r=>r.path.length>=4).map(r=>({...r,score:(r.path.length-1)*3000-(s.visits[r.cell]??0)*P.visitPenalty-5000*r.path.slice(1).filter(k=>s.visits[k]).length+(s.memory[r.cell]?0:9000)})).sort((a,b)=>b.score-a.score||a.cell-b.cell)[0];
 const r=remembered??frontier;if(!r){record('disconnected',{reachable:reachable.length});return local?.path??[start];}
 const kind=remembered?'seek':'explore';s.intent={id:co.id+':journey:'+s.nextID++,kind,day,destination:r.cell,path:r.path,costM:r.cost,knownUnits:remembered?s.memory[r.cell].units:null,observedDay:remembered?s.memory[r.cell].day:null};record('depart-intent',{...cp(s.intent),intentKind:s.intent.kind,kind:'depart-intent'});return r.path.slice(0,P.legEdges+1);
}
// Full-region analytical survey, not passed to animal decisions.
export function surveyHabitat(c,layout,query,workfaces=[]){
 const N=c.n*c.n, component=new Int32Array(N).fill(-1),groups=[],blocked={wet:0,steepEdges:0,isolated:0},patchOf=i=>{let best=-1,dist=Infinity;for(let j=0;j<layout.centers.length;j++){const k=layout.centers[j],d=Math.abs(k%c.n-i%c.n)+Math.abs(Math.floor(k/c.n)-Math.floor(i/c.n));if(d<dist){dist=d;best=j}}return best;};
 for(let i=0;i<N;i++){if(!dry(i,c)){blocked.wet++;continue;}for(const k of localNeighbors(i,c.n))if(k>i&&dry(k,c)&&!habitatEdge(i,k,c))blocked.steepEdges++;if(component[i]>=0)continue;const id=groups.length,q=[i];component[i]=id;let units=0,seed=0;const patches=new Set(),donors=new Set();for(let j=0;j<q.length;j++){const a=q[j],r=query(a),u=r.claims.forage.accessible+r.claims.browse.accessible;units+=u;seed+=r.claims['seed-forage'].accessible;if(u)patches.add(patchOf(a));if(layout.initialSet.has(a))donors.add(patchOf(a));for(const k of localNeighbors(a,c.n))if(component[k]<0&&habitatEdge(a,k,c)){component[k]=id;q.push(k);}}if(q.length===1)blocked.isolated++;groups.push({id,nodes:q.length,units,seedUnits:seed,resourcePatches:[...patches].sort((a,b)=>a-b),donorPatches:[...donors].sort((a,b)=>a-b)});}
 const faces=workfaces.map(cell=>({cell,component:component[cell],reachable:component[cell]>=0?groups[component[cell]]:null}));return {day:c.day,nodes:N,blocked,components:groups.length,largest:groups.slice().sort((a,b)=>b.nodes-a.nodes).slice(0,8),workfaces:faces,donorComponents:layout.centers.map(cell=>({cell,component:component[cell]})),boundary:'native region only; outside unknown, no lease or protection/occupation admitted'};
}
