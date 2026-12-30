import assert from 'node:assert/strict';
import {specimens,specimenHistory} from '../jit/specimens.mjs';
import {replay} from '../jit/engine.mjs';
import {measure} from '../jit/metrics.mjs';
import {connectivity} from '../jit/network.mjs';
import {parcelWater} from '../jit/hydrology.mjs';
for(const seed of [73,42,91])for(const d of specimens){const {w,frames}=specimenHistory(d,seed);assert.deepEqual(replay(seed,w.events).state,w.state);const s=w.state,bs=Object.values(s.entities).filter(e=>e.type==='building');let accessTicks=0;for(const frame of frames.slice(1)){const b=Object.values(frame.entities).filter(e=>e.type==='building'),h=b.filter(e=>e.attrs.serviceStation&&e.attrs.elevation+parcelWater(frame.water,e.attrs,e.attrs.radius)<=e.attrs.foundation.deck).map(e=>'P'+e.attrs.born),net=connectivity(seed,frame.paths,frame.water,h);accessTicks+=b.filter(e=>net['P'+e.attrs.born]?.open).length;}console.log('M032 RESULT',JSON.stringify({seed,id:d.id,...measure(w),markets:bs.filter(e=>e.attrs.role==='market').length,standardized:bs.filter(e=>e.attrs.practice.source==='survey').length,paths:Object.keys(s.paths).length,crossings:Object.values(s.paths).filter(p=>p.crossing).length,accessTicks,recordedAccess:bs.filter(e=>e.attrs.accessible).length}));}
const a=specimenHistory(specimens[0]),b=specimenHistory({...specimens[0],id:'anonymous',intent:'other'});assert.deepEqual(a.w.events,b.w.events);
