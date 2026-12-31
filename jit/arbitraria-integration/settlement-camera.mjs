// Presentation-only camera rig math. No world time, source edits or simulation effects.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),mix=(a,b,t)=>a+(b-a)*t;
export function cameraAxes(angle,tilt){return {right:[Math.cos(angle),0,-Math.sin(angle)],up:[-Math.sin(angle)*Math.sin(tilt),Math.cos(tilt),-Math.cos(angle)*Math.sin(tilt)],back:[Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)]};}
export function viewportScale(aspect){return Math.max(1,.85/aspect);}
export function fitView(points,target,{aspect,fov=43,angle,tilt,marginX=.80,marginY=.84,minDistance=9,maxDistance=690}){
 if(!points.length||!Number.isFinite(aspect)||aspect<=0)throw Error('camera fit viewport');
 const {right,up,back}=cameraAxes(angle,tilt),tan=Math.tan(fov*Math.PI/360);let actual=0;
 for(const p of points){const v=p.map((x,i)=>x-target[i]),a=dot(v,right),b=dot(v,up),z=dot(v,back);actual=Math.max(actual,z+.15,z+Math.abs(a)/(tan*aspect*marginX),z+Math.abs(b)/(tan*marginY));}
 return {target:[...target],angle,tilt,distance:clamp(actual/viewportScale(aspect),minDistance,maxDistance)};
}
export function viewportCoordinates(point,pose,aspect,fov=43){const {right,up,back}=cameraAxes(pose.angle,pose.tilt),v=point.map((x,i)=>x-pose.target[i]),d=pose.distance*viewportScale(aspect)-dot(v,back),tan=Math.tan(fov*Math.PI/360);return {x:dot(v,right)/(d*tan*aspect),y:dot(v,up)/(d*tan),depth:d};}
export function interpolatePose(a,b,t){const u=clamp(t,0,1);if(u===0)return {...a,target:[...a.target]};if(u===1)return {...b,target:[...b.target]};const s=u*u*(3-2*u),delta=Math.atan2(Math.sin(b.angle-a.angle),Math.cos(b.angle-a.angle));return {target:a.target.map((x,i)=>mix(x,b.target[i],s)),distance:Math.exp(mix(Math.log(a.distance),Math.log(b.distance),s)),angle:a.angle+delta*s,tilt:mix(a.tilt,b.tilt,s)};}
export function panDelta({dx,dy,distance,angle,tilt,aspect,height,fov=43}){const scale=2*distance*viewportScale(aspect)*Math.tan(fov*Math.PI/360)/Math.max(1,height),{right}=cameraAxes(angle,tilt),vertical=dy*scale/Math.max(.22,Math.sin(tilt));return [-dx*scale*right[0]-vertical*Math.sin(angle),-dx*scale*right[2]-vertical*Math.cos(angle)];}
export function clampFocus(x,z,half=252){return [clamp(x,-half,half),clamp(z,-half,half)];}
