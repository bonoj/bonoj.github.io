import {createGeologicalMeso} from '../meso-surface-v1.mjs';
import {geologicalRegion,CASES} from '../geological-region-input.mjs';
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {readFile} from 'node:fs/promises';import {createServer} from 'node:http';import {createHash} from 'node:crypto';import {chromium} from 'playwright';import {gunzipSync} from 'node:zlib';
const live=process.env.TS04A_LIVE==='1',request=live?JSON.parse(readFileSync('jit/arbitraria-integration/ts04a-live-request.json')):null;let server;
if(!live){server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://local').pathname;assert.ok(!path.includes('..')&&path.startsWith('/jit/'));if(path.endsWith('/'))path+='index.html';res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html');res.end(await readFile('.'+path));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));}
const url=live?'https://bonoj.github.io/jit/arbitraria-integration/geological-region.html?v='+request.commit:'http://127.0.0.1:'+server.address().port+'/jit/arbitraria-integration/geological-region.html',browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:430,height:740},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('TS04A_ERROR '+e.message)});page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico')){errors.push(m.text());console.log('TS04A_ERROR '+m.text().slice(0,1000))}});
if(!live){await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/build/three.module.js')}));await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/**',async r=>{const p=new URL(r.request().url()).pathname.split('/examples/jsm/')[1];assert.ok(p&&!p.includes('..'));await r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/examples/jsm/'+p)});});}
if(!live)await page.route('https://cdn.jsdelivr.net/npm/three-mesh-bvh@0.8.3/build/index.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three-mesh-bvh/build/index.module.js')}));


const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
try{
 assert.equal((await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
 await Promise.race([page.waitForFunction(()=>document.body.dataset.geologicalProjection,{},{timeout:90000}),new Promise((_,reject)=>{if(errors.length)reject(new Error(errors.join('; ')));else page.once('pageerror',reject);})]);
 const results=[];let previous=null;
 for(const mode of ['water-rain','water-eroded','water-dry','impact-large','water-rain']){
  const r=await page.evaluate(async mode=>window.geologicalProjection(mode),mode);
  const native=geologicalRegion(mode),m=createGeologicalMeso(native,previous),w=[];
  for(let z=-240;z<=240;z+=16)for(let x=-240;x<=240;x+=16)w.push(Math.round(m.sample(x+.125,z+.125)*1e6));
  assert.equal(r.heightSHA,sha(native.frame.heights));assert.equal(r.mesoSHA,sha(w));
  assert.ok(r.maximumHeightError<1e-4&&r.groundPreserved&&r.shadow==='off');assert.equal(r.buildings+r.actors+r.sites,0);
  assert.equal(r.meso.refinedCells,m.report.refinedCells);assert.equal(r.meso.triangles,m.report.triangles);assert.equal(r.meso.actualTriangles,m.report.triangles);
  assert.ok(r.meso.maxCellVolumeResidualM3<1e-7);
  if(native.resolvedWater){const w=r.meso.resolvedWater,nw=native.resolvedWater;assert.ok(w);assert.ok(Math.abs(w.finiteVolume-nw.storage)<1e-5&&Math.abs(w.area-nw.wetArea.reduce((a,b)=>a+b,0))<1e-5&&w.maxDatumError<1e-4);assert.ok(Math.abs(r.waterResidual)<1e-5);assert.deepEqual(r.hydrology.water,native.landscape.water);assert.equal(r.hydrology.grossMovedM3,native.landscape.grossMovedM3);assert.equal(r.projectionSource.canonicalSHA,createHash('sha256').update(native.geology.canonical()).digest('hex'));assert.equal(r.projectionSource.waterSHA,sha(native.resolvedWater));}else assert.equal(r.meso.resolvedWater,null);
  await page.waitForTimeout(120);const draw=await page.locator('body').getAttribute('data-scene-submission');assert.ok(draw&&JSON.parse(draw).triangles>0);
  results.push({mode:r.mode,sha:r.heightSHA,mesoSHA:r.mesoSHA,meshError:r.maximumHeightError,meso:r.meso,draw:JSON.parse(draw).triangles,shadow:r.shadow,hydrology:r.hydrology?.water??null,sediment:r.hydrology?.grossMovedM3??0,worker:r.projectionSource??null});previous=m;
 }
 assert.deepEqual(errors,[]);assert.equal(results[0].mesoSHA,results.at(-1).mesoSHA);
 console.log('TS04A_BROWSER '+JSON.stringify({live,results,viewport:[430,740],errors}));
}finally{await browser.close();if(server)await new Promise(r=>server.close(r));}
