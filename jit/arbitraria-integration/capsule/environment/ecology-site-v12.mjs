// BIO02C opt-in situated route/arrival/work on actual ecology and trophic shares.
// Existing BIO02B owner remains unchanged.
import {livingLandscape as legacyLandscape} from './ecology-site-v9.mjs';
import {advancePropagules,propagationGenesis,successionSummary,PROPAGATION_POLICY} from './propagation-v2.mjs';
import {createCommunityPartition,resourceAt,makeResourcePlan,surveyCommunity,RESOURCE_POLICY} from './community-resources-v1.mjs';
import {createResourceCustody,CUSTODY_POLICY as CP} from './community-custody-v3.mjs';
import {createWildlife} from './wildlife-v4.mjs';
import {surveyHabitat} from './habitat-search-v1.mjs';
import {createTrophic} from './trophic-v2.mjs';
import {createWildMotion} from '../../situated-wild-motion-v1.mjs';
import {GUILDS} from '../qualification/sylva/ecology.mjs';
import {evolveLandscape} from './landscape-site.mjs';
const Q=PROPAGATION_POLICY.unitsPerEquivalent,P=RESOURCE_POLICY,req=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),cp=x=>structuredClone(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),kinds=['timber','browse','forage','seed-forage'];
export function livingLandscape(descriptor,options={}){
 if(!options.situatedProgram)return legacyLandscape(descriptor,options);
 const land=evolveLandscape(descriptor,options),N=descriptor.size**2,layout=options.propagationLayout,grid=options.habitatGrid,scope=options.propagationScope;req(layout?.n===descriptor.size&&grid?.length===N&&scope,'community source/layout');
 let cells=propagationGenesis(layout),day=0,revision=0,physicalRevision=0,instant=0,history=[],habitatFlux=null,seedFlux=null,disturbanceReceipt=null,seedHistory={transported:[0,0,0,0,0],blocked:[0,0,0,0,0],decayed:[0,0,0,0,0],germinated:[0,0,0,0,0],produced:[0,0,0,0,0],disturbedUnits:[0,0,0,0,0],transferEdges:0},water=land.snapshot().water,control=null,consumerEvents={transfers:[],returns:[],rejections:{}};
 const tracker=createCommunityPartition(cells),lots=[],receiver=scope+':local-account-ledger',held={receiver,units:0,byKind:Object.fromEntries(kinds.map(k=>[k,0])),seedWithdrawnByGuild:[0,0,0,0,0],lotCount:0};
 const custody=createResourceCustody(scope),accountID=(role,cell)=>scope+':account:'+role+':'+cell;
 const livingTotal=()=>cells.reduce((a,c)=>a+c.nutrient+c.detritus+sum(c.cover)+sum(c.seeds)/Q,0),total=()=>livingTotal()+held.units/Q,initial=total();
 const ctx=()=>({scope,day,revision,at:instant,receiver,n:descriptor.size,s:descriptor.spacing,heights:descriptor.heights,water});
 function resourceQuery(i){req(Number.isSafeInteger(i)&&i>=0&&i<N,'resource cell');return {stages:tracker.cell(i),...resourceAt(cells[i],tracker.cell(i),i,ctx())};}
 function admitAccount(input){const a=custody.admit(input,ctx());revision++;return a;}
 function ensureAccount(role,cell){const id=accountID(role,cell);if(!custody.hasAccount(id))admitAccount({id:id+':admit',scope,day,revision,account:id,cell,role,capacity:role==='control'?CP.controlCapacity:CP.consumerCapacity});return id;}
 function planResource(input){custody.checkIntake(input,ctx());req(!lots.some(l=>l.id===input.id),'duplicate resource receipt');req(Number.isSafeInteger(input.cell)&&input.cell>=0&&input.cell<N,'resource cell');return makeResourcePlan(input,{...ctx(),receiver:input.receiver},cells[input.cell],tracker.cell(input.cell));}
 function commitResource(plan){
  req(plan&&typeof plan==='object'&&!lots.some(l=>l.id===plan.id),'duplicate resource receipt');req(plan.revision===revision&&plan.day===day&&plan.scope===scope,'stale or wrong-scope resource plan');
  const expected=planResource(plan);req(same(expected,plan),'resource allocation changed');const p=cells[plan.cell],before=cp(p),stages=tracker.cell(plan.cell),oldHeld=cp(held);
  try{for(const a of plan.allocations){if(a.stage==='seed'){req(p.seeds[a.guild]>=a.units,'seed stock exhausted');p.seeds[a.guild]-=a.units;held.seedWithdrawnByGuild[a.guild]+=a.units;}else{req(p.cover[a.guild]+1e-10>=a.units/Q,'cover stock exhausted');p.cover[a.guild]-=a.units/Q;tracker.withdraw(plan.cell,a.guild,a.stage,a.units,p.cover[a.guild]);}}
  const lot={...cp(plan),lot:plan.id+':lot',source:{scope,region:descriptor.id,cell:plan.cell},status:'issued-native-origin',unit:'millionth nutrient-equivalent'};held.units+=plan.quantity;held.byKind[plan.kind]+=plan.quantity;held.lotCount++;req(Number.isSafeInteger(held.units)&&Math.abs(total()-initial)<1e-8,'resource transaction conservation');custody.issue(lot,ctx());lots.push(lot);revision++;physicalRevision++;return cp(lot);
  }catch(err){cells[plan.cell]=before;tracker.restoreCell(plan.cell,stages);Object.assign(held,oldHeld);throw err;}
 }
 function input(i,kind,amount,path){return {id:scope+':resource:'+day+':'+i+':'+kind,scope,day,revision,kind,cell:i,quantity:amount,receiver:accountID('control',path[0]),path:cp(path)};}
 function runControl(){
  const beforeCover=sum(layout.disturbanceCells.map(i=>sum(cells[i].cover))),beforeHeld=held.units,affected=new Set(),rejections={stale:0,overlapInsufficient:0,duplicate:0},examples=[];let firstDuplicate=false;
  // Explicit bounded local experiment; not actors, roads, occupations or manufactured materials.
  for(const i of layout.disturbanceCells.slice().sort((a,b)=>a-b)){let r=resourceQuery(i);if(!r.access)continue;ensureAccount('control',r.access[0]);const beforeWood=r.claims.timber.accessible,beforeBrowse=r.claims.browse.accessible;
   const wood=Math.floor(beforeWood*P.withdrawalFractions.timber);
   if(wood>0){const woodPlan=planResource(input(i,'timber',wood,r.access)),oldBrowse=beforeBrowse>0?planResource(input(i,'browse',beforeBrowse,r.access)):null;const lot=commitResource(woodPlan);affected.add(i);if(!firstDuplicate){try{commitResource(woodPlan);throw Error('unexpected acceptance');}catch(e){req(/duplicate/.test(e.message),'duplicate check');rejections.duplicate++;firstDuplicate=true;}}
    r=resourceQuery(i);if(oldBrowse){try{commitResource(oldBrowse);throw Error('unexpected acceptance');}catch(e){req(/stale/.test(e.message),'stale check');rejections.stale++;}
     if(r.claims.browse.accessible<beforeBrowse){try{planResource(input(i,'browse',beforeBrowse,r.access));throw Error('overlap unexpectedly accepted');}catch(e){req(/insufficient|reserve/.test(e.message),'overlap check');rejections.overlapInsufficient++;}if(examples.length<5)examples.push({cell:i,beforeWood,beforeBrowse,woodCommitted:lot.quantity,browseAfterWood:r.claims.browse.accessible});}}
   }
   for(const kind of ['browse','forage','seed-forage']){r=resourceQuery(i);const amount=Math.floor(r.claims[kind].accessible*P.withdrawalFractions[kind]);if(amount>0){commitResource(planResource(input(i,kind,amount,r.access)));affected.add(i);}}
  }
  const afterCover=sum(layout.disturbanceCells.map(i=>sum(cells[i].cover)));return {id:scope+':controlled-withdrawal:'+day,day,patch:layout.disturbanceCenter,eligiblePatchCells:layout.disturbanceCells.length,affectedCells:affected.size,beforeCover,afterCover,heldUnits:held.units-beforeHeld,byKind:cp(held.byKind),lotCount:held.lotCount,rejections,examples,qualification:'actual native debits to bounded account at each local workface; independent of any human or animal; no food or physical material units'};
 }
 function planCustody(input){return custody.plan(input,ctx());}
 function commitCustody(plan){const l=lots.find(l=>l.lot===plan.lot);req(l,'unknown origin');const rec=custody.commit(plan,ctx(),(i,u)=>{cells[i].detritus+=u/Q;held.units-=u;held.byKind[l.kind]-=u;physicalRevision++;});revision++;req(Math.abs(total()-initial)<1e-8,'consumer transfer pool conservation');return rec;}
 function denied(name,fn,pattern){try{fn();throw Error('unexpected acceptance '+name);}catch(e){req(pattern.test(e.message),'expected '+name+', got '+e.message);consumerEvents.rejections[name]=(consumerEvents.rejections[name]??0)+1;}}
 function eventInput(op,l,from,toOrCell,units,path,suffix=''){return {id:scope+':'+op+':'+day+':'+l.lot+suffix,scope,day,revision,operation:op,lot:l.lot,from,...(op==='transfer'?{to:toOrCell}:{cell:toOrCell}),units,path};}
 function runTransfers(){
  let tested=false;
  for(const l of lots){if(l.kind==='timber')continue;const a=custody.account(l.receiver),path=[a.cell];if(!resourceQuery(a.cell).access)continue;const to=ensureAccount('consumer',a.cell),room=CP.consumerCapacity-custody.held(to),u=Math.min(Math.floor(l.quantity*.6),room);if(u<=0)continue;
   const x=eventInput('transfer',l,a.id,to,u,path),p=planCustody(x);
   if(!tested){denied('wrongScope',()=>planCustody({...x,scope:'other'}),/wrong-scope/);denied('wrongDay',()=>planCustody({...x,day:day-1}),/stale/);denied('wrongReceiver',()=>planCustody({...x,to:scope+':account:missing'}),/unadmitted/);denied('wrongLot',()=>planCustody({...x,lot:'other:lot'}),/wrong-source/);denied('overdraw',()=>planCustody({...x,units:l.quantity+1}),/insufficient/);denied('inaccessible',()=>planCustody({...x,path:[a.cell,l.cell]}),/inaccessible/);const limited=scope+':account:limited:'+a.cell;admitAccount({id:limited+':admit',scope,day,revision,account:limited,cell:a.cell,role:'consumer',capacity:1});const y={...x,revision};denied('capacity',()=>planCustody({...y,to:limited,units:Math.max(2,u)}),/capacity/);const competing=planCustody({...y,id:x.id+':competing'});const r=commitCustody(planCustody(y));consumerEvents.transfers.push(r);denied('duplicateOrStale',()=>commitCustody(p),/stale|duplicate/);denied('competing',()=>commitCustody(competing),/stale/);tested=true;}else consumerEvents.transfers.push(commitCustody(p));
  }
 }
 function runReturns(){
  let tested=false;
  for(const t of consumerEvents.transfers){const l=lots.find(l=>l.lot===t.lot),u=Math.floor(t.units*.75);if(!u)continue;const a=custody.account(t.to),path=[a.cell,l.cell];try{custody.validatePath(path,a.cell,l.cell,ctx());}catch{continue;}
   const x=eventInput('return',l,t.to,l.cell,u,path),p=planCustody(x),before=cells[l.cell].detritus;if(!tested){denied('returnOverdraw',()=>planCustody({...x,units:custody.amount(t.to,l.lot)+1}),/insufficient/);denied('returnWrongCell',()=>planCustody({...x,cell:a.cell}),/inaccessible/);tested=true;}
   const r=commitCustody(p);consumerEvents.returns.push({...r,detritusBefore:before,detritusAfter:cells[l.cell].detritus});
  }
 }
 function planRelocate(input){return custody.planRelocate(input,ctx());}
 function commitRelocate(plan){const r=custody.commitRelocate(plan,ctx());revision++;return r;}
 const api={ctx,admitAccount,resourceQuery,planResource,commitResource,planCustody,commitCustody,planRelocate,commitRelocate,account:custody.account,held:custody.held,accountShares:custody.accountShares,validatePath:custody.validatePath};let trophic;const wildlife=createWildlife(scope,layout,api,options.wildlifeEnabled!==false,{archiveDeath:(d,b)=>trophic.archiveDeath(d,b),seek:options.resourceSeeking!==false});trophic=createTrophic(scope,api,wildlife,options.trophicEnabled===true);const motion=createWildMotion({scope,n:descriptor.size,s:descriptor.spacing,heights:descriptor.heights,dayTicks:options.dayTicks});
 function beginDay({rain=.01,evap=.005,temperature=15,light=.8,disturbance=0}={}){req(!motion.active(),'day cannot cross unfinished situated route');
 req([temperature,light,disturbance].every(Number.isFinite)&&light>=0&&light<=1&&disturbance>=0&&disturbance<=1,'ecological forcing');const s=land.step({rain,evap});water=s.water;
 const actual=advancePropagules(cells,layout,grid,{scope,day:day+1,heights:descriptor.heights,water,moisture:s.moisture,forcing:{temperature,light,disturbance},disturbance:options.localDisturbance===true,onCellFlux:tracker.applyCell});cells=actual.cells;habitatFlux=actual.habitatFlux;seedFlux=actual.seedFlux;if(actual.disturbanceReceipt)disturbanceReceipt=actual.disturbanceReceipt;for(const k of ['transported','blocked','decayed','germinated','produced','disturbedUnits'])for(let j=0;j<5;j++)seedHistory[k][j]+=seedFlux[k][j];seedHistory.transferEdges+=seedFlux.transferEdges;
 day++;instant=day*options.dayTicks;revision++;physicalRevision++;history.push({rain,evap,temperature,light,disturbance});if(day===P.controlDay&&options.localWithdrawal===true)control=runControl();wildlife.beginDay();
 req(Math.abs(total()-initial)<1e-8&&cells.every(p=>p.nutrient>=-1e-12&&p.detritus>=0&&p.cover.every(x=>x>=0)&&sum(p.cover)<=1+1e-12&&p.seeds.every(x=>Number.isSafeInteger(x)&&x>=0)),'community pool invariant');tracker.verify(cells);return {day,revision,physicalRevision};
 }
 function event(kind,at,payload={}){req(Number.isSafeInteger(at)&&at>=0&&Math.floor(at/options.dayTicks)===day,'wrong actual causal day');instant=at;let result=null,nextEvents=[];if(kind==='wild-depart'){req(payload.day===day&&!motion.active(),'overlapping native task');const x=payload.guild==='herbivore'?wildlife.prepare(payload.ordinal):trophic.prepare();if(x){const r=motion.depart(x,at,payload.slotEnd,day);result={action:'depart',route:r};nextEvents=[{at:r.arrival,kind:'wild-arrive',payload:{id:r.id,day}}];}else result={action:'skip',guild:payload.guild,ordinal:payload.ordinal};}
 else if(kind==='wild-arrive'){const a=motion.active();req(a?.route.id===payload.id,'unknown native arrival');const r=motion.arrive(payload.id,at,plan=>a.route.guild==='herbivore'?wildlife.arrive(a.route.ordinal,plan):trophic.arrive(plan));result={action:'arrive',entity:r.route.actor,cell:r.route.to,intent:r.action,receipt:r.arrivalReceipt};nextEvents=[{at:r.route.workEnd,kind:'wild-work',payload:{id:r.route.id,day}}];}
 else if(kind==='wild-work'){const a=motion.active();req(a?.route.id===payload.id,'unknown native work completion');const r=motion.finish(payload.id,at,()=>a.route.guild==='herbivore'?wildlife.finish(a.route.ordinal):trophic.finish());result={operation:'work',...r};}
 else if(kind==='wild-decay'){req(!motion.active(),'decay before work completion');trophic.decayDay();result={action:'decay'};}else throw Error('unknown situated event '+kind);
 req(Math.abs(total()-initial)<1e-8,'causal situated pool invariant');return {day,revision,physicalRevision,result,nextEvents,motion:motion.snapshot({full:false})};}
 function snapshot(){const structure=tracker.snapshot(cells),community=surveyCommunity(cells,tracker,layout,ctx(),held,control);
 const H=custody.snapshot(),W=wildlife.snapshot(),T=trophic.snapshot();req(W.bodyUnits+W.reserveUnits+T.bodyUnits+T.reserveUnits+T.carcassHeldUnits<=H.heldUnits,'wild trophic material custody invariant');req(W.flow.intakeUnits===W.bodyUnits+W.reserveUnits+W.flow.maintenanceReturned+W.flow.bodyArchived+W.flow.reserveReturned,'herbivore material balance');req(T.flow.archivedUnits===W.flow.bodyArchived+T.flow.bodyArchived&&T.flow.predationKills===W.flow.predationDeaths,'carcass/prey cross-owner invariant');req(H.heldUnits===held.units&&H.issuedUnits===sum(lots.map(l=>l.quantity)),'custody versus native held ledger');
 return {day,revision,physicalRevision,custody:H,wildlife:W,trophic:T,motion:motion.snapshot(),consumerEvents:cp(consumerEvents),habitatFlux:cp(habitatFlux),succession:successionSummary(cells,layout,day,cp(seedFlux),cp(seedHistory),cp(disturbanceReceipt)),structure,community,resourceLots:cp(lots),cells:cp(cells),land:land.snapshot(),history:cp(history),poolError:total()-initial,guilds:GUILDS.map((g,j)=>({id:g.id,cover:cells.reduce((s,p)=>s+p.cover[j],0)})),materialExports:[],exportedEquivalent:0,environmentEquivalent:total(),livingEquivalent:livingTotal(),initialEquivalent:initial,resourceHeldEquivalent:held.units/Q,unitsPerEquivalent:10000};}
 // Old direct crop/cover operations are intentionally not a bypass of the actual stage partition.
 return {habitatSurvey:()=>surveyHabitat(ctx(),layout,resourceQuery,wildlife.cohorts().map(c=>c.initialCell)),beginDay,event,snapshot,motionSnapshot:motion.snapshot,resourceQuery,planResource,commitResource,admitAccount,planCustody,commitCustody,custodySnapshot:custody.snapshot,wildlifeSnapshot:wildlife.snapshot,trophicSnapshot:trophic.snapshot,planHarvest(){throw Error('community resource transaction required');},commitHarvest(){throw Error('community resource transaction required');},commitCropBatch(){throw Error('community crop admission not qualified');},applySitePatch(){throw Error('community physical source immutable');}};
}
