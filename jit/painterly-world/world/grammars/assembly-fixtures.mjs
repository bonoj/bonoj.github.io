import {node,stack,repeat,branch,flatten,audit,stackWitness,collisionWitness} from '../../engine/geometry/relational-v4.mjs';
const part=(id,size,at,material='metal')=>node(id,'box',size,at,[],{material,edge:.012});
export function truss(){let joints=repeat(4,i=>[-1+2*(i%2),1+2*Math.floor(i/2),0]);let links=[[0,1],[0,2],[1,3],[2,3],[0,3]];return node('truss','group',[3,4,1],[-5,0,0],[...joints.map((p,i)=>part('joint'+i,[.18,.18,.18],p)),...links.map(([a,b],i)=>branch('strut'+i,joints[a],joints[b],.045,.045,{material:'metal'}))])}
export function furniture(){let legs=repeat(4,i=>part('leg'+i,[.09,.72,.09],[(i%2?1:-1)*.55,.36,(i<2?1:-1)*.3],'wood'));return node('table','group',[1.4,.8,.85],[0,0,0],[...legs,part('top',[1.4,.08,.85],[0,.76,0],'wood')])}
export function vessel(){let body=node('body','taper',[1.2,1.5,1.2],[0,.75,0],[],{material:'stone'});body.tipRadius=.45;return node('vessel','group',[1.5,2,1.5],[5,0,0],[body,node('neck','cylinder',[.9,.2,.9],[0,1.6,0],[],{material:'stone'})])}
export const specimens=()=>[truss(),furniture(),vessel()];
export function assemblyWitness(root){let leaves=flatten(root);return {...audit(root),stack:stackWitness(root),collision:collisionWitness(root),kinds:[...new Set(leaves.map(x=>x.kind))]}}
