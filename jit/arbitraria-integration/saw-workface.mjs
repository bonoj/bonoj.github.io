// Actual portable workface qualification: reversible loan equipment, no ground
// edits or assumed geological bearing. Historic depletion overlays are not
// active physical obstructions; no ongoing proxy extraction is authorized.
import {sawBlueprint,SAW_POLICY,SAW_LOAN} from './compact-saw.mjs';
import {frozenSnapshot} from '../arbitraria-machinery/world-admission.mjs';
import {frameView} from './recovery.mjs';
import {gridAccess} from './operational-actors.mjs';
import {overlap} from './capsule/architecture/relational-footprint.mjs';
import {makeRoute} from '../arbitraria-visual/portable/v2/visual-route-motion.mjs';
import {validateOperatorAction} from '../arbitraria-machinery/portable/v1/arbitraria-machinery/operator.mjs';
import {fingerprint} from '../arbitraria-machinery/portable/v1/arbitraria-machinery/mechanism.mjs';
const req=(v,m)=>{if(!v)throw Error(m)},rot=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)],at=(p,x,z)=>{const [u,v]=rot(x,z,p.angle);return [p.x+u,p.z+v];};
const rectAt=(p,x,z,w,d)=>{const [X,Z]=at(p,x,z);return {x:X,z:Z,width:w,depth:d,angle:p.angle};};
const hitCircle=(p,o)=>{const dx=o.x-p.x,dz=o.z-p.z,c=Math.cos(p.angle),s=Math.sin(p.angle),x=Math.max(0,Math.abs(dx*c-dz*s)-p.width/2),z=Math.max(0,Math.abs(dx*s+dz*c)-p.depth/2);return Math.hypot(x,z)<o.r};
function context(world,civic,physical,binding,referencePlants=null){const frame=frameView(physical),derived={...world,cultivationFrames:[...world.cultivationFrames,{tick:civic.tick,plots:civic.plots.map(p=>Array.isArray(p)?p:[p.cell,p.coverage])}]},snap=frozenSnapshot(derived,frame,civic.tick),c=gridAccess(physical,world),cell=binding.workshop.workface,center=c.point(cell),bp=sawBlueprint(),facility=snap.facilities.find(f=>f.id===binding.workshop.id&&f.role==='workshop'&&f.site===binding.site);
 // Existing original tree generator's low woody root envelope is ~3 trunk
 // radii; a low mobile tool must clear these roots, not a distant canopy
 // bounding circle intended for a whole-building foundation.
 const observations=referencePlants?[...snap.obstacles.filter(o=>o.kind!=='plant'),...referencePlants]:snap.obstacles;const obstacles=observations.filter(o=>o.kind!=='extraction').map(o=>o.kind==='plant'&&o.r>.55?{...o,r:3*(.15+.035*o.r/.65)+.10}:o);
 const near={build:snap.buildings.filter(o=>Math.hypot(o.x-center[0],o.z-center[2])<25),obs:obstacles.filter(o=>Math.hypot(o.x-center[0],o.z-center[2])<25),road:snap.road.filter(o=>Math.hypot(o.x-center[0],o.z-center[2])<25)};
 return {frame,snap,c,cell,originCell:cell,center,bp,facility,near,transferPath:[cell]};}
