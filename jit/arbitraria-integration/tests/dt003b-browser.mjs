import {geologicalRegion,CASES} from '../geological-region-input.mjs';
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {readFile} from 'node:fs/promises';import {createServer} from 'node:http';import {createHash} from 'node:crypto';import {chromium} from 'playwright';import {gunzipSync} from 'node:zlib';
const live=process.env.DT003B_LIVE==='1',request=live?JSON.parse(readFileSync('jit/arbitraria-integration/dt003b-live-request.json')):null;let server;
if(!live){server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://local').pathname;assert.ok(!path.includes('..')&&path.startsWith('/jit/'));if(path.endsWith('/'))path+='index.html';res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html');res.end(await readFile('.'+path));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));}
const url=live?'https://bonoj.github.io/jit/arbitraria-integration/geological-region.html?v='+request.commit:'http://127.0.0.1:'+server.address().port+'/jit/arbitraria-integration/geological-region.html',browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:430,height:740},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('DT003B_ERROR '+e.message)});page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico')){errors.push(m.text());console.log('DT003B_ERROR '+m.text().slice(0,1000))}});
if(!live){await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/build/three.module.js')}));await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/**',async r=>{const p=new URL(r.request().url()).pathname.split('/examples/jsm/')[1];assert.ok(p&&!p.includes('..'));await r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/examples/jsm/'+p)});});}
if(!live)await page.route('https://cdn.jsdelivr.net/npm/three-mesh-bvh@0.8.3/build/index.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three-mesh-bvh/build/index.module.js')}));

const observe=()=>page.locator('body').getAttribute('data-geological-projection').then(JSON.parse);
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
try{
 assert.equal((await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
 await page.waitForFunction(()=>document.body.dataset.geologicalProjection,{},{timeout:120000});
 const results=[];
 for(const mode of ['volcano-repeat','volcano-first','volcano-source','impact-large','crosscut','prior','volcano-repeat']){
  const r=await page.evaluate(async mode=>window.geologicalProjection(mode),mode);
  const native=geologicalRegion(mode);
  assert.equal(r.heightSHA,sha(native.frame.heights));assert.equal(r.vertices,127*127);
  assert.ok(r.maximumHeightError<1e-4&&r.groundPreserved&&r.shadow==='off');assert.equal(r.buildings+r.actors+r.sites,0);
  assert.deepEqual(r.featureKinds,native.features.map(f=>f.kind));assert.deepEqual(r.craters.map(c=>[c.id,c.cutM3,c.fillM3,c.netQuanta]),native.features.filter(f=>f.naturalImpact).map(f=>[f.id,f.naturalImpact.cutM3,f.naturalImpact.fillM3,f.naturalImpact.netQuanta]));
  assert.deepEqual(r.volcanism.map(v=>[v.id,v.depositedM3,v.remainingM3,v.heatRemaining,v.revision]),native.sources.map(v=>[v.id,v.depositedQuanta*v.volumePerQuantumM3,v.remainingQuanta*v.volumePerQuantumM3,v.remainingHeatUnits,v.revision]));
  await page.waitForTimeout(120);
  const draws=await page.locator('body').getAttribute('data-scene-submission');assert.ok(draws&&JSON.parse(draws).triangles>0);
  results.push({mode:r.mode,sha:r.heightSHA,maxError:r.maximumHeightError,local:r.local,triangles:JSON.parse(draws).triangles,shadow:r.shadow,craters:r.craters,volcanism:r.volcanism});
 }
 assert.deepEqual(errors,[]);assert.equal(results[0].sha,results.at(-1).sha);
 console.log('DT003B_BROWSER '+JSON.stringify({live,results,viewport:[430,740],errors}));
}finally{await browser.close();if(server)await new Promise(r=>server.close(r));}
