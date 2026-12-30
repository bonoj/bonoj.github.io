import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
// Local Git adapter: atomic branch CAS; no working-tree mutation. Push is explicit.
export function gitStore({cwd=process.cwd(),ref='refs/heads/main'}={}){
 const git=(args,input,env={})=>execFileSync('git',args,{cwd,input,encoding:'utf8',env:{...process.env,...env}}).trim();
 const read=(path,head=git(['rev-parse',ref]))=>git(['show',head+':'+path]);
 function commit(files,message){const base=git(['rev-parse',ref]),dir=mkdtempSync(join(tmpdir(),'arb-index-')),env={GIT_INDEX_FILE:join(dir,'index')};try{git(['read-tree',base],undefined,env);const blobs={};for(const [path,content] of Object.entries(files)){if(path.startsWith('/')||path.split('/').includes('..'))throw Error('unsafe path');const sha=git(['hash-object','-w','--stdin'],content);blobs[path]=sha;git(['update-index','--add','--cacheinfo','100644,'+sha+','+path],undefined,env)}const tree=git(['write-tree'],undefined,env),head=git(['commit-tree',tree,'-p',base,'-m',message]);git(['update-ref',ref,head,base]);if(git(['rev-parse',ref])!==head)throw Error('head diverged');for(const [path,sha] of Object.entries(blobs))if(git(['rev-parse',head+':'+path])!==sha)throw Error('blob mismatch');return {base,head,blobs}}finally{rmSync(dir,{recursive:true,force:true})}}
 const path=a=>'advancement/attempts/'+a.id+'.json';
 return {read,commit,async stage(a,source){commit({...source,[path(a)]:JSON.stringify(a,null,2)},'Stage '+a.id)},async record(a){const prior=JSON.parse(read(path(a)));if(prior.status!=='staged'||prior.task!==a.task||prior.revision!==a.revision)throw Error('attempt mismatch');commit({[path(a)]:JSON.stringify(a,null,2)},'Record '+a.id)}};
}
