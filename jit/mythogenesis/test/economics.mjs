import {bindUniverse} from "../src/substrate.mjs";
import {economicRegistry} from "../src/relationship-policy.mjs";
import {readFileSync} from "node:fs";
export function economicsAudit(bindUniverse,economicRegistry,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),build=m=>bindUniverse(m,economicRegistry(m)),c=build(manifest),results=[];
 const strict=copy(manifest);strict.economics.maintenancePeriod=4;const sc=build(strict);
 const metrics=w=>{const links=Object.values(w.snapshot.relations).filter(r=>r.type==="conduit"),rewire=w.events.filter(e=>e.rule==="morph.rewire"),paid=w.events.filter(e=>e.rule==="economy.maintain"&&e.decision?.status==="paid"),lapse=w.events.filter(e=>e.rule==="economy.maintain"&&e.decision?.status==="lapsed");return {rewire:rewire.length,paid:paid.length,maintenanceEnergy:paid.reduce((n,e)=>n+e.decision.cost,0),lapse:lapse.length,propagation:w.events.filter(e=>e.rule==="habitat.replicate").length,links:links.length,active:Object.values(w.snapshot.entities).filter(e=>e.type==="habitat"&&e.attrs.active).length,ageSum:links.reduce((n,r)=>n+36-r.since,0)};};
 for(let seed=0;seed<12;seed++){
  const cfg={seed,ticks:36},w=c.generate(cfg),repeat=c.generate(cfg),control=c.generate({...cfg,economic:false}),i={mode:"historical",action:"isolate",tick:2,a:"R1",b:"H1"},branch=c.branch(w,i),controlBranch=c.branch(control,i),stress=sc.generate(cfg);
  assert(c.canon(w)===c.canon(repeat)&&[w,control,branch,controlBranch].every(x=>c.validate(x).ok)&&sc.validate(stress).ok,"replay");
  for(const [x,y] of [[w,branch],[control,controlBranch]]){const prefix=x.events.filter(e=>e.tick<=2);assert(c.canon(prefix)===c.canon(y.events.slice(0,prefix.length)),"prefix");}
  const recover=x=>x.events.find(e=>e.tick>2&&e.rule==="morph.rewire"&&e.args.a==="H1")?.tick??null;
  const a=metrics(w),b=metrics(control),d=metrics(branch),e=metrics(controlBranch),f=metrics(stress);
  assert(a.rewire<b.rewire&&a.paid>0&&f.links===0,"tradeoff");
  assert(recover(branch)===4&&recover(controlBranch)===4,"recovery");
  for(const ev of w.events.filter(e=>e.rule==="morph.rewire"))assert(ev.decision.options.length<=manifest.economics.maxCandidates&&ev.decision.selected.feasible,"bounded visibility");
  for(const ev of w.events.filter(e=>e.rule==="economy.maintain"))assert(ev.decision.status==="paid"?ev.effects.some(x=>x.op==="set"&&x.entity===ev.args.a):ev.effects.some(x=>x.op==="removeRelation"),"maintenance effect");
  assert(c.verifyPacket(w,c.packet(w,{id:"H1",limit:8})).ok,"packet");
  results.push({seed,policy:a,control:b,branch:d,controlBranch:e,strict:f,recover:recover(branch),controlRecover:recover(controlBranch),digest:w.digest,controlDigest:control.digest,branchDigest:branch.digest,controlBranchDigest:controlBranch.digest,strictDigest:stress.digest});
 }
 const invalid=[];for(const [label,mutate] of [["zero maintenance",m=>m.economics.maintenanceCost=0],["zero visibility",m=>m.economics.maxCandidates=0],["unknown stock",m=>m.economics.stock="missing"],["incorrect relation",m=>m.economics.relation="exchange"]]){const m=copy(manifest);mutate(m);let rejected=false;try{build(m)}catch{rejected=true}assert(rejected,label);invalid.push(label);}
 const w=c.generate({seed:3,ticks:36});return {results,invalid,manifestDigest:c.manifestDigest,packet:c.packet(w,{id:"H1",limit:8}),maintenance:w.events.find(e=>e.rule==="economy.maintain"),rewire:w.events.find(e=>e.rule==="morph.rewire")};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("economics.mjs"))console.log(JSON.stringify(economicsAudit(bindUniverse,economicRegistry,JSON.parse(readFileSync(new URL("../domains/enduring-commons.json",import.meta.url),"utf8"))),null,2));
