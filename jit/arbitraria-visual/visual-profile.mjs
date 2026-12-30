// V07 is an explicit presentation policy over already-qualified treatments,
// not another shader stack or simulation rule. Do not couple time, camera, weather,
// history or illustrative actor motion to the choice of rendering profile.
export const WORLD_PROFILE=Object.freeze({visual:2,terrain:1,aerial:true,vegetation:1,ink:true,dynamic:true,topology:true,spatial:true,shadows:true,resolution:4096,ambient:true,contact:false,volume:'shadow'});
export const presentationMatches=(a,b=WORLD_PROFILE)=>Object.keys(b).every(k=>a[k]===b[k]);
export const presentationChanges=(a,b=WORLD_PROFILE)=>Object.keys(b).filter(k=>a[k]!==b[k]);
