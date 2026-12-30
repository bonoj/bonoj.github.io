// V04: reversible aerial perspective using Three r160 native exponential-squared fog.
// Optical depth is a render-only approximation; no new meteorological state.
// The density adapts to actual camera clearance above the frozen terrain so aerial
// overview does not vanish into the original 650 m linear fog limit.
export function aerialProfile(eyeAltitude,night,weather){
 const altitude=Math.max(0,eyeAltitude);
 const density=.0037*(.30+.70*Math.exp(-altitude/105));
 const tint=(weather==='clear'?.20:weather==='cloud'||weather==='mist'?.12:0)*(1-night)*Math.min(1,altitude/40);
 const opacity=distance=>1-Math.exp(-density*density*distance*distance);
 return {density,tint,eyeAltitude:altitude,near:opacity(15),mid:opacity(120),far:opacity(320),regional:opacity(690)};
}
export function renderAerial(T,renderer,scene,camera,elevation,night,weather,enabled,baselineFog,aerialFog){
 if(!enabled){scene.fog=baselineFog;baselineFog.color.copy(scene.background);renderer.render(scene,camera);return null;}
 const originalSky=scene.background.clone(),profile=aerialProfile(camera.position.y-elevation(camera.position.x,camera.position.z),night,weather);
 // The sky and far-air color agree; only the temporary render projection changes.
 scene.background.lerp(new T.Color('#b9c8d1'),profile.tint);
 scene.fog=aerialFog;aerialFog.density=profile.density;aerialFog.color.copy(scene.background);
 renderer.render(scene,camera);
 scene.background.copy(originalSky);aerialFog.color.copy(originalSky);
 return profile;
}
