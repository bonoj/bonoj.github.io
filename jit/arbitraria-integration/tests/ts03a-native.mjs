import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createMesoSurface,createGeologicalMeso} from '../meso-surface-v1.mjs';
import {geologicalRegion} from '../geological-region-input.mjs';
import {sampledTerrain} from '../capsule/environment/geological-feature-query.mjs';
const baseContract=JSON.parse(readFileSync(new URL('../terrain-benchmark-contract-v1.json',import.meta.url))),c=JSON.parse(readFileSync(new URL('../terrain-benchmark-extension-v2.json',import.meta.url))),sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function source(name){
 const f=baseContract.fixtures[name];if(name==='flat')return ()=>f.heightM;
 if(name==='smooth')return (x,z)=>2+f.heightM*Math.exp(-((x-f.centre[0])**2+(z-f.centre[1])**2)/f.widthM**2);
 if(name==='sharp')return (x,z)=>f.baseM+Math.max(0,f.reliefM-f.sideSlope*Math.abs(x-f.centreX+.35*z));
 if(name==='mesa'){
  // Actual public Strand Arcana mesa geometric reference at pinned blob.
  return (X,Z)=>{const cx=-10,cz=6,r=4.4,h=1.55,dx=X-cx,dz=Z-cz,a=Math.atan2(dz,dx),edge=r*(1+.08*Math.sin(5*a+cx)+.05*Math.sin(9*a+cz)),t=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-edge+.3)/1.05));return 1.15+h*(1-t*t*(3-2*t));};
 }
 return x=>x<.75?2:14;
}
const clampLocal=(x,a,b)=>Math.max(a,Math.min(b,x));
const fixtureProof={};for(const name of ['sharp','smooth','flat','scarp','mesa']){
 const fn=source(name),size=9,spacing=4,half=16,heights=Array.from({length:size*size},(_,i)=>fn(i%size*4-half,Math.floor(i/size)*4-half)),frame={size,spacing,heights};
 const mesh=createMesoSurface(frame,{reference:{sample:fn,cellKey:()=>name,minimumLevel:(_i,_j,x,z,s)=>{if(name!=='mesa')return 1;const nx=clampLocal(-10,x,x+s),nz=clampLocal(6,z,z+s),near=Math.hypot(nx+10,nz-6),far=Math.max(...[x,x+s].flatMap(X=>[z,z+s].map(Z=>Math.hypot(X+10,Z-6))));return near<4.4*1.13+.75&&far>4.4*.87-.3?16:1;}}});
 let max=0,sq=0,oldMax=0,N=0;const section=[];
 for(let z=-16;z<=16;z+=.125)for(let x=-16;x<=16;x+=.125){const truth=fn(x,z),y=mesh.sample(x,z),old=sampledTerrain(frame,x,z).projectedTriangleHeightM,err=Math.abs(y-truth);max=Math.max(max,err);sq+=err*err;oldMax=Math.max(oldMax,Math.abs(old-truth));N++;if(z===(name==='mesa'?6:0))section.push({x,y,truth});}
 const best=key=>section.reduce((a,b)=>b[key]>a[key]?b:a),p=best('y'),q=best('truth');
 let width=null;if(name==='scarp'){const a=section.find(p=>p.y>=2+.05*12),b=section.find(p=>p.y>=2+.95*12);width=b.x-a.x;}
 fixtureProof[name]={maxErrorM:max,rmsErrorM:Math.sqrt(sq/N),coarseMaxErrorM:oldMax,crestHeightErrorM:Math.abs(p.y-q.truth),crestLocationErrorM:Math.abs(p.x-q.x),crest:p,known:q,transitionWidthM:width,report:mesh.report};
 if(name==='sharp'){assert.ok(Math.abs(p.y-q.truth)<=c.criteria.sharpCrestHeightErrorM);assert.ok(Math.abs(p.x-q.x)<=c.criteria.sharpCrestLocationErrorM);}
 if(name==='flat')assert.equal(max,0);
 if(name==='smooth'){assert.ok(max<=c.criteria.smoothMaxErrorM);assert.ok(Math.sqrt(sq/N)<=c.criteria.smoothRMSErrorM);}
 if(name==='mesa'){console.log('TS03A_MESA '+JSON.stringify(fixtureProof[name]));assert.ok(Math.abs(p.y-q.truth)<=c.criteria.mesaSummitErrorM);assert.ok(max<=c.criteria.mesaSampleMaxErrorM);}
 if(name==='scarp')assert.ok(width<=c.criteria.scarpTransitionWidthM);
}
const expected={prior:'5a2c3bef89cd4d761bcc150be744b2044688ddf39f0d04d7df009b1747584469',convergence:'8c8635cfb3ef5ca972cf5700c831c663c02e5ed7c2e73e560b6ba0dd2cc2007c','impact-small':'308641c092fdaafe72a688155e47ad133ff86a4ea755ae330c5331b6526716c4','impact-large':'04efe080d4c5cdcbc6b9295c094b5238b88efea5ab71d2029dc19d2aa3fdfc85','volcano-repeat':'409140210c5eddd59e40480c6f8b77c13c5c78672af14c14883bb5b7e2179c6d'};
let last=null,proof={};for(const mode of ['volcano-repeat','impact-large','impact-small','convergence','prior','volcano-repeat']){
 const r=geologicalRegion(mode),mesh=createGeologicalMeso(r,last),old=last,frame=r.frame,n=frame.size,s=frame.spacing,N=n-1,half=N*s/2;
 assert.equal(sha(frame.heights),expected[mode]);assert.ok(r.geology.verify());let max=0,anchor=0,seam=0,seamVertices=0;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)anchor=Math.max(anchor,Math.abs(mesh.sample(i*s-half,j*s-half)-frame.heights[j*n+i]));
 assert.ok(anchor<=c.criteria.coarseNodePreservationM);
 for(const m of mesh.cells){for(const p of m.verts)max=Math.max(max,Math.abs(mesh.sample(p.x,p.z)-p.y));const [i,j]=m.cell;
  for(const [k,side,otherSide] of [[i+1<N?j*N+i+1:-1,'u1','u0'],[j+1<N?(j+1)*N+i:-1,'v1','v0']]){
   if(k<0)continue;const edge=(cell,edgeName)=>cell.verts.filter(p=>edgeName[0]==='u'?p.u===Number(edgeName[1]):p.v===Number(edgeName[1])).sort((a,b)=>edgeName[0]==='u'?a.z-b.z:a.x-b.x),a=edge(m,side),b=edge(mesh.cells[k],otherSide);
   assert.equal(a.length,b.length);for(let l=0;l<a.length;l++){seam=Math.max(seam,Math.abs(a[l].x-b[l].x),Math.abs(a[l].z-b[l].z),Math.abs(a[l].y-b[l].y));seamVertices++;}
  }
 }
 assert.ok(max<c.criteria.meshQueryAgreementM);assert.ok(seam<c.criteria.sharedEdgePositionToleranceM);
 if(!['convergence','prior'].includes(mode)){assert.ok(mesh.report.maxCellVolumeResidualM3<c.criteria.discretePerCellVolumeResidualM3);assert.ok(Math.abs(mesh.report.globalIntegralDeltaM3)<c.criteria.discreteRegionNumericalResidualM3);}
 if(old){assert.equal(mesh.cells.filter((m,i)=>m!==old.cells[i]).length,mesh.report.changedCells);}
 const witnesses=[];for(let z=-240;z<=240;z+=16)for(let x=-240;x<=240;x+=16)witnesses.push(Math.round(mesh.sample(x+.125,z+.125)*1e6));
 let craterBefore=0,craterAfter=0;
 if(mode.startsWith('impact-')){const rec=r.features.find(f=>f.naturalImpact).naturalImpact,rad=rec.supportRadiusM/1.65;assert.equal(rec.cutQuanta,rec.fillQuanta);for(let k=0;k<16;k++)for(let rr=rad;rr<rad*1.65;rr+=.25){const x=76+rr*Math.cos(k*Math.PI/8),z=64+rr*Math.sin(k*Math.PI/8),p=sampledTerrain(frame,x,z);craterBefore=Math.max(craterBefore,Math.abs(p.heightM-p.projectedTriangleHeightM));craterAfter=Math.max(craterAfter,Math.abs(p.heightM-mesh.sample(x,z)));}}
 proof[mode]={heightSHA:sha(frame.heights),mesoSHA:sha(witnesses),maxQueryMeshErrorM:max,anchorErrorM:anchor,seamErrorM:seam,seamVertices,craterBilinearTriangleBeforeM:craterBefore,craterReconstructionVsOldBilinearM:craterAfter,report:mesh.report};
 last=mesh;
}
assert.ok(proof['impact-small'].report.refinedCells>0&&proof['impact-small'].report.refinedCells<15876);
assert.ok(proof['impact-large'].craterReconstructionVsOldBilinearM<=proof['impact-large'].craterBilinearTriangleBeforeM+1e-7);
console.log('TS03A_PROOF '+JSON.stringify({schema:1,contract:sha(c),fixtureProof,proof}));
