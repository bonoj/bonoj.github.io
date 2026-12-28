import {world} from './world.mjs';
// Replay exact committed transaction envelopes, including multi-owner batches.
export function replay(registry,schemas,relations,validators,events){
 const w=world(registry,schemas,relations,validators);
 for(const e of events){if(e.groups)w.batch(e.groups,e.expected);else w.transact(e.actor,e.ops,e.expected)}
 return w.snapshot();
}
