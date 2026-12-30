import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const q=JSON.parse(readFileSync('advancement/execution/delivery-request.json','utf8')),i=q.intent;
assert.equal(q.schema,1);assert.equal(i.repository,'bonoj/bonoj.github.io');assert.equal(i.branch,'master');assert.match(i.candidateCommit,/^[a-f0-9]{40}$/);
const base='https://bonoj.github.io/jit/arbitraria/',sha256=b=>createHash('sha256').update(b).digest('hex'),blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const names=Object.keys(i.files).map(p=>{assert.match(p,/^jit\/arbitraria\/[a-z0-9-]+\.(mjs|html|json)$/);return p.split('/').at(-1);});
const fetchExact=async(name,attempt,query)=>{const url=base+name+'?'+(query??('verify='+i.candidateCommit))+'&attempt='+attempt;const r=await fetch(url,{cache:'no-store',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(name+' HTTP '+r.status);const b=Buffer.from(await r.arrayBuffer());return {b,status:r.status,url:r.url};};
for(let attempt=1;attempt<=30;attempt++){
 try{
  const build=JSON.parse((await fetchExact('build.json',attempt)).b);assert.equal(build.sha,i.candidateCommit,'public build not exact');
  const files=Object.fromEntries(await Promise.all(names.map(async n=>{const {b,status,url}=await fetchExact(n,attempt);const h=sha256(b),g=blob(b);assert.equal(g,i.files['jit/arbitraria/'+n],n+' blob mismatch');if(q.sha256[n])assert.equal(h,q.sha256[n]);if(q.releases[n])assert.deepEqual(JSON.parse(b),q.releases[n]);return [n,{status,url,sha256:h,gitBlob:g,bytes:b.length}];})));
  for(const n of q.moduleQueries){const [name,query]=n.split('?');const {b}=await fetchExact(name,attempt,query);assert.equal(sha256(b),q.sha256[name]);}
  console.log('ARCHITECTURE_LIVE '+JSON.stringify({status:'passed',sourceCommit:process.env.GITHUB_SHA,workflowRun:process.env.GITHUB_RUN_ID,relayCommit:i.candidateCommit,build,files,queries:q.moduleQueries,attempt,verifiedAt:new Date().toISOString()}));process.exit(0);
 }catch(e){console.log('ARCHITECTURE_LIVE_AWAIT '+JSON.stringify({attempt,reason:String(e.message??e).slice(0,500)}));if(attempt===30)throw e;await new Promise(r=>setTimeout(r,15000));}
}
