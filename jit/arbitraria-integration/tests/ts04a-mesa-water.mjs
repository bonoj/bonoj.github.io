import assert from 'node:assert/strict';
import {createMesoSurface} from '../meso-surface-v1.mjs';
import {mesoWaterModel} from '../meso-water-v1.mjs';
import {clipFlatWaterTriangle} from '../meso-water-projection-v1.mjs';
// Exact public Strand Arcana mesa geometric reference used in TS03A:
// bonoj/Abyss 409c86a6d78738e54007a7273390d4b801d710d6, blob 0a56805683f5f153a08b100868c983cbace61bd3.
const fn=(X,Z)=>{const cx=-10,cz=6,r=4.4,h=1.55,dx=X-cx,dz=Z-cz,a=Math.atan2(dz,dx),edge=r*(1+.08*Math.sin(5*a+cx)+.05*Math.sin(9*a+cz)),t=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-edge+.3)/1.05));return 1.15+h*(1-t*t*(3-2*t));};
const size=9,spacing=4,heights=Array.from({length:81},(_,i)=>fn(i%9*4-16,Math.floor(i/9)*4-16));
const mesh=createMesoSurface({size,spacing,heights},{reference:{sample:fn,cellKey:()=>'strand:mesa',minimumLevel:(_i,_j,x,z,s)=>{const nx=Math.max(x,Math.min(x+s,-10)),nz=Math.max(z,Math.min(z+s,6)),near=Math.hypot(nx+10,nz-6),far=Math.max(...[x,x+s].flatMap(X=>[z,z+s].map(Z=>Math.hypot(X+10,Z-6))));return near<4.4*1.13+.75&&far>4.4*.87-.3?16:1;}}});
const m=mesoWaterModel(mesh,{region:'authored-mesa-reference',epoch:0,closed:true}),fluxes=[];let w;
for(let i=0;i<4;i++){w=m.step({rain:.1,evap:0});fluxes.push(...w.fluxes);}
assert.ok(Math.abs(mesh.sample(-10,6)-2.7)<1e-9);assert.ok(fluxes.some(f=>f.sourceMeanBedM-f.receiverMeanBedM>.5));assert.ok(Math.abs(w.residual)<1e-7);
let geometryVolume=0;for(let i=0;i<mesh.cells.length;i++){if(w.volumes[i]<=0)continue;const cell=mesh.cells[i];for(let k=0;k<cell.indices.length;k+=3)geometryVolume+=clipFlatWaterTriangle(...cell.indices.slice(k,k+3).map(j=>cell.verts[j]),w.levels[i]).volume;}
assert.ok(Math.abs(geometryVolume-w.storage)<1e-7);
console.log('TS04A_MESA_WATER '+JSON.stringify({summitM:mesh.sample(-10,6),storageM3:w.storage,geometryVolumeM3:geometryVolume,residual:w.residual,fluxCount:fluxes.length,largestPhysicalDropM:Math.max(...fluxes.map(f=>f.sourceMeanBedM-f.receiverMeanBedM)),qualification:'actual geometric reference water flow only; causal resistant caprock and erosion material still unqualified'}));
