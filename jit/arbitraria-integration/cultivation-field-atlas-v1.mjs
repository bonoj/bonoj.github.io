// AGR01: terrain-owned cultivation provenance. No simulation or geometry authority.
// Signed distance in cell units, negative inside. Grid cells are support, not shapes.
export function createCultivationField({size:n,spacing:s,samples=12}){
 if(!Number.isInteger(n)||n<2||!(s>0)||!Number.isInteger(samples)||samples<4)throw Error('cultivation domain');
 const side=n*samples,span=n*s,half=(n-1)*s/2,limit=.5,bytes=new Uint8Array(side*side).fill(255),counts=new Uint16Array(n*n);
 let previous=new Map(),primitives=new Map(),components=[],revision=0,insidePixels=0,totalWeighted=0,receipt=null;
 const cell=(i,j)=>i>=0&&i<n&&j>=0&&j<n?j*n+i:-1;
 const encode=d=>Math.round(255*Math.max(0,Math.min(1,.5+d/(2*limit))));
 const decode=v=>(v/255-.5)*2*limit;
 const pos=id=>[id%n,Math.floor(id/n)];
 const radius=c=>.43*Math.sqrt(c);
 function index(p,x0,y0,x1,y1){
  for(let j=Math.max(0,Math.floor(y0-.5));j<=Math.min(n-1,Math.ceil(y1+.5));j++)for(let i=Math.max(0,Math.floor(x0-.5));i<=Math.min(n-1,Math.ceil(x1+.5));i++){let id=cell(i,j);if(!primitives.has(id))primitives.set(id,[]);primitives.get(id).push(p);}
 }
 function makeIndex(map){
  primitives=new Map();
  for(const [id,c] of map){const [x,z]=pos(id),r=radius(c);
   index({kind:0,x,z,r},x-r,z-r,x+r,z+r);
   for(const [dx,dz] of [[1,0],[0,1]]){const other=map.get(cell(x+dx,z+dz));if(!other)continue;const t=radius(other),R=Math.max(r,t);index({kind:1,x,z,dx,dz,r,t},x-R,z-R,x+dx+R,z+dz+R);}
   if(c>=.999999&&[cell(x+1,z),cell(x,z+1),cell(x+1,z+1)].every(k=>(map.get(k)??0)>=.999999))index({kind:2,x:x+.5,z:z+.5,r:.43},x-.43,z-.43,x+1.43,z+1.43);
  }
 }
 function metric(p,x,z){
  let dx=x-p.x,dz=z-p.z;
  if(p.kind===0)return Math.hypot(dx,dz)-p.r;
  if(p.kind===1){const t=Math.max(0,Math.min(1,dx*p.dx+dz*p.dz));return Math.hypot(dx-t*p.dx,dz-t*p.dz)-(p.r+(p.t-p.r)*t);}
  const a=Math.abs(dx)-.5,b=Math.abs(dz)-.5;
  return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-p.r;
 }
 function dist(x,z){
  const id=cell(Math.floor(x+.5),Math.floor(z+.5));if(id<0)return limit;
  let d=limit;for(const p of primitives.get(id)??[])d=Math.min(d,metric(p,x,z));
  if(d>=limit)return limit;
  // Fixed metric warp, bounded inward/outward perturbation, never crosses admitted support.
  d+=.017*Math.sin(x*11.38+z*4.91)+.013*Math.sin(z*13.79-x*3.42)+.009*Math.sin(x*21.7+z*19.6);
  if(!previous.has(id))d=Math.max(d,.002);
  return Math.max(-limit,Math.min(limit,d));
 }
 function groups(map,old){
  const unseen=new Set(map.keys()),out=[],ancestry=new Map();for(const g of old)for(const id of g.cells)ancestry.set(id,g.id);
  for(const start of [...unseen].sort((a,b)=>a-b)){if(!unseen.delete(start))continue;let cells=[start],parents=new Set();for(let k=0;k<cells.length;k++){const a=cells[k],[x,z]=pos(a);if(ancestry.has(a))parents.add(ancestry.get(a));for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let b=cell(x+dx,z+dz);if(unseen.delete(b))cells.push(b);}}
   cells.sort((a,b)=>a-b);out.push({id:'field:'+cells[0],cells,parents:[...parents].sort(),weighted:cells.reduce((v,k)=>v+map.get(k),0)});
  }return out;
 }
 function update(plots){
  const map=new Map();for(const [id,c] of plots){if(!Number.isInteger(id)||id<0||id>=n*n||!Number.isFinite(c)||c<0||c>1||map.has(id))throw Error('invalid admitted cultivation');if(c>0)map.set(id,c);}
  let changed=[];for(const id of new Set([...previous.keys(),...map.keys()]))if(previous.get(id)!==map.get(id))changed.push(id);
  if(changed.length===0&&receipt)return {...receipt,changedCells:0,dirtyCells:0,evaluatedPixels:0,upload:false};
  const dirty=new Set();for(const id of changed){const [x,z]=pos(id);for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const q=cell(x+dx,z+dz);if(q>=0)dirty.add(q);}}
  components=groups(map,components);previous=map;makeIndex(map);totalWeighted=[...map.values()].reduce((a,b)=>a+b,0);
  for(const id of dirty){const [cx,cz]=pos(id);let count=0;for(let j=0;j<samples;j++)for(let i=0;i<samples;i++){const x=cx-.5+(i+.5)/samples,z=cz-.5+(j+.5)/samples,d=dist(x,z);bytes[(cz*samples+j)*side+cx*samples+i]=encode(d);if(d<0)count++;}insidePixels+=count-counts[id];counts[id]=count;}
  revision++;
  receipt={revision,sourceCells:map.size,weightedCells:totalWeighted,representedCells:insidePixels/(samples*samples),representedArea:insidePixels/(samples*samples)*s*s,representationRatio:totalWeighted?insidePixels/(samples*samples)/totalWeighted:1,components:components.length,componentCells:components.map(g=>({id:g.id,cells:g.cells.length,weighted:g.weighted,parents:g.parents})),changedCells:changed.length,dirtyCells:dirty.size,evaluatedPixels:dirty.size*samples*samples,totalPixels:bytes.length,sampleSpacing:s/samples,upload:dirty.size>0,authority:'native admission unchanged; represented area is derived, not yield or native land area'};
  return receipt;
 }
 return {bytes,side,span,offset:half+s/2,spacing:s,update,inspect:()=>receipt,components:()=>components.map(g=>({...g,cells:g.cells.slice(),parents:g.parents.slice()})),sample:(x,z)=>dist((x+half)/s,(z+half)/s)*s,decode};
}
export function installCultivationSoil(THREE,material,field,texture,depletion,{worldOffset=null}={}){
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=shader=>{
  prior?.(shader);
  shader.uniforms.cultivationAtlas={value:texture};shader.uniforms.depletionAtlas={value:depletion};shader.uniforms.cultivationDomain={value:new THREE.Vector2(field.offset,field.span)};shader.uniforms.cultivationSpacing={value:field.spacing};shader.uniforms.cultivationWorldOffset={value:new THREE.Vector2(...(worldOffset??[0,0]))};
  const hasEnv=shader.vertexShader.includes('attribute vec3 terrainEnv');
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
  ${hasEnv?'':'attribute vec3 terrainEnv;'}
  uniform vec2 cultivationWorldOffset; varying vec2 vCultivationXZ; varying float vCultivationWet;
  `).replace('#include <begin_vertex>',`#include <begin_vertex>
  vCultivationXZ=${worldOffset?'(modelMatrix*vec4(position,1.)).xz+cultivationWorldOffset':'position.xz'}; vCultivationWet=terrainEnv.z;
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
  uniform sampler2D cultivationAtlas; uniform sampler2D depletionAtlas; uniform vec2 cultivationDomain; uniform float cultivationSpacing;
  varying vec2 vCultivationXZ; varying float vCultivationWet;
  float agrHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float agrNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(agrHash(i),agrHash(i+vec2(1.,0.)),f.x),mix(agrHash(i+vec2(0.,1.)),agrHash(i+vec2(1.)),f.x),f.y);}
  `).replace('#include <alphamap_fragment>',`
  vec2 agrUV=(vCultivationXZ+cultivationDomain.x)/cultivationDomain.y;
  float agrD=(texture2D(cultivationAtlas,agrUV).r-.5)*cultivationSpacing;
  float agrFeather=clamp(fwidth(agrD)*.65,.035,.19);
  float agrMask=(1.-smoothstep(-agrFeather,agrFeather,agrD));
  float agrBroad=agrNoise(vCultivationXZ*.29+31.7),agrLocal=agrNoise(vCultivationXZ*1.7-14.2);
  float agrDetail=mix(agrLocal,.5,smoothstep(.05,.65,length(fwidth(vCultivationXZ))));
  float agrDamp=smoothstep(.01,.32,max(0.,vCultivationWet));
  vec2 depletionState=texture2D(depletionAtlas,agrUV).rg;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.78,.71),depletionState.r*.55);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.98,.87),depletionState.g*.28);
  vec3 agrSoil=mix(vec3(.235,.138,.073),vec3(.125,.075,.038),agrDamp*.75)*(1.+.23*(agrBroad-.5)+.12*(agrDetail-.5));
  diffuseColor.rgb=mix(diffuseColor.rgb,agrSoil,agrMask);
  #include <alphamap_fragment>`);
 };
 material.customProgramCacheKey=()=>key()+'|agr01-atlas-soil-depletion'+(worldOffset?'|world':'|local');material.needsUpdate=true;
}

// Existing dated extraction is a material observation, not excavated terrain or cultivation.
// Smooth interpolated provenance tint only; all ledger quantity calculations stay exact.
export function createDepletionField(size,events,initial){
 const bytes=new Uint8Array(size*size*4);let last=null,receipt={cells:0,amount:0,active:0,upload:false};
 function update(tick){if(last===tick)return {...receipt,upload:false};last=tick;const amounts=new Map(),active=new Set();let total=0;
  for(const [t,cell,site,amount] of events){if(t>tick)break;amounts.set(cell,(amounts.get(cell)??0)+amount);total+=amount;if(t===tick)active.add(cell);}
  bytes.fill(0);for(const [cell,amount] of amounts){if(!Number.isInteger(cell)||cell<0||cell>=size*size)throw Error('invalid extraction cell');bytes[cell*4]=Number.isFinite(initial.get(cell))?Math.round(255*Math.min(1,amount/Math.max(1,initial.get(cell)))):0;bytes[cell*4+1]=active.has(cell)?255:0;bytes[cell*4+3]=255;}
  return receipt={cells:amounts.size,amount:total,active:active.size,upload:true};
 }return {bytes,update};
}
