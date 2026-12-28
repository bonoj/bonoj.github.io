import assert from 'node:assert/strict';import {frontier} from '../engine/substrate/frontier.mjs';
const r=(id,owned=[],consumed=[],status='specified')=>({id,owned,consumed,status,dependencies:[],candidates:[]});let f=frontier([r('render',[],['pose']),r('pose',['pose'],['identity']),r('identity',['identity'])]);assert.equal(f[0].id,'identity');assert.deepEqual(f[1].blocked,['identity']);assert.deepEqual(frontier([r('identity',['identity'],[],'qualified'),r('pose',['pose'],['identity'])])[0].blocked,[]);
console.log('frontier PASS');
