// DT005B source admissions: reuse DT005A basin/control byte-for-byte;
// qualify the other registered native geographic windows, never overlap owners.
import {connectedAtlas} from './connected-atlas-v1.mjs';
import {recoverPresentSource as recoverBasin,digest,PRESENT_SOURCE} from './present-region-source-v1.mjs';
export {digest};
export const REGION_SOURCES=Object.freeze({
  "east": {
    "region": "world:east",
    "origin": [
      504,
      0
    ],
    "heightSHA": "ab5f57ba9356aea2999f1e8d34f5aea8fb501bb1034d9c2453a19798a15bffc1",
    "collarSHA": "e1527b2d42390abb19984f5ede12e89aa6b5e2fff6269af148cffd2429cad5e4",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "d953c2720c67a78ba62660be7aaa67f6b39166be1c771f4de253e6b480bf25e6",
    "nativeTriangles": 31752
  },
  "north": {
    "region": "world:north",
    "origin": [
      0,
      504
    ],
    "heightSHA": "69dcd36a2cfdbd3a54873be40666d00a556f03330837eb591377df59a11d131c",
    "collarSHA": "ee610dfb615649864e0b42e91c4388f213436b0db6e55d54f6ac641a546f9668",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "2a6f43601d0112046fa9892daa3b1dd3971dc36d3177807a61ee26f3f44818ba",
    "nativeTriangles": 31752
  },
  "northeast": {
    "region": "world:northeast",
    "origin": [
      504,
      504
    ],
    "heightSHA": "dd517c0423a8fb35fa48f53158f26678060e300cfa4c5f26a94f86d46c0a06c5",
    "collarSHA": "a5be0937a4cc0bc9f91868b17739123359eac4960a7e0a1ca544477a3b41aa6c",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "5c42af472ea02082498e87146e65a3f603ecb8a8713079a4ff8c335e9622df11",
    "nativeTriangles": 31752
  }
});
export const PRESENT_MODES=['historical','historical-east','historical-north','historical-northeast','authored-control'];
const names={east:'East range',north:'North valley',northeast:'Northeast upland'},req=(v,m)=>{if(!v)throw Error(m)},cp=x=>structuredClone(x);
const BASIN_DESCRIPTOR={"schema":1,"entry":"fresh-present","worldId":"living:body-one:basin:dt005a","region":"world:basin","localRegionAlias":"region","body":"body:one","epoch":80013,"epochUnit":"historical years, never civic time","source":{"mode":"historical","revision":"final","heightSHA":"f36c47c17a667d2ae383c6981b6b159fca2a4f569919e7c51d4ad74f76e1bc49","collarSHA":"19eb6ec9ddf474f11662e6f1b247de9a47255dcf1cc1360f4180c4081b31caa5","ancestry":"generated","atlasSHA":"dc1ded15e3f30cdf3c1863973a8a4fa96b4c7f3faadb8edac2744c2b4c2f0b7d","anchorSHA":"6928b6af1bd52871c7c22c7793263375c637f017d4d049d3525800b0362ab56a","featureIds":["plate:atlas:seam-ridge:70013"],"historyAuthority":"immutable exact atlas and inherited geological ledger; local present genesis references rather than replaying geology"},"frame":{"size":127,"spacing":4,"origin":[0,0],"bounds":{"minX":-252,"maxX":252,"minZ":-252,"maxZ":252},"datum":"native regional metre datum","physicalSurface":"TS03A/DT004C collared PL heightfield"},"capabilities":{"surface":true,"multiValued":false,"signedPatch":"not admitted; declared DT004R1 patch preserved separately","materialExtraction":false,"materialStrength":false,"crossRegionHydrology":false,"localWater":"existing finite cell-centred proxy; no ocean boundary, no imported water; not qualified coherent free-surface rendering","ecology":"actual shared livingLandscape guild/nutrient owner","civic":"uninhabited; proposals only; no population, construction, labor or inventory"},"material":{"knownReferenceM3":56000,"referenceOwner":"world:basin","referenceSHA":"71bc89dd113b3084a192bf2c9e6a05d05249dfc7e75ed971efa309c8820c292b","ownedExtractableM3":0,"underlying":"unknown; read-only origin provenance, not a second stock owner"},"water":{"initialFiniteM3":0,"seaLevelSentinelM":-13.858988,"policy":"declared new closed finite freshwater experiment, below-all-land sentinel only disables external ocean; does not assert the historical atlas was dry"},"clock":{"daySeconds":600,"startDay":0,"startMinute":0,"horizonDays":12,"weather":"existing seasonal wet-prefix/shoulder forcing; uncalibrated local proxy"}};
const BASIN_DESCRIPTOR_SHA="ae053cbfa177eae541fe5a18da85a632c45e286bf84d02f0c67ee70b6611c9a6";
let atlasPromise=null;async function recoverAtlas(){if(!atlasPromise)atlasPromise=(async()=>{const atlas=connectedAtlas(),desc=atlas.describe();req(atlas.verify()&&await digest(atlas.atlasCanonical())===PRESENT_SOURCE.atlasSHA&&await digest(atlas.anchorCanonical)===PRESENT_SOURCE.anchorSHA,'exact registered atlas identity');return {atlas,desc};})().catch(e=>{atlasPromise=null;throw e;});return atlasPromise;}
export async function recoverPresentSource(mode='historical',{occupiedPatch=false,expectedRevision='final'}={}){
 if(mode==='historical'||mode==='authored-control')return recoverBasin(mode,{occupiedPatch,expectedRevision});
 req(PRESENT_MODES.includes(mode)&&!occupiedPatch&&expectedRevision==='final','unqualified region, revision or occupancy');
 const key=mode.slice('historical-'.length),expected=REGION_SOURCES[key],{atlas,desc}=await recoverAtlas(),p=atlas.compile(key,{revision:'final'}),heights=p.frame.heights.slice(),collarFrame=cp(p.collarFrame),classes=p.material.classes.slice(),heightSHA=await digest(heights),collarSHA=await digest(collarFrame.heights),materialSHA=await digest(classes);
 req(p.spec.owner===expected.region&&p.spec.region===expected.region&&JSON.stringify(p.spec.origin)===JSON.stringify(expected.origin)&&p.spec.size===127&&p.spec.spacing===4,'registered native window ownership');req(p.material.ownedKnownVolumeM3===0&&classes.every(x=>x===0),'adjacent known material not qualified for new stock');
 for(const [k,v] of Object.entries({heightSHA,collarSHA,materialSHA}))req(v===expected[k],'unqualified registered source '+k);
 const witnesses=[];for(let z=-240;z<=240;z+=16)for(let x=-240;x<=240;x+=16)witnesses.push(Math.round(p.mesh.sample(x+.125,z+.125)*1e6));req(await digest(witnesses)===expected.witnessSHA&&p.mesh.report.triangles===expected.nativeTriangles,'exact native contact witness');
 // Same existing descriptor schema/policy as DT005A. Unique world/region and
 // actual source origin; unregistered stock and cross-region exchange denied.
 req(await digest(BASIN_DESCRIPTOR)===BASIN_DESCRIPTOR_SHA,'exact prior living descriptor policy');const base=BASIN_DESCRIPTOR,d={...cp(base),worldId:'living:body-one:'+key+':dt005b',region:p.spec.region,epoch:p.epoch,source:{mode,revision:p.revision,heightSHA,collarSHA,ancestry:'generated',atlasSHA:PRESENT_SOURCE.atlasSHA,anchorSHA:PRESENT_SOURCE.anchorSHA,featureIds:p.windowFeatures.slice(),historyAuthority:'exact registered global analytic prior and shared atlas macro event ledger; local present genesis references immutable source'},frame:{...base.frame,origin:p.spec.origin.slice(),bounds:cp(p.spec.bounds)},material:{knownReferenceM3:null,referenceOwner:null,referenceSHA:null,ownedExtractableM3:0,underlying:'unknown; no recorded material lot or chemistry admitted'},water:{...base.water,seaLevelSentinelM:Math.min(...heights)-1}};
 const descriptorSHA=await digest(d),atlasWindow={...cp(p.spec),owner:null},materialView={schema:1,region:d.region,epoch:d.epoch,classes,legend:p.material.legend,summary:{owner:null,ownedKnownVolumeM3:0,atlasLedgerOwner:null,atlasKnownVolumeM3:null,qualification:'unknown substrate; no known local stock transfer'}};
 return {descriptor:d,descriptorSHA,heights,collarFrame,atlasWindow,atlasDescriptor:cp(desc),materialView,projectionSource:{owner:'fresh-present-living-owner',atlasCanonicalSHA:d.source.atlasSHA,anchorCanonicalSHA:d.source.anchorSHA,heightSHA,collarSHA,materialSHA,epoch:d.epoch,descriptorSHA},qualification:names[key]+' exact registered present; independent fresh environment, no cross-boundary stock or occupation'};
}
