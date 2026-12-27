// Shared physical dimensions in specimen-local coordinates; rain travels along -Z.
export const roof=Object.freeze({x:0,y:0,z:.55,width:1.65,height:1.1,depth:.08});
export function occluded(x,y,parts=[roof]){return parts.some(p=>p.z-p.depth/2>0&&Math.abs(x-p.x)<=p.width/2&&Math.abs(y-p.y)<=p.height/2)}
export function assemblyExposure(u,v,parts=[roof]){return occluded((u-.5)*3.5,(v-.5)*3.5,parts)?1:0}

export const slope=.24;
export function createCoupled(make,W=256,H=256){
 const plate=make(W,H,null,'rolled',true,true,'iron',assemblyExposure);
 const canopy=make(W,H,null,'rolled',true,true,'copper');
 const ratio=roof.width*roof.height/(3.5*3.5);
 let discharged=0;
 return {plate,canopy,step(w,s){
 canopy.step(w,s);
 const drip=canopy.drainDown(Math.sin(slope)*.5);
 const y=Math.max(0,Math.floor((.5-roof.height/7)*H));
 for(let x=0;x<W;x++){const px=Math.min(W-1,Math.floor((.5+((x+.5)/W-.5)*roof.width/3.5)*W));const q=drip[x]*ratio;plate.addWater(px,y,q);discharged+=q}
 plate.step(w,s);
 },snapshot(){return {schema:1,plate:plate.snapshot(),canopy:canopy.snapshot(),discharged}},restore(s){if(s.schema!==1||!Number.isFinite(s.discharged)||s.discharged<0)throw Error('Invalid assembly snapshot');const old=this.snapshot();try{plate.restore(s.plate);canopy.restore(s.canopy);discharged=s.discharged}catch(e){plate.restore(old.plate);canopy.restore(old.canopy);throw e}},stats:()=>({discharged,roofWater:canopy.waterTotal(),plateWater:plate.waterTotal()}),reset(){plate.reset();canopy.reset();discharged=0}};
}
