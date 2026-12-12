// Proximity is a horizontal geological-space radius, independent of elevation.
export function createProximityBurst({actor,systems,impact,radius=2.5}){
 let count=0,last=null,nearest=null,attempts=0,active=0;
 function update(){
  const a=actor();if(!Number.isFinite(a.x)||!Number.isFinite(a.z))return;
  nearest=null;active=0;
  for(const system of systems){
   for(const target of system.blastTargets()){
    if(![target.x,target.y,target.z].every(Number.isFinite))continue;
    active++;
    const distance=Math.hypot(a.x-target.x,a.z-target.z);
    if(nearest===null||distance<nearest)nearest=distance;
    if(distance>radius)continue;
    attempts++;
    if(impact({system,target,magnitude:1})){count++;last={id:target.id,x:target.x,y:target.y,z:target.z,distance};}
   }
  }
 }
 return {update,inspect:()=>({name:'Proximity burst',radius,metric:'horizontal distance; elevation ignored',count,attempts,active,nearest,last})};
}
