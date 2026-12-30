import {elevation} from './terrain.mjs';
// Pure local assembly descriptors; original fabric survives occupation changes.
export function assembly(a){
 const w=a.width,d=a.depth,h=a.height,parts=[];
 const add=(id,x,y,z,sx,sy,sz,material)=>parts.push({id,x,y,z,sx,sy,sz,material});
 add('foundation',0,.12,0,w*1.08,.24,d*1.08,'stone');if(a.adapted){for(const x of [-.38,.38])for(const z of [-.38,.38]){const lx=w*x,lz=d*z,wx=a.x+Math.cos(a.angle)*lx+Math.sin(a.angle)*lz,wz=a.z-Math.sin(a.angle)*lx+Math.cos(a.angle)*lz;const depth=a.foundation.deck-elevation(a.terrainSeed,wx,wz)+.12;add('support'+x+':'+z,lx,-depth/2,lz,.22,depth,.22,'stone')}}
 add('shell',0,h/2,0,w,h,d,'wall');
 const practice=a.practice??{module:.65,pitch:.5};const bays=Math.max(2,Math.floor(w/practice.module));for(let i=0;i<bays;i++){const x=w*((i+.5)/bays-.5);add('lintel'+i,x,h*.76,-d*.51,w/bays*.68,.12,.13,'stone');add('window'+i,x,h*.65,-d*.515,w/bays*.42,h*.17,.08,'glass');}
 if(a.originalRole==='workshop'){add('industrial-roof',0,h+.18,0,w*1.08,.36,d*1.08,'metal');add('chimney',w*.32,h+.65,-d*.28,.24,1.3,.24,'brick');}
 else if(a.originalRole==='market'){add('cornice',0,h+.12,0,w*1.1,.24,d*1.1,'stone');for(const x of [-.35,0,.35])add('pier'+x,w*x,h*.43,d*.49,.13,h*.86,.15,'stone');}
 else {for(let i=0;i<4;i++){const f=(i+.5)/4;add('roof-course'+i,0,h+.12+i*practice.pitch*.22,0,w*(1.08-f*.85),practice.pitch*.22+.025,d*1.06,'roof');}}
 if(practice.access>5)add('access-canopy',0,h*.45,-d*.59,w*.48,.12,d*.24,'wood');
 if(a.role==='market')add('occupation-awning',0,h*.55,-d*.56,w*.82,.12,d*.18,'cloth');
 if(a.role==='warehouse')add('occupation-loading',0,h*.32,-d*.51,w*.65,h*.62,.12,'metal');
 if(a.role==='workshop')add('occupation-door',0,h*.35,-d*.51,w*.45,h*.65,.12,'metal');
 if(a.role==='home')add('occupation-door',0,h*.28,-d*.51,w*.25,h*.52,.12,'wood');
 return parts;
}
