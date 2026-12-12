// Athanor hosts; the Codex composes; Arcana supplies reusable parts.
import './athanor.js?v=M0011';
import {createGenesis} from '../codex/genesis/world.js?v=M0011';

const genesis=createGenesis();
globalThis.Athanor.mount('genesis',genesis);
genesis.attachView(globalThis.Athanor.view());


const test=document.getElementById('testBurst');if(test)test.onclick=()=>{genesis.testBurst();console.log('M0011 burst test',genesis.burstReport())};
globalThis.MimesisBurstReport=()=>genesis.burstReport();
