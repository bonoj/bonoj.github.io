// World-space material variation, independent of simulation and instance UV scale.
export function materialStudy(T,scene){
 const seen=new Set();
 function finish(m,kind){if(seen.has(m))return;seen.add(m);m.map=null;m.bumpMap=null;m.color.setHex(kind===0?0xbab5aa:kind===1?0x812331:0xb79b7d);m.roughness=kind===0?.68:kind===1?.79:.96;m.metalness=kind===0?.24:0;
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vMatter;\n'+s.vertexShader;
 s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 matterPosition=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nmatterPosition=instanceMatrix*matterPosition;\n#endif\nvMatter=(modelMatrix*matterPosition).xyz;');
 s.fragmentShader='varying vec3 vMatter;\nfloat mh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat mn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader;
 const code=kind===0?'float pat=mn(vMatter*.6);float grit=mn(vMatter*22.);float streak=mn(vMatter*vec3(3.,.18,3.));float rust=smoothstep(.48,.76,pat*.65+streak*.35);diffuseColor.rgb*=mix(vec3(.55,.62,.67),vec3(1.1,.48,.22),rust)*(.65+grit*.65);':kind===1?'float fiber=mn(vMatter*vec3(26.,9.,26.));float patch=mn(vMatter*2.);diffuseColor.rgb*=mix(vec3(.24,.12,.18),vec3(1.65,.85,.73),smoothstep(.25,.8,fiber*.65+patch*.35));':'float grain=mn(vMatter*35.);float dune=mn(vMatter*.7);diffuseColor.rgb*=mix(vec3(.65,.43,.37),vec3(1.35,1.12,.85),dune)*(.65+grain*.7);';
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code);
 };m.customProgramCacheKey=()=> 'canopy-matter-'+kind;m.needsUpdate=true;}
 scene.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;const m=o.material;if(o.geometry.type==='PlaneGeometry'){m.vertexColors=false;finish(m,2);o.receiveShadow=true;}else if(o.isInstancedMesh){const c=m.color;finish(m,c.r>c.g*1.7?1:0);o.receiveShadow=true;o.castShadow=o.geometry.type==='BoxGeometry';}});
}
