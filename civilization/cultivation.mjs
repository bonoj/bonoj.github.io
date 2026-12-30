// Allocate productive weighted land capacity, not all potential catchment.
export function allocateCultivation(site,candidates,units,capital=0){
 if(!Number.isFinite(units)||units<0||!Number.isSafeInteger(capital)||capital<0)throw Error('cultivation bounds');
 let remaining=units*12/(1+capital*.1);const plots=[];
 const sorted=[...candidates].sort((a,b)=>a.distance-b.distance||a.cell-b.cell);
 for(const c of sorted){if(remaining<1e-8)break;if(c.area<=0)continue;const area=Math.min(c.area,remaining);plots.push({site,cell:c.cell,area,coverage:area/c.area});remaining-=area;}
 if(remaining>1e-7)throw Error('cultivation exceeds available land');
 return plots;
}
