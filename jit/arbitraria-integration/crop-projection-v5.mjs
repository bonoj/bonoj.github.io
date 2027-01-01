// AGR03: morphology of generic-food standing crop representatives.
// Native cultivation is the authority; these are stable, noncolliding specimen
// cohorts, not species claims, seed lots, biomass, additional yields or harvests.
import {cropForm} from './cultivation-work-v1.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sq=x=>x*x;
const hash=(a,b=0,c=0)=>{let h=Math.imul(a+1987,73856093)^Math.imul(b+311,19349663)^Math.imul(c+7,83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;};
export const CROP_GRAMMARS=Object.freeze({cereal:{role:'generic-food',form:'tillering cereal with culms, blades and grain heads',radius:.32,height:.93},broadleaf:{role:'generic-food',form:'cupped broadleaf rosette with petioles and emergent central leaves',radius:.32,height:.37}});
export function rowStations(cell,coverage,size,spacing){const half=(size-1)*spacing/2,x=cell%size*spacing-half,z=Math.floor(cell/size)*spacing-half,r=spacing*.46*Math.sqrt(clamp(coverage,0,1));return {cell,x,z,r,rows:Array.from({length:5},(_,k)=>z-r+2*r*(k+1)/6)};}
export function buildCropGrammar(T,type){
 if(!CROP_GRAMMARS[type])throw Error('unknown crop form');const p=[],c=[];let stems=0,leaves=0,heads=0;
 const color=x=>new T.Color(x),tri=(a,b,d,col)=>{for(const v of [a,b,d]){p.push(...v);c.push(col.r,col.g,col.b);}};
 // Closed tapered culm or spindle; rings around the actual local growth axis.
 function tube(a,b,rings,sides,cols){const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize(),u=new T.Vector3(1,0,0);if(Math.abs(dir.x)>.8)u.set(0,0,1);u.addScaledVector(dir,-u.dot(dir)).normalize();const v=dir.clone().cross(u),pts=rings.map(([t,r])=>Array.from({length:sides},(_,k)=>A.clone().lerp(B,t).addScaledVector(u,r*Math.cos(k*Math.PI*2/sides)).addScaledVector(v,r*Math.sin(k*Math.PI*2/sides)).toArray()));
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){let n=(i+1)%sides,a=pts[j][i],b=pts[j][n],d=pts[j+1][i],e=pts[j+1][n],col=cols[(i+j)%cols.length];if(rings[j][1]!==0)tri(a,b,d,col);if(rings[j+1][1]!==0)tri(b,e,d,col);}
  if(rings[0][1]>0)for(let i=0;i<sides;i++)tri(A.toArray(),pts[0][(i+1)%sides],pts[0][i],cols[0]);if(rings.at(-1)[1]>0)for(let i=0;i<sides;i++)tri(B.toArray(),pts.at(-1)[i],pts.at(-1)[(i+1)%sides],cols[0]);
 }
 // A folded botanical lamina, not a billboard: curved centerline, raised
 // midrib, tapered opposing lobes, distinct shaded surface and silhouette.
 function blade(origin,angle,sections,tint){const [x,y,z]=origin,dx=Math.cos(angle),dz=Math.sin(angle),sideX=-dz,sideZ=dx,rows=sections.map(([l,h,w,fold])=>{let a=x+dx*l,b=z+dz*l;return [[a+sideX*w,y+h,b+sideZ*w],[a,y+h+fold,b],[a-sideX*w,y+h,b-sideZ*w]];});
  const leafTri=(a,b,d,col)=>tri(a,d,b,col);const light=tint.clone().multiplyScalar(1.14),shade=tint.clone().multiplyScalar(.80);for(let j=0;j<rows.length-1;j++){let a=rows[j],b=rows[j+1];if(sections[j][2]===0){leafTri(a[1],b[1],b[0],light);leafTri(a[1],b[2],b[1],shade);}else if(sections[j+1][2]===0){leafTri(a[0],a[1],b[1],light);leafTri(a[1],a[2],b[1],shade);}else{leafTri(a[0],a[1],b[0],light);leafTri(a[1],b[1],b[0],light);leafTri(a[1],a[2],b[1],shade);leafTri(a[2],b[2],b[1],shade);}}
  leaves++;
 }
 if(type==='cereal'){
  const colors=[color('#807b32'),color('#9c9346'),color('#655f2d')],grain=[color('#b58c45'),color('#d2b46b'),color('#927037')];
  for(let i=0;i<3;i++){let a=i*2.39996,h=[.68,.57,.76][i],x=Math.cos(a)*(.026+.015*i),z=Math.sin(a)*(.026+.015*i),top=[x+Math.cos(a)*.067,h,z+Math.sin(a)*.067];tube([x,0,z],top,[[0,.009],[1,.005]],3,colors);stems++;
   blade([x,.19+i*.035,z],a+.75,[[0,0,0,0],[.08,.06,.025,.008],[.17,.08,.018,.007],[.23,.015,0,0]],color('#7c853e'));
   blade([x+Math.cos(a)*.033,h*.62,z+Math.sin(a)*.033],a+3.1,[[0,0,0,0],[.055,.045,.018,.005],[.12,.075,.012,.004],[.17,.055,0,0]],color('#a5a45b'));
   tube([top[0],h-.012,top[2]],[top[0]+Math.cos(a)*.025,h+.15,top[2]+Math.sin(a)*.025],[[0,0],[.24,.025],[.67,.021],[1,0]],4,grain);heads++;
  }
 }else{
  const tones=[color('#46623c'),color('#66804a'),color('#7b914e')];for(let i=0;i<7;i++){const a=i*2.399963,l=.23+.035*Math.sin(i*2.1),height=.10+.045*Math.sin(i*1.7);blade([0,.018,0],a,[[0,0,0,0],[l*.31,height*.58,.048,.020],[l*.68,height,.067,.024],[l,height*.67,0,0]],tones[i%tones.length]);}
  for(let i=0;i<4;i++){let a=i*Math.PI/2+.35;blade([0,.015,0],a,[[0,0,0,0],[.045,.12,.040,.018],[.095,.23,.046,.022],[.12,.29,0,0]],tones[(i+1)%3]);}
  tube([0,0,0],[0,.16,0],[[0,.021],[.8,.025],[1,.009]],5,[color('#637f46')]);stems++;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();g.userData={type,stems,leaves,heads,triangles:p.length/9,form:CROP_GRAMMARS[type].form};return g;
}
function segmentDistance2(x,z,a,b){const dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1),0,1);return sq(x-a[0]-t*dx)+sq(z-a[2]-t*dz);}
function spatialClearance(plan,lanes,structures,step=4){
 const cells=new Map(),segments=[],boxes=[];const key=(x,z)=>Math.floor(x/step)+':'+Math.floor(z/step);
 function bin(kind,o,x0,z0,x1,z1){for(let z=Math.floor(z0/step);z<=Math.floor(z1/step);z++)for(let x=Math.floor(x0/step);x<=Math.floor(x1/step);x++){let k=x+':'+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push({kind,o});}}
 const seen=new Set();function path(points){if(!Array.isArray(points)||!points.length)return;for(let i=0;i<Math.max(1,points.length-1);i++){let a=points[i],b=points[Math.min(i+1,points.length-1)];if(!a?.every(Number.isFinite)||!b?.every(Number.isFinite)||a.length!==3||b.length!==3)continue;let id=[a[0],a[2],b[0],b[2]].join(':');if(seen.has(id))continue;seen.add(id);const r={a,b};segments.push(r);bin('path',r,Math.min(a[0],b[0])-.6,Math.min(a[2],b[2])-.6,Math.max(a[0],b[0])+.6,Math.max(a[2],b[2])+.6);}}
 for(const l of lanes??[])path(l.points??l.route?.points);for(const a of plan?.actors??[])path([a.point]);for(const a of plan?.assignments??[])for(const j of a.jobs??[]){if(j.route?.points)path(j.route.points);else if(j.station)path([j.station]);}
 for(const b of structures??[]){if(![b.x,b.z,b.width,b.depth].every(Number.isFinite))continue;let R=Math.hypot(b.width,b.depth)/2+.5;boxes.push(b);bin('box',b,b.x-R,b.z-R,b.x+R,b.z+R);}
 function clearance(x,z){let route=Infinity,structure=Infinity;for(const {kind,o} of cells.get(key(x,z))??[]){if(kind==='path')route=Math.min(route,Math.sqrt(segmentDistance2(x,z,o.a,o.b)));else{const dx=x-o.x,dz=z-o.z,c=Math.cos(o.angle??0),s=Math.sin(o.angle??0);structure=Math.min(structure,Math.hypot(Math.max(0,Math.abs(c*dx-s*dz)-o.width/2),Math.max(0,Math.abs(s*dx+c*dz)-o.depth/2)));}}return {route,structure};}
 return {clearance,segments:segments.length,structures:boxes.length};
}
export function createCropProjection(T,{size,spacing,field,surface,waterDepth,root,material,tileSize=20}){
 const geometries=Object.fromEntries(Object.keys(CROP_GRAMMARS).map(k=>[k,buildCropGrammar(T,k)])),tiles=new Map(),dummy=new T.Object3D(),tone=new T.Color();
 const worldHalf=(size-1)*spacing/2;let records=new Map(),last=null,updates=0,admitted=new Map(),clearanceIndex=null,planRef=null,byCell=new Map(),lifeKeys=new Map(),priorLifeCells=new Set(),lifeReceipt=null,visualState=new Map();
 function update(plots,{plan,lanes=[],structures=[],sourceTick,sourceRevision}={}){
  let start=performance.now();if(!plan||!Number.isInteger(plan.day)||!Array.isArray(plan.assignments))throw Error('actual daily crop plan required');planRef=plan;admitted=new Map(plots.filter(p=>p[1]>0));clearanceIndex=spatialClearance(plan,lanes,structures);
  let next=new Map(),bins=new Map(),rejected={edge:0,boundary:0,water:0,route:0,structure:0},typeCounts={cereal:0,broadleaf:0},groupCells=new Set(),weighted=0,shared=0,stable=0;
  for(const [cell,coverage] of admitted){const {x:cx,z:cz,r,rows}=rowStations(cell,coverage,size,spacing);weighted+=coverage;
   // Modelled morphology zones vary coherently across space; they are not actual commodities.
   const type=cropForm(cell,size,spacing),radius=CROP_GRAMMARS[type].radius;
   for(let row=0;row<rows.length;row++)for(let col=-3;col<=3;col++){
    const x=cx+col*.66+(hash(cell,row,col)-.5)*.10,z=rows[row];if(Math.abs(x)+radius>worldHalf||Math.abs(z)+radius>worldHalf){rejected.boundary++;continue;}if(Math.abs(x-cx)>r-.13||field.sample(x,z)>-(radius+.07)){rejected.edge++;continue;}
    if(waterDepth(x,z)>.10){rejected.water++;continue;}const q=clearanceIndex.clearance(x,z);if(q.route<radius+.16){rejected.route++;continue;}if(q.structure<radius+.12){rejected.structure++;continue;}
    const y=surface(x,z),id='crop:'+cell+':'+row+':'+col,angle=hash(cell,row,col+77)*Math.PI*2,scale=.83+.28*hash(cell,row,col+101),r0={id,cell,row,col,type,x,y,z,angle,scale,coverage};if(!Number.isFinite(y))throw Error('crop ground contact');next.set(id,r0);groupCells.add(cell);typeCounts[type]++;const old=records.get(id);if(old){shared++;if(old.x===x&&old.z===z&&old.angle===angle&&old.scale===scale&&old.type===type)stable++;}
    const key=Math.floor(x/tileSize)+':'+Math.floor(z/tileSize)+':'+type;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(r0);
   }
  }
  let rebuilt=0,reused=0,removed=0;
  for(const [key,old] of tiles)if(!bins.has(key)){root.remove(old.mesh);old.mesh.dispose();tiles.delete(key);removed++;}
  for(const [key,rows] of bins){rows.sort((a,b)=>a.id.localeCompare(b.id));const old=tiles.get(key),same=old&&rows.length===old.rows.length&&rows.every((r,i)=>{let q=old.rows[i];return r.id===q.id&&r.x===q.x&&r.y===q.y&&r.z===q.z&&r.angle===q.angle&&r.scale===q.scale;});if(same){reused++;continue;}
   let mesh=old?.mesh;if(!mesh||mesh.count!==rows.length){if(mesh){root.remove(mesh);mesh.dispose();}mesh=new T.InstancedMesh(geometries[rows[0].type],material,rows.length);mesh.name='standing crop '+key;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.projectionRole='physical';mesh.userData.cropForm=rows[0].type;root.add(mesh);}
   for(let i=0;i<rows.length;i++){const r=rows[i];dummy.position.set(r.x,r.y,r.z);dummy.rotation.set(0,r.angle,0);dummy.scale.setScalar(r.scale);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);let t=.86+.14*hash(r.cell,r.row,r.col+129);tone.setRGB(t,t*.99,t*.96);mesh.setColorAt(i,tone);}
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();tiles.set(key,{mesh,rows});rebuilt++;
  }
  byCell=new Map();for(const {mesh,rows} of tiles.values())rows.forEach((r,i)=>{if(!byCell.has(r.cell))byCell.set(r.cell,[]);byCell.get(r.cell).push({mesh,i,r});});lifeKeys.clear();visualState.clear();records=next;updates++;last={updates,day:plan.day,sourceTick,sourceRevision,planDigest:plan.digest,sourceCells:admitted.size,representedCells:groupCells.size,weightedCells:weighted,instances:next.size,types:typeCounts,batches:tiles.size,rebuilt,reused,removed,shared,stable,triangles:[...tiles.values()].reduce((s,t)=>s+t.mesh.count*t.mesh.geometry.userData.triangles,0),rejected,routeSegments:clearanceIndex.segments,structures:clearanceIndex.structures,grammar:Object.fromEntries(Object.entries(geometries).map(([k,g])=>[k,g.userData])),seconds:(performance.now()-start)/1000,authority:'generic native food; morphology representatives only',foodCredit:0,physicalCollision:false,temporalGrowth:true,lifecycleScope:'local operational crop owner; remote standing representatives unchanged'};
  return last;
 }

 function setLifecycle(view,actors=[]){
  if(!view||!Array.isArray(view.records)||view.day!==last?.day)throw Error('crop lifecycle projection source mismatch');let started=performance.now(),dirty=new Set(),changed=0,active=new Map(),newCells=new Set(),stageInstances={growing:0,mature:0,residue:0,unplanted:0},visualMature=0,minGrowth=1,maxGrowth=0;
  for(const a of actors)if(a.phase==='harvest'&&Number.isInteger(a.plot)&&Number.isFinite(a.jobStart)&&a.jobEnd>a.jobStart)active.set(a.plot,clamp((view.time-a.jobStart)/(a.jobEnd-a.jobStart),0,1));
  function pose(cell,stage,development,work,suitability=1000){const entries=byCell.get(cell)??[],key=[stage,development,work,suitability].join(':');if(lifeKeys.get(cell)===key)return;
   lifeKeys.set(cell,key);for(const {mesh,i,r} of entries){let sx=1,sy=1,cut=0;
    if(stage==='growing'){sx=.24+.76*Math.sqrt(development);sy=.075+.925*development;}
    if(stage==='residue')cut=1;else if(stage==='unplanted'){sx=.008;sy=.008;}else if(work!==null){const rank=(r.row+(r.col+3)/7)/5;let a=clamp((work*1.22-rank)/.22,0,1);cut=a*a*(3-2*a);}
    sx=sx*(1-cut)+.23*cut;sy=sy*(1-cut)+.045*cut;
    dummy.position.set(r.x,r.y,r.z);dummy.rotation.set(0,r.angle,0);dummy.scale.set(r.scale*sx,r.scale*sy,r.scale*sx);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    const t=.86+.14*hash(r.cell,r.row,r.col+129);let red=t*(1-.17*cut),green=t*.99*(1-.38*cut),blue=t*.96*(1-.55*cut);if(stage==='growing'){red*=.86+.14*development;green*=1.08-.08*development;blue*=.78+.22*development;}if(stage==='growing'||stage==='mature'){const stress=clamp((850-suitability)/850,0,1);red*=1+.18*stress;green*=1-.30*stress;blue*=1-.12*stress;}tone.setRGB(red,green,blue);mesh.setColorAt(i,tone);dirty.add(mesh);changed++;visualState.set(r.id,{stage,development,cut,sx,sy,suitability});
   }
  }
  for(const r of view.records){newCells.add(r.cell);if(r.form!==cropForm(r.cell,size,spacing))throw Error('crop morphology and lifecycle differ');const n=byCell.get(r.cell)?.length??0;stageInstances[r.stage]+=n;if(r.stage==='mature')visualMature+=n;if(r.stage==='growing'){minGrowth=Math.min(minGrowth,r.development);maxGrowth=Math.max(maxGrowth,r.development);}pose(r.cell,r.stage,r.development,active.get(r.cell)??null,r.soil?.suitability??1000);}
  for(const cell of priorLifeCells)if(!newCells.has(cell))pose(cell,'mature',1,null);
  priorLifeCells=newCells;for(const mesh of dirty){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
  lifeReceipt={day:view.day,time:view.time,revision:view.revision,localCells:view.records.length,visualLocal:Object.values(stageInstances).reduce((a,b)=>a+b,0),stageInstances,activeHarvests:active.size,changedInstances:changed,changedBatches:dirty.size,minimumGrowingDevelopment:stageInstances.growing?minGrowth:null,maximumGrowingDevelopment:stageInstances.growing?maxGrowth:null,available:view.available,standing:view.balance.stock,transferred:view.balance.harvested,seconds:(performance.now()-started)/1000,authority:'actual local crop owner T; cut projection during active qualified harvest lease; debit and residue only on accepted completion'};
  return lifeReceipt;
 }
 // Physical micro ground moves the same existing instances; preserve
 // growth scale, orientation, identity, geometry and batch allocation.
 function updateGround(cells){const changed=new Map(),matrix=new T.Matrix4();let count=0,maxDelta=0;for(const cell of new Set(cells))for(const {mesh,i,r} of byCell.get(cell)??[]){const y=surface(r.x,r.z),dy=y-r.y;if(Math.abs(dy)<1e-10)continue;r.y=y;const old=records.get(r.id);if(old)old.y=y;mesh.getMatrixAt(i,matrix);matrix.elements[13]=y;mesh.setMatrixAt(i,matrix);if(!changed.has(mesh))changed.set(mesh,[]);changed.get(mesh).push(i);count++;maxDelta=Math.max(maxDelta,Math.abs(dy));}for(const [mesh,ids] of changed){const attr=mesh.instanceMatrix;if(typeof attr.addUpdateRange==='function')for(const i of ids)attr.addUpdateRange(i*16,16);attr.needsUpdate=true;mesh.computeBoundingSphere();}return {instances:count,batches:changed.size,maxDelta,geometryPreserved:true};}
 function lifeSample(cell){const mat=new T.Matrix4();return (byCell.get(cell)??[]).map(({mesh,i,r})=>{mesh.getMatrixAt(i,mat);const e=mat.elements,actualY=Math.hypot(e[4],e[5],e[6]);return {id:r.id,cell,type:r.type,base:r.scale,actualY,groundY:e[13],x:r.x,z:r.z,visual:visualState.get(r.id)??null};});}
 function verify(){let outside=0,boundary=0,wet=0,route=0,structure=0,maxContact=0,rowError=0,unique=new Set(),drawn=0,nonfinite=0;const mat=new T.Matrix4(),pos=new T.Vector3();for(const t of tiles.values())for(let i=0;i<t.mesh.count;i++){const r=t.rows[i],coverage=admitted.get(r.cell),radius=CROP_GRAMMARS[r.type].radius;unique.add(r.id);drawn++;if(Math.abs(r.x)+radius>worldHalf+1e-8||Math.abs(r.z)+radius>worldHalf+1e-8)boundary++;if(!coverage||field.sample(r.x,r.z)>-(radius+.07)+1e-8)outside++;if(waterDepth(r.x,r.z)>.10000001)wet++;const q=clearanceIndex.clearance(r.x,r.z);if(q.route<radius+.16-1e-8)route++;if(q.structure<radius+.12-1e-8)structure++;rowError=Math.max(rowError,Math.abs(r.z-rowStations(r.cell,coverage,size,spacing).rows[r.row]));t.mesh.getMatrixAt(i,mat);pos.setFromMatrixPosition(mat);maxContact=Math.max(maxContact,Math.abs(pos.y-surface(r.x,r.z)));if(!mat.elements.every(Number.isFinite))nonfinite++;}
  return {drawn,unique:unique.size,outside,boundary,wet,route,structure,rowError,maxContact,nonfinite,planDigest:planRef?.digest,allStableKeys:records.size===unique.size,physicalGeometry:Object.values(geometries).every(g=>g.attributes.position.count>20&&g.boundingBox.min.y>=-.015&&g.boundingBox.max.y>.2)};}
 function sample(){return [...records.values()].map(r=>({...r}));}
 return {update,updateGround,verify,sample,inspect:()=>last,setLifecycle,lifeSample,lifeInspect:()=>lifeReceipt,root,material};
}
