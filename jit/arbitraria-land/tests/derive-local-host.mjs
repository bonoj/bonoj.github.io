// Deterministic projection-only adapter of the previously qualified native host.
// Source terrain vertex and clip expressions are lifted verbatim, not reauthored.
export function deriveLocalHost(src){
 const start=src.indexOf("for(let i=0;i<p.count;i++){"),end=src.indexOf("}g.setAttribute('color'",start),vertex=src.slice(start+"for(let i=0;i<p.count;i++){".length,end),cs=src.indexOf("for(let i=0;i<g.index.count;i+=3){const poly="),ce=src.indexOf("\nconst wg=",cs),clip=src.slice(cs+"for(let i=0;i<g.index.count;i+=3){".length,ce-1);
 if(start<0||end<0||cs<0||ce<0||!vertex.includes("palette.push")||!clip.includes("water.push"))throw Error("native source anchors");
 const marker="document.body.dataset.terrainGeometry=JSON.stringify(terrainGeometryReceipt(g,wg));";
 const hook="\n// Strand-derived local invalidation; exact native vertex and water-clipping bodies.\nlocalTerrainSurface=createStrandLocalSurface(THREE,{frame:f,ground:g,water:wg,verts,sample,vertexFields:(f,depth,cover,i)=>{const colors=[],palette=[],terrainEnv=[],verts=[],p={getX:k=>g.attributes.position.getX(k),getZ:k=>g.attributes.position.getZ(k),setY(){}};"+vertex+";return {color:colors,palette,env:terrainEnv,vert:verts[0]};},clipWater:(verts,i)=>{const water=[];"+clip+";return water;}});\nlocalTerrainReceipt=()=>terrainGeometryReceipt(g,wg);\n";
 const oldRegister="const projectionAdmission=solar.register(group,o=>{if(o===groundMesh)return 'terrain';if(veg.has(o))return 'vegetation';for(let p=o.parent;p;p=p.parent)if(structures.has(p))return 'buildings';return 'other';});";
 const newRegister="localTerrainRegister=()=>solar.register(group,o=>{if(o===groundMesh)return 'terrain';if(veg.has(o))return 'vegetation';for(let p=o.parent;p;p=p.parent)if(structures.has(p))return 'buildings';return 'other';});const projectionAdmission=localTerrainRegister();";
 const oldEarth=src.slice(src.indexOf(" if(tag!==earthFrameTag){\n"),src.indexOf("\n const n=base.size",src.indexOf(" if(tag!==earthFrameTag){\n")));
 const newEarth=` const updateStart=performance.now();let local=null;
 if(!localTerrainObjects){localTerrainObjects=group.children.slice();localTerrainGround=groundMesh.geometry;localTerrainWater=localTerrainSurface.water;}
 if(tag!==earthFrameTag){
  frames[0]=tag==='original'?base:chosen;stage=0;local=localTerrainSurface.update(frames[0]);elevation=localTerrainSurface.elevation;waterDepth=localTerrainSurface.waterDepth;
  if(local.boundsChanged&&localTerrainRegister)localTerrainRegister();
  document.body.dataset.terrainGeometry=JSON.stringify(localTerrainReceipt());solar.invalidate();portable.invalidate();ambientContact.invalidate();solarVolume.invalidate();weatherStep(0);dirty=true;earthFrameTag=tag;
 }
 const locality={...localTerrainSurface.inspect(),...(local??{sourceNodes:0,dirtyChunks:0,dirtyCells:0,evaluatedVertices:0,positionVertices:0,normalVertices:0,waterTrianglesReclipped:0,waterTopologyChanged:false,updateMs:0,totalChunks:Math.ceil(124/10)**2,totalCells:124*124}),worldObjectsPreserved:group.children.length===localTerrainObjects.length&&group.children.every((x,i)=>x===localTerrainObjects[i]),groundGeometryPreserved:groundMesh.geometry===localTerrainGround,waterGeometryPreserved:localTerrainSurface.water===localTerrainWater,fullBuilds:0,applyMs:performance.now()-updateStart};`;
 const importLine="import {createStrandLocalSurface} from './strand-local-surface.mjs';\nlet localTerrainSurface=null,localTerrainReceipt=null,localTerrainRegister=null,localTerrainObjects=null,localTerrainGround=null,localTerrainWater=null;\n";
 if(!src.includes(oldRegister)||!oldEarth.includes("build()")||!src.includes(marker))throw Error("native transform anchors");
 return importLine+src.replace(marker,marker+hook).replace(oldRegister,newRegister).replace(oldEarth,newEarth).replace("topologyRestored:topology.receipt().enabled===Boolean(dynamicLighting&&correctedTopology),sourceUnchanged:","topologyRestored:topology.receipt().enabled===Boolean(dynamicLighting&&correctedTopology),locality,sourceUnchanged:");
}
