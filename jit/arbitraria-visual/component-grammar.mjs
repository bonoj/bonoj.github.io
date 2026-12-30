import {createPack,provenance} from './component-operators.mjs';
const eps=1e-8,stages=['reserved','foundation','frame','shell','commissioned'];
const phase={foundation:'foundation',post:'frame',frame:'frame',wall:'shell',roof:'shell',aperture:'commissioned',chimney:'commissioned',core:'shell',panel:'shell',pier:'frame',beam:'frame',pipe:'commissioned',fitting:'commissioned'};
const kinds={foundation:'foundation',wall:'wall',post:'pier',frame:'beam',roof:'roof',aperture:'aperture',chimney:'chimney',core:'wall',panel:'panel',pier:'pier',beam:'beam',pipe:'pipe',fitting:'connector'};
const finiteArray=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const box=faces=>{const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const f of faces)for(const v of f.v)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i]);}if(!finiteArray(min,3)||!finiteArray(max,3))throw Error('empty geometry');return {min,max};};
const axisPrism=p=>p.kind==='prism'&&p.args.slice(1,4).every(v=>v.filter(x=>Math.abs(x)>eps).length===1)&&new Set(p.args.slice(1,4).map(v=>v.findIndex(x=>Math.abs(x)>eps))).size===3;
export function replayParts(parts){const pack=createPack();for(const p of parts){if(!['prism','beam','pipe','face'].includes(p.operator))throw Error('unknown geometry operator');pack[p.operator](...p.args);}return pack.take();}
export function contactEnvelope(a,b){
 const overlap=a.envelope.min.map((v,i)=>Math.min(a.envelope.max[i],b.envelope.max[i])-Math.max(v,b.envelope.min[i]));
 if(overlap.some(x=>x<-eps))return {kind:'separated',gap:Math.max(...overlap.map(x=>-x))};
 const axis=overlap.map((x,i)=>Math.abs(x)<=eps?i:-1).filter(i=>i>=0),area=axis.length===1?overlap.filter((_,i)=>i!==axis[0]).reduce((x,y)=>x*y,1):0;
 const exact=a.axisPrism&&b.axisPrism;
 return {kind:axis.length===1&&area>eps?'face-contact':axis.length===0?'overlap':axis.length===2?'edge':'point',axis:axis.length===1?axis[0]:null,area:axis.length===1?area:0,qualification:exact?'exact-orthogonal-envelope':'candidate-envelope-only'};
}
// Every emitted primitive is replayed from its original parameters. Labels identify intended roles, not proof of mechanics.
export function describeFabric({id,fabricId=id+':fabric',family,parameters,originalRole,angle=0,x=0,z=0,base=0,size}){
 if(!id||!fabricId||!originalRole||!['woodland','industrial'].includes(family)||![angle,x,z,base].every(Number.isFinite)||!parameters)throw Error('fabric input');
 const parts=[],ord={};const pack=createPack({onComponent:p=>{if(!phase[p.label])throw Error('untagged component '+p.label);const n=ord[p.label]=(ord[p.label]??0)+1;parts.push({id:fabricId+':'+p.label+':'+n,kind:kinds[p.label],operator:p.kind,args:p.args,stage:phase[p.label],envelope:box(p.faces),axisPrism:axisPrism(p),surfacePalette:[...new Set(p.faces.map(f=>f.col))]});}});
 pack.assembly(family,parameters);const faces=pack.take(),envelope=box(faces),extent=envelope.max.map((v,i)=>v-envelope.min[i]);
 if(size&&(!finiteArray(size,3)||extent.some((v,i)=>Math.abs(v-size[i])>eps)))throw Error('admitted extent mismatch');
 const contacts=[],grounded=parts.filter(p=>Math.abs(p.envelope.min[1]-envelope.min[1])<=eps).map(p=>p.id);for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){const a=parts[i],b=parts[j],c=contactEnvelope(a,b);if(c.kind!=='separated')contacts.push({a:a.id,b:b.id,...c});}
 const reached=new Set(grounded);let changed=true;while(changed){changed=false;for(const c of contacts){if(!['face-contact','overlap'].includes(c.kind))continue;if(reached.has(c.a)!==reached.has(c.b)){reached.add(c.a);reached.add(c.b);changed=true;}}}
 return {id,fabricId,family,originalRole,parameters:{...parameters},placement:{x,z,base,angle},envelope,extent,parts,contacts,grounded,unconnected:parts.filter(p=>!reached.has(p.id)).map(p=>p.id),phaseMapped:family==='woodland',stageLimit:family==='industrial'?'donor core embeds base; standalone paid foundation absent':null,qualification:'donor geometry and contact envelopes only; not load, joint or material certification',materialBill:null,provenance:{...provenance,adaptedDonorBlob:'dfddb76da34ef9e684487804cfeee99d2b3b5871'}};
}
export function partsAt(fabric,stage){const i=stages.indexOf(stage);if(i<0)throw Error('stage');if(!fabric.phaseMapped&&i!==0&&i!==4)throw Error(fabric.stageLimit);return fabric.parts.filter(p=>stages.indexOf(p.stage)<=i);}
export function worldFaces(fabric,parts=fabric.parts){const {x,z,base,angle}=fabric.placement,c=Math.cos(angle),s=Math.sin(angle),m=fabric.envelope.min,[w,,d]=fabric.extent;return replayParts(parts).map(f=>({...f,v:f.v.map(v=>{const u=v[0]-m[0]-w/2,t=v[2]-m[2]-d/2;return [x+c*u+s*t,v[1]-m[1]+base,z-s*u+c*t]})}));}
export function paidPartsAt(building,fabric,tick){if(building.fabricId!==fabric.fabricId||!Number.isSafeInteger(tick)||tick<0)throw Error('historical identity');if(!Array.isArray(building.stageHistory))throw Error('paid history required');if(building.salvagedTick!==null&&building.salvagedTick!==undefined&&tick>=building.salvagedTick)return [];const event=building.stageHistory.filter(e=>e.tick<=tick).at(-1);if(!event)return [];if(['cancelled','salvaged'].includes(event.stage))return [];if(event.stage==='abandoned'){if(!stages.includes(event.retainedStage))throw Error('missing retained paid stage');return partsAt(fabric,event.retainedStage);}if(!stages.includes(event.stage))throw Error('unknown historic stage');return partsAt(fabric,event.stage);}

// A bearing mate is narrower than a candidate envelope adjacency. Sloped and open donor skins are never promoted automatically.
export function bearingMate(lower,upper){const c=contactEnvelope(lower,upper);if(!lower.axisPrism||!upper.axisPrism)return {accepted:false,reason:'nonorthogonal-or-open'};if(c.kind!=='face-contact'||c.axis!==1||Math.abs(lower.envelope.max[1]-upper.envelope.min[1])>eps)return {accepted:false,reason:c.kind==='separated'?'gap':'not-upper-bearing-face'};return {accepted:true,area:c.area,plane:lower.envelope.max[1],qualification:'geometric bearing contact only'};}
