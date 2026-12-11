import {bindUniverse} from "../src/substrate.mjs";
import {institutionRegistry,institutionPacket,verifyInstitutionPacket} from "../src/institutions.mjs";
import {readFileSync} from "node:fs";
export function institutionAudit(bindUniverse,institutionRegistry,institutionPacket,verifyInstitutionPacket,m){
 const c=bindUniverse(m,institutionRegistry(m)),assert=(v,k)=>{if(!v)throw Error(k)},rows=[];let checks=0;
 const total=s=>Object.values(s.entities).reduce((n,x)=>n+x.attrs.energy,0);
 for(const seed of [1500,1501,1502,1503])for(const mode of ["bilateral","pooled-fixed","pooled-fallback"]){
 const pooled=mode!=="bilateral",w=c.generate({seed,pooled,fallback:mode==="pooled-fallback",ticks:6});assert(c.validate(w).ok&&c.canon(w)===c.canon(c.generate(w.manifest.config)),"baseline replay");
 for(const loss of [null,"A","B"]){const b=loss?c.branch(w,{mode:"historical",action:"loss",tick:3,a:loss}):w;assert(c.validate(b).ok,"branch replay");if(loss){const prefix=w.events.filter(e=>e.tick<=3);assert(c.canon(prefix)===c.canon(b.events.slice(0,prefix.length)),"prefix");}assert(total(b.genesis)===total(b.snapshot),"conservation");const q=Object.values(b.snapshot.claims)[0];assert(q.accepted,"assent");for(const a of ["A","B","C","D"]){const p=institutionPacket(b,a);assert(verifyInstitutionPacket(b,p)&&!verifyInstitutionPacket(b,{...p,claims:[...p.claims,{foreign:true}]}),"actor packet");checks++;}
 const expected=(mode==="bilateral"&&loss==="A"||mode==="pooled-fixed"&&loss==="B")?3:0;assert(q.remaining===expected,"discriminating result");
 rows.push({seed,mode,loss,digest:b.digest,remaining:q.remaining,estate:b.snapshot.entities.I.attrs.energy,creditor:b.snapshot.entities.C.attrs.energy,members:Object.values(b.snapshot.relations).filter(x=>x.type==="member").length,representatives:Object.values(b.snapshot.relations).filter(x=>x.type==="represents").length});}
 }
 const w=c.generate({seed:1500,pooled:true,ticks:3}),s=w.snapshot,q=Object.values(s.claims)[0];const step=(s,rule,args,id="F1")=>c.transition(s,{id,tick:4,rule:"institution."+rule,args});
 const reject=(f,k)=>{let rejected=false;try{f()}catch(e){if(e.name!=="Inapplicable")throw e;rejected=true;}assert(rejected,k);checks++;};
 reject(()=>step(s,"settle",{a:"D",claim:q.origin}),"outsider payment");reject(()=>step(s,"join",{a:"D",b:"I"}),"uninvited membership");reject(()=>step(s,"close",{a:"A",b:"I"}),"premature closure");
 const x=step(s,"exit",{a:"A",b:"I"});reject(()=>step(x.state,"settle",{a:"A",claim:q.origin},"F2"),"revoked authority");
 const y=step(x.state,"settle",{a:"B",claim:q.origin},"F3");assert(y.state.claims[q.origin].remaining===0&&total(y.state)===total(s),"successor payment");
 const z=step(s,"loss",{a:"A"}),zz=step(z.state,"loss",{a:"B"},"F2");reject(()=>step(zz.state,"settle",{a:"D",claim:q.origin},"F3"),"orphaned institution");
 assert(zz.state.entities.I.attrs.open===1&&zz.state.claims[q.origin].remaining===3&&total(zz.state)===total(s),"orphan survives but cannot act");
 return {rows,checks,fixtures:{exit:x.event,successorPayment:y.event,bothLost:[z.event,zz.event]}};
}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("institutions.mjs"))console.log(JSON.stringify(institutionAudit(bindUniverse,institutionRegistry,institutionPacket,verifyInstitutionPacket,JSON.parse(readFileSync(new URL("../domains/institution-commons.json",import.meta.url),"utf8"))),null,2));
