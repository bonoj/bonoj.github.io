export function bindJournal(world,c,j,{feedback=true}={}){
 world.chooseSite=(p,sites,tick)=>{const k=Object.values(c.knowledge[p.id]??{})[0];if(!k)return sites[0];const options=sites.map(q=>({action:"seek",target:q.id,feasible:true,distance:Math.hypot(q.x-p.x,q.z-p.z),risk:Math.max(0,1-Math.hypot(q.x-k.x,q.z-k.z)/18)}));const event=j.append("decision",{holder:p.id,event:k.event,options,feedback},tick);return sites.find(q=>q.id===event.decision.selected.target)};
 return {occurrence(packet){j.append("spatialOccurrence",{packet},packet.tick)},reports(packets){for(const packet of packets)j.append("testimony",{packet},packet.tick)},history(id){return j.events.filter(e=>e.args.holder===id||e.args.packet?.holder===id||e.args.packet?.witnesses?.includes(id))},journal:j};
}
