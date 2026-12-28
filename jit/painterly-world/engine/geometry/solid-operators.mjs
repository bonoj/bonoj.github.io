// Rounded cuboid via Minkowski sum of an inset cuboid and sphere.
// Axis-independent, same coordinate maps to same position and normal.
export function roundedPoint(p,size,r,segments=5){r=Math.min(r,...size.map(x=>x/2));let h=.5/segments,q=p.map(x=>x-Math.sign(x)*h),l=Math.hypot(...q),normal=q.map(x=>x/l);return {position:p.map((x,i)=>Math.sign(x)*(size[i]/2-r)+normal[i]*r),normal}}
export function roundedSolid(T,size,r=.014,segments=5){if(segments<3||segments%2!==1)throw Error('odd subdivisions required');let g=new T.BoxGeometry(1,1,1,segments,segments,segments),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){let q=roundedPoint([p.getX(i),p.getY(i),p.getZ(i)],size,r,segments);p.setXYZ(i,...q.position);n.setXYZ(i,...q.normal)}g.computeBoundingBox();return g}
