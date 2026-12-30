import assert from 'node:assert/strict';
import {componentWorld} from '../construction/components.mjs';
import {createGeology} from '../environment/geology.mjs';
const terrain=createGeology({size:5,spacing:2,heights:Array(25).fill(1)}).snapshot().entities.region.data;
const materials={stone:{density:2500,compression:1e6},wood:{density:500,compression:1e6}};
const p=(id,min,max,material='stone',face='bearing')=>({id,min,max,material,interface:face});
const parts=[p('left',[-2,1,0],[-1,3,1]),p('right',[1,1,0],[2,3,1]),p('span',[-2,3,0],[2,3.5,1],'wood','deck')],joints=[{lower:'left',upper:'span'},{lower:'right',upper:'span'}];
const make=(opts={})=>componentWorld({stone:20,wood:10},[-4,-4,4,4],{terrain,materials,...opts});
const w=make();w.build('bridge',parts,joints);const loads=w.snapshot().entities.bridge.data.loads;assert.equal(loads.span.force,9810);assert.equal(loads.left.force,53955);assert.equal(loads.right.force,53955);
const before=w.canonical();assert.throws(()=>w.build('duplicate',parts,joints),/existing intersection/);assert.equal(w.canonical(),before);
w.build('separate',[p('base',[-4,1,-4],[-3,2,-3])],[]);assert.ok(w.verify());
for(const [opts,ps,err] of [[{groundLimit:50000},parts,'ground bearing'],[{materials:{...materials,stone:{density:2500,compression:50000}}},parts,'compression'],[{},parts.map(p=>({...p,min:p.min.map((v,i)=>i===1?v-.1:v),max:p.max.map((v,i)=>i===1?v-.1:v)})),'penetration'],[{},parts.map(p=>({...p,min:p.min.map((v,i)=>i===1?v+.1:v),max:p.max.map((v,i)=>i===1?v+.1:v)})),'unsupported']]){const x=make(opts),b=x.canonical();assert.throws(()=>x.build('bridge',ps,joints),new RegExp(err));assert.equal(x.canonical(),b)}
const uneven={...terrain,heights:terrain.heights.map((v,i)=>i===11?1.2:v)};const x=make({terrain:uneven}),b=x.canonical();assert.throws(()=>x.build('bridge',parts,joints),/penetration/);assert.equal(x.canonical(),b);
console.log('SITE',JSON.stringify({loads,groundReaction:loads.left.force+loads.right.force,replay:w.verify()}));
