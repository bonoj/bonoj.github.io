// Regional occupation consumes the local engine's actual selected reuse event.
// No invented conversion and no change to paid regional fabric/geometry.
export function applyConversion(buildings,site,localEvent,tick){
 if(localEvent?.rule!=='reuse'||!localEvent.decision?.selected)return null;
 const {target,role}=localEvent.decision.selected,id=site+':'+target,b=buildings.find(x=>x.id===id);
 if(!b||!b.fabricId||b.role!=='workshop'||!['market','warehouse'].includes(role)||b.converted!==null||tick<b.born)throw Error('regional conversion identity');
 const from=b.role;b.role=role;b.converted=tick;
 return {tick,id,site,from,to:role,fabricId:b.fabricId,localEvent:localEvent.id,localTick:localEvent.tick,kind:'occupation-conversion',regionalMaterialCost:0};
}
export function roleAt(building,tick){if(tick<building.born||('commissioned' in building&&(building.commissioned===null||tick<building.commissioned||building.abandonedTick!==null&&tick>=building.abandonedTick)))return null;return building.converted!==null&&building.converted!==undefined&&tick>=building.converted?building.role:(building.originalRole??building.role);}
