import assert from 'node:assert/strict';import {world} from '../engine/substrate/world.mjs';
import fs from 'node:fs';
const records=JSON.parse(fs.readFileSync(new URL('../engine/substrate/registry.json',import.meta.url)));
assert.equal(records.length,67);assert.equal(new Set(records.map(r=>r.id)).size,67);
const registry=[{id:'geometry',owned:['mass']}],schemas={mass:v=>Number.isFinite(v)&&v>0},relations={supports:{owner:'structure',valid:(a,b)=>a.mass>0&&b.mass>0}};
const make=()=>world(registry,schemas,relations,[s=>{for(const r of Object.values(s.relations))if(r.from===r.to)throw Error('self support')}]);
let w=make();w.transact('ontology',[{kind:'create',id:'a'},{kind:'create',id:'b'}]);w.transact('geometry',[{kind:'set',id:'a',component:'mass',value:2},{kind:'set',id:'b',component:'mass',value:1}]);w.transact('structure',[{kind:'relate',id:'r',type:'supports',from:'a',to:'b'}]);let before=w.snapshot();
for(const [actor,ops] of [['geometry',[{kind:'set',id:'a',component:'mass',value:3},{kind:'set',id:'b',component:'mass',value:-1}]],['agent',[{kind:'set',id:'a',component:'mass',value:5}]],['structure',[{kind:'relate',id:'s',type:'supports',from:'a',to:'a'}]],['structure',[{kind:'relate',id:'s',type:'supports',from:'a',to:'missing'}]]]){assert.throws(()=>w.transact(actor,ops));assert.deepEqual(w.snapshot(),before)}
assert.throws(()=>w.transact('time',[{kind:'tick',id:'clock',amount:1}],0));w.transact('time',[{kind:'tick',id:'clock',amount:1}]);let replay=make();for(const e of w.history())replay.transact(e.actor,e.ops,e.expected);assert.deepEqual(replay.snapshot(),w.snapshot());console.log('G0 registry, atomic rejection, ownership, relation integrity, stale revision, replay PASS');
