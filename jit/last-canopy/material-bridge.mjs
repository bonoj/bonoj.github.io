import {createMaterial} from '../material-lab/iron.mjs';
import {sectionCapacity} from '../material-lab/mechanics.mjs';
export function bindPlate(T,mesh,body,part){
 const material=createMaterial({width:64,height:64,fabrication:'rolled',corrosion:true,spatial:true});
 const original=mesh.material,initialStrength=body.connection.strength;
 const m=original.clone(),textures={};
 function refresh(){const {out}=material.maps();for(const name of ['Albedo','Normal','Roughness','Metallic']){if(!textures[name]){let t=new T.DataTexture(out[name],64,64);t.colorSpace=name==='Albedo'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;textures[name]=t}else textures[name].image.data=out[name];textures[name].needsUpdate=true}Object.assign(m,{map:textures.Albedo,normalMap:textures.Normal,roughnessMap:textures.Roughness,metalnessMap:textures.Metallic});m.color.setHex(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;mesh.material=m;body.connection.strength=initialStrength*sectionCapacity(material.lossSnapshot(),64,64).capacity}
 return {id:part.id,step(w=.65,s=.2,n=20){for(let i=0;i<n;i++)material.step(w,s);refresh()},reset(){material.reset();body.connection.strength=initialStrength;mesh.material=original},inspect(){let a=material.maps();return {id:part.id,age:a.age,oxide:a.mean,loss:a.meanLoss,capacity:sectionCapacity(material.lossSnapshot(),64,64).capacity,strength:body.connection.strength}},snapshot:()=>material.snapshot()};
}
