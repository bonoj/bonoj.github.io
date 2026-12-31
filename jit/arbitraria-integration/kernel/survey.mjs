// IV001 generic core, deterministically adapted from pinned LND source. No consumer-specific authority.
import {fingerprint} from './identity.mjs';
const EPS=1e-8,rot=([x,z],h)=>[x*Math.cos(h)+z*Math.sin(h),-x*Math.sin(h)+z*Math.cos(h)],local=([x,z],h)=>[x*Math.cos(h)-z*Math.sin(h),x*Math.sin(h)+z*Math.cos(h)],hypot=Math.hypot;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pos=(p,u,v)=>{const [x,z]=rot([u,v],p.angle);return [p.x+x,p.z+z];};
const clearance=(x,z,b)=>{const [u,v]=local([x-b.x,z-b.z],b.angle??0);return hypot(Math.max(0,Math.abs(u)-b.width/2),Math.max(0,Math.abs(v)-b.depth/2));};
const circleHit=(p,a)=>clearance(p.x,p.z,a)<p.r;
const rectHit=(a,b,margin=.25)=>{const axes=[rot([1,0],a.angle??0),rot([0,1],a.angle??0),rot([1,0],b.angle??0),rot([0,1],b.angle??0)],dot=(x,y)=>x[0]*y[0]+x[1]*y[1],rad=(r,axis)=>Math.abs(dot(rot([1,0],r.angle??0),axis))*r.width/2+Math.abs(dot(rot([0,1],r.angle??0),axis))*r.depth/2;return axes.every(ax=>Math.abs(dot([a.x-b.x,a.z-b.z],ax))<rad(a,ax)+rad(b,ax)+margin);};
const types=['bounds','water','relief','directPlane','building','plant','cultivation','extraction','route','accessBounds','accessWater','accessGrade','accessOccupied','stance','servicePlane'];
const hard=['bounds','building','plant','cultivation','extraction','route','accessBounds','accessOccupied'];
const stable=(a,b)=>a.localeCompare(b,'en'),uid=(r,k,n,side,profile)=>profile+':'+r.id+':'+k+'/'+n+':'+(side<0?'left':'right');
const zero=()=>Object.fromEntries(types.map(k=>[k,0]));
function sampleRect(p,step){
 const nx=Math.ceil(p.width/step),nz=Math.ceil(p.depth/step),out=[];
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)out.push(pos(p,-p.width/2+i*p.width/nx,-p.depth/2+j*p.depth/nz));return out;
}
function index(items,radius,cell=8){
 const bins=new Map(),key=(x,z)=>x+':'+z;
 for(const o of items){const r=radius(o);for(let i=Math.floor((o.x-r)/cell);i<=Math.floor((o.x+r)/cell);i++)for(let j=Math.floor((o.z-r)/cell);j<=Math.floor((o.z+r)/cell);j++){const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}}
 return (x,z,r)=>{const a=new Set();for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++)for(const o of bins.get(key(i,j))??[])a.add(o);return [...a];};
}
function samplePath(points,step=.45){const out=[];let length=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/step));length+=d;for(let j=i===1?0:1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}return {samples:out,length};}
function indices(snapshot){return {build:index(snapshot.buildings,b=>hypot(b.width,b.depth)/2+.3),ob:index(snapshot.obstacles,b=>b.r),roads:index(snapshot.road,b=>b.r)};}
function facts(snapshot,pad,profile,idx,step){
 const pts=sampleRect(pad,step),ys=pts.map(([x,z])=>snapshot.elevation(x,z)),ws=pts.map(([x,z])=>snapshot.waterDepth(x,z)),low=Math.min(...ys),high=Math.max(...ys),water=Math.max(...ws),relief=high-low;
 const bounds=pts.some(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>snapshot.half-1),r=hypot(pad.width,pad.depth)/2+.3;
 const bs=idx.build(pad.x,pad.z,r).filter(b=>rectHit(pad,b)).sort((a,b)=>stable(a.id,b.id)),obs=idx.ob(pad.x,pad.z,r).filter(o=>circleHit(o,pad)),roads=idx.roads(pad.x,pad.z,r).filter(o=>circleHit(o,pad));
 const reasons=[];if(bounds)reasons.push('bounds');if(water>profile.waterLimit)reasons.push('water');if(relief>profile.reliefLimit)reasons.push('relief');if(relief>profile.directLimit)reasons.push('directPlane');if(bs.length)reasons.push('building');
 for(const k of ['plant','cultivation','extraction'])if(obs.some(o=>o.kind===k))reasons.push(k);if(roads.length)reasons.push('route');
 return {reasons,low,high,relief,water,level:(low+high)/2,samples:pts.length,collisions:{buildings:bs.map(o=>o.id),plant:obs.filter(o=>o.kind==='plant').map(o=>o.cell),cultivation:obs.filter(o=>o.kind==='cultivation').length,extraction:obs.filter(o=>o.kind==='extraction').length,road:roads.length}};
}
// LND07: reusable native parcel and approach probes for non-rigid ground uses.
// Same indexed occupation, native samples and access rules; no new landscape.
export function inspectGroundFootprint(snapshot,pad,{waterLimit=.02,reliefLimit=1e6,directLimit=1e6}={}){
 const profile={waterLimit,reliefLimit,directLimit},idx=indices(snapshot),coarse=facts(snapshot,pad,profile,idx,.55),refined=facts(snapshot,pad,profile,idx,.275);
 return {coarse,refined,reasons:[...new Set([...coarse.reasons,...refined.reasons])],water:Math.max(coarse.water,refined.water),relief:Math.max(coarse.relief,refined.relief)};
}
export function inspectGroundApproach(snapshot,paths,{waterLimit=.02,gradeLimit=.25,radius=.4}={}){
 const idx=indices(snapshot),all=paths.map(p=>samplePath(p,.35));let maxWater=0,maxGrade=0,hit=0,bounds=false;
 for(const path of all){let prev=null;for(const [x,z]of path.samples){const y=snapshot.elevation(x,z);maxWater=Math.max(maxWater,snapshot.waterDepth(x,z));bounds||=Math.max(Math.abs(x),Math.abs(z))>snapshot.half-1;if(prev){const d=hypot(x-prev[0],z-prev[1]);if(d>EPS)maxGrade=Math.max(maxGrade,Math.abs(y-prev[2])/d);}prev=[x,z,y];if(idx.build(x,z,radius).some(b=>clearance(x,z,b)<radius)||idx.ob(x,z,radius).some(o=>hypot(x-o.x,z-o.z)<o.r+radius))hit++;}}
 const reasons=[];if(bounds)reasons.push('access bounds');if(maxWater>waterLimit)reasons.push('wet access');if(maxGrade>gradeLimit)reasons.push('access grade');if(hit)reasons.push('occupied access');
 return {maxWater,maxGrade,hit,bounds,length:all.reduce((a,b)=>a+b.length,0),samples:all.reduce((a,b)=>a+b.samples.length,0),reasons};
}
export function parcelOverlap(a,b,margin=.05){return rectHit(a,b,margin);}
export function parcelClearance(x,z,b){return clearance(x,z,b);}
export function parcelPathSamples(points,step=.35){return samplePath(points,step).samples;}
export function patchDescriptor(candidate,frame,sourceCommit,tick=144){if(!Number.isSafeInteger(tick)||tick<0)throw Error('source tick');
 const {pad,access}=candidate,half=(frame.size-1)*frame.spacing/2,points=[pos(pad,-pad.width/2,-pad.depth/2),pos(pad,pad.width/2,-pad.depth/2),pos(pad,-pad.width/2,pad.depth/2),pos(pad,pad.width/2,pad.depth/2),...(access?.paths.flat()??[])],xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),grid=v=>clamp(v,0,frame.size-1);
 const i0=grid(Math.floor((Math.min(...xs)-8+half)/frame.spacing)),i1=grid(Math.ceil((Math.max(...xs)+8+half)/frame.spacing)),j0=grid(Math.floor((Math.min(...zs)-8+half)/frame.spacing)),j1=grid(Math.ceil((Math.max(...zs)+8+half)/frame.spacing));
 const descriptor={schema:1,sourceCommit,tick,sourceGrid:{size:frame.size,spacing:frame.spacing,half,i0,i1,j0,j1},worldBounds:{x0:i0*frame.spacing-half,x1:i1*frame.spacing-half,z0:j0*frame.spacing-half,z1:j1*frame.spacing-half},candidateId:candidate.id,facilityId:candidate.facility?.id??null,routeId:candidate.route,role:'read-only survey proposal; no terrain, occupation or inventory mutation',sourceResolutionNotice:'sub-grid interpolation is not new terrain measurement'};
 return {...descriptor,id:fingerprint(descriptor)};
}
