// Interpretations are hypotheses, never physical occurrence records.
export function traditions(){return {beliefs:{},sites:{},encounters:[],revisions:[]}}
export function interpret(t,c,w){const pending=[];for(const p of w.people){const known=Object.values(c.knowledge[p.id]??{});for(const k of known){const key=p.id+':'+k.event;if(t.beliefs[key])continue;const inherited=t.beliefs[k.source+':'+k.event];const reading=k.kind==='direct'?(p.home?'refuge-failed':'forest-endures'):inherited?.reading;if(!reading)continue;pending.push({key,holder:p.id,event:k.event,reading,source:k.source,tick:w.tick,x:k.x,z:k.z})}}for(const b of pending)t.beliefs[b.key]=b;
 for(const p of w.people){if(!p.settled&&!p.wild)continue;for(const b of Object.values(t.beliefs)){if(b.holder!==p.id)continue;const place=p.home?'refuge:'+p.home:'forest:'+Math.round(p.x/4)+':'+Math.round(p.z/4);const key=place+':'+b.event+':'+b.reading;const site=t.sites[key]??={key,place,reading:b.reading,event:b.event,x:p.x,z:p.z,work:0,contributors:[]};if(!site.contributors.includes(p.id))site.contributors.push(p.id);site.work=Math.min(12,site.work+.04)}}return t}

export function encounter(t,w){
 const pending=[];for(const a of w.people)for(const b of w.people){if(a.id===b.id||Math.hypot(a.x-b.x,a.z-b.z)>3)continue;for(const x of Object.values(t.beliefs)){if(x.holder!==a.id)continue;const y=t.beliefs[b.id+':'+x.event];if(!y||x.reading===y.reading)continue;const key=x.key+'>'+y.key+':'+x.reading+':'+y.reading;if(t.encounters.some(e=>e.key===key))continue;pending.push({key,tick:w.tick,holder:a.id,other:b.id,event:x.event,reading:x.reading,alternative:y.reading,distance:Math.hypot(a.x-b.x,a.z-b.z)})}}
 for(const e of pending)t.encounters.push(e);
 // Reconsideration requires both firsthand lived contradiction and an encountered alternative.
 for(const p of w.people)for(const x of Object.values(t.beliefs)){if(x.holder!==p.id||x.reading==='both-endure')continue;const alternative=t.encounters.find(e=>e.holder===p.id&&e.event===x.event&&e.reading===x.reading);if(!alternative)continue;const contradicts=x.reading==='forest-endures'?p.settled:(!p.home&&p.wild);if(!contradicts)continue;const before=x.reading;x.reading='both-endure';t.revisions.push({tick:w.tick,holder:p.id,event:x.event,before,after:x.reading,encounter:alternative.key})}
 return t
}
