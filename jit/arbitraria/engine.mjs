import {createJournalInterpreter} from './journal.mjs';
export const defaults={resource:1.8,route:.4,neighbor:.7,survey:.1,space:.7};
const rand=(seed,...keys)=>{let h=2166136261;for(const c of [seed,...keys].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return (h>>>0)/4294967296};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const projection=(q,a,b)=>point(a,b,Math.max(0,Math.min(1,((q.x-a.x)*(b.x-a.x)+(q.z-a.z)*(b.z-a.z))/Math.max(1e-9,dist(a,b)**2))));
const clearance=(q,a,b)=>dist(q,projection(q,a,b));
export function create(seed=42){
 const state={tick:0,entities:{well:{id:'well',type:'resource',attrs:{x:0,z:0}}},relations:{},origins:{},decisions:{},paths:{P0:{id:'P0',owner:'well',a:{x:-30,z:0},b:{x:30,z:0},parent:'well'}}},events=[];
 const assertState=s=>{const b=Object.values(s.entities).filter(e=>e.type==='building');for(let i=0;i<b.length;i++){const a=b[i].attrs;if(Math.abs(a.x)+a.radius>32||Math.abs(a.z)+a.radius>32)throw Error('bounds');for(let j=0;j<i;j++)if(dist(a,b[j].attrs)<a.radius+b[j].attrs.radius-1e-7)throw Error('parcel overlap');for(const path of Object.values(s.paths))if(path.owner!==b[i].id&&clearance(a,path.a,path.b)<a.radius+.35-1e-7)throw Error('path obstruction')}};
 const transition=createJournalInterpreter({assertState,rules:{build(c){const p=c.proposal.args.pressure,buildings=Object.values(c.s.entities).filter(e=>e.type==='building'),paths=Object.values(c.s.paths),options=[],radius=1.65+rand(seed,c.tick,'parcel')*.65;
 const anchors=[{id:'well',a:{x:0,z:0},b:{x:0,z:0}},...paths];const candidates=[];
 for(let i=0;i<480;i++){const a=anchors[Math.floor(rand(seed,c.tick,i,'anchor')*anchors.length)],base=point(a.a,a.b,rand(seed,c.tick,i,'along')),theta=rand(seed,c.tick,i,'theta')*Math.PI*2,d=radius+1+rand(seed,c.tick,i,'distance')*12;candidates.push({x:base.x+Math.cos(theta)*d,z:base.z+Math.sin(theta)*d})}
 for(let i=0;i<120;i++)candidates.push({x:rand(seed,c.tick,i,'x')*60-30,z:rand(seed,c.tick,i,'z')*60-30});
 for(let i=0;i<candidates.length;i++){const q=candidates[i];if(Math.abs(q.x)+radius>32||Math.abs(q.z)+radius>32||Math.hypot(q.x,q.z)<radius+1.5)continue;
 let nearest=null,d=12;for(const e of buildings){const v=dist(q,e.attrs);if(v<d){d=v;nearest=e}}if(buildings.some(e=>dist(q,e.attrs)<radius+e.attrs.radius))continue;
 if(paths.some(path=>clearance(q,path.a,path.b)<radius+.35))continue;
 const links=anchors.map(a=>({id:a.id,point:projection(q,a.a,a.b)})).sort((a,b)=>dist(q,a.point)-dist(q,b.point)||a.id.localeCompare(b.id));
 const link=links.find(l=>!buildings.some(e=>clearance(e.attrs,q,l.point)<e.attrs.radius+.35));if(!link)continue;
 const length=dist(q,link.point),angle=Math.atan2(q.x-link.point.x,q.z-link.point.z),alignment=(Math.cos(angle*4)+1)/2;
 const parts={resource:p.resource*12/(4+Math.hypot(q.x,q.z)),route:p.route*8/(2+length),neighbor:p.neighbor*6/(2+d),survey:p.survey*alignment,space:p.space*Math.min(d,12)/12,variation:rand(seed,c.tick,i,'score')*.12};
 options.push({action:'build',target:String(i).padStart(4,'0'),feasible:true,...q,angle,radius,near:nearest?.id??'well',link,parts,score:Object.values(parts).reduce((a,b)=>a+b,0)})}
 if(!options.length)return {saturated:true};const choice=c.choose(options),q=choice.selected,id='B'+c.tick;
 c.create(id,'building',{x:q.x,z:q.z,angle:q.angle,radius,born:c.tick,height:1.5+rand(seed,id)*2,width:radius*1.05,depth:radius*1.1});c.put('access',id,q.link.id==='well'?'well':c.s.paths[q.link.id].owner);const end=point(q,q.link.point,(radius+.35)/dist(q,q.link.point));c.record('paths','path','P'+c.tick,{id:'P'+c.tick,owner:id,a:end,b:q.link.point,parent:q.link.id});c.record('decisions','decision',id,{selected:q,alternatives:choice.options.slice(1,4),pressure:p});return {selected:q,options:choice.options.slice(0,4)}}}});
 function step(p=defaults){for(const k of Object.keys(defaults))if(!Number.isFinite(p[k])||p[k]<0||p[k]>3)throw Error('pressure');const tick=state.tick+1;const e=transition(state,{id:'E'+tick,tick,rule:'build',args:{pressure:{...p}}}).event;events.push(e);return e}
 return {state,events,step};
}
export function replay(seed,events){const w=create(seed);for(const e of events)w.step(e.args.pressure);return w}
