// Closed dressed block: nominal load-bearing core, recessed perimeter.
export function dressedBlock(T,size,edge=.012){let [w,h,d]=size,e=Math.min(edge,w/8,h/8,d/8);let s=new T.Shape();s.moveTo(-w/2+e,-h/2+e);s.lineTo(w/2-e,-h/2+e);s.lineTo(w/2-e,h/2-e);s.lineTo(-w/2+e,h/2-e);s.closePath();let g=new T.ExtrudeGeometry(s,{depth:d-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,steps:1});g.translate(0,0,-d/2+e);return g}
export function jointCore(size,e=.012){return [size[0]-4*e,2*e,size[2]-4*e]}
