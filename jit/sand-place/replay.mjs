import {world as legacy} from './world-S016.mjs';
import {world as spatial} from './world-S018.mjs';
import {world as current} from './world.mjs?v=S019';
export function replay(data){
if(data.schema!=='sand-place-history-v1'||!['S016','S018','S019'].includes(data.version)||!Number.isInteger(data.seed)||data.seed<0||data.seed>4294967295||!Number.isInteger(data.tick)||data.tick<0||data.tick>1000000||!Array.isArray(data.interventions)||data.interventions.length>100000)throw Error('Unsupported history');
const w=(data.version==='S016'?legacy:data.version==='S018'?spatial:current)(data.seed);let previous=0;
for(const e of data.interventions){if(!Number.isInteger(e.tick)||e.tick<previous||e.tick>data.tick||!['salvage','lens','recycle'].includes(e.mode)||!Number.isFinite(e.x)||!Number.isFinite(e.y)||typeof e.applied!=='boolean')throw Error('Invalid intervention');while(w.tick<e.tick)w.step();if(w.intervene(e.mode,e.x,e.y)!==e.applied)throw Error('Intervention outcome mismatch at '+e.tick);previous=e.tick}
while(w.tick<data.tick)w.step();
const actual=w.snapshot(),differences=[];let maxNumericDelta=0;
function compare(a,b,path){if(typeof a==='number'&&typeof b==='number'){if(a!==b){maxNumericDelta=Math.max(maxNumericDelta,Math.abs(a-b));if(Math.abs(a-b)>1e-9&&differences.length<30)differences.push(path)}return}if(a&&b&&typeof a==='object'&&typeof b==='object'){const keys=new Set([...Object.keys(a),...Object.keys(b)]);for(const k of keys)compare(a[k],b[k],path+'.'+k);return}if(a!==b&&differences.length<30)differences.push(path)}
compare(actual,data,'world');return {world:w,exact:JSON.stringify(actual)===JSON.stringify(data),equivalent:differences.length===0,differences,maxNumericDelta}}
