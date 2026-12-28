// Derived ECS query index. Rebuild from committed snapshots; never expose mutable authority.
export function queryIndex(World,snapshot){
 const w=new World();for(const [id,components] of Object.entries(snapshot.entities))w.add({...structuredClone(components),entityId:id});
 return {revision:snapshot.revision,with(...components){return [...w.with(...components)].map(e=>e.entityId).sort()}};
}
export function meshIndex(T,MeshBVH,geometry){
 const g=geometry.clone();const bvh=new MeshBVH(g);
 return {ray(origin,direction){const hit=bvh.raycastFirst(new T.Ray(new T.Vector3(...origin),new T.Vector3(...direction).normalize()),T.DoubleSide);return hit?{distance:hit.distance,point:hit.point.toArray()}:null},dispose(){g.dispose()}};
}
