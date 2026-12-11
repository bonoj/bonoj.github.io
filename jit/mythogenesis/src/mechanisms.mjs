// Reusable bounded stock, transfer, cost-gated propagation, and decay mechanisms.
// Bind semantic ports explicitly. No vocabulary from either consumer is assumed.
export function bindMechanisms(b,identity){
 const {supply,propagation,decay}=b, fail=m=>{throw Error("mechanism binding: "+m)};
 const positive=(n,k)=>{if(!Number.isInteger(n)||n<1)fail(k);};
 for(const [k,v] of Object.entries({source:supply.sourceType,target:supply.targetType,sourceStock:supply.sourceStock,targetStock:supply.targetStock,sourceCapacity:supply.sourceCapacity,targetCapacity:supply.targetCapacity,rate:supply.rate,delivery:supply.relation,propagation:propagation.relation,quantity:propagation.quantity,offset:decay.offsetPrefix}))if(typeof v!=="string"||!v)fail(k);
 positive(supply.lot,"lot");positive(propagation.cost,"cost");positive(propagation.limit,"limit");positive(decay.period,"period");
 if(propagation.consumerType!==supply.targetType||propagation.costStock!==supply.targetStock)fail("propagation must bind to delivered stock");
 if(propagation.quantity===propagation.costStock||supply.sourceStock===supply.sourceCapacity||supply.targetStock===supply.targetCapacity||supply.sourceStock===supply.rate)fail("aliased state ports");
 const S=supply,P=propagation,D=decay;
 return {identity,
 rules:{
  energize({attr,set,a}){set(a,S.sourceStock,Math.min(attr(a,S.sourceCapacity),attr(a,S.sourceStock)+attr(a,S.rate)));},
  deliver({get,attr,set,require,a,b}){require(get(S.relation,a,b)&&attr(a,S.sourceStock)>=S.lot&&attr(b,S.targetStock)+S.lot<=attr(b,S.targetCapacity),"power unavailable");set(a,S.sourceStock,attr(a,S.sourceStock)-S.lot);set(b,S.targetStock,attr(b,S.targetStock)+S.lot);},
  replicate({get,attr,set,require,a,b}){require(get(P.relation,a,b)&&attr(a,P.quantity)>0&&attr(b,P.quantity)<P.limit&&attr(b,P.costStock)>=P.cost,"replication unavailable");set(b,P.costStock,attr(b,P.costStock)-P.cost);set(b,P.quantity,attr(b,P.quantity)+1);},
  decay({attr,set,require,a}){require(attr(a,P.quantity)>0,"empty archive");set(a,P.quantity,attr(a,P.quantity)-1);},
  sever({del,a,b}){del(S.relation,a,b);}
 },
 constraints:{bounds(s){for(const e of Object.values(s.entities)){const a=e.attrs;if(e.type===S.sourceType&&(a[S.sourceCapacity]<1||a[S.sourceStock]<0||a[S.sourceStock]>a[S.sourceCapacity]||a[S.rate]<0))throw Error("bounds");if(e.type===S.targetType&&(a[S.targetCapacity]<1||a[S.targetStock]<0||a[S.targetStock]>a[S.targetCapacity]||a[P.quantity]<0||a[P.quantity]>P.limit))throw Error("bounds");}}},
 phases:{
  energize(c){for(const e of Object.values(c.state().entities))if(e.type===S.sourceType)c.run("energize",{a:e.id});},
  deliver(c){for(const r of Object.values(c.state().relations))if(r.type===S.relation)c.run("deliver",{a:r.a,b:r.b});},
  replicate(c){for(const r of Object.values(c.state().relations))if(r.type===P.relation)c.run("replicate",{a:r.a,b:r.b});},
  decay(c){for(const e of Object.values(c.state().entities))if(e.type===P.consumerType&&(c.t+Number(e.id.slice(D.offsetPrefix.length)))%D.period===0)c.run("decay",{a:e.id});}
 }
 };
}
// Check the binding against the declared ontology before instantiating it.
export function checkedMechanisms(manifest){
 const b=manifest.mechanisms;if(!b)throw Error("missing mechanisms");const {supply:S,propagation:P,decay:D}=b;
 const types=new Map(manifest.types.map(t=>[t.id,t])),rels=new Map(manifest.relations.map(r=>[r.id,r]));
 const integer=(t,k)=>{if(types.get(t)?.attributes[k]!=="integer")throw Error("unbound integer port "+t+"."+k);};
 for(const k of [S.sourceStock,S.sourceCapacity,S.rate])integer(S.sourceType,k);
 for(const k of [S.targetStock,S.targetCapacity,P.quantity,P.costStock])integer(S.targetType,k);
 const endpoints=(id,a,b)=>{const r=rels.get(id);if(r?.roles[0].type!==a||r?.roles[1].type!==b)throw Error("unbound relation port "+id);};
 endpoints(S.relation,S.sourceType,S.targetType);endpoints(P.relation,P.consumerType,P.consumerType);
 return bindMechanisms(b,manifest.implementationSet);
}
