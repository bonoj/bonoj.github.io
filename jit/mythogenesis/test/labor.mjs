import {bindUniverse} from "../src/substrate.mjs";
import {laborRegistry,laborPacket,verifyLaborPacket} from "../src/labor.mjs";
import {readFileSync} from "node:fs";
export function laborAudit(bindUniverse,laborRegistry,laborPacket,verifyLaborPacket,manifest,seeds=[1100,1101,1102,1103]){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),results=[];let checks=0,packets=0;
 for(const mode of ["private","shared","specialized"]){const m=copy(manifest);m.labor.mode=mode;const v=m.inquiry,L=m.labor,c=bindUniverse(m,laborRegistry(m));for(const seed of seeds){
 const cfg={seed,ticks:36},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"}),shift=c.branch(cut,{mode:"historical",action:"scarcity",tick:12,rate:v.shiftRate});
 assert([w,cut,shift].every(x=>c.validate(x).ok)&&c.canon(w)===c.canon(c.generate(cfg)),"repeat/replay");
 const prefix=cut.events.filter(e=>e.tick<=12);assert(c.canon(prefix)===c.canon(shift.events.slice(0,prefix.length)),"matched prefix");
 const metric=b=>{let generated=0,spent=0,investigated=0,mistaken=0,connected=0,propagation=0,delivered=0,requests=0,responses=0,cached=0,expired=0,requestCost=0,responseCost=0,serviceAcquisitionCost=0,recipientUses=0,recipientSuccess=0,unserved=0;const budgets={},labor={},open={},accounts={},services={},actionKeys=new Set(),serviceKeys=new Set(),usedReports=new Set();
 const total=s=>Object.values(s.entities).reduce((n,e)=>n+e.attrs.energy,0);
 for(const e of b.events){const d=e.decision;
 if(e.rule.endsWith(".energize")){const x=e.effects.find(x=>x.op==="set"&&x.key==="energy"),r=e.reads.find(y=>y.key==="attr:"+x.entity+":energy");generated+=x.value-r.value;}
 else if(e.rule.endsWith(".replicate")){spent++;if(e.rule==="habitat.replicate")propagation++;}else if(e.rule==="morph.spawn")spent+=m.morphogenesis.birthCost;else if(e.rule==="economy.maintain")spent+=d.cost;
 if(e.rule==="habitat.deliver")delivered++;
 if(["inquiry.sample","know.decide","inquiry.abstain","labor.request"].includes(e.rule)){const k=d.actor+":"+e.tick;assert(!actionKeys.has(k)&&d.options.every(x=>x.accounts.every(id=>id.endsWith(":"+d.actor))),"exclusive actor-local decision");actionKeys.add(k);
 if(e.rule==="inquiry.sample"){investigated++;spent+=d.cost;budgets[d.actor]=(budgets[d.actor]??0)+d.cost;assert(mode!=="specialized"||Number(d.actor.slice(1))%2===0,"private role");}
 if(e.rule==="labor.request"){requests++;requestCost+=d.cost;spent+=d.cost;labor[d.actor]=(labor[d.actor]??0)+d.cost;const q=e.effects.find(x=>x.op==="request").value;assert(mode!=="private"&&q.requester===d.actor&&q.target===d.actionPlan.selected.target&&d.actionPlan.selected.action==="investigate"&&q.investigator===d.peer&&q.expires===e.tick+L.requestTTL&&!Object.values(open).some(x=>x.requester===q.requester&&x.status==="open"),"request intent");assert(mode!=="specialized"||Number(q.requester.slice(1))%2===1&&Number(q.investigator.slice(1))%2===0,"role channel");assert(e.reads.some(x=>x.key.startsWith("rel:exchange:")&&x.value),"local channel");open[q.id]=q;}
 if(e.rule==="inquiry.abstain"&&d.outcome==="no-service")unserved++;
 if(e.rule==="know.decide"){if(d.outcome==="connected"){connected++;spent+=d.cost;}else mistaken++;const option=d.options.find(o=>o.supplier===d.selected);const used=option?.accounts.filter(id=>services[id]);if(used?.length){recipientUses++;recipientSuccess+=Number(d.outcome==="connected");used.forEach(id=>usedReports.add(id));}}
 checks++;}
 if(e.rule==="labor.respond"){const q=open[d.request],key=d.actor+":"+e.tick;assert(q?.status==="open"&&q.investigator===d.actor&&q.requester===d.recipient&&q.target===d.target&&e.tick>q.tick&&e.tick<=q.expires&&!serviceKeys.has(key),"service lifecycle");serviceKeys.add(key);
 const source=d.cached?accounts[d.sourceAccount]:e.effects.find(x=>x.op==="account"&&x.id===d.sourceAccount)?.value,report=e.effects.find(x=>x.op==="account"&&x.id===e.id+":"+d.recipient)?.value;
 assert(source&&source.holder===d.actor&&source.path.length===1&&source.kind==="verification"&&report&&report.root===source.root&&report.observed===source.observed&&report.status===source.status&&report.source===d.actor&&report.path.join(",")===source.path.concat(d.recipient).join(",")&&d.root===source.root&&e.tick-source.observed<=v.verificationTTL,"root and age preserved");
 assert(d.cost===L.responseCost+(d.cached?0:v.cost)&&e.reads.some(x=>x.key.startsWith("rel:exchange:")&&x.value),"cost and channel");
 const supplierReads=e.reads.filter(x=>/^attr:R\d+:energy$/.test(x.key));assert(d.cached?supplierReads.length===0:supplierReads.length===1&&supplierReads[0].key==="attr:"+d.target+":energy"&&source.status===(supplierReads[0].value>=m.morphogenesis.rewireCost?"known":"unavailable"),"no hidden observation");
 responses++;cached+=Number(d.cached);responseCost+=L.responseCost;serviceAcquisitionCost+=d.cached?0:v.cost;spent+=d.cost;labor[d.actor]=(labor[d.actor]??0)+d.cost;if(!d.cached)budgets[d.actor]=(budgets[d.actor]??0)+v.cost;open[q.id]=e.effects.find(x=>x.op==="request").value;services[e.id+":"+d.recipient]=d;checks++;}
 if(e.rule==="labor.expire"){const q=e.effects.find(x=>x.op==="request").value;assert(open[q.id].status==="open"&&e.tick>q.expires,"expiry");open[q.id]=q;expired++;checks++;}
 for(const x of e.effects)if(x.op==="account")accounts[x.id]=x.value;
 }
 assert(total(b.genesis)+generated-spent===total(b.snapshot),"energy conservation");assert(c.canon(budgets)===c.canon(b.snapshot.inquiryBudgets)&&Object.values(budgets).every(x=>x<=v.budget),"shared acquisition budget");assert(c.canon(labor)===c.canon(b.snapshot.laborSpent)&&c.canon(open)===c.canon(b.snapshot.requests),"labor ledger");
 return {links:Object.values(b.snapshot.relations).filter(x=>x.type==="conduit").length,investigated,mistaken,connected,propagation,delivered,requests,responses,cached,expired,pending:requests-responses-expired,requestCost,responseCost,serviceAcquisitionCost,recipientUses,recipientSuccess,distinctReportsUsed:usedReports.size,unserved,spent,retained:total(b.snapshot)};};
 for(const a of Object.values(shift.snapshot.entities).filter(x=>x.type==="habitat")){const p=laborPacket(shift,a.id,m.trust.prior);assert(verifyLaborPacket(shift,p,m.trust.prior).ok&&p.requests.every(x=>x.requester===a.id||x.investigator===a.id)&&p.services.every(x=>x.actor===a.id||x.recipient===a.id),"actor packet");const bad=copy(p);bad.services.push({actor:"foreign",recipient:"foreign"});assert(!verifyLaborPacket(shift,bad,m.trust.prior).ok,"injection");packets++;}
 results.push({seed,mode,genesis:c.hash(w.genesis),base:metric(w),cut:metric(cut),shift:metric(shift),digest:w.digest,cutDigest:cut.digest,shiftDigest:shift.digest});
 }}
 for(const x of results)assert(results.filter(y=>y.seed===x.seed).every(y=>y.genesis===x.genesis),"matched genesis");
 return {results,checks,packets};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("labor.mjs"))console.log(JSON.stringify(laborAudit(bindUniverse,laborRegistry,laborPacket,verifyLaborPacket,JSON.parse(readFileSync(new URL("../domains/labor-commons.json",import.meta.url),"utf8"))),null,2));
