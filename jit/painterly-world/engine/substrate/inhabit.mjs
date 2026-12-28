import {world} from './world.mjs';
import {synthesize,structure} from './synthesis.mjs';
import {fabricate} from './fabricate.mjs';
import {environment,succession} from './ecology.mjs';
export function inhabit(seed){
 const a=synthesize(seed),t=a.terrain,d=a.drainage,fields=environment(t,d),sites=a.sites.map(s=>({...s,structure:fabricate({...s,structure:structure(s)})}));
 const registry=[{id:'geology',owned:['terrain']},{id:'hydrology',owned:['drainage']},{id:'settlement',owned:['sites']},{id:'ecology',owned:['biomass']}];
 const schemas={terrain:v=>Number.isInteger(v.size)&&v.heights.length===v.size*v.size&&v.heights.every(Number.isFinite),drainage:v=>Array.isArray(v.down)&&Array.isArray(v.accum),sites:Array.isArray,biomass:v=>Array.isArray(v)&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=1)};
 const w=world(registry,schemas,{},[s=>{let e=s.entities.region;if(e?.terrain){let n=e.terrain.heights.length;if(e.drainage&&(e.drainage.down.length!==n||e.drainage.accum.length!==n))throw Error('drainage shape');if(e.biomass&&e.biomass.length!==n)throw Error('biomass shape')}}]);
 w.transact('ontology',[{kind:'create',id:'region'}]);const set=(actor,component,value)=>w.transact(actor,[{kind:'set',id:'region',component,value}]);
 set('geology','terrain',{seed,size:t.size,spacing:t.spacing,heights:t.heights});set('hydrology','drainage',d);set('settlement','sites',sites);set('ecology','biomass',fields.map(()=>0));
 return {snapshot:w.snapshot,history:w.history,step(){let b=w.snapshot().entities.region.biomass;w.batch([{actor:'ecology',ops:[{kind:'set',id:'region',component:'biomass',value:succession(fields,b,1)}]},{actor:'time',ops:[{kind:'tick',id:'clock',amount:1}]}]);return w.snapshot()}};
}
