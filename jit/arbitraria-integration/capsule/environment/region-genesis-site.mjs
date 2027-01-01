import {livingLandscape} from './ecology-site.mjs';
import {regionalAnalyticPrior} from './regional-analytic-prior.mjs';
// Seeded regional relief; analytic initial condition, not geological history.
export function createRegionLandscape(seed=73,{size=63,spacing=4,coupledMaterials=false}={}){
 const {hills,heights}=regionalAnalyticPrior(seed,{size,spacing});
 const landscape=livingLandscape({size,spacing,heights,ancestry:'generated'},{erosion:0,coupledMaterials});
 for(let i=0;i<12;i++)landscape.step({rain:.012,evap:.008});
 return {seed,hills,landscape};
}

export function generateRegion(seed=73,{size=63,spacing=4}={}){const {hills,landscape}=createRegionLandscape(seed,{size,spacing});return {seed,hills,frame:landscape.snapshot()};}
