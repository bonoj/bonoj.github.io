// ACT04 — role recipes, semantic context and reusable apparel geometry.
// Occupations are visual specimens only. Facilities and admitted route are read-only host observations.
import {sampleRoute} from './visual-route-motion.mjs?v=act02';
export const ACTOR_ROLES=Object.freeze({
 porter:{label:'Porter',motion:'gait',action:'haul',context:['warehouse','market'],coat:0x93754d,pants:0x484138,belt:0x68513a,parts:['workCap','shoulderHarness','waistWrap']},
 artisan:{label:'Artisan',motion:'idle',action:'work',context:['workshop'],coat:0x8d6b4a,pants:0x514c44,belt:0x774c32,parts:['apron','sleeveBands','headWrap']},
 surveyor:{label:'Surveyor',motion:'gait',action:'look',context:[],coat:0x566d68,pants:0x414c48,belt:0x756447,parts:['brimHat','trailPack','roll','packStraps']},
 resident:{label:'Resident',motion:'idle',action:'look',context:['home','market'],coat:0x8b7880,pants:0x564a54,belt:0x776356,parts:['shawl','softCap','satchel']}
});
for(const recipe of Object.values(ACTOR_ROLES)){Object.freeze(recipe.context);Object.freeze(recipe.parts);Object.freeze(recipe);}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=(x,m)=>((x%m)+m)%m;
const clearance=(p,b)=>{const dx=p[0]-b.x,dz=p[2]-b.z,c=Math.cos(b.angle??0),s=Math.sin(b.angle??0),x=Math.abs(c*dx-s*dz)-b.width/2,z=Math.abs(s*dx+c*dz)-b.depth/2;return Math.hypot(Math.max(x,0),Math.max(z,0))+Math.min(Math.max(x,z),0);};
const facilityRecord=(b,dist)=>({id:String(b.id),role:b.role,site:b.site??null,distance:dist,size:[b.width,b.depth]});
// Anchor an idle specimen on an actual route sample, outside occupied envelopes.
// An absent compatible facility remains an explicit unmatched specimen.
export function resolveRoleContext(role,route,facilities=[],{referenceCycle=.1,elevation=null,waterDepth=null,exclude=[]}={}){
 const recipe=ACTOR_ROLES[role];if(!recipe)throw Error('unknown actor role '+role);if(!route)return {role,authority:'render-specimen',route:null,available:false,facility:null,parkCycle:null};
 if(recipe.motion==='gait')return {role,authority:'render-specimen',route:route.id,available:true,facility:null,parkCycle:null,context:'admitted route',endpoints:[route.from,route.to]};
 const compatible=facilities.filter(b=>recipe.context.includes(b.role)),reference=sampleRoute(route,referenceCycle).metres;
 let best=null,fallback=null;const n=Math.max(2,Math.ceil(route.length/.65));
 for(let i=0;i<=n;i++){const m=route.length*i/n,cycle=m/route.length,p=sampleRoute(route,cycle).position;
  if(exclude.some(q=>Math.hypot(p[0]-q[0],p[2]-q[2])<2.7))continue;
  if(waterDepth&&waterDepth(p[0],p[2])>.12)continue;
  if(elevation){const dx=(elevation(p[0]+.5,p[2])-elevation(p[0]-.5,p[2])),dz=(elevation(p[0],p[2]+.5)-elevation(p[0],p[2]-.5));if(Math.hypot(dx,dz)>.34)continue;}
  let nearest=Infinity;for(const b of facilities){if(Math.abs(b.x-p[0])>b.width/2+b.depth/2+5||Math.abs(b.z-p[2])>b.width/2+b.depth/2+5)continue;nearest=Math.min(nearest,clearance(p,b));if(nearest<1.35)break;}if(nearest<1.35)continue;
  const dRef=Math.abs(m-reference),candidate={cycle,p,nearest:Number.isFinite(nearest)?nearest:null,metres:m};
  if(!fallback||dRef<fallback.score)fallback={...candidate,score:dRef};
  for(const b of compatible){const d=clearance(p,b);if(d<1.35||d>20)continue;const score=d+Math.abs(d-2.8)*.25+.015*dRef;if(!best||score<best.score-1e-9||(Math.abs(score-best.score)<1e-9&&String(b.id)<String(best.facility.id)))best={...candidate,score,facility:facilityRecord(b,d)};}
 }
 const found=best??fallback;
 return {role,authority:'render-specimen',route:route.id,available:Boolean(found),facility:best?.facility??null,parkCycle:found?.cycle??null,position:found?.p??null,clearance:found?.nearest??null,context:best?'compatible visible facility':found?'unmatched clear route specimen':'no clear route specimen',endpoints:[route.from,route.to]};
}
export function planRolePair(roles,route,facilities,opts={}){const exclude=[];return roles.map(role=>{const c=resolveRoleContext(role,route,facilities,{...opts,exclude});if(c.position)exclude.push(c.position);return c;});}
export function roleMotionInput({role,context,route,cycle,phase,index=0}){const recipe=ACTOR_ROLES[role];if(!recipe)throw Error('unknown actor role '+role);const ownCycle=recipe.motion==='idle'?(context?.parkCycle??cycle+index*Math.min(.22,6.5/route.length)):cycle+index*Math.min(.22,6.5/route.length);return {role,motion:recipe.motion,action:recipe.action,cycle:ownCycle,phase:wrap(phase+index*.25,1),available:context?.available!==false,context};}
// Each kit uses the same part constructors and body sockets. No separate character model.
const partSpec={
 workCap:[['head','cylinder',[0,.116,0],[.127,.147,.065,8],0x69513d],['head','box',[0,.115,.132],[.19,.034,.115],0x69513d]],
 shoulderHarness:[['torso','box',[-.12,.20,.142],[.055,.38,.04],0x6b523c],['torso','box',[.12,.20,.142],[.055,.38,.04],0x6b523c]],
 waistWrap:[['pelvis','box',[0,.055,0],[.305,.085,.23],0x876742]],
 apron:[['torso','box',[0,.16,.162],[.24,.31,.035],0x6b4530],['pelvis','box',[0,-.055,.138],[.28,.32,.035],0x6b4530],['torso','box',[0,.105,.189],[.12,.085,.018],0xab8052]],
 sleeveBands:[['leftArm','cylinder',[0,-.203,0],[.067,.064,.065,8],0xc2a779],['rightArm','cylinder',[0,-.203,0],[.067,.064,.065,8],0xc2a779]],
 headWrap:[['head','cylinder',[0,.058,0],[.151,.151,.055,10],0x9d6845]],
 brimHat:[['head','cylinder',[0,.11,0],[.225,.225,.036,12],0x615846],['head','cylinder',[0,.165,0],[.118,.148,.095,10],0x615846]],
 trailPack:[['torso','box',[0,.205,-.218],[.30,.37,.22],0x6e6245],['torso','box',[0,.32,-.331],[.31,.11,.045],0x8e815a],['torso','box',[0,.12,-.338],[.20,.07,.04],0x514a3b]],
 roll:[['torso','cylinderX',[0,.415,-.22],[.073,.073,.36,8],0xb7a77c]],
 packStraps:[['torso','box',[-.12,.20,.144],[.043,.36,.035],0x6e6245],['torso','box',[.12,.20,.144],[.043,.36,.035],0x6e6245]],
 shawl:[['torso','cylinder',[0,.345,0],[.16,.235,.13,7],0xa58d81],['torso','box',[0,.20,.155],[.14,.22,.035],0xb59c86]],
 softCap:[['head','cylinder',[0,.126,0],[.12,.155,.075,8],0x816b75]],
 satchel:[['pelvis','box',[-.205,.03,-.15],[.135,.20,.18],0x927550],['torso','box',[-.072,.22,.156],[.045,.38,.025],0x927550,.45]]
};
export function createRoleAppearance(T,rig,{inkStyle=null,variant=0}={}){
 const mounts={head:rig.headPivot,torso:rig.torso,pelvis:rig.pelvis,leftArm:rig.joints.armleft.base,rightArm:rig.joints.armright.base};const byPart={},physical=[],base={coat:rig.palette.coat.color.clone(),pants:rig.palette.pants.color.clone(),belt:rig.palette.belt.color.clone()},ink=inkStyle?.create(),materials=new Map();
 function material(color){if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color,flatShading:true}));return materials.get(color);}
 for(const [key,parts] of Object.entries(partSpec)){byPart[key]=[];for(const [socket,kind,position,dim,color,rz=0] of parts){const geo=kind==='box'?new T.BoxGeometry(...dim):new T.CylinderGeometry(...dim);if(kind==='cylinderX')geo.rotateZ(Math.PI*.5);const m=new T.Mesh(geo,material(color));m.name='role-part:'+key;m.position.fromArray(position);m.rotation.z=rz;m.castShadow=m.receiveShadow=true;mounts[socket].add(m);m.visible=false;physical.push(m);byPart[key].push(m);if(ink){const line=new T.LineSegments(new T.EdgesGeometry(geo,32),ink);line.name='polygon-ink';m.add(line);}}}
 let current=null;function apply(role){if(role===current)return;const recipe=role?ACTOR_ROLES[role]:null;if(role&&!recipe)throw Error('unknown role '+role);for(const [part,meshes] of Object.entries(byPart))for(const m of meshes)m.visible=Boolean(recipe?.parts.includes(part));for(const k of Object.keys(base)){if(recipe){rig.palette[k].color.setHex(recipe[k]);rig.palette[k].color.lerp(base[k],variant?.14:.06);}else rig.palette[k].color.copy(base[k]);}current=role;}
 function receipt(){return {role:current,parts:current?ACTOR_ROLES[current].parts.slice():[],visibleParts:physical.filter(m=>m.visible).length,bodyMeshCount:rig.physical.length,appearance:{coat:rig.palette.coat.color.getHex(),pants:rig.palette.pants.color.getHex(),belt:rig.palette.belt.color.getHex()},authoredCharacterMesh:false};}
 return {apply,receipt,physical,byPart};
}
