// Qualified DT005B immutable geology packets; no historical ledger rebuild on clients.
export async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(typeof x==='string'?x:JSON.stringify(x)))),v=>v.toString(16).padStart(2,'0')).join('');}
export const SOURCE_IDENTITIES=Object.freeze({
  "historical": {
    "descriptorSHA": "ae053cbfa177eae541fe5a18da85a632c45e286bf84d02f0c67ee70b6611c9a6",
    "heightSHA": "f36c47c17a667d2ae383c6981b6b159fca2a4f569919e7c51d4ad74f76e1bc49",
    "collarSHA": "19eb6ec9ddf474f11662e6f1b247de9a47255dcf1cc1360f4180c4081b31caa5",
    "materialSHA": "71bc89dd113b3084a192bf2c9e6a05d05249dfc7e75ed971efa309c8820c292b",
    "witnessSHA": "aa2de56a4a9187d279fd4d45407e8e31815e7d1e218aea3fef8fb83eaf8c712b",
    "nativeTriangles": 101958
  },
  "historical-east": {
    "descriptorSHA": "78f593976dd941c7ede8462cdd66ba612afb99e1694e3101e87098c6af8a4f3d",
    "heightSHA": "ab5f57ba9356aea2999f1e8d34f5aea8fb501bb1034d9c2453a19798a15bffc1",
    "collarSHA": "e1527b2d42390abb19984f5ede12e89aa6b5e2fff6269af148cffd2429cad5e4",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "d953c2720c67a78ba62660be7aaa67f6b39166be1c771f4de253e6b480bf25e6",
    "nativeTriangles": 31752
  },
  "historical-north": {
    "descriptorSHA": "1126fe4f54a97aefe4ba2913acb9bb9c6656eb587c25bb773416b8ef281d6aa0",
    "heightSHA": "69dcd36a2cfdbd3a54873be40666d00a556f03330837eb591377df59a11d131c",
    "collarSHA": "ee610dfb615649864e0b42e91c4388f213436b0db6e55d54f6ac641a546f9668",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "2a6f43601d0112046fa9892daa3b1dd3971dc36d3177807a61ee26f3f44818ba",
    "nativeTriangles": 31752
  },
  "historical-northeast": {
    "descriptorSHA": "10a4344affa118e7770d1442c691a58a0e33d8a6aa2658fd32b7aa980254a800",
    "heightSHA": "dd517c0423a8fb35fa48f53158f26678060e300cfa4c5f26a94f86d46c0a06c5",
    "collarSHA": "a5be0937a4cc0bc9f91868b17739123359eac4960a7e0a1ca544477a3b41aa6c",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "5c42af472ea02082498e87146e65a3f603ecb8a8713079a4ff8c335e9622df11",
    "nativeTriangles": 31752
  },
  "authored-control": {
    "descriptorSHA": "797ef49b75f7c345ce1a29d70328849608e8c4e56d05ca72cf3b095a7c1e5550",
    "heightSHA": "f36c47c17a667d2ae383c6981b6b159fca2a4f569919e7c51d4ad74f76e1bc49",
    "collarSHA": "19eb6ec9ddf474f11662e6f1b247de9a47255dcf1cc1360f4180c4081b31caa5",
    "materialSHA": "71b48fa423fa69a4af44f2c2d1ff0b41d0f6babec6621162356d33ef3c8949ec",
    "witnessSHA": "aa2de56a4a9187d279fd4d45407e8e31815e7d1e218aea3fef8fb83eaf8c712b",
    "nativeTriangles": 101958
  }
});
export const PACKET_SHA=Object.freeze({
  "historical": "588de09cc018d2954192aa3e4bcacff778bf5ee729e92f400e039746c51e0079",
  "historical-east": "f26d58a4abd21b24dbf0621ca1c1c570e98e2c60b9be189e5c4a12116adacceb",
  "historical-north": "c1d0a13b32073616d444b81a2b34913e9c745fe9451fc0785fb8b8a068f29e97",
  "historical-northeast": "ce08a9dc6ff71ba0808e03d7cba7061762c0617de2ec6fd80794e389e67d2f56",
  "authored-control": "e8e44f1c8de4ad05d694dbaacc45e48f467d8f9f450199883f6a876529db2336"
});
const req=(v,m)=>{if(!v)throw Error(m)};
export async function recoverPresentTransport(mode='historical',{occupiedPatch=false,expectedRevision='final',read=async url=>{const r=await fetch(url,{cache:'force-cache'});if(!r.ok)throw Error('geology packet HTTP '+r.status);return r.json()}}={}){
 const e=SOURCE_IDENTITIES[mode];req(e&&!occupiedPatch&&expectedRevision==='final','unqualified region, revision or occupancy');
 const envelope=await read(new URL('./present-source-dt005b-'+mode+'-v1.json',import.meta.url));
 req(envelope.schema===1&&envelope.mode===mode&&envelope.sha===PACKET_SHA[mode],'geology packet envelope');
 const s=envelope.source,d=s.descriptor;req(await digest(s)===envelope.sha,'geology packet transport integrity');
 req(d.source.mode===mode&&s.descriptorSHA===e.descriptorSHA&&await digest(d)===e.descriptorSHA,'geology packet descriptor identity');
 req(await digest(s.heights)===e.heightSHA&&await digest(s.collarFrame.heights)===e.collarSHA&&await digest(s.materialView.classes)===e.materialSHA,'geology packet physical identity');
 req(s.projectionSource.descriptorSHA===e.descriptorSHA&&s.projectionSource.heightSHA===e.heightSHA&&s.projectionSource.collarSHA===e.collarSHA&&s.projectionSource.materialSHA===e.materialSHA&&d.frame.size===127&&d.frame.spacing===4,'geology packet projection identity');
 return s;
}
