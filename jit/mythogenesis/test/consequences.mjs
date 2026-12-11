import {bindUniverse} from "../src/substrate.mjs";
import {consequencesRegistry,actorPacket,verifyActorPacket} from "../src/consequences.mjs";
import {readFileSync} from "node:fs";
export function consequencesAudit(bindUniverse,consequencesRegistry,actorPacket,verifyActorPacket,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x)),c=bindUniverse(manifest,consequencesRegistry(manifest)),results=[];
 const physical=s=>({entities:s.entities,relations:s.relations,birthTicks:s.birthTicks});
 const metrics=w=>({links:Object.values(w.snapshot.relations).filter(r=>r.type==="conduit").length,propagation:w.events.filter(e=>e.rule==="habitat.replicate").length,connections:w.events.filter(e=>e.rule==="know.connect"&&e.args.a==="H1"&&e.decision.status==="connected").length});
 let example=null,packets=0,conflicts=0;
 for(let seed=200;seed<212;seed++){const cfg={seed,ticks:36},w=c.generate(cfg),edge=Object.values(w.genesis.relations).find(r=>r.type==="conduit"&&r.b==="H1"),cut=c.branch(w,{mode:"historical",action:"isolate",tick:2,a:edge.a,b:"H1"}),loss=c.branch(cut,{mode:"historical",action:"quarantine",tick:5,a:"H1"});
  assert(c.canon(w)===c.canon(c.generate(cfg))&&[w,cut,loss].every(x=>c.validate(x).ok),"replay");
  const prefix=cut.events.filter(e=>e.tick<=5),intervention=loss.events[prefix.length],before=c.replay({...cut,events:prefix}),after=c.replay({...loss,events:loss.events.slice(0,prefix.length+1)});
  assert(c.canon(prefix)===c.canon(loss.events.slice(0,prefix.length))&&c.canon(physical(before))===c.canon(physical(after))&&intervention.rule==="know.quarantine","matched physical state");
  assert(loss.events.every(e=>!(e.rule==="know.report"&&e.args.a==="H1"&&e.tick>5&&e.tick<17)),"quarantine");
  const pk=actorPacket({...loss,snapshot:after},"H1");assert(!pk.claims.length&&!pk.reports.length,"forgotten claims");
  for(const b of [w,cut,loss])for(const actor of Object.values(b.snapshot.entities).filter(x=>x.type==="habitat")){const p=actorPacket(b,actor.id);assert(verifyActorPacket(b,p).ok&&p.links.every(x=>x.relation.a===actor.id||x.relation.b===actor.id)&&p.claims.every(x=>x.claim.holder===actor.id)&&p.reports.every(x=>x.claim.holder===actor.id),"actor boundary");const bad=copy(p);bad.remoteStock=99;assert(!verifyActorPacket(b,bad).ok,"packet injection");packets++;}
  const t=4,pre=c.replay({...w,events:w.events.filter(e=>e.tick<=t)}),candidate=Object.values(pre.knowledge).find(k=>k.holder==="H1"&&k.status!=="forgotten"),peer=Object.values(pre.relations).find(r=>r.type==="exchange"&&(r.a==="H1"||r.b==="H1"));
  let conflict=null;if(candidate&&peer){const b=c.branch(w,{mode:"historical",action:"conflict",tick:t,a:"H1",b:candidate.supplier,peer:peer.a==="H1"?peer.b:peer.a});assert(c.validate(b).ok,"conflict replay");const ix=b.events.findIndex(e=>e.rule==="know.conflict"),state=c.replay({...b,events:b.events.slice(0,ix+1)}),p=actorPacket({...b,snapshot:state},"H1"),opposite=p.reports.find(x=>x.claim.supplier===candidate.supplier&&x.claim.status!==candidate.status);assert(opposite&&c.canon(physical(pre))===c.canon(physical(state)),"conflict boundary");conflicts++;conflict=b.digest;if(!example)example=p;}
  results.push({seed,cut:metrics(cut),loss:metrics(loss),physicalDiverged:c.canon(physical(cut.snapshot))!==c.canon(physical(loss.snapshot)),cutDigest:cut.digest,lossDigest:loss.digest,conflict});
 }assert(conflicts>0&&results.some(x=>x.physicalDiverged),"consequences");return {results,packets,conflicts,example};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("consequences.mjs"))console.log(JSON.stringify(consequencesAudit(bindUniverse,consequencesRegistry,actorPacket,verifyActorPacket,JSON.parse(readFileSync(new URL("../domains/discordant-commons.json",import.meta.url),"utf8"))),null,2));