function samples(rect,step=.18){const pts=[],nx=Math.ceil(rect.width/step),nz=Math.ceil(rect.depth/step);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)pts.push(at(rect,-rect.width/2+i*rect.width/nx,-rect.depth/2+j*rect.depth/nz));return pts;}
function probeRect(ctx,rect,{road=true,wet=.02}={}){
 const pts=samples(rect),ys=pts.map(p=>ctx.c.elevation(...p)),water=Math.max(...pts.map(p=>ctx.c.depth(...p))),reasons=[];
 if(pts.some(p=>Math.abs(p[0]-ctx.center[0])>1.98||Math.abs(p[1]-ctx.center[2])>1.98||!ctx.c.safe(...p)))reasons.push('outside actual safe workface cell');
 if(water>wet+1e-8)reasons.push('wet contact');
 if(Math.max(...ys)-Math.min(...ys)>.18)reasons.push('portable support relief');
 if(ctx.near.build.some(b=>overlap(rect,b)))reasons.push('building footprint');
 if(ctx.near.obs.some(o=>hitCircle(rect,o)))reasons.push('active parcel or low plant-root obstruction');
 if(road&&ctx.near.road.some(o=>hitCircle(rect,o)))reasons.push('paid road obstruction');
 return {rect,low:Math.min(...ys),high:Math.max(...ys),water,reasons};
}
function layout(ctx,p,rackSide){
 const bp=ctx.bp,W=bp.base.width,D=bp.base.depth,driver=bp.assembly.components.find(c=>c.id==='driver'),machine=rectAt(p,0,0,W,D),rack=rectAt(p,rackSide*(W/2+.67),.15,1.05,.58),sx=driver.position[0]*SAW_POLICY.scale,sz=-D/2-.27,station=rectAt(p,sx,sz,.52,.54);
 const face=probeRect(ctx,machine),storage=probeRect(ctx,rack),stance=probeRect(ctx,station,{road:false,wet:.02}),why=[...face.reasons,...storage.reasons,...stance.reasons];if(overlap(machine,rack)||overlap(machine,station)||overlap(rack,station))why.push('occupied service envelope');if(!ctx.facility)why.push('existing workshop absent');
 const tableY=face.high+SAW_POLICY.tableHeight,rackY=storage.high+.12,feet=([rect,top])=>[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>{const [x,z]=at(rect,u*(rect.width/2-.08),v*(rect.depth/2-.08)),y=ctx.c.elevation(x,z);return {x,y,z,top,length:top-y};}),machineFeet=feet([machine,tableY]),rackFeet=feet([rack,rackY]);
 if(machineFeet.some(f=>f.length<.4||f.length>.76)||rackFeet.some(f=>f.length<.08||f.length>.31))why.push('adjustable portable contact outside modeled range');
 const out={schema:1,accepted:why.length===0,authority:'explicit reversible compact equipment loan; modeled low bench contact, stable native reference roots, no geotechnical certification or soil edit',cell:ctx.cell,originCell:ctx.originCell??ctx.cell,transferPath:ctx.transferPath??[ctx.cell],pad:machine,rack,station,tableY,rackY,machineFeet,rackFeet,face:{water:face.water,low:face.low,high:face.high},rackContact:{water:storage.water,low:storage.low,high:storage.high},stance:{water:stance.water,low:stance.low,high:stance.high},rackSide,reasons:[...new Set(why)],fixture:bp.assembly.signature,scale:SAW_POLICY.scale};return {...out,revision:fingerprint(out)};
}
export function sawWorkfaceContext(world,civic,physical,binding,referencePlants=null){return context(world,civic,physical,binding,referencePlants);}
function localPaths(ctx){if(!ctx.c.edge)return new Map([[ctx.cell,[ctx.cell]]]);const start=ctx.originCell??ctx.cell,n=ctx.c.n,N=n*n,paths=new Map([[start,[start]]]),queue=[start];for(let k=0;k<queue.length;k++){const i=queue[k],p=paths.get(i);if(p.length>=5)continue;for(const j of [i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<N-n?i+n:-1])if(j>=0&&!paths.has(j)&&ctx.c.edge(i,j)){paths.set(j,[...p,j]);queue.push(j);}}return paths;}
export function scanSawWorkface(ctx){
 const rows=[],paths=localPaths(ctx),candidates=[...paths.entries()].filter(([i,path])=>!ctx.frame||ctx.frame.depth[i]<=.04).sort((a,b)=>a[1].length-b[1].length||a[0]-b[0]);
 for(const [cell,path] of candidates){const here={...ctx,cell,center:ctx.c.point?ctx.c.point(cell):ctx.center,transferPath:path};for(const dx of [-.6,0,.6])for(const dz of [-.6,0,.6])for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5])for(const side of [-1,1])rows.push(layout(here,{x:here.center[0]+dx,z:here.center[2]+dz,angle},side));}
 if(!rows.length)rows.push({...layout(ctx,{x:ctx.center[0],z:ctx.center[2],angle:0},1),accepted:false,reasons:['no dry accessible local staging cell']});
 for(const p of rows.filter(x=>x.accepted)){for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){if(!sawOperator(ctx,p,'pose-only-probe',{id:'reach-probe',at:0},'admit',angle).accepted){p.accepted=false;p.reasons.push('source socket beyond actual grounded reach');p.revision=fingerprint({...p,revision:undefined});break;}}}
 rows.sort((a,b)=>Number(b.accepted)-Number(a.accepted)||a.reasons.length-b.reasons.length||(a.transferPath.length-b.transferPath.length)||Math.max(a.face.water,a.rackContact.water,a.stance.water)-Math.max(b.face.water,b.rackContact.water,b.stance.water)||a.revision.localeCompare(b.revision));
 const best=rows[0],counts={};for(const r of rows)for(const k of r.reasons)counts[k]=(counts[k]??0)+1;
 return {tested:rows.length,eligible:rows.filter(x=>x.accepted).length,best,counts};
}
export function revalidateSaw(ctx,p){
 const path=localPaths(ctx).get(p.cell);if(!path)return {...p,accepted:false,reasons:['actual local handling path closed']};const here={...ctx,cell:p.cell,center:ctx.c.point?ctx.c.point(p.cell):ctx.center,transferPath:path};const q=layout(here,{x:p.pad.x,z:p.pad.z,angle:p.pad.angle},p.rackSide);if(Math.abs(q.tableY-p.tableY)>1e-7||Math.abs(q.rackY-p.rackY)>1e-7)return {...q,accepted:false,reasons:[...q.reasons,'support elevation changed']};return q;
}
export function sawOperator(ctx,p,actor,proposal,kind='admit',angle=0){
 const d=ctx.bp.assembly.components.find(c=>c.id==='driver'),rotor=ctx.bp.tool.sourceGrip,scale=SAW_POLICY.scale,[x,z]=at(p.pad,d.position[0]*scale+.23*scale*Math.cos(angle),(d.position[2]+rotor[2])*scale),target=[x,p.tableY+(d.position[1]+.23*Math.sin(angle))*scale,z];
 const station=p.station,points=[-.09,.09].map(v=>{const [x,z]=at(station,0,v);return [x,ctx.c.elevation(x,z),z];}),route=makeRoute({id:'iv5:saw:operator:'+p.revision,from:'service stance',to:'service stance',points});const config={id:actor,route,admittedRoute:route.id,stationCycle:.5,targets:{admit:target,repair:target,unload:target}};
 const pr={id:proposal.id,at:proposal.at??0,kind,actorId:actor,routeId:route.id,cycle:.5,present:true,permits:[kind]},receipt=validateOperatorAction(config,pr,ctx.c.elevation);
 return {...receipt,route:{id:route.id,from:route.from,to:route.to,points},angle,slot:actor,placement:p.revision};
}
