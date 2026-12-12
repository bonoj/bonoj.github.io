// Geological-space proximity. Use exact live creature centers and one-shot destruction.
export function createProximityBurst({actor,systems,impact,radius=1.25}){
 let count=0,last=null;
 function update(){
  const a=actor(),y=a.y+.2;
  if(![a.x,y,a.z].every(Number.isFinite))return;
  for(const system of systems){
   for(const target of system.blastTargets()){
    if(![target.x,target.y,target.z].every(Number.isFinite))continue;
    // Ground and flying creatures use horizontal approach, with a vertical reach
    // generous enough for nearby hovering organisms but not the opposite hemisphere.
    if(Math.hypot(a.x-target.x,a.z-target.z)>radius||Math.abs(y-target.y)>2.5)continue;
    if(impact({system,target,magnitude:1})){count++;last={id:target.id,x:target.x,y:target.y,z:target.z};}
   }
  }
 }
 return {update,inspect:()=>({name:'Proximity burst',radius,verticalReach:2.5,count,last})};
}
