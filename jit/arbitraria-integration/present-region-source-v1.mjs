// DT005A: exact source qualification at the new living-world entry seam.
// The atlas remains historical provenance. No historical water/material stock is copied.
import {connectedAtlas} from './connected-atlas-v1.mjs';
export const PRESENT_SOURCE=Object.freeze({
  "release": "8532dac85428fd3cf0159cfd330a61c59981b2e3",
  "atlasSHA": "dc1ded15e3f30cdf3c1863973a8a4fa96b4c7f3faadb8edac2744c2b4c2f0b7d",
  "anchorSHA": "6928b6af1bd52871c7c22c7793263375c637f017d4d049d3525800b0362ab56a",
  "patchSHA": "29faf7646eb5a8d0ebc7cdfac09459c547f5f3b4c8d32ebd5dc61494071ca0e4",
  "heightSHA": "f36c47c17a667d2ae383c6981b6b159fca2a4f569919e7c51d4ad74f76e1bc49",
  "collarSHA": "19eb6ec9ddf474f11662e6f1b247de9a47255dcf1cc1360f4180c4081b31caa5",
  "materialSHA": "71bc89dd113b3084a192bf2c9e6a05d05249dfc7e75ed971efa309c8820c292b",
  "nativeWitnessSHA": "aa2de56a4a9187d279fd4d45407e8e31815e7d1e218aea3fef8fb83eaf8c712b",
  "knownStockM3": 56000
});
const req=(v,m)=>{if(!v)throw Error(m)},cp=x=>structuredClone(x);
export async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(typeof x==='string'?x:JSON.stringify(x)))),v=>v.toString(16).padStart(2,'0')).join('');}
let recovering=null;
async function recover(){
 const atlas=connectedAtlas(),p=atlas.compile('centre',{revision:'final'}),a=atlas.describe(),anchorSHA=await digest(atlas.anchorCanonical),atlasSHA=await digest(atlas.atlasCanonical()),heightSHA=await digest(p.frame.heights),collarSHA=await digest(p.collarFrame.heights),materialSHA=await digest(p.material.classes);
 for(const [k,v] of Object.entries({atlasSHA,anchorSHA,heightSHA,collarSHA,materialSHA}))req(v===PRESENT_SOURCE[k],'unqualified historical source '+k);
 req(atlas.verify()&&p.spec.owner==='world:basin'&&p.material.ownedKnownVolumeM3===PRESENT_SOURCE.knownStockM3&&p.spec.size===127&&p.spec.spacing===4,'exact central atlas ownership');
 const witnesses=[];for(let z=-240;z<=240;z+=16)for(let x=-240;x<=240;x+=16)witnesses.push(Math.round(p.mesh.sample(x+.125,z+.125)*1e6));
 req(await digest(witnesses)===PRESENT_SOURCE.nativeWitnessSHA,'source native contact witness');
 return {p,a,atlasSHA,anchorSHA,heightSHA,collarSHA,materialSHA};
}
export async function recoverPresentSource(mode='historical',{occupiedPatch=false,expectedRevision='final'}={}){
 req(['historical','authored-control'].includes(mode),'fresh source mode');req(expectedRevision==='final','stale atlas revision');req(occupiedPatch===false,'multi-valued signed patch cannot enter single-surface environment; select immutable uncut parent');
 const q=await (recovering??=(recover().catch(e=>{recovering=null;throw e;}))),{p,a}=q,historical=mode==='historical',heights=p.frame.heights.slice(),collarFrame=cp(p.collarFrame),classes=historical?p.material.classes.slice():Array(heights.length).fill(0),seaLevel=Math.min(...heights)-1;
 const descriptor={schema:1,entry:'fresh-present',worldId:historical?'living:body-one:basin:dt005a':'control:supplied:basin:dt005a',region:historical?p.spec.region:'control:authored-basin',localRegionAlias:'region',body:historical?a.body:null,epoch:historical?p.epoch:0,epochUnit:'historical years, never civic time',source:{mode,revision:historical?p.revision:'supplied',heightSHA:q.heightSHA,collarSHA:q.collarSHA,ancestry:historical?'generated':'unknown',atlasSHA:historical?q.atlasSHA:null,anchorSHA:historical?q.anchorSHA:null,featureIds:historical?p.windowFeatures.slice():[],historyAuthority:historical?'immutable exact atlas and inherited geological ledger; local present genesis references rather than replaying geology':'matched supplied heightfield control; no geological ancestry claim'},frame:{size:p.spec.size,spacing:p.spec.spacing,origin:p.spec.origin.slice(),bounds:cp(p.spec.bounds),datum:'native regional metre datum',physicalSurface:'TS03A/DT004C collared PL heightfield'},capabilities:{surface:true,multiValued:false,signedPatch:'not admitted; declared DT004R1 patch preserved separately',materialExtraction:false,materialStrength:false,crossRegionHydrology:false,localWater:'existing finite cell-centred proxy; no ocean boundary, no imported water; not qualified coherent free-surface rendering',ecology:'actual shared livingLandscape guild/nutrient owner',civic:'uninhabited; proposals only; no population, construction, labor or inventory'},material:{knownReferenceM3:historical?p.material.ownedKnownVolumeM3:null,referenceOwner:historical?p.material.atlasLedgerOwner:null,referenceSHA:historical?q.materialSHA:null,ownedExtractableM3:0,underlying:'unknown; read-only origin provenance, not a second stock owner'},water:{initialFiniteM3:0,seaLevelSentinelM:seaLevel,policy:'declared new closed finite freshwater experiment, below-all-land sentinel only disables external ocean; does not assert the historical atlas was dry'},clock:{daySeconds:600,startDay:0,startMinute:0,horizonDays:12,weather:'existing seasonal wet-prefix/shoulder forcing; uncalibrated local proxy'}};
 const descriptorSHA=await digest(descriptor),atlasWindow={...cp(p.spec),key:'centre',region:descriptor.region,owner:null},materialView={schema:1,region:descriptor.region,epoch:descriptor.epoch,classes,legend:p.material.legend,summary:{owner:null,ownedKnownVolumeM3:0,atlasLedgerOwner:descriptor.material.referenceOwner,atlasKnownVolumeM3:descriptor.material.knownReferenceM3,qualification:'read-only recorded exposure; no material stock transfer'}};
 return {descriptor,descriptorSHA,heights,collarFrame,atlasWindow,atlasDescriptor:{...cp(a),features:historical?a.features:[]},materialView,projectionSource:{owner:'fresh-present-living-owner',atlasCanonicalSHA:descriptor.source.atlasSHA,anchorCanonicalSHA:descriptor.source.anchorSHA,heightSHA:q.heightSHA,collarSHA:q.collarSHA,materialSHA:await digest(classes),epoch:descriptor.epoch,descriptorSHA},qualification:'one immutable source; fresh environmental state and matched independent comparator only'};
}
