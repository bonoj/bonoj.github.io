import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {declareSaw,equipSaw,feedSaw,runSaw,stopSaw,serviceSaw,verifySaw,sawBlueprint,SAW_LOAN,OUTPUT_RACK,SAW_POLICY} from '../compact-saw.mjs';
import {scanSawWorkface,sawOperator,revalidateSaw} from '../saw-workface.mjs';
import {constructionCommand,verifyConstruction,installedQuantity} from '../capsule/metabolism/construction.mjs';
import {gearContactReceipt,evaluateCoordinates} from '../../arbitraria-machinery/portable/v1/arbitraria-machinery/mechanism.mjs';
const bp=sawBlueprint(),ctx={bp,center:[0,0,0],cell:0,facility:{id:'declared:workshop'},c:{safe:()=>true,elevation:()=>0,depth:()=>0},near:{build:[],obs:[],road:[]}},scan=scanSawWorkface(ctx);assert.ok(scan.eligible>0);
const cp=x=>JSON.parse(JSON.stringify(x)),sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex'),actor='declared:operator-slot',binding={site:'declared:site',workshop:{id:'declared:workshop',workface:0}},face=()=>({cell:0,x:scan.best.rack.x,z:scan.best.rack.z,y:scan.best.rackY,depth:0,worldTick:0,datum:'independent declared rack platform'});let serial=0;
function test(){
 let s={interval:55,used:0,lots:[{id:'declared:raw',sourceCell:0,quantity:40}],holdings:{[binding.workshop.id]:{'declared:raw':40}},products:[{id:'declared:rack:timber',kind:'timber',quantity:9,parent:'declared:finite-timber',sourceCell:0,processId:'declared:prior',custody:binding.workshop.id}],construction:{orders:[]}},n=0,trace=[],neg=[];
 const work=(s,v)=>{if(!(Number.isSafeInteger(v)&&v>0&&s.used+v<=4))throw Error('crew exhausted');s.used+=v;},host={admit:()=>scan.best,revalidate:p=>revalidateSaw(ctx,p),operator:(p,cmd,kind,live)=>sawOperator(ctx,p,cmd.actor,{id:cmd.id,at:s.machine?.time??0},kind,cmd.angle??s.machine?.angle??0)};
 const ledger={binding,amount:(s,id)=>s.holdings[id]['declared:raw']??0,debit:(s,id,n)=>{assert.ok(s.holdings[id]['declared:raw']>=n);s.holdings[id]['declared:raw']-=n;return [{lot:'declared:raw',quantity:n}]},recipe:{}};
 function apply(fn,input){const next=cp(s),cmd={id:'declared:cmd:'+ ++n,actor,...input},e=fn(next,cmd);s=next;trace.push({kind:cmd.kind,detail:e,interval:s.interval});assert.ok(verifySaw(s));return e}
 function reject(fn,input,re){const before=sha(s);assert.throws(()=>apply(fn,input),re);assert.equal(sha(s),before);neg.push(re.source)}
 function advance(){s.interval++;s.used=0}
 apply((s,c)=>declareSaw(s,c),{kind:'declare',loan:SAW_LOAN.id});
 apply((s,c)=>equipSaw(s,c,host,work),{kind:'equip'});
 reject((s,c)=>runSaw(s,c,host,work,ledger),{kind:'run',grantJ:20,jam:false},/paid output rack required/);
 const rack=(s,c)=>constructionCommand(s,c,binding,face,work);
 advance();apply(rack,{kind:'reserve-components',order:'rack:iv5:saw',material:'timber',spec:OUTPUT_RACK});
 advance();apply(rack,{kind:'install-components',order:'rack:iv5:saw',phase:'supports'});advance();apply(rack,{kind:'install-components',order:'rack:iv5:saw',phase:'deck'});assert.ok(verifyConstruction(s,binding));assert.equal(installedQuantity(s),9);
 advance();apply((s,c)=>feedSaw(s,c,host,work,ledger),{kind:'feed'});advance();let z=apply((s,c)=>runSaw(s,c,host,work,ledger),{kind:'run',grantJ:0,jam:false});assert.equal(z.power.workJ,0);assert.equal(z.completed,false);
 advance();z=apply((s,c)=>runSaw(s,c,host,work,ledger),{kind:'run',grantJ:20,jam:true});assert.equal(z.power.workJ,0);
 for(let k=0;k<35&&s.machine.processed<40;k++){advance();if(s.machine.condition.failed){apply((s,c)=>stopSaw(s,c,host,work),{kind:'stop'});advance();apply((s,c)=>serviceSaw(s,c,host,work),{kind:'service'});}else if(!s.machine.active)apply((s,c)=>feedSaw(s,c,host,work,ledger),{kind:'feed'});else apply((s,c)=>runSaw(s,c,host,work,ledger),{kind:'run',grantJ:20,jam:false});}
 assert.equal(s.machine.processed,40);assert.equal(s.machine.batches,10);assert.equal(s.holdings[binding.workshop.id]['declared:raw'],0);assert.equal(s.products.filter(x=>x.kind==='timber').reduce((a,b)=>a+b.quantity,0)-installedQuantity(s),30);assert.equal(s.products.filter(x=>x.kind==='residue').reduce((a,b)=>a+b.quantity,0),10);assert.ok(s.machine.condition.failures.length>0&&s.machine.condition.repairs.some(r=>r.accepted));assert.ok(Math.abs(s.machine.energy.grantedJ-s.machine.energy.workJ-s.machine.energy.lossJ-s.machine.energy.unusedJ)<1e-7);
 return {status:'passed',authority:'independently declared dry mobile support and finite raw/rack precursor lots, not actual A007',scan:{tested:scan.tested,eligible:scan.eligible,best:scan.best},energy:s.machine.energy,processed:s.machine.processed,condition:s.machine.condition,trace,negative:neg,rack:s.construction.orders[0],final:sha(s)};
}
const one=test(),two=test();assert.deepEqual(one,two);let gearChecks=0;for(let i=0;i<=32;i++){const observation=evaluateCoordinates(bp.assembly,{time:0,drives:{driver:{angle:i*Math.PI/16,omega:1,on:true}}});assert.ok(observation.checks.every(r=>r.angleError<1e-8&&r.velocityError<1e-8));assert.ok(gearContactReceipt(bp.assembly,observation).every(r=>r.crossings===0));gearChecks++;}
console.log('IV005_CONTROL '+JSON.stringify({status:'passed',energy:one.energy,processed:one.processed,failures:one.condition.failures,repairs:one.condition.repairs.length,negative:one.negative,gearChecks,eligible:one.scan.eligible,deterministic:true}));