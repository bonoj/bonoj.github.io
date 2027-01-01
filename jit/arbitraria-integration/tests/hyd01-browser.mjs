import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {readFile} from 'node:fs/promises';import {createServer} from 'node:http';import {createHash} from 'node:crypto';import {chromium} from 'playwright';import {PNG} from 'pngjs';
const live=false,request=null;let server;
if(!live){server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://local').pathname;assert.ok(!path.includes('..')&&path.startsWith('/jit/'));if(path.endsWith('/'))path+='index.html';res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html');res.end(await readFile('.'+path));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));}
const url=live?'https://bonoj.github.io/jit/arbitraria-integration/geological-region.html?v='+request.commit:'http://127.0.0.1:'+server.address().port+'/jit/arbitraria-integration/geological-region.html',browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:430,height:740},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('HYD01_ERROR '+e.message)});page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico')){errors.push(m.text());console.log('HYD01_ERROR '+m.text().slice(0,1000))}});
if(!live){await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/build/three.module.js')}));await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/**',async r=>{const p=new URL(r.request().url()).pathname.split('/examples/jsm/')[1];assert.ok(p&&!p.includes('..'));await r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/examples/jsm/'+p)});});}
if(!live)await page.route('https://cdn.jsdelivr.net/npm/three-mesh-bvh@0.8.3/build/index.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three-mesh-bvh/build/index.module.js')}));



