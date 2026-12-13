import * as T from 'three';import {R,L,WIDTH,boosts,ramps,point,height} from './race-model.mjs?v=M0021';
export function makeTrack(scene){
 const mat=(c,roughness=.65)=>new T.MeshStandardMaterial({color:c,roughness}),pink=mat(0xed579e),edge=mat(0xffd7e9),gold=mat(0xffd86b),purple=mat(0x9e51ce),white=mat(0xfff4ff),mint=mat(0x9ce3d5);
 function add(g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
 function strip(l,r,m,offset=.01){let p=[],ix=[],n=1440;for(let i=0;i<=n;i++){let s=i/n*L;for(let v of [l,r]){let q=point(s,v);p.push(q.x,q.y+offset,q.z)}if(i<n){let a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();m.side=T.DoubleSide;return add(g,m)}
 strip(-5,5,pink,0);strip(-5,-4.65,edge);strip(4.65,5,edge);
 for(let i=0;i<144;i++){let s=i*L/144,q=point(s);let o=add(new T.BoxGeometry(.11,.025,1.1),white,q.x,q.y+.025,q.z);o.rotation.y=q.yaw}
 for(let p of boosts){for(let i=0;i<5;i++){let q=point(p.s-2.8+i*.7,p.lane);let o=add(new T.BoxGeometry(5.6,.045,.33),gold,q.x,q.y+.035,q.z);o.rotation.y=q.yaw;for(let side of [-1,1]){let a=point(p.s-2.8+i*.7,p.lane+side*.85);let o=add(new T.BoxGeometry(1.7,.055,.22),white,a.x,a.y+.06,a.z);o.rotation.y=q.yaw+side*.5}}}
 for(let p of ramps){let q=point(p.s-4);for(let side of [-1,1]){let a=point(p.s-4,side*5.7);add(new T.CylinderGeometry(.13,.2,2.3,12),purple,a.x,1.15,a.z);add(new T.SphereGeometry(.38,12,8),gold,a.x,2.55,a.z)}}
 let ground=add(new T.CircleGeometry(180,96),mat(0xf6c9e7),0,-.09,0);ground.rotation.x=-Math.PI/2;
 // Candy-colored fantasy scenery, kept clear of track.
 let seed=23,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let i=0;i<76;i++){let a=i*6.283/76,r=R+(i%2?9+rand()*14:-9-rand()*20),x=r*Math.sin(a),z=r*Math.cos(a),h=2+rand()*5;let trunk=add(new T.CylinderGeometry(.18,.32,h,10),white,x,h/2,z);let crown=add(new T.SphereGeometry(1,12,8),[mint,purple,edge,gold][i%4],x,h,z);crown.scale.set(1.1+rand(),1.4+rand(),1.1+rand());if(i%4===0){let o=add(new T.CylinderGeometry(1.3,1.5,5,12),edge,x+3,2.5,z+3);add(new T.ConeGeometry(1.8,2.4,12),purple,x+3,6.2,z+3)}}
 for(let i=0;i<10;i++){let q=point(i*L/10);for(let side of [-1,1]){let p=point(i*L/10,side*6);add(new T.CylinderGeometry(.13,.23,5,12),white,p.x,2.5,p.z)}let arch=add(new T.TorusGeometry(6,.24,8,48,Math.PI),i%2?purple:gold,q.x,0,q.z);arch.rotation.y=q.yaw;arch.position.y=1.5}
 for(let i=0;i<10;i++)for(let j=0;j<2;j++){let q=point(j*.5,-4.5+i);let o=add(new T.BoxGeometry(.95,.035,.5),(i+j)%2?white:purple,q.x,.04,q.z);o.rotation.y=q.yaw}
}
