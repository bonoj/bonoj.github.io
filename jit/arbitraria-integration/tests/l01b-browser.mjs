import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {readFile} from 'node:fs/promises';import {createServer} from 'node:http';import {createHash} from 'node:crypto';import {chromium} from 'playwright';
const live=process.env.L01B_LIVE==='1',request=live?JSON.parse(readFileSync('jit/arbitraria-integration/l01b-live-request.json')):null;let server;
if(!live){server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://local').pathname;assert.ok(!path.includes('..')&&path.startsWith('/jit/'));if(path.endsWith('/'))path+='index.html';res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html');res.end(await readFile('.'+path));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));}
const url=live?'https://bonoj.github.io/jit/arbitraria-integration/temporal-v2.html?v='+request.commit:'http://127.0.0.1:'+server.address().port+'/jit/arbitraria-integration/temporal-v2.html',browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:430,height:740},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('L01B_ERROR '+e.message)});page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico')){errors.push(m.text());console.log('L01B_ERROR '+m.text().slice(0,1000))}});
if(!live){await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',async r=>r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/build/three.module.js')}));await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/**',async r=>{const p=new URL(r.request().url()).pathname.split('/examples/jsm/')[1];assert.ok(p&&!p.includes('..'));await r.fulfill({contentType:'text/javascript',body:await readFile('node_modules/three/examples/jsm/'+p)});});}
const state=()=>page.locator('body').getAttribute('data-temporal-state').then(JSON.parse),wait=async(p,x)=>{try{return await page.waitForFunction(p,x,{timeout:90000});}catch(e){console.log('L01B_WAIT_DIAG '+JSON.stringify({expected:x,state:await state().catch(()=>null),errors}));throw e;}},photo=async tag=>{await page.waitForTimeout(700);console.log('L01B_INSPECT_'+tag+' '+(await page.locator('canvas').screenshot({type:'jpeg',quality:78})).toString('base64'));};

import {createDailyOwner} from '../daily-owner.mjs';import {createTemporalWorld} from '../temporal-world-v2.mjs';
const anchor=JSON.parse(readFileSync('jit/arbitraria-integration/l01-anchor.json')),recipe=JSON.parse(readFileSync('jit/arbitraria-integration/l01b-owner-anchor.json'));
recipe.initialHeights=JSON.parse(readFileSync('jit/arbitraria-integration/l01b-owner-terrain.json'));
const carrier=s=>s.actors.find(a=>a.id===anchor.availableSlots[1]),distance=(a,b)=>Math.hypot(...a.root.map((x,i)=>x-b.root[i]));
try{
 assert.equal((await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);await wait(()=>document.body.dataset.temporalState||document.body.dataset.temporalError);assert.equal(await page.locator('body').getAttribute('data-temporal-error'),null);
 let a=await state();assert.equal(a.world.count,271);assert.equal(a.world.vegetation.plantCount,3401);assert.equal(a.environment.locality.fullBuilds,0);assert.ok(a.preparedDay>=79);
 await photo('START');
 // Advance briskly to before the first midnight, then observe the actual carrier at 1x.
 await page.selectOption('#tm-rate','16');await wait(()=>JSON.parse(document.body.dataset.temporalState).seconds>=165);await page.selectOption('#tm-rate','1');
 await wait(()=>JSON.parse(document.body.dataset.temporalState).seconds>=191);let samples=[];
 while(samples.length<300){const b=await state();if(!samples.length||b.time!==samples.at(-1).time)samples.push(b);if(b.seconds>208)break;await page.waitForTimeout(90);}
 assert.ok(samples.some(x=>x.calendar.day===78)&&samples.some(x=>x.calendar.day===79),'actual renderer midnight samples');
 let max=0,changes=0;
 for(let i=1;i<samples.length;i++){const q=samples[i-1],b=samples[i],dt=(b.time-q.time)/120;if(dt<=0)continue;const speed=distance(carrier(q),carrier(b))/dt;max=Math.max(max,speed);assert.ok(speed<=1.6,'carrier continuity '+speed);if(q.calendar.day!==b.calendar.day){changes++;assert.equal(q.environment.locality.fullBuilds,0);assert.equal(b.environment.locality.fullBuilds,0);assert.ok(b.environment.locality.groundGeometryPreserved&&b.environment.locality.waterGeometryPreserved);assert.equal(b.environment.plantVisibilityChanged,0);assert.equal(q.actors.length,b.actors.length);assert.equal(carrier(q).id,carrier(b).id);}}
 assert.equal(changes,1);await photo('MIDNIGHT');
 await page.selectOption('#tm-rate','32');await wait(()=>JSON.parse(document.body.dataset.temporalState).calendar.day>=81);await page.click('#tm-play');const final=await state();assert.equal(final.calendar.day,81);assert.equal(final.daily.history.length,3);assert.equal(final.counts.harvested,80);assert.equal(final.processed,40);assert.ok(final.environment.locality.groundGeometryPreserved);assert.equal(final.environment.locality.fullBuilds,0);assert.equal(final.environment.plantVisibilityChanged,0);
 const held=await state();await page.waitForTimeout(1500);assert.equal((await state()).time,held.time);assert.equal((await state()).angle,held.angle);
 // Exact browser/native checkpoint at actual paused T, not a visual time sample.
 const checkpoint=await page.evaluate(()=>window.temporalSnapshot()),o=await createDailyOwner(recipe,anchor),native=createTemporalWorld(anchor);
 for(let i=0;i<3;i++)native.provideDay(await o.advance());while(native.inspect().now<checkpoint.now)native.advanceTo(checkpoint.now,128);
 const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');assert.equal(hash(checkpoint),hash(native.checkpoint()));
 await page.click('#tm-region');await photo('REGION');await page.click('#tm-site');await photo('DAY81');
 assert.deepEqual(errors,[]);console.log('L01B_BROWSER '+JSON.stringify({exactSHA:hash(checkpoint),target:checkpoint.now,day:final.calendar.day,counts:final.counts,maxCarrierSpeed:max,samples:samples.length,changes,environment:final.environment,daily:final.daily,actors:final.actors.map(a=>({id:a.id,phase:a.phase,root:a.root})),errors}));
}finally{await browser.close();if(server)await new Promise(r=>server.close(r));}
