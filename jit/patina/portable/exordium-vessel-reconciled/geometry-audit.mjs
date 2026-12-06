// Run from specimen directory: node geometry-audit.mjs
import fs from 'node:fs';
function geometryAudit(P,fixture,cfg){
  const d=fixture.zones.map(z=>({h:.32+z.load/300,count:3+Math.floor(z.load/80)}));
  const nodes=P.topology.nodes.map(n=>{const scale=n.group===3?.66:.49,spread=n.group===3?cfg.radialSpread:1;let R=0,X=0;
  for(let j=0;j<2;j++)for(let b=0;b<3;b++){const a=d[(n.group*3+j+b*5)%d.length];for(const [x,y,z,l,h,w] of [[0,.71,0,.91,.55+a.h,.64],[0,.45,0,.94,.16,.75],[0,1.13+a.h*.5,0,.38,.035,.05],...Array.from({length:a.count},(_,k)=>[(k-(a.count-1)/2)*.11,1.04+a.h*.5,0,.055,.09,.70])]){R=Math.max(R,scale*Math.hypot(Math.abs(y)+h/2,Math.abs(z)+w/2));X=Math.max(X,scale*(Math.abs((j-.5)*1.12+x)+l/2));}}
  return {id:n.id,group:n.group,x:n.x*2.2,y:n.y*2.1*spread,z:n.z*1.5*spread,R,X,cap:n.group===3?cfg.recurrentCap:cfg.ordinaryCap,capRadius:n.group===3?.29:.24};});
  const rec=nodes.filter(n=>n.group===3),minSkin=cfg.skinRadius*(1-cfg.warpA-cfg.warpB)*(1-cfg.breath)*Math.cos(Math.PI/48),maxSkin=cfg.skinRadius*(1+cfg.warpA+cfg.warpB)*(1+cfg.breath),center=[rec.reduce((a,n)=>a+n.y,0)/3,rec.reduce((a,n)=>a+n.z,0)/3];
  const margins={rotorSkin:minSkin-Math.max(...rec.map(n=>n.R)),plateau:cfg.plateau-2*cfg.skinHalfLength/40-Math.max(...rec.map(n=>n.X)),skinSkin:Math.min(...rec.flatMap((a,i)=>rec.slice(i+1).map(b=>Math.hypot(a.y-b.y,a.z-b.z)-2*maxSkin))),cageSkin:cfg.cageRadius-cfg.cageTube-Math.max(...rec.map(n=>Math.hypot(n.y-center[0],n.z-center[1])+maxSkin)),capRotor:Math.min(...nodes.map(n=>n.cap-cfg.capHalfWidth-n.X)),railCap:Math.min(...nodes.map(n=>n.capRadius-cfg.railOffset-cfg.railRadius)),capSkin:cfg.recurrentCap-cfg.capHalfWidth-cfg.skinHalfLength};
  const edges=P.spec.edges.map(([a,b])=>{const A=nodes.find(n=>n.id===a),B=nodes.find(n=>n.id===b),same=Math.abs(A.x-B.x)<.001,sg=same?1:Math.sign(B.x-A.x),ax=A.x+sg*A.cap,bx=B.x+(same?1:-sg)*B.cap;return {a,b,ax,bx,length:Math.hypot(ax-bx,A.y-B.y,A.z-B.z),axialGap:same?null:Math.abs(ax-bx)};});
  const result={nodes:nodes.length,edgeCount:edges.length,rotors:nodes.length*2,sockets:nodes.length*2,skinTriangles:3*40*48*2,margins,edges};
  if(Object.values(margins).some(v=>!(v>0))||edges.some(e=>!(e.length>0)||e.axialGap!==null&&e.axialGap<=.1)||nodes.length!==9||edges.length!==10)throw Error('Envelope regression');
  return result;
}
const P=JSON.parse(fs.readFileSync(new URL('./projection.json',import.meta.url),'utf8'));
const source=fs.readFileSync(new URL('./runtime.mjs',import.meta.url),'utf8');
const fixture=JSON.parse(source.slice(source.indexOf("const f=")+8,source.indexOf(";function descriptor")));
const result=geometryAudit(P,fixture,P.reconciliation);
console.log(JSON.stringify(result,null,2));
