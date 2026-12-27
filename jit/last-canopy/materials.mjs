// Fabrication-aware surfaces. No repeating bitmap or stochastic grain.
export function materialStudy(T,scene){
 const seen=new Set();
 function finish(m,kind){if(seen.has(m))return;seen.add(m);m.map=null;m.bumpMap=null;m.color.setHex(kind===0?0x777b7d:kind===1?0x70202e:kind===2?0x9e7753:0xb6b0a4);m.roughness=kind===0?.52:kind===1?.76:kind===2?.98:.69;m.metalness=kind===0?.45:kind===3?.23:0;
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vMatter; varying vec2 vFace;\n'+s.vertexShader;
 s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=uv; vec4 matterPosition=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nmatterPosition=instanceMatrix*matterPosition;\n#endif\nvMatter=(modelMatrix*matterPosition).xyz;');
 s.fragmentShader='varying vec3 vMatter; varying vec2 vFace;\nfloat band(float x,float w){return 1.-smoothstep(w,w+max(fwidth(x),.001),abs(x));}\n'+s.fragmentShader;
 const code=kind===3?`
 vec2 p=vFace; float row=floor(p.y*7.); float columns=2.+mod(row,3.); vec2 q=fract(vec2(p.x*columns+mod(row,2.)*.5,p.y*7.));
 float edge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float seam=1.-smoothstep(.012,.028,edge);float lip=band(edge-.038,.008);
 float bolt=1.-smoothstep(.018,.035,length(vec2(min(abs(q.x-.075),abs(q.x-.925)),min(abs(q.y-.10),abs(q.y-.90)))));
 float panel=.83+.15*sin(row*2.4+floor(p.x*columns)*1.9+vMatter.z*.035);
 float drain=smoothstep(.2,.9,1.-q.y)*pow(max(0.,cos(q.x*17.+row)),12.);
 float sediment=1.-smoothstep(0.,3.8,vMatter.y);
 float oxide=clamp(drain*.8+sediment*.5+seam*.32,0.,1.);
 float pit=pow(max(0.,sin(vMatter.x*49.+sin(vMatter.y*31.))*sin(vMatter.z*43.+vMatter.y*37.)),9.);
 diffuseColor.rgb*=panel*mix(vec3(1.),vec3(.19,.21,.22),seam);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.61,.55),lip*.45+bolt*.65);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.12,.065),oxide*.76+pit*.15);
 `:kind===0?`float edge=min(min(vFace.x,1.-vFace.x),min(vFace.y,1.-vFace.y));float worn=1.-smoothstep(.008,.045,edge);diffuseColor.rgb=mix(diffuseColor.rgb*.65,vec3(.57,.59,.59),worn*.8);`:kind===1?`float ridge=.5+.5*cos(vFace.x*37.699+sin(vFace.y*6.283)*.65);diffuseColor.rgb*=mix(vec3(.42,.22,.29),vec3(1.35,.73,.78),ridge);`:`float drift=.5+.5*sin(vMatter.x*.18+vMatter.z*.11+sin(vMatter.z*.075)*2.);float bed=.5+.5*sin(vMatter.z*1.9+vMatter.x*.4+sin(vMatter.x*.12)*2.);diffuseColor.rgb*=mix(vec3(.56,.42,.34),vec3(1.16,.95,.69),drift*.85+bed*.15);`;
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code);
 if(kind===3){
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(mix(.42,.99,oxide)+pit*.2,.2,1.);');
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat relief=lip*.018-seam*.025-pit*.012+bolt*.025;vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition);vec3 rx=cross(py,normal),ry=cross(normal,px);float det=dot(px,rx);normal=normalize(abs(det)*normal+sign(det)*(dFdx(relief)*rx+dFdy(relief)*ry));');
 }
 };m.customProgramCacheKey=()=> 'canopy-fabrication-'+kind;m.needsUpdate=true;}
 scene.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;const m=o.material;if(o.geometry.type==='PlaneGeometry'){m.vertexColors=false;finish(m,2);o.receiveShadow=true;}else if(o.isInstancedMesh){const c=m.color;finish(m,m.userData.family==='plating'?3:c.r>c.g*1.7?1:0);o.receiveShadow=true;o.castShadow=o.geometry.type==='BoxGeometry';}});
}
