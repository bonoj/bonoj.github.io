// Derive a small timber frame from a feasible platform, not a scene layout.
export function frame(site,{height=2.4,post=.16,beam=.20}={}){
 const base=site.structure.nodes.find(n=>n.id==='platform');if(!base||![height,post,beam].every(x=>Number.isFinite(x)&&x>0))throw Error('invalid frame');
 let {x0,x1,z0,z1,top}=base;if(x1-x0<post*3||z1-z0<post*3||height<beam)throw Error('infeasible frame');
 let nodes=[],edges=[];function add(id,x0,z0,x1,z1,bottom,top,lower){nodes.push({id,x0,z0,x1,z1,bottom,top,grounded:false,material:'timber'});for(let l of lower)edges.push({lower:l,upper:id})}
 for(let [i,x] of [x0,x1-post].entries())for(let [j,z] of [z0,z1-post].entries())add('post-'+i+'-'+j,x,z,x+post,z+post,top,top+height,['platform']);
 for(let [j,z] of [z0,z1-post].entries())add('beam-'+j,x0,z,x1,z+post,top+height,top+height+beam,['post-0-'+j,'post-1-'+j]);
 // A roof deck bears on both portal beams; geometry is derived from the platform.
 add('roof',x0,z0,x1,z1,top+height+beam,top+height+beam+.12,['beam-0','beam-1']);
 let roof=nodes.find(n=>n.id==='roof');roof.profile={axis:x1-x0>=z1-z0?'x':'z',rise:.32*Math.min(x1-x0,z1-z0),eave:.12};return {nodes,edges};
}
