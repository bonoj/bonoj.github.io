// L08 daylight refresh policy and native shadow pass routing (Three r160).
// Separate geometry domains; never quantize the authoritative radiating sun.
export function projectedDrift(a,b,height){
 const da=a.direction,db=b.direction;if(da[1]<=.035||db[1]<=.035)return a.minute===b.minute?0:Infinity;
 return height*Math.hypot(da[0]/da[1]-db[0]/db[1],da[2]/da[1]-db[2]/db[1]);
}
export function chooseStaticFrame(previous,actual,{height,texel,force=false,active=true,fraction=.65}){
 const budget=Math.max(.005,texel*fraction);
 const error=previous?projectedDrift(previous,actual,height):Infinity;
 let reason=!active?'sun inactive':force||!previous?'static revision':!Number.isFinite(error)?'grazing solar direction':error>budget?'projected displacement':'cached';
 const refresh=reason!=='cached';return {frame:refresh?actual:previous,refresh,reason,budget,estimatedError:refresh?0:error,proposedError:Number.isFinite(error)?error:null};
}
const STATIC_LAYER=29,MOVING_LAYER=30;
const support=(renderer)=>renderer.capabilities.isWebGL2&&renderer.capabilities.maxTextures>=10&&renderer.capabilities.maxTextureSize>=2048;
export function createShadowCadence(T,renderer,scene,sun,actorRoot,{initial='split',elevation=()=>0}={}){
 const map=renderer.shadowMap,original=map.render.bind(map),supported=support(renderer);
 const u={l08MovingMap:{value:null},l08MovingMatrix:{value:new T.Matrix4()},l08MovingSize:{value:new T.Vector2(1,1)},l08MovingBias:{value:0},l08MovingNormalBias:{value:.035},l08MovingEnabled:{value:0}};
 const movingLight=new T.DirectionalLight(0xffffff,0);movingLight.name='L08 moving-only native depth';movingLight.shadow.autoUpdate=false;movingLight.shadow.camera.near=1;movingLight.shadow.camera.far=800;movingLight.castShadow=true;const shadow=movingLight.shadow;
 let mode=initial==='combined'?'combined':'split',staticFrame=null,force=true,staticHeight=12,staticCount=0,movingMeshes=[],pending=null,notice=null,generation=0,movingKey='',width=0,texels=0,lastMap=null,history={staticPasses:0,movingPasses:0,staticTriangles:0,movingTriangles:0,combinedPasses:0},maxDynamicPitch=.045;
 const box=new T.Box3(),point=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),dir=new T.Vector3(),center=new T.Vector3(),saved=new T.Vector3();
 function moving(o){for(let p=o;p;p=p.parent){if(p.userData?.operationalKind==='construction')return false;if(p===actorRoot)return true;}return false;}
 function visible(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}
 function register(){
  scene.updateMatrixWorld(true);movingMeshes=[];staticCount=0;let height=0;
  scene.traverse(o=>{if(!o.isMesh)return;const m=moving(o);o.layers.disable(STATIC_LAYER);o.layers.disable(MOVING_LAYER);o.layers.enable(m?MOVING_LAYER:STATIC_LAYER);
   if(m){movingMeshes.push(o);return;}if(!o.castShadow||!visible(o))return;staticCount++;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.isInstancedMesh&&!o.boundingBox)o.computeBoundingBox();
   const b=o.isInstancedMesh?o.boundingBox:o.geometry.boundingBox;if(!b||b.isEmpty())return;box.copy(b).applyMatrix4(o.matrixWorld);
   let low=Infinity;for(const x of [box.min.x,(box.min.x+box.max.x)/2,box.max.x])for(const z of [box.min.z,(box.min.z+box.max.z)/2,box.max.z]){const y=elevation(x,z);if(Number.isFinite(y))low=Math.min(low,y);}
   if(Number.isFinite(low))height=Math.max(height,box.max.y-low);
  });
  staticHeight=Math.max(8,height);invalidate();
 }
 function invalidate(){force=true;}
 function setMode(m){if(!['split','combined'].includes(m))throw Error('shadow cadence mode');if(mode!==m){mode=m;force=true;movingKey='';u.l08MovingEnabled.value=0;}return mode;}
 function prepare(frame,{texel=.04,active=true,poseRevision=0,fallback=false,soft=true}={}){
  const split=mode==='split'&&supported&&!fallback&&active&&frame.direction[1]>0;
  const choice=chooseStaticFrame(staticFrame,frame,{height:staticHeight,texel,force:force||!split,active});
  staticFrame=choice.frame;force=false;pending={split,frame,choice,poseRevision,soft};u.l08MovingEnabled.value=split&&shadow.map?1:0;
  notice={mode,split,supported,reason:!split?(fallback?'portable/cohort combined fallback':!supported?'texture budget fallback':'combined or night'):choice.reason,actualMinute:frame.minute,sampledMinute:choice.frame.minute,projectedError:choice.estimatedError,errorBudget:choice.budget,proposalError:choice.proposedError,height:staticHeight,staticCount,movingMeshCount:movingMeshes.length};
  return choice.frame;
 }
 function configureMoving(frame,poseRevision){
  dir.fromArray(frame.direction).normalize();right.set(0,1,0).cross(dir).normalize();up.copy(dir).cross(right).normalize();if(right.lengthSq()<.5)return null;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,casters=0;
  for(const o of movingMeshes){if(!o.castShadow||!visible(o))continue;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.isInstancedMesh&&!o.boundingBox)o.computeBoundingBox();const b=o.isInstancedMesh?o.boundingBox:o.geometry.boundingBox;if(!b||b.isEmpty())continue;casters++;
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){point.set(x,y,z).applyMatrix4(o.matrixWorld);const xx=point.dot(right),yy=point.dot(up);x0=Math.min(x0,xx);x1=Math.max(x1,xx);y0=Math.min(y0,yy);y1=Math.max(y1,yy);}
  }
  if(!casters)return null;
  const need=Math.max(x1-x0,y1-y0)*1.12+2,tiers=[16,24,32,48,64,96,128,192,256,384,512,768,1024];let chosen=tiers.find(v=>v>=need)??Math.ceil(need/128)*128;if(width>=need&&need>width*.58)chosen=width;
  const size=Math.min(renderer.capabilities.maxTextureSize,4096,Math.max(512,Math.ceil(chosen/maxDynamicPitch/512)*512)),pitch=chosen/size;const cx=Math.round((x0+x1)/2/pitch)*pitch,cy=Math.round((y0+y1)/2/pitch)*pitch,cz=sun.target.position.dot(dir),depth=(sun.shadow.camera.far)/2;
  center.copy(right).multiplyScalar(cx).addScaledVector(up,cy).addScaledVector(dir,cz);movingLight.target.position.copy(center);movingLight.position.copy(center).addScaledVector(dir,depth);movingLight.updateMatrixWorld(true);movingLight.target.updateMatrixWorld(true);
  if(size!==texels){shadow.map?.dispose();shadow.map=null;shadow.mapPass?.dispose();shadow.mapPass=null;shadow.mapSize.set(size,size);movingKey='';}
  if(chosen!==width||shadow.camera.far!==sun.shadow.camera.far){shadow.camera.left=shadow.camera.bottom=-chosen/2;shadow.camera.right=shadow.camera.top=chosen/2;shadow.camera.near=sun.shadow.camera.near;shadow.camera.far=sun.shadow.camera.far;shadow.camera.updateProjectionMatrix();movingKey='';}
  width=chosen;texels=size;shadow.bias=sun.shadow.bias;shadow.normalBias=sun.shadow.normalBias;shadow.radius=sun.shadow.radius;
  const key=JSON.stringify([frame.minute,poseRevision,cx,cy,chosen,size,shadow.camera.far]),refresh=key!==movingKey;movingKey=key;if(refresh)shadow.needsUpdate=true;
  return {casters,width,mapSize:size,pitch,coverage:[x0,y0,x1,y1],centre:[cx,cy],refresh};
 }
 function run(lights,sc,camera,layer){
  if(!lights.length||!lights.some(l=>l.shadow.autoUpdate||l.shadow.needsUpdate))return {passes:0,draws:0,triangles:0};
  const mask=camera.layers.mask,before={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles},passes=lights.filter(l=>l.shadow.autoUpdate||l.shadow.needsUpdate).length;
  try{if(layer!==null)camera.layers.set(layer);map.needsUpdate=true;original(lights,sc,camera);}finally{camera.layers.mask=mask;}
  return {passes,draws:renderer.info.render.calls-before.calls,triangles:renderer.info.render.triangles-before.triangles};
 }
 map.render=(lights,sc,camera)=>{
  if(sc!==scene||!map.enabled||!pending){return original(lights,sc,camera);}
  const p=pending;pending=null;
  if(!p.split){u.l08MovingEnabled.value=0;const v=run(lights,sc,camera,null);history.combinedPasses+=v.passes;notice={...notice,static:v,moving:null,history:{...history}};return;}
  const solar=lights.filter(l=>l===sun||l.name.startsWith('L07 viewport native depth carrier')),other=lights.filter(l=>!solar.includes(l));
  // Native renderer is inside its normal render state. Preserve camera visibility
  // and temporarily use sampled solar direction only during static depth drawing.
  let staticDraw;const depth=sun.shadow.camera.far/2;
  saved.copy(sun.position);try{sun.position.copy(sun.target.position).addScaledVector(dir.fromArray(p.choice.frame.direction),depth);sun.updateMatrixWorld(true);staticDraw=run(solar,sc,camera,STATIC_LAYER);}finally{sun.position.copy(saved);sun.updateMatrixWorld(true);}
  const d=configureMoving(p.frame,p.poseRevision),movingDraw=d?run([movingLight],sc,camera,MOVING_LAYER):{passes:0,draws:0,triangles:0};if(d?.refresh){generation++;lastMap={...d,generation,...movingDraw};}
  if(other.length)run(other,sc,camera,null);
  u.l08MovingEnabled.value=d&&shadow.map?1:0;u.l08MovingMap.value=shadow.map?.texture??null;u.l08MovingMatrix.value.copy(shadow.matrix);u.l08MovingSize.value.copy(shadow.mapSize);u.l08MovingBias.value=shadow.bias;u.l08MovingNormalBias.value=shadow.normalBias;
  history.staticPasses+=staticDraw.passes;history.staticTriangles+=staticDraw.triangles;history.movingPasses+=movingDraw.passes;history.movingTriangles+=movingDraw.triangles;
  notice={...notice,static:staticDraw,moving:d?{...d,...movingDraw,generation,lastMap}:null,history:{...history}};
 };
 function volumeInput(){return u.l08MovingEnabled.value>0&&shadow.map?{texture:shadow.map.texture,matrix:shadow.matrix,size:shadow.mapSize}:null;}
 return {uniform:u,register,invalidate,setMode,get mode(){return mode;},prepare,inspect:()=>notice,volumeInput};
}
