import {spanEquilibrium} from './span.mjs';
import {createWorld,replay} from '../substrate/world.mjs';
const eps=1e-9,validId=s=>typeof s==='string'&&/^[A-Za-z][A-Za-z0-9_-]*$/.test(s),fail=m=>{throw Error(m)};
export const componentConfig={domains:['construction'],frames:{local:{unit:'m',metresPerUnit:1}},relations:{supports:{owner:'construction',from:'component',to:'component'}},phases:['stock','build'],secondsPerTick:86400};
export function componentWorld(stock,parcel,{terrain=null,materials=null,groundLimit=1000000,spanChecks=false}={}){
 if(spanChecks&&!materials)fail('span materials required');
 if(!Number.isFinite(groundLimit)||groundLimit<=0)fail('ground limit');
 if(terrain){terrain=structuredClone(terrain);if(!Number.isInteger(terrain.size)||terrain.size<2||!Number.isFinite(terrain.spacing)||terrain.spacing<=0||terrain.heights.length!==terrain.size**2||!terrain.heights.every(Number.isFinite))fail('terrain grid');}
 if(materials){materials=structuredClone(materials);for(const k of Object.keys(stock)){const m=materials[k];if(!m||![m.density,m.compression].every(v=>Number.isFinite(v)&&v>0))fail('material properties')}}
 function ground(p){if(!terrain)return [0,0];const {size,spacing,heights}=terrain,h=spacing*(size-1)/2;const xs=[p.min[0],p.max[0]],zs=[p.min[2],p.max[2]];if(xs[0]<-h||xs[1]>h||zs[0]<-h||zs[1]>h)fail('terrain extent');for(let i=0;i<size;i++){const x=i*spacing-h;if(x>xs[0]&&x<xs[1])xs.push(x);if(x>zs[0]&&x<zs[1])zs.push(x)}const vals=[];for(const x of xs)for(const z of zs){const u=(x+h)/spacing,v=(z+h)/spacing,i=Math.min(size-2,Math.floor(u)),j=Math.min(size-2,Math.floor(v)),a=u-i,b=v-j;vals.push((1-b)*((1-a)*heights[j*size+i]+a*heights[j*size+i+1])+b*((1-a)*heights[(j+1)*size+i]+a*heights[(j+1)*size+i+1]))}return [Math.min(...vals),Math.max(...vals)]}

 if(!Array.isArray(parcel)||parcel.length!==4||!parcel.every(Number.isFinite)||parcel[0]>=parcel[2]||parcel[1]>=parcel[3])fail('parcel');
 if(!Object.entries(stock).every(([k,v])=>validId(k)&&Number.isFinite(v)&&v>=0))fail('stock');
 const w=createWorld(componentConfig),owner='construction',create=(id,type,data)=>({kind:'create',owner,id,type,data});
 w.commit({id:'initial',tick:0,phase:'stock',ops:[create('inventory','stock',stock),create('parcel','parcel',parcel),create('site','site',{terrain,materials,groundLimit,spanChecks})]});
 function build(id,parts,joints){
 if(!validId(id)||!Array.isArray(parts)||!parts.length||!Array.isArray(joints))fail('assembly');
 const s=w.snapshot(),remaining={...s.entities.inventory.data},bounds=s.entities.parcel.data,by=new Map(),used=new Set(),edges=[];
 for(const p of parts){
 if(!validId(p.id)||by.has(p.id)||!validId(p.material)||!Object.hasOwn(remaining,p.material)||!Array.isArray(p.min)||!Array.isArray(p.max)||p.min.length!==3||p.max.length!==3||!p.min.every(Number.isFinite)||!p.max.every(Number.isFinite)||!p.min.every((v,i)=>p.max[i]-v>eps)||!['bearing','deck'].includes(p.interface))fail('component');
 if(p.min[0]<bounds[0]-eps||p.min[2]<bounds[1]-eps||p.max[0]>bounds[2]+eps||p.max[2]>bounds[3]+eps)fail('footprint');
 const volume=p.min.reduce((v,x,i)=>v*(p.max[i]-x),1);if(!Number.isFinite(volume))fail('volume');remaining[p.material]-=volume;if(remaining[p.material]<-eps)fail('stock exhausted');const [lo,hi]=ground(p);if(p.min[1]<hi-eps)fail('terrain penetration');by.set(p.id,{...p,volume,grounded:p.interface==='bearing'&&Math.abs(p.min[1]-lo)<=eps&&Math.abs(p.min[1]-hi)<=eps});
 }
 const overlap=(a,b,i)=>Math.min(a.max[i],b.max[i])-Math.max(a.min[i],b.min[i]);
 const all=[...by.values()];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if([0,1,2].every(k=>overlap(all[i],all[j],k)>eps))fail('intersection');
 for(const p of all)for(const e of Object.values(s.entities))if(e.type==='component'&&[0,1,2].every(k=>overlap(p,e.data,k)>eps))fail('existing intersection');
 for(const j of joints){const a=by.get(j.lower),b=by.get(j.upper),key=j.lower+':'+j.upper;if(!a||!b||used.has(key)||a.interface!=='bearing'||Math.abs(a.max[1]-b.min[1])>eps||overlap(a,b,0)<=eps||overlap(a,b,2)<=eps)fail('incompatible contact');used.add(key);edges.push([a.id,b.id]);}
 const supported=new Set(all.filter(p=>p.grounded).map(p=>p.id));for(let i=0;i<all.length;i++)for(const [a,b] of edges)if(supported.has(a))supported.add(b);
 if(supported.size!==all.length)fail('unsupported component');
 const loads={},spans={};if(materials){const force=new Map(all.map(p=>[p.id,p.volume*materials[p.material].density*9.81]));for(const p of [...all].sort((a,b)=>b.min[1]-a.min[1])){const incoming=force.get(p.id),area=(p.max[0]-p.min[0])*(p.max[2]-p.min[2]);if(!Number.isFinite(incoming)||incoming/area>materials[p.material].compression)fail('component compression');const contacts=edges.filter(e=>e[1]===p.id).map(e=>{const a=by.get(e[0]);return {a,area:overlap(a,p,0)*overlap(a,p,2)}}),total=contacts.reduce((s,c)=>s+c.area,0);if(p.grounded&&incoming/area>groundLimit)fail('ground bearing');if(contacts.length){let reactions=contacts.map(c=>incoming*c.area/total);if(spanChecks&&p.interface==='deck'){if(contacts.length!==2||Math.abs(incoming-p.volume*materials[p.material].density*9.81)>eps)fail('span scope');const sorted=contacts.map((c,i)=>({i,x:(Math.max(c.a.min[0],p.min[0])+Math.min(c.a.max[0],p.max[0]))/2,z:(Math.max(c.a.min[2],p.min[2])+Math.min(c.a.max[2],p.max[2]))/2})).sort((a,b)=>a.x-b.x);if(sorted.some(c=>Math.abs(c.z-(p.min[2]+p.max[2])/2)>eps))fail('span transverse eccentricity');const result=spanEquilibrium({length:p.max[0]-p.min[0],width:p.max[2]-p.min[2],height:p.max[1]-p.min[1],weight:incoming,supports:sorted.map(c=>c.x-p.min[0]),bendingLimit:materials[p.material].bending});spans[p.id]=result;sorted.forEach((c,i)=>reactions[c.i]=result.reactions[i]);}for(const [i,c] of contacts.entries()){const pressure=reactions[i]/c.area;if(pressure>Math.min(materials[p.material].compression,materials[c.a.material].compression))fail('contact bearing');force.set(c.a.id,force.get(c.a.id)+reactions[i])}}loads[p.id]={force:incoming,pressure:incoming/area};}}
 const ops=[{kind:'replace',owner,id:'inventory',data:remaining},create(id,'assembly',{parts:all.map(p=>p.id),joints,loads,spans})];
 for(const p of all)ops.push(create(id+':'+p.id,'component',p));
 for(const [a,b] of edges)ops.push({kind:'link',owner,id:id+':'+a+':'+b,type:'supports',from:id+':'+a,to:id+':'+b});
 return w.commit({id:'build:'+id,tick:(s.clock?.tick??0)+1,phase:'build',ops});
 }
 return {build,snapshot:w.snapshot,canonical:w.canonical,verify:()=>replay(w.config(),w.snapshot().events).canonical()===w.canonical()};
}
