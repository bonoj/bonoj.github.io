// Shared metric site: terrain, hydraulic footprints and support datum.
export const basins=[{id:'upper',x:0,z:-1,w:4,d:2,floor:2.3,capacity:10},{id:'lower',x:0,z:4,w:4,d:4,floor:-.65,capacity:10}];
export const links=[{id:'race',from:'upper',to:'lower',rate:.12},{id:'return',from:'lower',to:'upper',rate:.08}];
export function height(x,z){if(Math.abs(x)<=2.3&&z>=1.7&&z<=6.3)return -.94;const bank=Math.max(0,Math.abs(x)-8),rear=Math.max(0,-z-7);return -.22+.12*Math.sin(x*.4)*Math.sin(z*.3)+Math.min(3,bank*.24+rear*.36)-.55*Math.exp(-((x*x)/8+(z-4)**2/12))}
export const level=(b,v)=>b.floor+v/(b.w*b.d);
export function siteWitness(){return {basins:basins.map(b=>({...b,area:b.w*b.d})),links,head:basins[0].floor-basins[1].floor,terrainSamples:[height(0,4),height(10,-10)]}}
