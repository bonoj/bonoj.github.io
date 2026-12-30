// Pure ES module, browser-compatible. Supply the engine defaults explicitly.
const fail=m=>{throw new TypeError(m)};
const obj=(v,keys,label)=>{if(!v||typeof v!=='object'||Array.isArray(v)||![Object.prototype,null].includes(Object.getPrototypeOf(v)))fail(label+' object');for(const k of Object.keys(v))if(!keys.includes(k))fail(label+' unknown '+k);};
const str=(v,k)=>{if(typeof v!=='string'||!v.trim())fail(k+' string');};
const int=(v,min,max,k)=>{if(!Number.isInteger(v)||v<min||v>max)fail(k+' range');};
export function compile(d,defaults){
 const keys=Object.keys(defaults),fields=['schemaVersion','id','intent','seed','duration','initial','interventions','provenance','expectations'];
 obj(d,fields,'declaration');if(d.schemaVersion!==1)fail('schemaVersion');str(d.id,'id');str(d.intent,'intent');int(d.seed,0,2147483647,'seed');int(d.duration,1,300,'duration');
 const overrides=(v,label)=>{obj(v,keys,label);const out={};for(const k of keys)if(Object.hasOwn(v,k)){const n=v[k];if(!Number.isFinite(n)||n<(k==='homeStationCost'?.25:0)||n>(k==='collective'?6:3)||(k==='collective'&&!Number.isInteger(n)))fail(label+' '+k+' range');out[k]=n===0?0:n;}return out;};
 const initial=overrides(d.initial,'initial');if(!Object.hasOwn(initial,'rainfall'))fail('initial rainfall must be explicit');
 if(!Array.isArray(d.interventions))fail('interventions array');let last=0;
 const interventions=d.interventions.map(e=>{obj(e,['tick','overrides','rationale'],'intervention');int(e.tick,1,d.duration,'tick');if(e.tick<=last)fail('strictly increasing ticks');last=e.tick;str(e.rationale,'rationale');const o=overrides(e.overrides,'overrides');if(!Object.keys(o).length)fail('empty overrides');return {tick:e.tick,overrides:o};});
 for(const k of ['provenance','expectations'])if(Object.hasOwn(d,k)){if(!Array.isArray(d[k]))fail(k+' array');for(const v of d[k])str(v,k);}
 const causal={schemaVersion:1,seed:d.seed,duration:d.duration,initial:Object.fromEntries(keys.map(k=>[k,initial[k]??defaults[k]])),interventions};
 let p=causal.initial,i=0;const pressures=[];for(let tick=1;tick<=d.duration;tick++){if(interventions[i]?.tick===tick)p={...p,...interventions[i++].overrides};pressures.push({...p});}
 return {causal,pressures,metadata:{id:d.id,intent:d.intent,provenance:d.provenance??[],expectations:d.expectations??[],rationales:d.interventions.map(e=>({tick:e.tick,rationale:e.rationale}))}};
}
export function execute(declaration,engine){const compiled=compile(declaration,engine.defaults),w=engine.create(compiled.causal.seed);for(const p of compiled.pressures)w.step(p);return {compiled,w};}
