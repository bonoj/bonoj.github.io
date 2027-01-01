// BIO03C2B analytical native portal survey only; no additional ecology or movement authority.
import {localNeighbors} from './propagation-v1.mjs';
export function nearestPhysicalPortal(api,start,maxEdges=40){
 const c=api.ctx(),q=[[start]],seen=new Set([start]);if(c.water.ocean[start]||c.water.depth[start]>.1)return null;
 const valid=(a,b)=>!c.water.ocean[a]&&!c.water.ocean[b]&&c.water.depth[a]<=.1&&c.water.depth[b]<=.1&&Math.abs(c.heights[a]-c.heights[b])/c.s<=.2&&api.physicalMobileEdgeAllowed(a,b);
 for(let k=0;k<q.length;k++){const path=q[k],a=path.at(-1);if(path.length-1>=maxEdges)continue;for(const n of localNeighbors(a,c.n).sort((x,y)=>x-y)){if(!valid(a,n))continue;if(!api.sameOwner(a,n))return {path:[...path,n],edges:path.length,portal:[a,n],grade:Math.abs(c.heights[a]-c.heights[n])/c.s,depth:[c.water.depth[a],c.water.depth[n]],day:c.day};if(!seen.has(n)){seen.add(n);q.push([...path,n]);}}}return null;
}
export function surveyLivingPortals(api,cohorts,maxEdges=40){return cohorts.filter(c=>c.heads>0).map(c=>({ordinal:c.ordinal,entity:c.id,cell:c.cell,heads:c.heads,route:nearestPhysicalPortal(api,c.cell,maxEdges)})).sort((a,b)=>(a.route?.edges??Infinity)-(b.route?.edges??Infinity)||a.ordinal-b.ordinal);}
