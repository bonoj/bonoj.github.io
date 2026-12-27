// Shared physical dimensions in specimen-local coordinates; rain travels along -Z.
export const roof=Object.freeze({x:0,y:0,z:.55,width:1.65,height:1.1,depth:.08});
export function occluded(x,y,parts=[roof]){return parts.some(p=>p.z-p.depth/2>0&&Math.abs(x-p.x)<=p.width/2&&Math.abs(y-p.y)<=p.height/2)}
export function assemblyExposure(u,v,parts=[roof]){return occluded((u-.5)*3.5,(v-.5)*3.5,parts)?1:0}
