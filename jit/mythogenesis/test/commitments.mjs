import * as e from "../src/engine.mjs";
import * as old from "../src/v0.3.0.mjs";
function probes(e,old){
 const assert=(x,m)=>{if(!x)throw Error(m)},cfg={seed:7,places:6,ticks:100},w=e.generate(cfg),r=e.generate(cfg);
 assert(e.validate(w).ok&&e.canon(w)===e.canon(r),"repeat and replay");
 const pact=w.events.find(x=>x.rule==="pact"&&x.decision.selected.q),review=w.events.find(x=>x.rule==="commitmentReview");assert(pact&&review,"sample");const payer=pact.decision.selected.payer,creditor=payer===pact.args.a?pact.args.b:pact.args.a,key="K:"+payer+":"+creditor;
 const pre=e.replay({...w,events:w.events.slice(0,Number(review.id.slice(1))-1)}),poor=JSON.parse(JSON.stringify(pre));poor.entities[payer].attrs.treasury=0;const forced=e.transition(poor,review);assert(forced.state.commitments[key].status==="breached","breach control");
 const afterPact=e.replay({...w,events:w.events.slice(0,Number(pact.id.slice(1)))});let early=false;try{e.transition(afterPact,{id:"control",tick:pact.tick+1,rule:"commitmentReview",args:{key}})}catch(err){early=err.name==="Inapplicable"}assert(early,"early rejected");
 const h=e.branch(w,{mode:"historical",resource:"material",a:"P2",n:4,tick:40}),g=e.branch(w,{mode:"genesis",resource:"material",a:"P2",n:4}),prefix=w.events.filter(x=>x.tick<=40);assert(e.validate(h).ok&&e.validate(g).ok&&e.canon(prefix)===e.canon(h.events.slice(0,prefix.length)),"branches");
 let state=w.genesis,n=0,treasuryChecks=0,failures=[];const sum=(s,k)=>Object.values(s.entities).filter(x=>x.type==="place").reduce((a,x)=>a+x.attrs[k],0),money=s=>Object.values(s.entities).filter(x=>x.type==="institution").reduce((a,x)=>a+x.attrs.treasury,0);
 for(const ev of w.events){const next=e.transition(state,ev).state;for(const [rule,key] of [["exchange","food"],["materialTrade","material"],["repay","food"],["relief","food"]])if(ev.rule===rule){n++;if(sum(state,key)!==sum(next,key))failures.push(ev.id)}if(ev.rule==="investment"&&ev.decision.selected.action==="settle"){n++;if(sum(state,"material")!==sum(next,"material"))failures.push(ev.id)}if(ev.rule==="commitmentReview"){treasuryChecks++;if(money(state)!==money(next))failures.push(ev.id)}state=next}
 assert(!failures.length,"conservation");const tampered=JSON.parse(JSON.stringify(w));tampered.snapshot.commitments[key].quantity++;assert(!e.validate(tampered).ok,"tamper");
 return {config:cfg,digest:w.digest,baseline:old.generate(cfg).digest,pact,review,commitment:w.snapshot.commitments[key],breachControl:{stateManipulation:"set debtor treasury to zero immediately before review; local transition not full branch",decision:forced.event.decision,commitment:forced.state.commitments[key],breachEdge:forced.state.relations["breach:"+creditor+":"+payer]},earlyRejected:early,branch:{prefix:prefix.length,historical:h.digest,genesis:g.digest,valid:true},conservation:{transfers:n,treasuryReviews:treasuryChecks,failures},tamperRejected:true,repeat:true};
}
export {probes};
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("commitments.mjs"))console.log(JSON.stringify(probes(e,old),null,2));
