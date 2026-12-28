// Render each horizontal free surface from its mirrored camera, clipping submerged geometry.
export function reflections(T,renderer,scene,camera,region){
 const water=region.getObjectByName('water');if(!water)return;
 const oldTarget=renderer.getRenderTarget(),oldPlanes=renderer.clippingPlanes,oldShadow=renderer.shadowMap.autoUpdate;
 camera.updateMatrixWorld();const direction=camera.getWorldDirection(new T.Vector3()),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
 water.visible=false;renderer.shadowMap.autoUpdate=false;
 try{for(const m of water.children){if(!m.geometry?.attributes.position.count)continue;let y=m.geometry.attributes.position.getY(0);if(camera.position.y<=y){m.material.uniforms.hasReflection.value=0;continue}
 let target=m.userData.reflectionTarget;if(!target){target=new T.WebGLRenderTarget(512,512);m.userData.reflectionTarget=target}
 let mirror=camera.clone();mirror.position.y=2*y-camera.position.y;mirror.up.copy(up);mirror.up.y*=-1;let d=direction.clone();d.y*=-1;mirror.lookAt(mirror.position.clone().add(d));mirror.updateMatrixWorld();mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
 renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-y)];renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror);
 let u=m.material.uniforms;u.reflection.value=target.texture;u.reflectionMatrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);u.hasReflection.value=1;
 }}finally{water.visible=true;renderer.setRenderTarget(oldTarget);renderer.clippingPlanes=oldPlanes;renderer.shadowMap.autoUpdate=oldShadow}
}
