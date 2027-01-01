// Exact clipping of a horizontal free-surface datum against one actual meso
// triangle. Volumes reconstructed from the same polygon, not presentation depth.
export function clipFlatWaterTriangle(a,b,c,level){
 const poly=[a,b,c],p=[],positions=[];let area=0,volume=0;
 for(let k=0;k<3;k++){
  const A=poly[k],B=poly[(k+1)%3],inside=A.y<level,next=B.y<level;
  if(inside)p.push({x:A.x,z:A.z,y:A.y});
  if(inside!==next){const t=(level-A.y)/(B.y-A.y);p.push({x:A.x+t*(B.x-A.x),z:A.z+t*(B.z-A.z),y:level});}
 }
 for(let j=1;j<p.length-1;j++){
  const [A,B,C]=[p[0],p[j],p[j+1]],q=Math.abs((B.x-A.x)*(C.z-A.z)-(B.z-A.z)*(C.x-A.x))/2;
  if(q<=0)continue;area+=q;volume+=q*Math.max(0,level-(A.y+B.y+C.y)/3);positions.push(A.x,level,A.z,B.x,level,B.z,C.x,level,C.z);
 }
 return {positions,area,volume};
}
