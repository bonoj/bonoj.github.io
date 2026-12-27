// CC0 Poly Haven reference controls. Network failure leaves E06 intact.
export async function referenceLibrary(T,scene,renderer,report){
const base='https://api.polyhaven.com',loader=new T.TextureLoader();
const assets=await fetch(base+'/assets?t=textures').then(r=>{if(!r.ok)throw Error('asset index '+r.status);return r.json()});
const rules={iron:[/^(metal_plate|metal_plates|steel)/i,/metal/i],copper:[/copper/i],stone:[/^(rock_boulder|rock_face|rock_wall|basalt)/i,/rock/i],wood:[/^(bark|tree_bark)/i,/bark/i],ice:[/ice/i]};
const chosen={};for(const [kind,patterns] of Object.entries(rules)){for(const re of patterns){const id=Object.keys(assets).filter(x=>re.test(x)).sort()[0];if(id){chosen[kind]=id;break}}}
const tex=async(url,srgb)=>{const t=await loader.loadAsync(url);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
const result={};await Promise.allSettled(Object.entries(chosen).map(async([kind,id])=>{try{const files=await fetch(base+'/files/'+id).then(r=>r.json());const url=k=>{const v=files[k]?.['1k'];return v?.jpg?.url||v?.png?.url||v?.webp?.url};if(!url('diff'))throw Error('missing diffuse');const [map,rough,bump]=await Promise.all([tex(url('diff'),true),url('rough')?tex(url('rough'),false):null,url('disp')?tex(url('disp'),false):null]);const mat=new T.MeshStandardMaterial({map,roughnessMap:rough,roughness:rough?1:.55,metalness:kind==='iron'||kind==='copper'?.85:0,bumpMap:bump,bumpScale:kind==='stone'?.012:kind==='wood'?.006:.0015});mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 refP;').replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 sc=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
#ifdef USE_INSTANCING
sc*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
#endif
refP=position*sc;`);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 refP;
vec2 refUV(){vec3 n=abs(cross(dFdx(refP),dFdy(refP)));return (n.x>n.y&&n.x>n.z?refP.zy:n.y>n.z?refP.xz:refP.xy)*${kind==='wood'?'2.0':'1.0'};}
`);for(const [chunk,uv] of [['map_fragment','vMapUv'],['roughnessmap_fragment','vRoughnessMapUv'],['bumpmap_pars_fragment','vBumpMapUv']]){const code=T.ShaderChunk[chunk];if(code)s.fragmentShader=s.fragmentShader.replace('#include <'+chunk+'>',code.replace(new RegExp('\\b'+uv+'\\b','g'),'refUV()'))}};mat.customProgramCacheKey=()=> 'reference-'+kind;result[kind]={mat,id};report(kind,id)}catch(e){report(kind,'fallback: '+e.message)}}));return result;
}
