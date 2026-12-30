// MCH08: host boundary for two-stage tile-chain consumers.
// No scene, canonical data, UI, storage, ambient clock, or renderer imports.
import {buildProcessFixture,compileProcess,RECIPE} from './arbitraria-machinery/process.mjs';
import {FINISH_RECIPE,makeTransferRoute,evaluateChain,projectChain} from './arbitraria-machinery/chain.mjs';
import {DEFAULT_SOURCE} from './arbitraria-machinery/power.mjs';
import {AssemblyError,fingerprint} from './arbitraria-machinery/mechanism.mjs';
import {makeRoute,evaluateTerrainMotion} from './arbitraria-visual/portable/v2/visual-route-motion.mjs';
import {validateOperatorAction} from './arbitraria-machinery/operator.mjs';
const require=(ok,code,detail)=>{if(!ok)throw new AssemblyError(code,detail);},finite=x=>Number.isFinite(x),vec=p=>Array.isArray(p)&&p.length===3&&p.every(finite),EPS=1e-8,copy=x=>JSON.parse(JSON.stringify(x));
export const HOST_SCHEMA=1;
function rectangle(f,offset,id){const b=f.assembly.components.find(c=>c.type==='base').geometry;return {id,x0:offset[0]-b.width/2,x1:offset[0]+b.width/2,z0:offset[2]-b.depth/2,z1:offset[2]+b.depth/2,y:offset[1],width:b.width,depth:b.depth};}
function intersects(a,b,gap=0){return a.x0<b.x1+gap&&a.x1>b.x0-gap&&a.z0<b.z1+gap&&a.z1>b.z0-gap;}
function sampleRect(r){const points=[];const nx=Math.ceil(r.width/.5),nz=Math.ceil(r.depth/.5);for(let x=0;x<=nx;x++)for(let z=0;z<=nz;z++)points.push([r.x0+x*r.width/nx,r.y,r.z0+z*r.depth/nz]);return points;}
function sampleLine(points){const out=[];for(let k=1;k<points.length;k++){const a=points[k-1],b=points[k],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.5));for(let i=0;i<=n;i++)out.push(a.map((v,j)=>v+(b[j]-v)*i/n));}return out;}
export function compileInstallation(spec,host){
 require(spec?.schema===HOST_SCHEMA&&typeof spec.id==='string'&&/^[A-Za-z0-9:_-]+$/.test(spec.id),'host-id','stable installation identity required');
 require(host&&typeof host.revision==='string'&&host.revision.length>0&&typeof host.surfaceAt==='function'&&typeof host.authorize==='function'&&Array.isArray(host.occupied),'host-contract','explicit support, revision, occupancy and authority required');
 require(vec(spec.a?.offset)&&vec(spec.b?.offset)&&Math.abs(spec.a.offset[1]-spec.b.offset[1])<EPS&&spec.b.offset[2]>spec.a.offset[2],'host-layout','bounded coplanar ordered stations; no implicit terrain flattening');
 require(finite(spec.transportJ)&&spec.transportJ>=0&&spec.transportJ<=1000,'host-transport','finite transport budget required');
 require(host.occupied.every(r=>r&&typeof r.id==='string'&&['x0','x1','z0','z1'].every(k=>finite(r[k]))&&r.x0<r.x1&&r.z0<r.z1),'host-occupancy','explicit finite occupancy rectangles');
 const a=buildProcessFixture({mode:spec.a.mode,radius:spec.a.radius}),b=buildProcessFixture({mode:spec.b.mode,radius:spec.b.radius}),offsetA=spec.a.offset.slice(),offsetB=spec.b.offset.slice(),ra=rectangle(a,offsetA,spec.id+':A'),rb=rectangle(b,offsetB,spec.id+':B');
 require(!intersects(ra,rb,1.1)&&rb.z0>ra.z1+1.1,'host-spacing','station footprints and corridor must be disjoint');
 const route=makeTransferRoute(a,b,offsetA,offsetB);route.id=spec.id+':route';route.from=spec.id+':A:output';route.to=spec.id+':B:feed';route.support='host-admitted raised transfer track';
 const x=a.workface.racks.feed.center[0]+offsetA[0],z=offsetA[2]-ra.depth/2-.38,y=offsetA[1],serviceRoute=makeRoute({id:spec.id+':service-route',from:spec.id+':east-service',to:spec.id+':west-service',points:[[x+2.5,y,z],[x,y,z],[x-2.5,y,z]]}),station=evaluateTerrainMotion({route:serviceRoute,cycle:.5,motion:'idle',elevation:()=>y}),repairTarget=[x-.38,y+1.12,z-.24],repairId=spec.id+':artisan';
 const serviceRect={id:spec.id+':service-envelope',x0:x-2.75,x1:x+2.75,z0:z-1.10,z1:z+.20,y,width:5.5,depth:1.30};
 const boxes=[ra,rb,serviceRect],footprintSamples=boxes.flatMap(sampleRect),routeSamples=sampleLine(route.points).map(p=>[p[0],y,p[2]]),approachSamples=sampleLine(serviceRoute.points);
 // Host declares surface height/wetness. Probe footprint/route/support, not just center points.
 // The transfer track traverses its own two admitted rack footprints; it must not cross external occupancy.
 for(const r of boxes)require(!host.occupied.some(o=>intersects(r,o,.05)),'host-occupied',r.id);
 for(const p of routeSamples)require(!host.occupied.some(o=>p[0]>=o.x0-.34&&p[0]<=o.x1+.34&&p[2]>=o.z0-.34&&p[2]<=o.z1+.34),'host-route-occupied','transfer corridor obstructed');
 let maxRelief=0,maxWater=0;for(const p of [...footprintSamples,...routeSamples,...approachSamples]){const s=host.surfaceAt(p[0],p[2]);require(s&&finite(s.height)&&finite(s.water)&&s.water>=0,'host-support','missing/invalid support');maxRelief=Math.max(maxRelief,Math.abs(p[1]-s.height));maxWater=Math.max(maxWater,s.water);require(Math.abs(p[1]-s.height)<=.05,'host-support','unsupported pad or route');require(s.water<=.02,'host-water','wet pad or route');}
 const condition=spec.a.condition?{...spec.a.condition,hostId:repairId}:null;
 const modelA=compileProcess(a.assembly,a.plan,a.workface,{source:{...DEFAULT_SOURCE,...spec.a.source},feedType:'fibre',feedUnits:spec.a.feedUnits,outputCapacity:3,residueCapacity:8,namespace:spec.id+':press',condition});
 const modelB=compileProcess(b.assembly,b.plan,b.workface,{source:{...DEFAULT_SOURCE,...spec.b.source},feedType:'tile',feedUnits:0,feedCapacity:spec.b.inputCapacity,outputCapacity:spec.b.outputCapacity,residueCapacity:8,recipe:FINISH_RECIPE,namespace:spec.id+':finisher'});
 const identity={schema:1,hostRevision:host.revision,id:spec.id,a:modelA.signature,b:modelB.signature,route,offsetA,offsetB,transportJ:spec.transportJ};
 const chain={schema:1,a:{...a,model:modelA,offset:offsetA},b:{...b,model:modelB,offset:offsetB},route,transportJ:spec.transportJ,signature:fingerprint(identity),authority:'host-admitted independent two-stage fixture chain'};
 const operator={schema:1,id:repairId,role:'artisan',route:serviceRoute,admittedRoute:serviceRoute.id,stationCycle:.5,station:station.root,heading:station.heading,targets:{repair:repairTarget},workface:a.workface.id,authority:'host-owned illustrative service actor'};
 const placement={authority:'host surface/occupancy admission',revision:host.revision,boxes,footprintSamples:footprintSamples.length,routeSamples:routeSamples.length,approachSamples:approachSamples.length,maxRelief,maxWater,routeLength:route.length};
 return {schema:1,id:spec.id,revision:host.revision,host,chain,operator,placement,signature:fingerprint({identity,placement,operator}),spec:copy(spec)};
}
function verify(installation,revision){require(installation?.schema===1&&revision===installation.revision&&installation.host.revision===revision,'host-revision','support/authority changed; recompile installation');}
export function authorizeService(installation,proposal,revision){
 verify(installation,revision);const host=installation.host,operator=installation.operator,permit=host.authorize({installation:installation.id,actorId:proposal.actorId,kind:proposal.kind,at:proposal.at,workface:operator.workface,revision})===true;
 return validateOperatorAction(operator,{...proposal,permits:permit?['repair']:[]},(x,z)=>host.surfaceAt(x,z).height);
}
function schedule(installation,input){
 require(input&&finite(input.time)&&input.time>=0&&input.time<=3600,'host-clock','explicit bounded observation time');
 verify(installation,input.revision);
 const repairs=(input.serviceProposals??[]).map(p=>authorizeService(installation,p,input.revision));
 return {time:input.time,commandsA:input.commandsA,commandsB:input.commandsB,routeCommands:input.routeCommands,repairActionsA:repairs};
}
export function evaluateInstallation(installation,input){
 return evaluateChain(installation.chain,schedule(installation,input));
}
export function planInstallation(installation,input){const opts=schedule(installation,input);return {schema:1,installation:installation.signature,revision:installation.revision,planned:evaluateChain(installation.chain,opts)};}
export function observeInstallation(installation,plan,input){
 require(plan?.installation===installation.signature&&plan.revision===installation.revision,'host-plan','plan belongs to another installation or revision');
 return projectChain(installation.chain,plan.planned,schedule(installation,input));
}
