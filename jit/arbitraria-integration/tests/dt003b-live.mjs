import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const q=JSON.parse(readFileSync('jit/arbitraria-integration/dt003b-live-request.json','utf8'));
const start=Date.now(),hash=v=>createHash('sha1').update(v).digest('hex');
let attempt=0;
while(true){
 attempt++;try{
  for(const entry of q.files){const r=await fetch('https://bonoj.github.io/'+entry.path+'?v='+q.commit,{cache:'no-store'});assert.equal(r.status,200);const b=Buffer.from(await r.arrayBuffer());assert.equal(hash(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])),entry.sha);}
  break;
 }catch(e){if(Date.now()-start>480000)throw e;await new Promise(r=>setTimeout(r,10000));}
}
console.log('DT003B_LIVE_BYTES '+JSON.stringify({commit:q.commit,files:q.files.length,attempt}));process.env.DT003B_LIVE='1';await import('./dt003b-browser.mjs');

const {chromium}=await import('playwright');const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:430,height:740},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico'))errors.push(m.text())});
try{assert.equal((await page.goto('https://bonoj.github.io/jit/arbitraria-integration/settlement-soilwork.html?v='+q.commit,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);await page.waitForFunction(()=>JSON.parse(document.body.dataset.temporalState||'{}').playing===true,null,{timeout:120000});await page.click('#tm-play');const state=JSON.parse(await page.locator('body').getAttribute('data-temporal-state'));assert.equal(state.calendar.day,87);assert.equal(state.halted,null);assert.deepEqual(errors,[]);console.log('DT003B_WARM '+JSON.stringify({day:state.calendar.day,time:state.time,errors}));}finally{await browser.close();}
