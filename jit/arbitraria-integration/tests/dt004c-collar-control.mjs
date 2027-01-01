import assert from 'node:assert/strict';
import {createAtlasMesoSurface} from '../atlas-meso-surface-v1.mjs';
// Diagnostic analytic adjacent-cell control only; known source operator generates
// one shared global lattice. Flat west and high nonplanar cross-term east force
// unequal adaptive levels at the shared physical boundary.
const n=9,s=4,h=16,H=(x,z)=>Math.round((x>16?1.5*(x-16)*Math.sin(z*.3):0)*1e6)/1e6;
function compile(cx){const frame={size:n,spacing:s,heights:Array.from({length:n*n},(_,i)=>H(cx+i%n*s-h,Math.floor(i/n)*s-h))},c=n+2,collar={size:c,spacing:s,heights:Array.from({length:c*c},(_,i)=>H(cx+i%c*s-h-s,Math.floor(i/c)*s-h-s))};return createAtlasMesoSurface(frame,collar);}
const a=compile(0),b=compile(32);let transitions=0,max=0,segments=0;
for(let i=0;i<n-1;i++){const A=a.cells[i*(n-1)+n-2],B=b.cells[i*(n-1)];const x=A.verts.filter(v=>v.u===1).sort((a,b)=>a.v-b.v),y=B.verts.filter(v=>v.u===0).sort((a,b)=>a.v-b.v);
 assert.equal(x.length,y.length);segments+=x.length-1;if(A.level!==B.level){transitions++;assert.ok(x.length>2);}for(let j=0;j<x.length;j++){assert.equal(x[j].x,y[j].x+32);assert.equal(x[j].z,y[j].z);assert.equal(x[j].y,y[j].y);}
}
for(let z=-16;z<=16;z+=.0625)max=Math.max(max,Math.abs(a.sample(16,z)-b.sample(-16,z)));
assert.ok(transitions>0&&segments>8&&max<1e-9);assert.ok(a.report.maxCellVolumeResidualM3<1e-7&&b.report.maxCellVolumeResidualM3<1e-7);
console.log('DT004C_COLLAR '+JSON.stringify({transitions,segments,samples:513,maxDifferenceM:max,west:a.report,east:b.report,qualification:'unequal native adaptive cell levels on one globally sampled nonplanar reference; shared collar fan exact, native actual atlas seams independently qualified'}));
