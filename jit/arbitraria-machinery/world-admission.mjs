// MCH06 frozen public A007 read-only admission audit. Reconstruct actual
// occupied/visible footprint, routes, cultivation/extraction and plant roots
// from the same source rules as regional-view.mjs. No terrain edits or placement by fiat.
import {makeRoute,evaluateTerrainMotion,footContactReceipt} from '../arbitraria-visual/portable/v2/visual-route-motion.mjs';
const hash=(i,j)=>{let n=Math.imul(i+1,374761393)^Math.imul(j+1,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
const hypot=Math.hypot,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rot=([x,z],h)=>[Math.cos(h)*x+Math.sin(h)*z,-Math.sin(h)*x+Math.cos(h)*z],local=([x,z],h)=>[Math.cos(h)*x-Math.sin(h)*z,Math.sin(h)*x+Math.cos(h)*z];
const clearance=(x,z,b)=>{const [u,v]=local([x-b.x,z-b.z],b.angle??0);return hypot(Math.max(0,Math.abs(u)-b.width/2),Math.max(0,Math.abs(v)-b.depth/2));};
function rectsOverlap(a,b,margin=.25){const axes=[rot([1,0],a.angle),rot([0,1],a.angle),rot([1,0],b.angle),rot([0,1],b.angle)];const dot=(x,y)=>x[0]*y[0]+x[1]*y[1];const rad=(r,ax)=>Math.abs(dot(rot([1,0],r.angle),ax))*r.width/2+Math.abs(dot(rot([0,1],r.angle),ax))*r.depth/2;return axes.every(ax=>Math.abs(dot([a.x-b.x,a.z-b.z],ax))<rad(a,ax)+rad(b,ax)+margin);}
function circleOverlaps(p,pad){const [u,v]=local([p.x-pad.x,p.z-pad.z],pad.angle);return hypot(Math.max(0,Math.abs(u)-pad.width/2),Math.max(0,Math.abs(v)-pad.depth/2))<p.r;}
export function frozenSnapshot(growth,frame,tick=144){
 const n=frame.size,S=(n-1)*frame.spacing,s=frame.spacing,half=S/2,depth=frame.depth.map((v,i)=>frame.ocean[i]?Math.max(0,-frame.heights[i]):v);
 const sample=(a,x,z)=>{const u=clamp((x+half)/s,0,n-1),v=clamp((z+half)/s,0,n-1),i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),p=u-i,q=v-j,k=j*n+i;return a[k]*(1-p)*(1-q)+a[k+1]*p*(1-q)+a[k+n]*(1-p)*q+a[k+n+1]*p*q;};
 const elevation=(x,z)=>sample(frame.heights,x,z),waterDepth=(x,z)=>Math.abs(x)>half||Math.abs(z)>half?0:sample(depth,x,z),pos=i=>[(i%n)*s-half,Math.floor(i/n)*s-half];
 const buildings=growth.buildings.map(b=>({...b,width:b.size[0],depth:b.size[2]})),rolesAt=b=>b.born>tick||growth.stagedConstruction&&(b.commissioned==null||tick<b.commissioned||b.abandonedTick!=null&&tick>=b.abandonedTick)?null:b.converted!=null&&tick>=b.converted?b.role:(b.originalRole??b.role);
 const physical=buildings.filter(b=>growth.stagedConstruction?Boolean(b.stageHistory?.findLast(e=>e.tick<=tick)&&!['cancelled','salvaged'].includes(b.stageHistory.findLast(e=>e.tick<=tick).stage)):b.born<=tick),facilities=physical.filter(b=>rolesAt(b)).map(b=>({id:b.id,site:b.site,role:rolesAt(b),x:b.x,z:b.z,width:b.width,depth:b.depth,angle:b.angle??0}));
 const routes=(growth.infrastructure??[]).filter(r=>r.path.length&&r.born<=tick&&[r.from,r.to].every(id=>facilities.some(b=>b.site===id))).map((r,index)=>makeRoute({id:r.id??(r.from+'→'+r.to+':'+index),from:r.from,to:r.to,points:r.path.map(i=>{const [x,z]=pos(i);return [x,frame.heights[i],z];})})).filter(Boolean);
 const farms=(growth.cultivationFrames??[]).findLast(f=>f.tick<=tick)?.plots??[],activeFarms=new Set(farms.map(p=>p[0])),blocked=f=>{const [x,z]=pos(f[0]);return {x,z,r:s*.46*Math.sqrt(Math.max(0,Math.min(1,f[1])))+.30,kind:'cultivation'};};
 const obstacles=farms.map(blocked);for(const [t,cell] of growth.extractionEvents??[]){if(t<=tick){const [x,z]=pos(cell);obstacles.push({x,z,r:s*.42+.30,kind:'extraction'});}}
 let plantCount=0;for(let j=0;j<5;j++)for(let i=0;i<n*n;i++){if(frame.ocean[i]||depth[i]>.35)continue;for(let k=0;k<2;k++){if(hash(i,k+j*29)>frame.cover[i][j]*1.5)continue;const x=clamp((i%n-(n-1)/2)*s+(hash(i,k+100)-.5)*s,-half,half),z=clamp((Math.floor(i/n)-(n-1)/2)*s+(hash(i,k+200)-.5)*s,-half,half);if(sample(depth,x,z)>.35||buildings.some(b=>{const [u,v]=local([x-b.x,z-b.z],b.angle??0);return Math.abs(u)<b.width/2+2.2&&Math.abs(v)<b.depth/2+2.2;}))continue;plantCount++;if(activeFarms.has(i))continue;const r=hash(i,k+300),h=j<2?3.5+r*4.5:.4+r*.4;obstacles.push({x,z,r:j<2?h*.65:.55,kind:'plant',cell:i});}}
 // AABB samples along every admitted route prevent fixture obstruction of travel.
 const road=[];for(const r of routes)for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],steps=Math.max(1,Math.ceil(hypot(b[0]-a[0],b[2]-a[2])/.6));for(let j=0;j<=steps;j++)road.push({x:a[0]+(b[0]-a[0])*j/steps,z:a[2]+(b[2]-a[2])*j/steps,r:.65,kind:'route'});}
 return {tick,extent:S,half,elevation,waterDepth,buildings:physical,facilities,routes,obstacles,road,plantCount,farmCount:farms.length};
}
export function auditWorkface(snapshot,{width,depth,controlX=0}){
 const {elevation,waterDepth,half,facilities,routes,buildings,obstacles,road}=snapshot,shops=facilities.filter(b=>b.role==='workshop'),counts={routeSamples:0,nearWorkshop:0,actorSupport:0,padCandidates:0,water:0,relief:0,bounds:0,building:0,plant:0,cultivation:0,extraction:0,route:0,admitted:0},candidates=[];
 // A deterministic station on a real admitted route, and explicit clear pad beside it.
 for(const r of routes){const N=Math.max(1,Math.ceil(r.length/1.7));for(let k=1;k<N;k++){const cycle=k/N;counts.routeSamples++;const motion=evaluateTerrainMotion({route:r,cycle,motion:'idle',elevation}),[x,y,z]=motion.root,matching=shops.map(b=>({b,d:clearance(x,z,b)})).filter(o=>o.d>=1.35&&o.d<=18).sort((a,b)=>a.d-b.d||a.b.id.localeCompare(b.b.id));if(!matching.length)continue;counts.nearWorkshop++;
  if(waterDepth(x,z)>.08||buildings.some(b=>clearance(x,z,b)<.65)||Math.hypot(elevation(x+.5,z)-elevation(x-.5,z),elevation(x,z+.5)-elevation(x,z-.5))>.25)continue;
  const feet=footContactReceipt(motion,elevation);if(Math.max(feet.left.error,feet.right.error)>.01)continue;counts.actorSupport++;
  for(const side of [-1,1]){counts.padCandidates++;const h=motion.heading+side*Math.PI/2,[dx,dz]=rot([controlX,depth/2+.95],h),pad={x:x-dx,z:z-dz,angle:h,width,depth};
   const samplePoints=[];for(let u=-width/2;u<width/2+EPS;u+=Math.min(1.1,width/Math.ceil(width/1.1)))for(let v=-depth/2;v<depth/2+EPS;v+=Math.min(1.1,depth/Math.ceil(depth/1.1))){const [a,b]=rot([u,v],h);samplePoints.push([pad.x+a,pad.z+b]);}
   const corners=[[-width/2,-depth/2],[-width/2,depth/2],[width/2,-depth/2],[width/2,depth/2]].map(p=>{const [a,b]=rot(p,h);return [pad.x+a,pad.z+b];});samplePoints.push(...corners);
   let reason=null;if(samplePoints.some(([a,b])=>Math.max(Math.abs(a),Math.abs(b))>half-1))reason='bounds';else if(samplePoints.some(([a,b])=>waterDepth(a,b)>.06))reason='water';
   const heights=samplePoints.map(([a,b])=>elevation(a,b)),low=Math.min(...heights),high=Math.max(...heights);
   if(!reason&&high-low>.55)reason='relief';
   if(!reason&&buildings.some(b=>rectsOverlap(pad,b)))reason='building';
   if(!reason){const q=obstacles.find(p=>circleOverlaps(p,pad));if(q)reason=q.kind;}
   if(!reason&&road.some(p=>circleOverlaps(p,pad)))reason='route';
   if(reason){counts[reason]++;continue;}
   counts.admitted++;const b=matching[0].b;candidates.push({facility:{id:b.id,site:b.site,role:b.role,distance:matching[0].d,position:[b.x,elevation(b.x,b.z),b.z]},route:r.id,cycle,actor:{root:motion.root,heading:motion.heading,feet},pad:{...pad,level:high+.05,relief:high-low,pierFeet:corners.map(([x,z])=>[x,elevation(x,z),z])},score:matching[0].d+(high-low)*5});
  }
 }}
 candidates.sort((a,b)=>a.score-b.score||a.facility.id.localeCompare(b.facility.id)||a.route.localeCompare(b.route)||a.cycle-b.cycle);return {schema:1,tick:snapshot.tick,authority:'read-only world geometry spot audit; illustrative scenario only',rules:{width,depth,controlX,maxRelief:.55,maxWater:.06,routeClearance:.65,conservativePlantRadius:'0.65*h trees or .55 shrubs',noCanonicalMutation:true},counts,world:{facilities:facilities.length,shops:shops.length,routes:routes.length,plants:snapshot.plantCount,farmPlots:snapshot.farmCount},selected:candidates[0]??null,alternatives:candidates.slice(0,5),status:candidates.length?'admitted-clear-support-pad':'blocked:no-compatible-clear-pad'};
}
const EPS=1e-8;
