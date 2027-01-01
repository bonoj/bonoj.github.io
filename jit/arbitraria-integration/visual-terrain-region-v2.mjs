// Visual-only continuous terrain. Do not alter heights, indices, water or ecology.
// Metric, rotated, warped noise replaces the original per-vertex color jitter only in V03.
// Inspired by StrandStone's broad/medium/fine bands and Material Lab derivative filtering.
// No repeated image tile, cell index, UV island, or invented terrain material authority.
export function terrainGeometryReceipt(ground,water){
 let h=2166136261;
 const feed=a=>{for(const b of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))h=Math.imul(h^b,16777619)>>>0;};
 for(const a of [ground.attributes.position.array,ground.index.array,ground.attributes.normal.array,water.attributes.position.array])feed(a);
 return {vertices:ground.attributes.position.count,triangles:ground.index.count/3,waterVertices:water.attributes.position.count,fnv32:h.toString(16).padStart(8,'0')};
}
export function installTerrainFinish(material,mode,relief={value:1},origin){
 const previous=material.onBeforeCompile,previousKey=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=shader=>{
 previous?.(shader);shader.uniforms.terrainFinish=mode;shader.uniforms.terrainRelief=relief;shader.uniforms.terrainWorldOrigin=origin;
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 uniform vec3 terrainWorldOrigin;attribute vec3 terrainPalette;attribute vec3 terrainEnv;varying vec3 vTerrainPalette;varying vec3 vTerrainEnv;varying vec3 vTerrainMetres;
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 vTerrainPalette=terrainPalette;vTerrainEnv=terrainEnv;vTerrainMetres=(modelMatrix*vec4(position,1.)).xyz+terrainWorldOrigin;
 `);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 uniform float terrainFinish;uniform float terrainRelief;varying vec3 vTerrainPalette;varying vec3 vTerrainEnv;varying vec3 vTerrainMetres;
 float th(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(th(i),th(i+vec2(1,0)),f.x),mix(th(i+vec2(0,1)),th(i+vec2(1,1)),f.x),f.y);}
 float tf(vec2 p){float footprint=max(length(dFdx(p)),length(dFdy(p)));return mix(tn(p),.5,smoothstep(.30,1.15,footprint));}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float surfaceHeight=0.;
 if(terrainFinish>.5){
 vec2 xy=vTerrainMetres.xz;vec2 r=mat2(.819,-.574,.574,.819)*xy;
 vec2 warp=vec2(tf(r*.036+vec2(19.3,27.8)),tf(r*.047+vec2(-7.1,9.6)))-.5;
 vec2 p=r+warp*8.5;
 float broad=tf(p*.065+8.2),patchTone=tf(mat2(.51,.86,-.86,.51)*p*.37+17.2),grit=tf(p*3.1+24.6),micro=tf(p*18.7+11.4);
 float cover=clamp(vTerrainEnv.x,0.,1.),slope=vTerrainEnv.y,wet=max(0.,vTerrainEnv.z);
 float rock=smoothstep(.30,1.27,slope)*(1.-.48*cover);
 float grass=smoothstep(.08,.48,cover)*(1.-.73*rock);
 float damp=smoothstep(.03,.34,wet);
 // Irregular bands follow actual elevation; avoid periodic contour lines.
 float stratum=tf(vec2(p.x*.18+p.y*.10,vTerrainMetres.y*1.85+warp.x*1.7)+vec2(16.,7.));
 float fineMix=mix(grit,mix(grit,stratum,.62),rock);
 float factor=1.+(broad-.5)*.22+(patchTone-.5)*.18+(fineMix-.5)*.13+(micro-.5)*.065;
 vec3 tint=mix(vec3(1.07,.99,.91),vec3(.90,1.035,.91),grass*(.48+.52*patchTone));
 tint=mix(tint,vec3(.97,.99,1.025),rock*.57);
 tint=mix(tint,vec3(.88,.95,.96),damp*.30);
 // Retain original elevation/cover/wetness/slope color, minus index-hashed jitter.
 diffuseColor.rgb=vTerrainPalette*tint*clamp(factor,.78,1.22);
 surfaceHeight=.015*(grit-.5)+.004*(micro-.5)+.018*rock*(stratum-.5);
 }
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(terrainFinish>.5&&terrainRelief>.5){
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),rx=cross(sy,normal),ry=cross(normal,sx);
 float det=dot(sx,rx);
 vec3 gradient=sign(det)*(dFdx(surfaceHeight)*rx+dFdy(surfaceHeight)*ry)/max(abs(det),1e-8);
 float footprint=max(length(dFdx(vTerrainMetres)),length(dFdy(vTerrainMetres)));
 gradient*=min(1.,.27/max(length(gradient),1e-8))*(1.-smoothstep(.055,.26,footprint));
 normal=normalize(normal-gradient);
 }
 `);
 };
 material.customProgramCacheKey=()=>previousKey()+'|terrain-region-world-metric-v2';material.needsUpdate=true;
}
