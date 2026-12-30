import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,lstatSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {dirname,resolve,join,relative,isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

export const sha256=b=>createHash('sha256').update(b).digest('hex');
export const gitBlob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(x);
function safe(p){if(typeof p!=='string'||!p||isAbsolute(p)||p.includes('\\')||p.split('/').some(x=>!x||x==='.'||x==='..'||!/^[-.a-zA-Z0-9_]+$/.test(x)))throw Error('unsafe path: '+p);return p;}
function regular(root,p){safe(p);let at=root;const parts=p.split('/');for(let i=0;i<parts.length;i++){at=join(at,parts[i]);const s=lstatSync(at);if(s.isSymbolicLink()||(i===parts.length-1?!s.isFile():!s.isDirectory()))throw Error('not a regular input/output: '+p);}return readFileSync(at);}
function put(root,p,bytes){safe(p);const at=join(root,p);mkdirSync(dirname(at),{recursive:true});writeFileSync(at,bytes,{flag:'wx'});}
export function validateGraph(job){
 if(job.schema!==1||!id(job.id)||!job.inputs||typeof job.inputs!=='object'||Array.isArray(job.inputs)||!Array.isArray(job.steps)||job.steps.length<1||job.steps.length>24)throw Error('invalid job');
 const ins=new Set(Object.keys(job.inputs));if(!ins.size||ins.size>64)throw Error('invalid input count');
 for(const [p,h] of Object.entries(job.inputs)){safe(p);if(!/^[0-9a-f]{40}$/.test(h))throw Error('missing Git blob: '+p);}
 const by=new Map,owner=new Map;
 for(const s of job.steps){
  if(!id(s.id)||by.has(s.id)||!Array.isArray(s.deps)||new Set(s.deps).size!==s.deps.length||!Array.isArray(s.reads)||new Set(s.reads).size!==s.reads.length||!Array.isArray(s.outputs)||!s.outputs.length||s.outputs.length>16||!ins.has(s.script)||!s.reads.includes(s.script)||!Number.isInteger(s.timeoutMs)||s.timeoutMs<100||s.timeoutMs>600000)throw Error('invalid step: '+s.id);
  safe(s.script);by.set(s.id,s);
  for(const p of s.outputs){safe(p);if(ins.has(p)||owner.has(p))throw Error('multiple writers or input overwrite: '+p);owner.set(p,s.id);}
  for(const p of s.reads)safe(p);
 }
 const sorted=[],pending=new Set(by.keys());
 while(pending.size){const ready=[...pending].filter(k=>by.get(k).deps.every(d=>sorted.includes(d)));if(!ready.length)throw Error('cycle or missing dependency');for(const k of ready){sorted.push(k);pending.delete(k);}}
 function ancestors(k){const out=new Set;for(const d of by.get(k).deps){out.add(d);for(const x of ancestors(d))out.add(x);}return out;}
 for(const s of job.steps)for(const p of s.reads)if(!ins.has(p)&&!ancestors(s.id).has(owner.get(p)))throw Error('undeclared producer dependency: '+p);
 return sorted.map(k=>by.get(k));
}
export function eligibleProof(proof,fingerprint){return proof?.status==='passed'&&proof.fingerprint===fingerprint;}
export function classify(expected,observed){if(eligibleProof(observed,expected))return 'qualified';if(observed?.fingerprint!==expected)return 'run';if(observed?.status==='unknown')return 'reconcile';if(observed?.status==='running')return 'wait';return 'run';}
// Checkpoints are trusted receipts from this runner, not arbitrary user assertions.
function openCheckpoint(path,receipt){
 if(!path)return {reason:'none',steps:new Map};
 try{
  const root=resolve(path), prior=JSON.parse(regular(root,'receipt.json'));
  if(prior.schema!==2||prior.job!==receipt.job||prior.runnerSHA256!==receipt.runnerSHA256||JSON.stringify(prior.runtime)!==JSON.stringify(receipt.runtime)||!Array.isArray(prior.steps))throw Error('checkpoint identity mismatch');
  const steps=new Map;
  for(const rec of prior.steps){if(!id(rec.id)||steps.has(rec.id))throw Error('invalid checkpoint stage');steps.set(rec.id,rec);}
  return {root,steps,source:{receiptSHA256:sha256(regular(root,'receipt.json')),commit:prior.commit,workflowRun:prior.workflowRun,workflowJob:prior.workflowJob}};
 }catch(e){return {reason:String(e.message??e),steps:new Map};}
}
function recoverStage(checkpoint,s,fingerprint){
 const rec=checkpoint.steps.get(s.id);
 if(!eligibleProof(rec,fingerprint))return {reason:'no matching passed stage'};
 try{
  if(!rec.outputs||JSON.stringify(Object.keys(rec.outputs).sort())!==JSON.stringify([...s.outputs].sort()))throw Error('output inventory mismatch');
  const bytes=Object.fromEntries(s.outputs.map(p=>{
   const b=regular(checkpoint.root,'artifacts/'+p);
   if(sha256(b)!==rec.outputs[p])throw Error('checkpoint output digest mismatch: '+p);
   return [p,b];
  }));
  return {bytes,source:checkpoint.source};
 }catch(e){return {reason:String(e.message??e)};}
}
export function run(manifestPath,outPath,checkpointPath){
 const original=resolve(manifestPath),root=dirname(original),out=resolve(outPath);
 if(existsSync(out))throw Error('output must be a fresh directory');
 mkdirSync(out,{recursive:true});const work=mkdtempSync(join(tmpdir(),'hypometry-job-'));
 const raw=readFileSync(original);let job;
 const receipt={schema:2,job:null,commit:process.env.GITHUB_SHA??null,workflowRun:process.env.GITHUB_RUN_ID??null,workflowJob:process.env.GITHUB_JOB??null,runtime:{node:process.version,platform:process.platform,arch:process.arch,osImage:process.env.ImageOS??null,osVersion:process.env.ImageVersion??null},manifestSHA256:sha256(raw),runnerSHA256:sha256(readFileSync(new URL(import.meta.url))),started:new Date().toISOString(),status:'failed',steps:[]};
 try{
  job=JSON.parse(raw);receipt.job=job.id;const steps=validateGraph(job);
  for(const [p,expected] of Object.entries(job.inputs)){const bytes=regular(root,p);if(gitBlob(bytes)!==expected)throw Error('input mismatch: '+p);put(work,p,bytes);}
  const checkpoint=openCheckpoint(checkpointPath,receipt);receipt.checkpoint=checkpoint.source??{reason:checkpoint.reason};
  const done=new Map;
  for(const s of steps){
   if(s.deps.some(d=>done.get(d)?.status!=='passed')){const rec={id:s.id,status:'blocked',reason:'dependency did not pass'};receipt.steps.push(rec);done.set(s.id,rec);continue;}
   const reads=Object.fromEntries(s.reads.map(p=>[p,sha256(regular(work,p))]));
   const fingerprint=sha256(JSON.stringify({job:job.id,runner:receipt.runnerSHA256,runtime:receipt.runtime,step:s,reads,dependencies:s.deps.map(d=>({fingerprint:done.get(d).fingerprint,outputs:done.get(d).outputs}))}));
   const rec={id:s.id,status:'failed',fingerprint,reads,outputs:{},started:new Date().toISOString()};receipt.steps.push(rec);done.set(s.id,rec);
   try{
    for(const p of s.outputs)if(existsSync(join(work,p)))throw Error('output already exists: '+p);
    const recovered=recoverStage(checkpoint,s,fingerprint);
    if(recovered.bytes){
     for(const [p,bytes] of Object.entries(recovered.bytes)){put(work,p,bytes);put(out,'artifacts/'+p,bytes);rec.outputs[p]=sha256(bytes);}
     rec.status='passed';rec.execution='reused';rec.reusedFrom=recovered.source;rec.ended=new Date().toISOString();continue;
    }
    rec.execution='executed';rec.cacheMiss=recovered.reason;
    const result=spawnSync(process.execPath,[join(work,s.script)],{cwd:work,env:{PATH:process.env.PATH??'',LANG:'C.UTF-8',TZ:'UTC',HOME:work},encoding:'utf8',timeout:s.timeoutMs,maxBuffer:256*1024,shell:false});
    rec.exitCode=result.status;rec.stdout=(result.stdout??'').slice(0,16000);rec.stderr=(result.stderr??'').slice(0,16000);
    if(result.error||result.status!==0)throw Error(result.error?.message??'nonzero exit');
    for(const [p,h] of Object.entries(reads))if(sha256(regular(work,p))!==h)throw Error('declared read mutated: '+p);
    for(const [p,h] of Object.entries(job.inputs))if(gitBlob(regular(work,p))!==h)throw Error('immutable input mutated: '+p);
    for(const previous of done.values())if(previous!==rec&&previous.status==='passed')for(const [p,h] of Object.entries(previous.outputs))if(sha256(regular(work,p))!==h)throw Error('dependency output mutated: '+p);
    const outputs=Object.fromEntries(s.outputs.map(p=>[p,regular(work,p)]));
    for(const [p,bytes] of Object.entries(outputs)){put(out,'artifacts/'+p,bytes);rec.outputs[p]=sha256(bytes);}
    rec.status='passed';
   }catch(e){rec.error=String(e.message??e);}
   rec.ended=new Date().toISOString();
  }
  if(receipt.steps.every(r=>r.status==='passed')){for(const rec of receipt.steps)for(const [p,h] of Object.entries(rec.outputs))if(sha256(regular(work,p))!==h)throw Error('later operation mutated output: '+p);receipt.status='passed';}
 }catch(e){receipt.error=String(e.message??e);}
 finally{receipt.ended=new Date().toISOString();writeFileSync(join(out,'receipt.json'),JSON.stringify(receipt,null,2)+'\n');rmSync(work,{recursive:true,force:true});}
 console.log(JSON.stringify(receipt));return receipt;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(process.argv.length<4||process.argv.length>5)throw Error('usage: node runner.mjs manifest.json fresh-output-dir [trusted-checkpoint-dir]');const r=run(process.argv[2],process.argv[3],process.argv[4]);if(r.status!=='passed')process.exitCode=1;}
