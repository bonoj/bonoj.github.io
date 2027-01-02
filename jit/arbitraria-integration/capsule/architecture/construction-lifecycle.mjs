// Paid regional lifecycle. Stage geometry is a projection, not a structural engineering claim.
export const phases=['foundation','frame','shell','commissioned'];
export const splitCost=cost=>{if(!Number.isSafeInteger(cost)||cost<1)throw Error('invalid project cost');const c=[0,Math.floor(cost*.2),Math.floor(cost*.5),Math.floor(cost*.85),cost];return c.slice(1).map((v,i)=>v-c[i]);};
export function beginProject(b,tick){if(!b.fabricId||b.born!==tick)throw Error('fabric identity');const charges=splitCost(b.cost);return {...b,stage:'reserved',charges,spent:0,reserved:b.cost,commissioned:null,abandonedTick:null,salvagedTick:null,condition:null,stageHistory:[{tick,stage:'reserved',paid:0,spent:0,reserved:b.cost}],conditionHistory:[]};}
export function advanceProject(p,tick,pay){
 const i=phases.indexOf(p.stage)+1;
 if(p.stage!=='reserved'&&(!phases.includes(p.stage)||p.stage==='commissioned'))throw Error('project not advanceable');
 if(tick<=p.stageHistory.at(-1).tick)throw Error('construction phase must occur in later tick');
 const amount=p.charges[i];if(!Number.isSafeInteger(amount)||amount>p.reserved)throw Error('bad phase charge');pay(amount);
 p.spent+=amount;p.reserved-=amount;p.stage=phases[i];if(p.stage==='commissioned'){if(p.reserved!==0||p.spent!==p.cost)throw Error('commission without payment');p.commissioned=tick;}
 const event={tick,stage:p.stage,paid:amount,spent:p.spent,reserved:p.reserved};p.stageHistory.push(event);return event;
}
export function observeCondition(p,tick,value,reason='local-maintenance'){
 if(!Number.isFinite(value)||value<0||value>1)throw Error('invalid condition');
 if(p.condition===value)return null;p.condition=value;const event={tick,condition:value,reason};p.conditionHistory.push(event);return event;
}
export function abandonProject(p,tick,release){
 if(['abandoned','cancelled','salvaged'].includes(p.stage))throw Error('already abandoned');
 const retainedStage=p.stage,released=p.reserved;release(released);p.reserved=0;p.abandonedTick=tick;
 p.stage=p.spent===0?'cancelled':'abandoned';if(p.stage==='abandoned'&&p.condition===null)observeCondition(p,tick,1,'abandoned-paid-fabric-proxy');
 const event={tick,stage:p.stage,retainedStage,released,paid:0,spent:p.spent,reserved:0};p.stageHistory.push(event);return event;
}
export function decayAbandoned(p,tick){if(p.stage!=='abandoned'||tick<=p.abandonedTick)return null;return observeCondition(p,tick,Math.max(0,p.condition-.04),'unmaintained-regional-fabric');}
export function salvageProject(p,tick,actor,route,credit){
 if(p.stage!=='abandoned'||p.condition>.5||tick<=p.abandonedTick||actor===p.site||!route?.path?.length||![route.from,route.to].includes(actor)||![route.from,route.to].includes(p.site))throw Error('salvage not authorized by state');
 const amount=Math.floor(p.spent*.5);credit(actor,amount);p.stage='salvaged';p.salvagedTick=tick;p.salvagedTo=actor;p.salvagedAmount=amount;
 const event={tick,stage:'salvaged',actor,amount,route:{from:route.from,to:route.to,accessCell:route.accessCell??null,path:[...route.path],distance:route.distance??null},paid:0,spent:p.spent,reserved:0};p.stageHistory.push(event);return event;
}
export function phaseAt(p,tick){return p.stageHistory?.findLast(e=>e.tick<=tick)??null;}
