import {create,defaults} from './engine.mjs';
export const regimes={resource:{...defaults,resource:2.8,route:.1,survey:0,industry:2.5},survey:{...defaults,resource:.1,route:2.8,survey:3,industry:.2}};
export function history(seed,mode,n=160){const w=create(seed),copy=()=>JSON.parse(JSON.stringify(w.state)),frames=[copy()];for(let i=0;i<n;i++){w.step(mode==='transition'?(i<60?regimes.resource:regimes.survey):regimes[mode]);frames.push(copy())}return {w,frames}}
