import {contractRegistry,contractPacket} from "./contracts.mjs";
export function obligationRegistry(input){
 const m=JSON.parse(JSON.stringify(input)),O=m.obligation,L=m.labor;
 if(!["retain","settle","forgive","succeed"].includes(O.mode)||O.settlementRate!==1)throw Error("obligation policy");
 const r=contractRegistry(m),g=r.genesis.graph;r.genesis.graph=cfg=>({...g(cfg),closures:{},obligationEvents:{},succession:{},estate:{},obligationTransfers:{}});
 const active=(s,a)=>s.entities[a]?.type==="habitat"&&s.entities[a].attrs.active===1;
 const adjacent=(s,a,b)=>!!(s.relations["exchange:"+a+":"+b]||s.relations["exchange:"+b+":"+a]);
 const channel=(c,a,b)=>c.get("exchange",a,b)||c.get("exchange",b,a);
 const balance=(c,a,b)=>c.read("creditBalance:"+a+":"+b,c.s.creditBalances[a+":"+b]??0);
 const setBalance=(c,a,b,n)=>{c.record("creditBalances","creditBalance",a+":"+b,n);c.record("creditBalances","creditBalance",b+":"+a,-n);};
 const live=q=>["open","accepted"].includes(q.status);
 const reason=(s,q)=>!active(s,q.requester)?"requester-retired":!active(s,q.investigator)?"investigator-retired":!adjacent(s,q.requester,q.investigator)?"channel-lost":null;
 const retire=r.rules["morph.retire"];r.rules["morph.retire"]=c=>{const peers=Object.values(c.s.relations).filter(x=>x.type==="exchange"&&(x.a===c.a||x.b===c.a)).map(x=>x.a===c.a?x.b:x.a).filter(x=>active(c.s,x)).sort();for(const b of peers)channel(c,c.a,b);const d=retire(c);c.record("succession","succession",c.a,{actor:c.a,peers,tick:c.tick,origin:c.id});return d;};
 r.rules["obligation.sever"]=c=>{const edge=channel(c,c.a,c.b);c.require(edge,"missing channel");c.del("exchange",edge.a,edge.b);return {a:c.a,b:c.b};};r.interventions.severExchange=(w,i)=>({a:i.a,b:i.b});
 r.rules["obligation.close"]=c=>{const id=c.proposal.args.request,q=c.read("request:"+id,c.s.requests[id]??null);c.require(q&&live(q)&&q.requester===c.a,"not open");const why=reason(c.s,q);c.require(why,"connected");c.attr(q.requester,"active");c.attr(q.investigator,"active");channel(c,q.requester,q.investigator);const held=c.read("escrow:"+id,c.s.escrow[id]??0);if(held){c.record("escrow","escrow",id,0);c.record("estate","estate",id,{owner:q.requester,amount:held,request:id});}
 const result={request:id,requester:q.requester,investigator:q.investigator,tick:c.tick,reason:why,accepted:q.status==="accepted",refundable:held};c.record("closures","closure",id,result);c.record("requests","request",id,{...q,status:"closed",closure:c.id});return result;};
 r.rules["obligation.redeem"]=c=>{const id=c.proposal.args.request,e=c.read("estate:"+id,c.s.estate[id]??null);c.require(e&&e.owner===c.a&&active(c.s,c.a)&&e.amount>0,"no estate claim");const energy=c.attr(c.a,"energy"),capacity=c.attr(c.a,"capacity"),n=Math.min(e.amount,capacity-energy);c.require(n>0,"no capacity");c.set(c.a,"energy",energy+n);c.record("estate","estate",id,{...e,amount:e.amount-n});const d={from:"estate",to:c.a,amount:n,request:id,kind:"closure-refund"};c.record("obligationTransfers","obligationTransfer",c.id,d);return d;};
 r.rules["obligation.resolve"]=c=>{const s=c.s,a=c.a,b=c.b,n=balance(c,a,b);c.require(n>0&&balance(c,b,a)===-n,"no positive obligation");const liveA=active(s,a),liveB=active(s,b);c.attr(a,"active");c.attr(b,"active");const linked=channel(c,a,b);c.require(!liveA||!liveB||!linked,"not disrupted");const mode=O.mode;c.require(mode!=="retain","retained");
 let amount=n,successor=null,side=null;
 if(mode==="settle"){c.require(liveA&&liveB,"cannot pay tombstone");const e=c.attr(a,"energy"),f=c.attr(b,"energy"),cap=c.attr(b,"capacity");amount=Math.min(n,e,cap-f);c.require(amount>0,"unfunded settlement");c.set(a,"energy",e-amount);c.set(b,"energy",f+amount);c.record("obligationTransfers","obligationTransfer",c.id,{from:a,to:b,amount,kind:"debt-settlement"});}
 if(mode==="succeed"){c.require(liveA!==liveB,"one retired participant required");const gone=liveA?b:a,other=liveA?a:b,record=c.read("succession:"+gone,s.succession[gone]??null);c.require(record,"no succession record");successor=c.proposal.args.successor;c.require(record.peers.includes(successor)&&successor!==other&&active(s,successor)&&channel(c,successor,other),"no eligible successor");side=liveA?"creditor":"debtor";const x=side==="creditor"?other:successor,y=side==="creditor"?successor:other,old=balance(c,x,y);c.require(balance(c,y,x)===-old&&Math.abs(old+n)<=L.creditLimit,"successor credit capacity");
 // Assent is an explicit policy: creditor accepts an inherited claim, debtor accepts only if it already owes the retiring debtor at least n.
 if(side==="debtor")c.require(balance(c,successor,gone)>=n,"successor declines liability");
 setBalance(c,x,y,old+n);if(side==="debtor"){const debt=balance(c,successor,gone);setBalance(c,successor,gone,debt-n);}
 }
 setBalance(c,a,b,n-amount);const d={debtor:a,creditor:b,amount,mode,successor,side,tick:c.tick,reason:!liveA?"debtor-retired":!liveB?"creditor-retired":"channel-lost"};c.record("obligationEvents","obligationEvent",c.id,d);return d;};
 const phase=r.phases["morph.adapt"];r.phases["morph.adapt"]=c=>{if(c.config.adaptive!==false){
 for(const q of Object.values(c.state().requests))if(live(q)&&reason(c.state(),q))c.run("obligation.close",{a:q.requester,request:q.id});
 for(const e of Object.values(c.state().estate))if(e.amount)c.run("obligation.redeem",{a:e.owner,request:e.request});
 for(const [key,n] of Object.entries(c.state().creditBalances)){if(n<=0)continue;const [a,b]=key.split(":");if(active(c.state(),a)&&active(c.state(),b)&&adjacent(c.state(),a,b))continue;
 if(O.mode==="succeed"){const gone=active(c.state(),a)?b:a;for(const successor of c.state().succession[gone]?.peers??[])if(c.run("obligation.resolve",{a,b,successor}))break;}else c.run("obligation.resolve",{a,b});}
 }return phase(c);};
 r.constraints["obligation.bounds"]=s=>{for(const [k,n] of Object.entries(s.creditBalances)){const [a,b]=k.split(":");if(a===b||!s.entities[a]||!s.entities[b]||!Number.isInteger(n)||Math.abs(n)>L.creditLimit||s.creditBalances[b+":"+a]!==-n)throw Error("bilateral balance");}for(const e of Object.values(s.estate))if(!Number.isInteger(e.amount)||e.amount<0||!s.entities[e.owner])throw Error("estate balance");};
 return r;
}
export function obligationPacket(w,id,prior=2,limit=24){const p=contractPacket(w,id,prior,limit),s=w.snapshot;return {...p,closures:Object.values(s.closures).filter(x=>x.requester===id||x.investigator===id),estate:Object.values(s.estate).filter(x=>x.owner===id),obligations:Object.values(s.obligationEvents).filter(x=>x.debtor===id||x.creditor===id||x.successor===id),obligationTransfers:Object.values(s.obligationTransfers).filter(x=>x.from===id||x.to===id)};}
export function verifyObligationPacket(w,p,prior=2){try{return {ok:p.reliabilityPrior===prior&&JSON.stringify(obligationPacket(w,p.actor,prior,p.receiptLimit))===JSON.stringify(p)}}catch{return {ok:false}}}
