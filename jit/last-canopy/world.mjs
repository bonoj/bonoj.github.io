// Reproduce E08's seeded scene draw order, including decorative draws.
export function createWorld(seed=927){
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<5100;i++)rand();
 const trees=[];for(let i=0;i<110;i++){const x=(rand()-.5)*130,z=(rand()-.5)*130;if(Math.hypot(x,z)<8)continue;trees.push({x,z,bend:0});for(let j=0;j<48;j++)rand()}
 for(let i=0;i<150;i++){const x=(rand()-.5)*120,z=(rand()-.5)*120;if(Math.hypot(x,z)<4)continue;rand();rand()}
 const nodes=[];for(let i=0;i<90;i++)nodes.push({x:(rand()-.5)*100,z:(rand()-.5)*100,kind:i%2,energy:.4+rand()*.6,cool:0});
 const refuges=[{id:'A',x:-7,z:-13,radius:13,active:true,vanishAt:45,capacity:12},{id:'B',x:24,z:-28,radius:15,active:true,vanishAt:Infinity,capacity:13},{id:'C',x:-30,z:18,radius:14,active:true,vanishAt:Infinity,capacity:12}];
 const people=[];for(const q of refuges)for(let i=0;i<9;i++){const angle=i*2*Math.PI/9;people.push({x:q.x+Math.cos(angle)*q.radius*.55,z:q.z+Math.sin(angle)*q.radius*.55,home:q.id,angle,exposure:0})}
 return {tick:0,nodes,edges:[],trees,refuges,people};
}
