// V08: the existing native ink treatment as a small, independent presentation
// controller. Polygon selection/geometry belongs to the host; no shadow caster
// or simulation authority is introduced. Default values preserve V07 exactly.
export const INK_BASELINE=Object.freeze({day:'#493b35',night:'#14182a',surfaceOpacity:.4,stockOpacity:.65,stockInitial:'#51483d',visibleNames:Object.freeze(['polygon-ink','vegetation-ink'])});
export function createInkStyle(T,options={}){
 const style={...INK_BASELINE,...options},registered=new Map();let night=0;
 function create(kind='surface',overrides={}){
  const stock=kind==='stock',m=new T.LineBasicMaterial({color:stock?style.stockInitial:style.day,transparent:true,opacity:stock?style.stockOpacity:style.surfaceOpacity,...overrides});registered.set(m,kind);return m;
 }
 function register(m,kind='surface'){registered.set(m,kind);return m;}
 function setNight(value){night=Math.min(1,Math.max(0,value));for(const m of registered.keys())m.color.set(style.day).lerp(new T.Color(style.night),night);}
 function setStyle(patch){Object.assign(style,patch);for(const [m,kind]of registered)m.opacity=kind==='stock'?style.stockOpacity:style.surfaceOpacity;setNight(night);}
 function setVisible(root,enabled){root.traverse(o=>{if(style.visibleNames.includes(o.name))o.visible=enabled;});}
 function receipt(){return {style:{...style},registered:registered.size,night};}
 function clear(){registered.clear();}
 return {create,register,setNight,setStyle,setVisible,receipt,clear};
}
export function polygonInk(T,faces,material,name='polygon-ink'){
 const segments=[];for(const face of faces){if(face.ink===false)continue;const v=face.v;for(let i=0;i<v.length;i++)segments.push(...v[i],...v[(i+1)%v.length]);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(segments,3));const lines=new T.LineSegments(geometry,material);lines.name=name;return lines;
}
