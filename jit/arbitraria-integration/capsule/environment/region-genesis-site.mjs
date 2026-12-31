import {livingLandscape} from './ecology-site.mjs';
// Seeded regional relief; analytic initial condition, not geological history.
export function createRegionLandscape(seed=73,{size=63,spacing=4,coupledMaterials=false}={}){
 if(!Number.isSafeInteger(seed))throw Error('seed');
 let state=seed>>>0;const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 if(!Number.isInteger(size)||size<63||size>127||size%2!==1||spacing!==4)throw Error('region extent');const half=(size-1)/2,phase=random()*6.283185307179586;
 const hills=Array.from({length:7},()=>({x:(random()-.5)*((size-1)*spacing-28),z:(random()-.5)*((size-1)*spacing-28),r:22+random()*48,h:4+random()*20}));
 const heights=Array.from({length:size*size},(_,i)=>{const x=(i%size-half)*spacing,z=(Math.floor(i/size)-half)*spacing;return 3+.055*x+2*Math.sin(z/35+phase)+hills.reduce((s,p)=>s+p.h*Math.exp(-((x-p.x)**2+(z-p.z)**2)/p.r**2),0)-5*Math.exp(-(((x-18*Math.sin(z/48+phase))/13)**2))});
 const landscape=livingLandscape({size,spacing,heights,ancestry:'generated'},{erosion:0,coupledMaterials});
 for(let i=0;i<12;i++)landscape.step({rain:.012,evap:.008});
 return {seed,hills,landscape};
}

export function generateRegion(seed=73,{size=63,spacing=4}={}){const {hills,landscape}=createRegionLandscape(seed,{size,spacing});return {seed,hills,frame:landscape.snapshot()};}
