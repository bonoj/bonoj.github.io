import assert from 'node:assert/strict';import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:430,height:740},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico'))errors.push(m.text())});
try{
 const url='https://bonoj.github.io/jit/arbitraria-integration/settlement-soilwork.html?v=6e5e06124a446c9f9ccd2422c1cffd0255509808';
 assert.equal((await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})).status(),200);
 await page.waitForFunction(()=>JSON.parse(document.body.dataset.temporalState||'{}').playing===true,null,{timeout:120000});
 await page.click('#tm-play');const state=JSON.parse(await page.locator('body').getAttribute('data-temporal-state'));
 assert.equal(state.calendar.day,87);assert.equal(state.halted,null);assert.deepEqual(errors,[]);
 console.log('DT002B_WARM '+JSON.stringify({day:state.calendar.day,time:state.time,errors,unchangedEntry:true}));
}finally{await browser.close();}