const sha=x=>createHash('sha256').update(x).digest('hex'),source=JSON.parse(readFileSync('jit/arbitraria-integration/evidence/TS04A-resolved-water-and-conserved-sediment.json','utf8')).proof.native.proof;
// Intercept only the exact integrated host module for *test-local* diagnostics.
// No shipped code change, no generated replacement scene, no altered source state.
const baseline=await readFile('jit/arbitraria-integration/temporal-host-v23-water.mjs','utf8');
const injection=`
window.__hyd01=async function({pose=null,style='original',inspect=false}={}){
 if(!deepTime||!mesoProjection)throw Error('HYD01 actual host not ready');
 const water=mesoProjection.root.children.filter(m=>m.name.startsWith('meso-water:')),ground=mesoProjection.root.children.filter(m=>m.name.startsWith('meso-ground:'));
 if(pose)setView(pose,{name:'hyd01 fixed pose',duration:0});
 weatherRunning=false;solarPlaying=false;
 waterMat.transparent=style!=='opaque';waterMat.opacity=style==='opaque'?1:.67;waterMat.depthWrite=style==='opaque';waterMat.needsUpdate=true;
 for(const m of water)m.visible=style!=='hidden'&&m.geometry.attributes.position.count>0;
 dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 let result={pose:cameraPose(),camera:{position:cam.position.toArray(),near:cam.near,far:cam.far,projection:cam.type},style,shadow:shadowChoice,oldCoarseWaterDetached:deepCoarseWater.parent===null,oldCoarseGroundDetached:groundMesh.parent===null,waterMaterial:{depthTest:waterMat.depthTest,transparent:waterMat.transparent,opacity:waterMat.opacity,depthWrite:waterMat.depthWrite,polygonOffset:waterMat.polygonOffset},webglDepthBits:renderer.getContext().getParameter(renderer.getContext().DEPTH_BITS),waterChunks:water.length,groundChunks:ground.length};
 if(inspect){
  let n=0,min=Infinity,maxBelow=0,below1mm=0,area=0,gridEdges=0;const buffers=[];
  for(const m of water){const a=m.geometry.attributes.position;buffers.push(a.array);for(let i=0;i<a.count;i+=3){const v=Array.from({length:3},(_,j)=>[a.getX(i+j),a.getY(i+j),a.getZ(i+j)]);const C=v[0].map((x,j)=>(x+v[1][j]+v[2][j])/3);for(const p of [...v,C]){const d=p[1]-elevation(p[0],p[2]);min=Math.min(min,d);maxBelow=Math.max(maxBelow,-d);if(d<-.001)below1mm++;}if(v.some(p=>p[1]!==v[0][1]))throw Error('datum not flat');area+=Math.abs((v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0]))/2;n++;
    for(let j=0;j<3;j++){const p=v[j],q=v[(j+1)%3];if(([0,2]).some(k=>p[k]===q[k]&&Math.abs((p[k]+252)/4-Math.round((p[k]+252)/4))<1e-7))gridEdges++;}
  }}
  const array=new Float32Array(buffers.reduce((s,a)=>s+a.length,0));let offset=0;for(const b of buffers){array.set(b,offset);offset+=b.length;}
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',array)),v=>v.toString(16).padStart(2,'0')).join('');
  result.geometry={triangles:n,minClearanceM:min,maxBelowM:maxBelow,below1mm,areaM2:area,gridEdges,digest};
 }
 return result;
};
`;
await page.route('**/temporal-host-v23-water.mjs*',r=>r.fulfill({contentType:'text/javascript',body:baseline+'\n'+injection}));
function diff(a,b){const A=PNG.sync.read(a),B=PNG.sync.read(b);assert.equal(A.width,B.width);assert.equal(A.height,B.height);let count=0,absolute=0,large=0;for(let i=0;i<A.data.length;i+=4){let d=(Math.abs(A.data[i]-B.data[i])+Math.abs(A.data[i+1]-B.data[i+1])+Math.abs(A.data[i+2]-B.data[i+2]))/3;absolute+=d;if(d>3)count++;if(d>20)large++;}const n=A.width*A.height;return {pixels:n,meanAbsoluteRGB:absolute/n,pixelsAbove3:count,pixelsAbove20:large};}
try{
 assert.equal((await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
 await page.waitForFunction(()=>document.body.dataset.geologicalProjection&&typeof window.__hyd01==='function',{},{timeout:90000});
 const results={};const views={overview:{target:[0,8,0],distance:470,tilt:1.33,angle:.72},craterGrazing:{target:[76,0,64],distance:132,tilt:.56,angle:.72}};
 for(const mode of ['water-rain','water-eroded','water-dry']){
  const p=await page.evaluate(m=>window.geologicalProjection(m),mode);assert.equal(p.heightSHA,source[mode].heightSHA);assert.equal(p.projectionSource.canonicalSHA,source[mode].canonicalSHA);assert.equal(p.projectionSource.waterSHA,source[mode].waterSHA);
  assert.equal(p.shadow,'off');assert.ok(Math.abs(p.meso.resolvedWater.finiteVolume-source[mode].renderedFiniteVolumeM3)<1e-5);
  const viewsProof={};for(const [v,pose] of Object.entries(views)){
   const a=await page.evaluate(x=>window.__hyd01(x),{pose,style:'original',inspect:true});assert.ok(a.oldCoarseWaterDetached&&a.oldCoarseGroundDetached&&a.waterMaterial.depthTest&&!a.waterMaterial.polygonOffset&&a.geometry.below1mm===0&&a.shadow==='off');const canvas=page.locator('#world');
   const orig=await canvas.screenshot({type:'png'}),opaque=await page.evaluate(x=>window.__hyd01(x),{style:'opaque',inspect:true});const op=await canvas.screenshot({type:'png'});
   const hidden=await page.evaluate(x=>window.__hyd01(x),{style:'hidden'});const hi=await canvas.screenshot({type:'png'});
   const restored=await page.evaluate(x=>window.__hyd01(x),{style:'original',inspect:true});const re=await canvas.screenshot({type:'png'});assert.equal(a.geometry.digest,opaque.geometry.digest);assert.equal(a.geometry.digest,restored.geometry.digest);assert.deepEqual(a.pose,opaque.pose);assert.deepEqual(a.camera,opaque.camera);
   const comparison={normalVsOpaque:diff(orig,op),normalVsHidden:diff(orig,hi),opaqueVsHidden:diff(op,hi),restoredVsOriginal:diff(orig,re)};assert.ok(comparison.restoredVsOriginal.meanAbsoluteRGB<.1);
   viewsProof[v]={original:a,opaqueMaterial:opaque.waterMaterial,hiddenMaterial:hidden.waterMaterial,comparison};
   // Internal review only: concise JPEG samples obtained from actual matched frame.
   if(v==='craterGrazing'&&mode!=='water-dry'||v==='overview'&&mode==='water-rain'){
    for(const [kind,buffer] of [['original',orig],['opaque',op],['hidden',hi]]){if(v==='overview'&&kind!=='original')continue;
     const data=await page.evaluate(async base64=>{const im=new Image();im.src='data:image/png;base64,'+base64;await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;cv.getContext('2d').drawImage(im,0,0);return cv.toDataURL('image/jpeg',.50).split(',')[1]},buffer.toString('base64'));
     console.log('HYD01_IMAGE '+mode+' '+v+' '+kind+' '+data);
    }
   }
  }
  results[mode]={heightSHA:p.heightSHA,waterSHA:p.projectionSource.waterSHA,canonicalSHA:p.projectionSource.canonicalSHA,meso:p.meso.resolvedWater,views:viewsProof};
 }
 assert.deepEqual(errors,[]);console.log('HYD01_BROWSER '+JSON.stringify({viewport:[430,740],results,errors,qualification:'actual integrated host, test-only overrides to material visibility/depth-write and fixed camera, source geometry unchanged; screenshot restoration check'}));
}finally{await browser.close();if(server)await new Promise(r=>server.close(r));}
