import {supportAudit} from './terrain.mjs';
import {loadAudit} from './loads.mjs';
// Enclosure consumes entrance orientation; infill is non-load-bearing.
export function enclose(site,access,traffic){
 if(!access.connection)return {...site,purpose:'unconnected shelter'};
 const s=site.structure,p=s.nodes.find(n=>n.id==='platform'),[x,y,z]=access.connection.threshold;
 const side=Math.abs(x-p.x0)<1e-6?'west':Math.abs(x-p.x1)<1e-6?'east':Math.abs(z-p.z0)<1e-6?'north':'south';
 const purpose=traffic>=3?'waystation':'storehouse',nodes=[...s.nodes],edges=[...s.edges],inset=.16,thick=.12;
 const add=(id,x0,z0,x1,z1)=>{if(x1-x0<.05||z1-z0<.05)return;let area=(x1-x0)*(z1-z0),height=purpose==='waystation'?1.05:2.4;nodes.push({id,x0,z0,x1,z1,bottom:p.top,top:p.top+height,material:'infill',grounded:false,mass:area*height*650,capacity:area*1e6});edges.push({lower:p.id,upper:id,area})};
 for(const face of ['west','east','north','south']){
 const vertical=face==='west'||face==='east',lo=(vertical?p.z0:p.x0)+inset,hi=(vertical?p.z1:p.x1)-inset,center=vertical?z:x;
 const strip=(id,l,h)=>{if(vertical){let a=face==='west'?p.x0:p.x1-thick;add(id,a,l,a+thick,h)}else{let a=face==='north'?p.z0:p.z1-thick;add(id,l,a,h,a+thick)}};
 if(face===side){strip('wall-'+face+'-a',lo,center-.4);strip('wall-'+face+'-b',center+.4,hi)}else if(purpose==='storehouse'||face==='north'||face==='west')strip('wall-'+face,lo,hi);
 }
 if(supportAudit(nodes,edges).length)throw Error('unsupported enclosure');
 const audit=loadAudit(nodes,edges);if(audit.violations.length)throw Error('enclosure load failure');
 return {...site,purpose,entranceSide:side,structure:{nodes,edges,loads:audit.loads}};
}
