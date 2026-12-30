import assert from 'node:assert/strict';
import {componentWorld} from '../construction/components.mjs';
const p=(id,min,max,material='stone',face='bearing')=>({id,min,max,material,interface:face});
const parts=[p('left',[0,0,0],[1,2,1]),p('right',[3,0,0],[4,2,1]),p('span',[0,2,0],[4,2.5,1],'wood','deck')],joints=[{lower:'left',upper:'span'},{lower:'right',upper:'span'}];
const make=()=>componentWorld({stone:5,wood:3},[0,0,4,1]);
const w=make();w.build('bridge',parts,joints);assert.deepEqual(w.snapshot().entities.inventory.data,{stone:1,wood:1});assert.equal(Object.keys(w.snapshot().links).length,2);assert.ok(w.verify());const r=make();r.build('bridge',parts,joints);assert.equal(r.canonical(),w.canonical());
for(const [ps,js,msg] of [[parts,[],'unsupported'],[[...parts.slice(0,2),p('span',[0,1.9,0],[4,2.4,1],'wood','deck')],joints,'intersection'],[[...parts.slice(0,2),p('span',[0,2.1,0],[4,2.6,1],'wood','deck')],joints,'contact'],[[...parts.slice(0,2),p('span',[0,2,0],[5,2.5,1],'wood','deck')],joints,'footprint']]){const x=make(),before=x.canonical();assert.throws(()=>x.build('bridge',ps,js),new RegExp(msg));assert.equal(x.canonical(),before)}
const scarce=componentWorld({stone:5,wood:1},[0,0,4,1]),before=scarce.canonical();assert.throws(()=>scarce.build('bridge',parts,joints),/stock/);assert.equal(scarce.canonical(),before);
console.log('COMPONENTS',JSON.stringify({parts:3,contacts:2,installed:{stone:4,wood:2},remaining:w.snapshot().entities.inventory.data,replay:w.verify()}));
