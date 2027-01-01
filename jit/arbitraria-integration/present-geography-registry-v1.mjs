// DT005C: registration and recovery only, no landscape/civic ownership.
import {openPresentWorld} from './present-world-owner-v3.mjs';
import {SOURCE_IDENTITIES,PACKET_SHA,digest} from './present-source-transport-v1.mjs';
const req=(v,m)=>{if(!v)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clone=x=>structuredClone(x);
export async function loadGeographyRegistry({read=async url=>{const r=await fetch(url);if(!r.ok)throw Error('geography registry HTTP '+r.status);return r.json()}}={}){
 const r=await read(new URL('./PRESENT-GEOGRAPHY.json',import.meta.url));await validateRegistry(r);return r;
}
export async function validateRegistry(r){
 req(r?.schema===1&&r.id==='DT005C-present-geography-registry-v1'&&Array.isArray(r.entries)&&r.entries.length===5,'unqualified geography registry');
 req(new Set(r.entries.map(e=>e.mode)).size===5&&new Set(r.entries.map(e=>e.id)).size===5&&new Set(r.entries.map(e=>e.region)).size===5,'duplicate region registration');
 req(r.entries.filter(e=>e.role==='registered-region').length===4&&r.entries.filter(e=>e.role==='matched-authored-control').length===1,'geography registry scope');
 req(r.atlas.body==='body:one'&&r.atlas.epoch===80013&&r.atlas.knownMaterialM3===56000&&r.atlas.materialReferenceOwner==='world:basin','atlas ownership');
 for(const e of r.entries){const q=SOURCE_IDENTITIES[e.mode],d=e.descriptor,h=e.role==='registered-region';
  req(q&&d&&e.id===d.worldId&&e.region===d.region&&e.body===d.body&&e.epoch===d.epoch&&d.source.mode===e.mode&&h===(e.mode!=='authored-control'),'registered descriptor identity');
  req(await digest(d)===q.descriptorSHA&&e.descriptorSHA===q.descriptorSHA&&e.source.descriptorSHA===q.descriptorSHA&&e.source.heightSHA===q.heightSHA&&e.source.collarSHA===q.collarSHA&&e.source.materialSHA===q.materialSHA,'registered immutable physical descriptor');
  req(e.packet.sha===PACKET_SHA[e.mode]&&e.packet.path==='present-source-dt005b-'+e.mode+'-v1.json'&&e.geometry.nativeTriangles===q.nativeTriangles&&e.geometry.witnessSHA===q.witnessSHA&&same(e.geometry.frame,d.frame),'registry packet or geometry identity');
  req(d.capabilities.multiValued===false&&d.capabilities.crossRegionHydrology===false&&d.capabilities.materialExtraction===false&&e.role===(h?'registered-region':'matched-authored-control')&&e.extractableM3===0&&d.material.ownedExtractableM3===0,'unsupported geography capability');
  req(e.knownMaterialReferenceM3===d.material.knownReferenceM3&&e.ownedMaterialReference===d.material.referenceOwner&&d.source.atlasSHA===(h?r.atlas.atlasSHA:null),'material/source scope');
  req(e.entry.kind==='fresh-present'&&e.entry.module==='present-world-owner-v3.mjs'&&e.checkpoints.map(c=>c.day).join(',')==='0,4,12'&&e.checkpoints.every(c=>c.descriptorSHA===q.descriptorSHA),'registry recovery contract');
 }
 req(r.entries.reduce((n,e)=>n+(e.knownMaterialReferenceM3??0),0)===56000&&r.entries.filter(e=>e.knownMaterialReferenceM3!==null).length===1,'duplicate material reference');
 req(r.warm.id==='warm:woodland:agr06b'&&r.warm.role==='preserved-warm-entry'&&r.warm.anchorDay===87&&!r.entries.some(e=>e.id===r.warm.id),'warm entry identity');
 return true;
}
export function lookupGeography(registry,id){const found=registry.entries.find(e=>e.id===id||e.mode===id||e.region===id);if(found)return clone(found);if(id===registry.warm.id)return clone(registry.warm);throw Error('unregistered geography: '+id);}
export async function openRegisteredPresent(registry,id,{entry='fresh',checkpoint=null,readSource,occupiedPatch=false,expectedRevision='final'}={}){
 await validateRegistry(registry);const spec=lookupGeography(registry,id);req(spec.entry?.kind==='fresh-present','warm world requires its preserved existing entry');
 req(entry==='fresh'||entry==='restore-fresh','unsupported geography entry');
 req(!occupiedPatch&&expectedRevision==='final','unqualified signed occupancy or revision');
 const world=await openPresentWorld({mode:spec.mode,entry,checkpoint,descriptor:spec.descriptor,readSource,occupiedPatch,expectedRevision});
 req(same(world.descriptor,spec.descriptor),'registered owner mismatch');return world;
}
export async function verifyRegisteredObservation(spec,packet){const e=spec.checkpoints.find(c=>c.day===packet.summary.day);req(e,'unregistered baseline checkpoint day');req(packet.descriptorSHA===spec.descriptorSHA&&packet.summary.worldId===spec.id&&packet.summary.region===spec.region&&same(packet.projectionSource,spec.source),'registered observation source');
 req(packet.summary.environmentDigest===e.environmentDigest&&await digest(packet.frame)===e.frameSHA&&await digest(packet.frame.cover)===e.coverSHA&&await digest(packet.frame.depth)===e.depthSHA&&await digest(packet.affordances)===e.affordanceSHA,'registered baseline checkpoint mismatch');
 req(packet.summary.ownedMaterialM3===0&&packet.summary.population===0&&packet.summary.buildings===0&&packet.summary.settlements===0&&packet.affordances.occupation===0&&packet.affordances.material.ownedExtractableM3===0,'baseline invented ownership');return true;
}
