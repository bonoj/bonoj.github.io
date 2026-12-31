import {createFarmNavigation} from './farm-planner-v4.mjs';
const req=(v,m)=>{if(!v)throw Error(m)},d2=(a,b)=>(a[0]-b[0])**2+(a[2]-b[2])**2;
export function extendedPhysical(recipe,bridge){return [...recipe.physical,...[bridge.second.placement.pad,bridge.second.placement.rack].map((p,i)=>({id:'l03:portable-active:'+i,x:p.x,z:p.z,angle:p.angle,size:[p.width,1,p.depth]}))];}
function routeCandidates(nav,center,cell,max=1.8,exclude=null){return nav.nodes.map((point,node)=>({point,node,d:d2(point,center)})).filter(x=>nav.allowed[x.node]&&x.d<=max*max&&nav.cellAt(x.point[0],x.point[2])===cell&&(!exclude||d2(x.point,exclude)>.55**2)).sort((a,b)=>a.d-b.d||a.node-b.node);}
export function createIndustryRoutes(recipe,anchor,bridge,plants,frame,plots){
 const nav=createFarmNavigation(recipe,anchor,plants,frame,plots,{industry:true}),a=anchor.placement,b=bridge.second.placement,local=anchor.lanes[0].route,origin=local.points[0],stage=local.points.at(-1),originNode=nav.nodeAt(origin);req(originNode>=0,'actual B43 raw origin blocked at new epoch');
 const ap=routeCandidates(nav,[a.rack.x,a.rackY,a.rack.z],a.cell,1.95,stage),bp=routeCandidates(nav,[b.rack.x,b.rackY,b.rack.z],b.cell,1.95);
 let pair=null;outer:for(const x of ap)for(const y of bp){const p=nav.path(x.node,y.node);if(p?.length>0){pair={pick:x.point,drop:y.point,path:p};break outer;}}
 req(pair,'no actual qualified inter-facility path; do not author a bypass');
 const source=anchor.binding.sources[0],g=frame.land.geology.entities.region.data,H=(g.size-1)*g.spacing/2,center=[source.cell%g.size*g.spacing-H,g.heights[source.cell],Math.floor(source.cell/g.size)*g.spacing-H],sp=routeCandidates(nav,center,source.cell,2.55);let sap=null;for(const x of sp){const p=nav.path(x.node,originNode);if(p?.length>0){sap={stance:x.point,path:p};break;}}
 req(sap,'no actual ecological source-to-workshop haul path');
 const routes={local:{...local,id:'l03:local:'+local.id},inter:{...pair.path.route,id:'l03:inter'},source:{...sap.path.route,id:'l03:source'}};
 const report=qualifyIndustryRoutes(recipe,anchor,bridge,plants,frame,plots,routes,nav);req(report.local&&report.inter&&report.source&&report.primary&&report.secondary,'initial actual machine support or path unavailable '+JSON.stringify(report));
 return {schema:1,routes,source:{id:source.id,cell:source.cell,stance:sap.stance},primary:{facility:anchor.binding.workshop.id,placement:a,operator:anchor.operator,pickup:pair.pick,origin,stage},secondary:{facility:bridge.second.facility.id,placement:b,operator:bridge.second.operator,drop:pair.drop},report,authority:'actual native B43 and B6 admitted physical stations with separately checked micro routes and original source cell, no authored corridor'};
}
export function qualifyIndustryRoutes(recipe,anchor,bridge,plants,frame,plots,routes,nav=null){
 nav??=createFarmNavigation(recipe,anchor,plants,frame,plots,{industry:true});const w=frame.land.water,g=frame.land.geology.entities.region.data,H=(g.size-1)*g.spacing/2,s=g.spacing;
 const sample=(x,z)=>{let u=Math.max(0,Math.min(g.size-1,(x+H)/s)),v=Math.max(0,Math.min(g.size-1,(z+H)/s)),i=Math.min(g.size-2,Math.floor(u)),j=Math.min(g.size-2,Math.floor(v)),a=u-i,b=v-j,k=j*g.size+i,D=w.depth;return D[k]*(1-a)*(1-b)+D[k+1]*a*(1-b)+D[k+g.size]*(1-a)*b+D[k+g.size+1]*a*b;};
 const rectWet=p=>{const c=Math.cos(p.angle),q=Math.sin(p.angle),nx=Math.ceil(p.width/.18),nz=Math.ceil(p.depth/.18);let max=0;for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const u=-p.width/2+i*p.width/nx,v=-p.depth/2+j*p.depth/nz,x=p.x+c*u+q*v,z=p.z-q*u+c*v;max=Math.max(max,sample(x,z));}return max;};
 const face=p=>Math.max(rectWet(p.pad),rectWet(p.rack),rectWet(p.station)),primaryWater=face(anchor.placement),secondaryWater=face(bridge.second.placement);
 const check=r=>r.points.every((a,i)=>i===0?nav.safe(a[0],a[2]):nav.segment(r.points[i-1],a));
 return {local:check(routes.local),inter:check(routes.inter),source:check(routes.source),primary:primaryWater<=.02,secondary:secondaryWater<=.02,primaryWater,secondaryWater,authority:'same-day native dry/grade/footprint/five-row micro-route and actual support water revalidation'};
}
