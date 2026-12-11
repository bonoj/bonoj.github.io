// Trusted implementation set for the portable signal-archipelago manifest.
// Power is generated, delivered and consumed; copies are replicated and decay.
export const archipelagoRegistry={
 identity:"signal-archipelago-js/1",
 rules:{
  energize({attr,set,a}){set(a,"charge",Math.min(attr(a,"capacity"),attr(a,"charge")+attr(a,"rate")));},
  deliver({get,attr,set,require,a,b}){require(get("cable",a,b)&&attr(a,"charge")>0&&attr(b,"charge")<attr(b,"capacity"),"power unavailable");set(a,"charge",attr(a,"charge")-1);set(b,"charge",attr(b,"charge")+1);},
  replicate({get,attr,set,require,a,b}){require(get("mirror",a,b)&&attr(a,"copies")>0&&attr(b,"copies")<3&&attr(b,"charge")>0,"replication unavailable");set(b,"charge",attr(b,"charge")-1);set(b,"copies",attr(b,"copies")+1);},
  decay({attr,set,require,a}){require(attr(a,"copies")>0,"empty archive");set(a,"copies",attr(a,"copies")-1);},
  sever({del,a,b}){del("cable",a,b);}
 },
 constraints:{bounds(s){for(const e of Object.values(s.entities)){const a=e.attrs;if(a.capacity<1||a.charge<0||a.charge>a.capacity||(e.type==="source"&&a.rate<0)||(e.type==="archive"&&(a.copies<0||a.copies>3)))throw Error("bounds");}}},
 phases:{
  energize(c){for(const e of Object.values(c.state().entities))if(e.type==="source")c.run("energize",{a:e.id});},
  deliver(c){for(const r of Object.values(c.state().relations))if(r.type==="cable")c.run("deliver",{a:r.a,b:r.b});},
  replicate(c){for(const r of Object.values(c.state().relations))if(r.type==="mirror")c.run("replicate",{a:r.a,b:r.b});},
  decay(c){for(const e of Object.values(c.state().entities))if(e.type==="archive"&&(c.t+Number(e.id.slice(1)))%3===0)c.run("decay",{a:e.id});}
 },
 genesis:{archipelago(config){const seed=config.seed??1;if(!Number.isInteger(seed)||seed<0)throw Error("seed");const entities={},relations={},origins={},add=(id,type,attrs)=>{entities[id]={id,type,attrs};origins["entity:"+id]="genesis";for(const k of Object.keys(attrs))origins["attr:"+id+":"+k]="genesis";},link=(type,a,b)=>{const id=type+":"+a+":"+b;relations[id]={id,type,a,b,value:1,since:0};origins["rel:"+id]="genesis";};add("S0","source",{charge:0,rate:config.rate??(2+seed%4),capacity:12});for(let i=0;i<3+seed%5;i++){add("A"+i,"archive",{charge:0,copies:i===0?3:0,capacity:2+seed%3});link("cable","S0","A"+i);if(i)link("mirror","A"+(i-1),"A"+i);}return {tick:0,entities,relations,origins};}},
 interventions:{rate(w,i){if(!Number.isInteger(i.n)||i.n<0)throw Error("rate");return {...w.manifest.config,rate:i.n};},outage(w,i){return {a:i.a,b:i.b};}}
};
