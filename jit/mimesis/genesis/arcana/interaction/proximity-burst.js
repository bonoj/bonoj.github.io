// Proximity and manual diagnostic share precisely the same impact receiver.
export function createProximityBurst({actor,systems,impact,radius=2.5}){
 let count=0,last=null,nearest=null,attempts=0,active=0,frames=0,error=null,manual=0,rejected=0;
 const failed=new Set();
 function scan(){
  const a=actor(),targets=[];
  if(!Number.isFinite(a.x)||!Number.isFinite(a.z))throw Error('Invalid Wanderer geological coordinates');
  for(let index=0;index<systems.length;index++){
   const system=systems[index];
   for(const target of system.blastTargets()){
    if(![target.x,target.y,target.z].every(Number.isFinite))continue;
    targets.push({system,target,key:index+':'+target.id,distance:Math.hypot(a.x-target.x,a.z-target.z)});
   }
  }
  targets.sort((a,b)=>a.distance-b.distance);
  nearest=targets[0]?.distance??null;active=targets.length;return targets;
 }
 function burst(t,force=false){
  if(!force&&failed.has(t.key))return false;
  attempts++;
  try{
   if(impact({system:t.system,target:t.target,magnitude:1})){count++;last={id:t.target.id,x:t.target.x,y:t.target.y,z:t.target.z,distance:t.distance};failed.delete(t.key);return true}
   rejected++;failed.add(t.key);return false;
  }catch(e){error=String(e?.stack||e);failed.add(t.key);return false}
 }
 function update(){frames++;try{for(const t of scan()){if(t.distance>radius)break;burst(t)}}catch(e){error=String(e?.stack||e)}}
 function test(){manual++;try{const t=scan()[0];return t?burst(t,true):false}catch(e){error=String(e?.stack||e);return false}}
 return {update,test,inspect:()=>({name:'Proximity burst',revision:'M0011',radius,metric:'horizontal distance; elevation ignored',frames,count,attempts,manual,rejected,active,nearest,last,error})};
}
