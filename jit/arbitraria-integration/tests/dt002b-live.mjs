import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const q=JSON.parse(readFileSync('jit/arbitraria-integration/dt002b-live-request.json','utf8'));
const start=Date.now(),hash=v=>createHash('sha1').update(v).digest('hex');
let attempt=0;
while(true){
 attempt++;try{
  for(const entry of q.files){const r=await fetch('https://bonoj.github.io/'+entry.path+'?v='+q.commit,{cache:'no-store'});assert.equal(r.status,200);const b=Buffer.from(await r.arrayBuffer());assert.equal(hash(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])),entry.sha);}
  break;
 }catch(e){if(Date.now()-start>480000)throw e;await new Promise(r=>setTimeout(r,10000));}
}
console.log('DT002B_LIVE_BYTES '+JSON.stringify({commit:q.commit,files:q.files.length,attempt}));process.env.DT002B_LIVE='1';await import('./dt002b-browser.mjs');
