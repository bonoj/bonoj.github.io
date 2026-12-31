// Aggregate regional need drives new role proposals; no authored placements.
// Warehouse demand is a capacity proxy until material accounts are spatially assigned.
export function roleDemand({population,food,materials,materialFlow,counts,suggested}){
 const p=Math.max(0,population),homes=Math.max(1,Math.ceil(p/8)),storage=materials>=500||food>2*p?Math.max(1,Math.ceil(Math.max(materials/10000,food/Math.max(1,p*8)))):0;
 const workshops=materialFlow>0&&materials>=100?Math.max(1,Math.ceil(p/12)):0;
 if((counts.home??0)<homes)return {role:'home',reason:'population-housing-demand'};
 if((counts.warehouse??0)<storage)return {role:'warehouse',reason:'actual-aggregate-stock-storage-demand'};
 if((counts.workshop??0)<workshops)return {role:'workshop',reason:'regional-material-flow-demand'};
 return {role:suggested,reason:'local-morphogenesis-demand'};
}
export function conversionDemand({population,food,materials,materialFlow,counts,suggested}){
 const target=materialFlow>0&&materials>=100?Math.max(1,Math.ceil(population/12)):0;
 if((counts.workshop??0)<=target)return null;
 const storage=materials>=500||food>2*population?Math.max(1,Math.ceil(Math.max(materials/10000,food/Math.max(1,population*8)))):0;
 return (counts.warehouse??0)<storage?'warehouse':suggested;
}
