import { chromium } from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8080/jit/material-lab/?v='+Date.now());
await page.waitForFunction(()=>document.querySelector('#stats')?.textContent.includes('Step'),{timeout:60000});
const versions=await page.locator('#version option').allTextContents(), results=[];
for(const version of versions){
 await page.selectOption('#version',{label:version});
 await page.selectOption('#map',{label:'Surface'});
 await page.waitForTimeout(200);
 await page.screenshot({path:'witness/'+version.replaceAll(' ','-')+'.png'});
 results.push({version,stats:await page.locator('#stats').textContent()});
}
await page.selectOption('#version',{label:'M10 tension'});
const start=Date.now();await page.click('#advance');const advanceMs=Date.now()-start;
await page.locator('#load').evaluate(e=>{e.value='50';e.dispatchEvent(new Event('input',{bubbles:true}))});
const loadStats=await page.locator('#stats').textContent();
await page.click('#reset');const resetStats=await page.locator('#stats').textContent();
await page.selectOption('#version',{label:'M08b coupled'});
await page.click('#advance');await page.screenshot({path:'witness/coupled-weathered.png'});
const result={versions:results,advanceMs,loadStats,resetStats,errors,checks:{allVersions:results.length===12,load:loadStats.includes('Margin'),reset:resetStats.includes('Step 0'),noErrors:errors.length===0}};
fs.writeFileSync('witness/result.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(!Object.values(result.checks).every(Boolean))process.exitCode=1;
}finally{await browser.close()}
