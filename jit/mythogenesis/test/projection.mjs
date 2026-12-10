import * as e from "../src/engine.mjs";
import * as p from "../src/projection.mjs";
function audit(e,p){
 const rows=[];for(let seed=0;seed<12;seed++){const w=e.generate({seed,places:4,ticks:100}),before=e.canon(w);let packets=0,claims=0,failures=[],actorLeaks=0,genreMismatch=0;
 for(const root of Object.values(w.snapshot.entities)){const q={id:root.id,limit:12};const n=p.project(w,q),f=p.project(w,{...q,genre:"fantasy"}),s=p.project(w,{...q,genre:"space"});for(const x of [n,f,s]){const v=p.verify(w,x);packets++;claims+=x.claims.length;if(!v.ok)failures.push({id:root.id,error:v.error})}if(e.canon(n.claims)!==e.canon(f.claims)||e.canon(n.claims)!==e.canon(s.claims))genreMismatch++;
 if(["person","institution"].includes(root.type)){const a=p.project(w,{...q,mode:"actor"});packets++;claims+=a.claims.length;if(!p.verify(w,a).ok)failures.push({id:root.id,mode:"actor"});if(a.claims.some(c=>c.kind==="event"||c.key.startsWith("occurrence:")||c.kind==="account"&&c.value.holder!==root.id||c.kind==="belief"&&c.value.holder!==root.id))actorLeaks++}}
 rows.push({seed,digest:w.digest,worldValid:e.validate(w).ok,packets,claims,failures,actorLeaks,genreMismatch,unchanged:before===e.canon(w)});
 }return rows;
}
export {audit};
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("projection.mjs"))console.log(JSON.stringify(audit(e,p),null,2));
