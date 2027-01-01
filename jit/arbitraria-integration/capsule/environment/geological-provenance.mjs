// Opt-in regional deep-time contract. No second elevation owner.
// Rates are metres per geological year; epoch duration is years, never civic time.
const check=(v,m)=>{if(!v)throw Error(m)};
const id=v=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(v);
const finite=Number.isFinite;
const plain=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype;
export function genesisIdentity(input,ancestry,region){
 check(plain(input)&&id(region)&&['authored','historical'].includes(input.mode),'genesis identity');
 const historical=input.mode==='historical';
 check(ancestry===(historical?'generated':'unknown'),'genesis ancestry mismatch');
 const body=input.body??null;
 check(body===null||plain(body)&&id(body.id),'body identity');
 check(!historical||body!==null,'historical body required');
 const facts={id:body?.id??null,massKg:body?.massKg??null,radiusM:body?.radiusM??null,crustM:body?.crustM??null,heat:body?.heat??null,volatiles:body?.volatiles??null,composition:body?.composition??null};
 for(const k of ['massKg','radiusM','crustM'])check(facts[k]===null||finite(facts[k])&&facts[k]>0,'body '+k);
 check(facts.crustM===null||facts.radiusM===null||facts.crustM<facts.radiusM,'crust/radius');
 for(const k of ['heat','volatiles'])check(facts[k]===null||finite(facts[k])&&facts[k]>=0&&facts[k]<=1,'body '+k);
 if(facts.composition!==null){
  const vals=Object.values(facts.composition);check(plain(facts.composition)&&vals.length>0&&vals.every(v=>finite(v)&&v>=0&&v<=1)&&Math.abs(vals.reduce((a,b)=>a+b,0)-1)<1e-9,'composition');
 }
 check(typeof input.source==='string'&&input.source.trim().length>0&&input.source.length<=250,'genesis source');
 check(historical?Number.isSafeInteger(input.seed):input.seed===undefined,'genesis seed');
 return structuredClone({schema:1,region,mode:input.mode,ancestry,body:facts,fieldProvenance:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v===null?'unknown':'supplied'])),initialSurface:{source:input.source,kind:historical?'analytic-initial-prior':'supplied',seed:historical?input.seed:null},epochUnit:'year'});
}
export function plateProposal(region,priorFeatures,input){
 const g=region.data,identity=g.identity;
 check(identity?.schema===1&&plain(input)&&input.region===region.id&&input.body===identity.body.id,'plate region/body mismatch');
 check(input.expectedEpoch===g.epoch&&Number.isSafeInteger(input.tick)&&input.tick>g.epoch,'stale or unordered geological event');
 check(finite(input.durationYears)&&input.durationYears>0&&input.durationYears<=input.tick-g.epoch,'duration');
 const b=input.boundary;
 check(plain(b)&&id(b.id)&&plain(b.left)&&plain(b.right)&&id(b.left.id)&&id(b.right.id)&&b.left.id!==b.right.id,'boundary identity');
 const vec=v=>Array.isArray(v)&&v.length===2&&v.every(finite);
 check(vec(b.normal)&&Math.abs(Math.hypot(...b.normal)-1)<1e-9&&vec(b.left.velocity)&&vec(b.right.velocity),'boundary vectors');
 check([b.x,b.z,b.radius,input.maxAmplitudeM].every(finite)&&b.radius>=g.spacing&&b.radius<=g.size*g.spacing&&Math.abs(b.x)<=(g.size-1)*g.spacing/2&&Math.abs(b.z)<=(g.size-1)*g.spacing/2&&input.maxAmplitudeM>0&&input.maxAmplitudeM<=10000,'boundary bounds');
 const prev=priorFeatures.filter(f=>f.data.tectonic?.boundary.id===b.id);
 // Boundary is fixed for this version; motion may change, identity/frame cannot silently change.
 for(const f of prev){const p=f.data.tectonic.boundary;check(p.left===b.left.id&&p.right===b.right.id&&p.x===b.x&&p.z===b.z&&p.radius===b.radius&&p.normal.every((v,i)=>v===b.normal[i]),'boundary identity drift');}
 const dx=b.right.velocity[0]-b.left.velocity[0],dz=b.right.velocity[1]-b.left.velocity[1];
 const normalRate=dx*b.normal[0]+dz*b.normal[1],tangentRate=-dx*b.normal[1]+dz*b.normal[0];
 const requestedM=Math.hypot(dx,dz)*input.durationYears;
 check([dx,dz,normalRate,tangentRate,requestedM].every(finite),'motion overflow');
 const epsilon=1e-12;
 const classification=normalRate < -epsilon?'convergence':normalRate > epsilon?'divergence':Math.abs(tangentRate)>epsilon?'transform':'stationary';
 const model=input.responseModel??'legacy-v1';check(['legacy-v1','distinct-v2'].includes(model),'response model');
 const distinct=model==='distinct-v2';
 const operation=(distinct?{convergence:'uplift-fold',divergence:'rift',transform:'shear',stationary:'observation'}:{convergence:'fold',divergence:'fault',transform:'fault',stationary:'observation'})[classification];
 const effectiveM=distinct?Math.abs(classification==='transform'?tangentRate:normalRate)*input.durationYears:requestedM;
 const amplitude=classification==='stationary'?0:Math.min(input.maxAmplitudeM,effectiveM,distinct?b.radius*.35:Infinity),featureId='plate:'+b.id+':'+input.tick;
 const tectonic={schema:1,source:'regional-plate-kinematic-proxy-v1',region:region.id,body:identity.body.id,eventId:'epoch:'+featureId,featureId,previousFeature:prev.at(-1)?.id??null,epochStart:input.tick-input.durationYears,epochEnd:input.tick,durationYears:input.durationYears,boundary:{id:b.id,left:b.left.id,right:b.right.id,x:b.x,z:b.z,radius:b.radius,normal:b.normal.slice()},velocities:{left:b.left.velocity.slice(),right:b.right.velocity.slice(),relative:[dx,dz],unit:'m/year'},normalRate,tangentRate,classification,operation,requestedM,amplitudeM:amplitude,amplitudeLimitM:input.maxAmplitudeM,limitations:operation==='fault'?'divergence/transform share legacy vertical fault proxy':operation==='fold'?'legacy heightfield fold; not material conserving or mantle physics':'no displacement'};
 if(distinct){tectonic.schema=2;tectonic.source='regional-plate-kinematic-proxy-v2';tectonic.responseModel=model;tectonic.effectiveMotionM=effectiveM;tectonic.lateralSign=Math.sign(tangentRate);tectonic.limitations=({ 'uplift-fold':'bounded positive ridge and qualified folding; no calibrated crustal volume balance','rift':'bounded negative rift; no crustal mass model','shear':'bounded tangential inverse heightfield remap; horizontal field retained, material conservation unsupported','observation':'no displacement'})[operation];}
 return {id:featureId,tick:input.tick,kind:operation,x:b.x,z:b.z,radius:b.radius,amplitude,angle:Math.atan2(b.normal[1],b.normal[0]),tectonic};
}
