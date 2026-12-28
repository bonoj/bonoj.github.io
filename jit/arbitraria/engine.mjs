import {createJournalInterpreter} from './journal.mjs';
export const defaults={resource:1.8,route:.4,neighbor:.7,survey:.1,space:.7};
const rand=(seed,...keys)=>{let h=2166136261;for(const c of [seed,...keys].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function create(seed=42){
 const state={tick:0,entities:{},relations:{},origins:{},decisions:{}},events=[];
 const anchor={id:'well',type:'resource',attrs:{x:0,z:0}};state.entities.well=anchor;
 const assertState=s=>{const b=Object.values(s.entities).filter(e=>e.type==='building');for(let i=0;i<b.length;i++){const a=b[i].attrs;if(!Number.isFinite(a.x+a.z+a.angle)||Math.abs(a.x)>30||Math.abs(a.z)>30)throw Error('bounds');for(let j=0;j<i;j++)if(dist(a,b[j].attrs)<3.1)throw Error('overlap')}};
 const transition=createJournalInterpreter({assertState,rules:{build(c){const {pressure:p}=c.proposal.args;const buildings=Object.values(c.s.entities).filter(e=>e.type==='building');const options=[];
 for(let x=-30;x<=30;x+=2)for(let z=-30;z<=30;z+=2){const q={x,z};const nearest=buildings.reduce((best,e)=>!best||dist(q,e.attrs)<dist(q,best.attrs)?e:best,null);const d=nearest?dist(q,nearest.attrs):5;const radius=Math.hypot(x,z),road=Math.abs(z-5*Math.sin(x/12));if(radius<3.5||road<1.8||d<3.1)continue;
 const parts={resource:p.resource*12/(4+radius),route:p.route*8/(2+road),neighbor:p.neighbor*6/(2+d),survey:p.survey*(Math.cos(x*Math.PI/4)+Math.cos(z*Math.PI/4))*.5,space:p.space*Math.min(d,9)/9,variation:rand(seed,c.tick,x,z)*.18};
 options.push({action:'build',target:x+','+z,feasible:true,x,z,near:nearest?.id??'well',parts,score:Object.values(parts).reduce((a,b)=>a+b,0)})}
 const choice=c.choose(options),q=choice.selected,id='B'+c.tick;const angle=p.survey>.65?0:p.route>p.resource?Math.atan2(5/12*Math.cos(q.x/12),1):Math.atan2(q.x,q.z);
 c.create(id,'building',{x:q.x,z:q.z,angle,born:c.tick,height:1.6+rand(seed,id)*2});c.put('access',id,q.near);c.record('decisions','decision',id,{selected:q,alternatives:choice.options.slice(1,4),pressure:p});return {selected:q,options:choice.options.slice(0,4)}}}});
 function step(p=defaults){for(const k of Object.keys(defaults))if(!Number.isFinite(p[k])||p[k]<0||p[k]>3)throw Error('pressure');const tick=state.tick+1;const e=transition(state,{id:'E'+tick,tick,rule:'build',args:{pressure:{...p}}}).event;events.push(e);return e}
 return {state,events,step};
}
export function replay(seed,events){const w=create(seed);for(const e of events)w.step(e.args.pressure);return w}
