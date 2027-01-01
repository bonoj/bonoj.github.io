// BIO01C opt-in community structure and finite in-owner control custody.
// Legacy owner delegates byte-for-byte behavior to v5; no additional physical biomass.
import {livingLandscape as legacyLandscape} from './ecology-site-v5.mjs';
import {advancePropagules,propagationGenesis,successionSummary,PROPAGATION_POLICY} from './propagation-v2.mjs';
import {createCommunityPartition,resourceAt,makeResourcePlan,surveyCommunity,RESOURCE_POLICY} from './community-resources-v1.mjs';
import {GUILDS} from '../qualification/sylva/ecology.mjs';
import {evolveLandscape} from './landscape-site.mjs';
const Q=PROPAGATION_POLICY.unitsPerEquivalent,P=RESOURCE_POLICY,req=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),cp=x=>structuredClone(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),kinds=['timber','browse','forage','seed-forage'];
export function livingLandscape(descriptor,options={}){
 if(!options.communityStructure)return legacyLandscape(descriptor,options);
 const land=evolveLandscape(descriptor,options),N=descriptor.size**2,layout=options.propagationLayout,grid=options.habitatGrid,scope=options.propagationScope;req(layout?.n===descriptor.size&&grid?.length===N&&scope,'community source/layout');
 let cells=propagationGenesis(layout),day=0,revision=0,history=[],habitatFlux=null,seedFlux=null,disturbanceReceipt=null,seedHistory={transported:[0,0,0,0,0],blocked:[0,0,0,0,0],decayed:[0,0,0,0,0],germinated:[0,0,0,0,0],produced:[0,0,0,0,0],disturbedUnits:[0,0,0,0,0],transferEdges:0},water=land.snapshot().water,control=null;
 const tracker=createCommunityPartition(cells),lots=[],receiver=scope+':control-custody',held={receiver,units:0,byKind:Object.fromEntries(kinds.map(k=>[k,0])),seedWithdrawnByGuild:[0,0,0,0,0],lotCount:0};
 const livingTotal=()=>cells.reduce((a,c)=>a+c.nutrient+c.detritus+sum(c.cover)+sum(c.seeds)/Q,0),total=()=>livingTotal()+held.units/Q,initial=total();
 const ctx=()=>({scope,day,revision,receiver,n:descriptor.size,s:descriptor.spacing,heights:descriptor.heights,water});
 function resourceQuery(i){req(Number.isSafeInteger(i)&&i>=0&&i<N,'resource cell');return {stages:tracker.cell(i),...resourceAt(cells[i],tracker.cell(i),i,ctx())};}
 function planResource(input){req(!lots.some(l=>l.id===input.id),'duplicate resource receipt');req(Number.isSafeInteger(input.cell)&&input.cell>=0&&input.cell<N,'resource cell');return makeResourcePlan(input,ctx(),cells[input.cell],tracker.cell(input.cell));}
 function commitResource(plan){
  req(plan&&typeof plan==='object'&&!lots.some(l=>l.id===plan.id),'duplicate resource receipt');req(plan.revision===revision&&plan.day===day&&plan.scope===scope,'stale or wrong-scope resource plan');
  const expected=planResource(plan);req(same(expected,plan),'resource allocation changed');const p=cells[plan.cell],before=cp(p),stages=tracker.cell(plan.cell),oldHeld=cp(held);
  try{for(const a of plan.allocations){if(a.stage==='seed'){req(p.seeds[a.guild]>=a.units,'seed stock exhausted');p.seeds[a.guild]-=a.units;held.seedWithdrawnByGuild[a.guild]+=a.units;}else{req(p.cover[a.guild]+1e-10>=a.units/Q,'cover stock exhausted');p.cover[a.guild]-=a.units/Q;tracker.withdraw(plan.cell,a.guild,a.stage,a.units,p.cover[a.guild]);}}
  const lot={...cp(plan),lot:plan.id+':lot',source:{scope,region:descriptor.id,cell:plan.cell},status:'held-control-custody',unit:'millionth nutrient-equivalent'};held.units+=plan.quantity;held.byKind[plan.kind]+=plan.quantity;held.lotCount++;req(Number.isSafeInteger(held.units)&&Math.abs(total()-initial)<1e-8,'resource transaction conservation');lots.push(lot);revision++;return cp(lot);
  }catch(err){cells[plan.cell]=before;tracker.restoreCell(plan.cell,stages);Object.assign(held,oldHeld);throw err;}
 }
 function input(i,kind,amount,path){return {id:scope+':resource:'+day+':'+i+':'+kind,scope,day,revision,kind,cell:i,quantity:amount,receiver,path:cp(path)};}
 function runControl(){
  const beforeCover=sum(layout.disturbanceCells.map(i=>sum(cells[i].cover))),beforeHeld=held.units,affected=new Set(),rejections={stale:0,overlapInsufficient:0,duplicate:0},examples=[];let firstDuplicate=false;
  // Explicit bounded local experiment; not actors, roads, occupations or manufactured materials.
  for(const i of layout.disturbanceCells.slice().sort((a,b)=>a-b)){let r=resourceQuery(i);if(!r.access)continue;const beforeWood=r.claims.timber.accessible,beforeBrowse=r.claims.browse.accessible;
   const wood=Math.floor(beforeWood*P.withdrawalFractions.timber);
   if(wood>0){const woodPlan=planResource(input(i,'timber',wood,r.access)),oldBrowse=beforeBrowse>0?planResource(input(i,'browse',beforeBrowse,r.access)):null;const lot=commitResource(woodPlan);affected.add(i);if(!firstDuplicate){try{commitResource(woodPlan);throw Error('unexpected acceptance');}catch(e){req(/duplicate/.test(e.message),'duplicate check');rejections.duplicate++;firstDuplicate=true;}}
    r=resourceQuery(i);if(oldBrowse){try{commitResource(oldBrowse);throw Error('unexpected acceptance');}catch(e){req(/stale/.test(e.message),'stale check');rejections.stale++;}
     if(r.claims.browse.accessible<beforeBrowse){try{planResource(input(i,'browse',beforeBrowse,r.access));throw Error('overlap unexpectedly accepted');}catch(e){req(/insufficient|reserve/.test(e.message),'overlap check');rejections.overlapInsufficient++;}if(examples.length<5)examples.push({cell:i,beforeWood,beforeBrowse,woodCommitted:lot.quantity,browseAfterWood:r.claims.browse.accessible});}}
   }
   for(const kind of ['browse','forage','seed-forage']){r=resourceQuery(i);const amount=Math.floor(r.claims[kind].accessible*P.withdrawalFractions[kind]);if(amount>0){commitResource(planResource(input(i,kind,amount,r.access)));affected.add(i);}}
  }
  const afterCover=sum(layout.disturbanceCells.map(i=>sum(cells[i].cover)));return {id:scope+':controlled-withdrawal:'+day,day,patch:layout.disturbanceCenter,eligiblePatchCells:layout.disturbanceCells.length,affectedCells:affected.size,beforeCover,afterCover,heldUnits:held.units-beforeHeld,byKind:cp(held.byKind),lotCount:held.lotCount,rejections,examples,qualification:'actual native debits to one declared controlled recipient; independent of any human or animal; no food or physical material units'};
 }
 function step({rain=.01,evap=.005,temperature=15,light=.8,disturbance=0}={}){
 req([temperature,light,disturbance].every(Number.isFinite)&&light>=0&&light<=1&&disturbance>=0&&disturbance<=1,'ecological forcing');const s=land.step({rain,evap});water=s.water;
 const actual=advancePropagules(cells,layout,grid,{scope,day:day+1,heights:descriptor.heights,water,moisture:s.moisture,forcing:{temperature,light,disturbance},disturbance:options.localDisturbance===true,onCellFlux:tracker.applyCell});cells=actual.cells;habitatFlux=actual.habitatFlux;seedFlux=actual.seedFlux;if(actual.disturbanceReceipt)disturbanceReceipt=actual.disturbanceReceipt;for(const k of ['transported','blocked','decayed','germinated','produced','disturbedUnits'])for(let j=0;j<5;j++)seedHistory[k][j]+=seedFlux[k][j];seedHistory.transferEdges+=seedFlux.transferEdges;
 day++;revision++;history.push({rain,evap,temperature,light,disturbance});if(day===P.controlDay&&options.localWithdrawal===true)control=runControl();
 req(Math.abs(total()-initial)<1e-8&&cells.every(p=>p.nutrient>=-1e-12&&p.detritus>=0&&p.cover.every(x=>x>=0)&&sum(p.cover)<=1+1e-12&&p.seeds.every(x=>Number.isSafeInteger(x)&&x>=0)),'community pool invariant');tracker.verify(cells);return snapshot();
 }
 function snapshot(){const structure=tracker.snapshot(cells),community=surveyCommunity(cells,tracker,layout,ctx(),held,control);
 return {day,revision,habitatFlux:cp(habitatFlux),succession:successionSummary(cells,layout,day,cp(seedFlux),cp(seedHistory),cp(disturbanceReceipt)),structure,community,resourceLots:cp(lots),cells:cp(cells),land:land.snapshot(),history:cp(history),poolError:total()-initial,guilds:GUILDS.map((g,j)=>({id:g.id,cover:cells.reduce((s,p)=>s+p.cover[j],0)})),materialExports:[],exportedEquivalent:0,environmentEquivalent:total(),livingEquivalent:livingTotal(),initialEquivalent:initial,resourceHeldEquivalent:held.units/Q,unitsPerEquivalent:10000};}
 // Old direct crop/cover operations are intentionally not a bypass of the actual stage partition.
 return {step,snapshot,resourceQuery,planResource,commitResource,planHarvest(){throw Error('community resource transaction required');},commitHarvest(){throw Error('community resource transaction required');},commitCropBatch(){throw Error('community crop admission not qualified');},applySitePatch(){throw Error('community physical source immutable');}};
}
