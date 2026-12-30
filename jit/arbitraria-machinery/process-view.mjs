// MCH04 native workface adapter. No independent inventory, motion or output timer.
import {createInkStyle} from '../arbitraria-visual/portable/v2/visual-ink.mjs';
export function createProcessProjection(T,workface,model,{inkStyle=createInkStyle(T)}={}){
 const root=new T.Group();root.name='press:'+workface.id;root.userData.projectionRole='physical';
 const mats={dark:new T.MeshLambertMaterial({color:0x46514e,flatShading:true}),steel:new T.MeshLambertMaterial({color:0x88958e,flatShading:true}),bronze:new T.MeshLambertMaterial({color:0xb08a54,flatShading:true}),wood:new T.MeshLambertMaterial({color:0x94714a,flatShading:true}),fiber:new T.MeshLambertMaterial({color:0xc9a16c,flatShading:true}),stone:new T.MeshLambertMaterial({color:0x888c85,flatShading:true}),tile:new T.MeshLambertMaterial({color:model.recipe.outputType==='finished'?0xb3b9a6:0xb97e55,flatShading:true}),trim:new T.MeshLambertMaterial({color:0x9b7648,flatShading:true})},ink=inkStyle.create(),stockInk=inkStyle.create('stock');let count=0;
 function mesh(parent,g,mat,pos=[0,0,0],stock=false){const m=new T.Mesh(g,mat);m.position.fromArray(pos);m.castShadow=m.receiveShadow=true;parent.add(m);count++;const line=new T.LineSegments(new T.EdgesGeometry(g,28),stock?stockInk:ink);line.name='polygon-ink';m.add(line);return m;}
 const box=(p,a,b,c,m,pos,stock=false)=>mesh(p,new T.BoxGeometry(a,b,c),m,pos,stock);
 function cylinder(p,r,length,m,pos){const g=new T.CylinderGeometry(r,r,length,18);g.rotateZ(Math.PI/2);return mesh(p,g,m,pos);}
 const ch=workface.chamber,center=(ch.contactX+ch.stopX)/2,length=ch.stopX-ch.contactX,H=ch.y-ch.baseTop;
 // fixed supported press chamber. Two guide-side rails bracket material rather
 // than obscure the contacting face. The stop stays beyond the maximum tool tip.
 box(root,length+.20,.10,.65,mats.dark,[center,ch.y-.24,ch.z]);
 for(const z of [-.24,.24])box(root,length+.18,.12,.08,mats.bronze,[center,ch.y-.135,ch.z+z]);
 for(const x of [ch.contactX-.035,ch.stopX+.055]){box(root,.33,.12,.64,mats.dark,[x,ch.baseTop+.06,ch.z]);box(root,.21,H-.42,.36,mats.wood,[x,ch.baseTop+.12+(H-.42)/2,ch.z]);box(root,.31,.12,.63,mats.bronze,[x,ch.y-.31,ch.z]);}
 box(root,.14,.56,.65,mats.dark,[ch.stopX+.07,ch.y,ch.z]);box(root,.075,.39,.39,mats.steel,[ch.stopX+.038,ch.y,ch.z]);
 const ram=new T.Group();ram.name='ram:carriage-mounted';root.add(ram);
 const extension=workface.tool.extension;const ramStart=.19,headDepth=.08;
 cylinder(ram,.073,extension-ramStart-headDepth,mats.steel,[(ramStart+extension-headDepth)/2,0,0]);
 box(ram,.12,.20,.20,mats.dark,[ramStart,0,0]);box(ram,headDepth,.36,.36,mats.bronze,[extension-headDepth/2,0,0]);
 const tip=new T.Object3D();tip.position.set(extension,0,0);ram.add(tip);
 const blank=box(root,1,.34,.34,model.feedType==='fibre'?mats.fiber:model.feedType==='tile'?mats.bronze:mats.stone,[center,ch.y,ch.z],true);
 blank.name='work-in-process:billet';blank.visible=false;
 // explicit prepositioned fixture racks. Each visible piece is one declared
 // quantum. No independently animated product or transfer to external stores.
 const rackTop=.17;
 for(const r of Object.values(workface.racks)){box(root,r.width,.14,r.depth,mats.wood,[r.center[0],r.center[1]+.07,r.center[2]]);
  for(const x of [-1,1])box(root,.07,.09,r.depth,mats.dark,[r.center[0]+x*(r.width/2-.035),r.center[1]+.16,r.center[2]]);}
 const feed=[],output=[],residue=[];
 function pile(array,n,kind,r){for(let i=0;i<n;i++){let x,y,z,m,dim; if(kind==='feed'){const col=i%4,row=Math.floor(i/4)%3,level=Math.floor(i/12);dim=[.21,.13,.19];x=r.center[0]+(col-1.5)*.23;y=r.center[1]+rackTop+.065+level*.135;z=r.center[2]+(row-1)*.205;m=model.feedType==='fibre'?mats.fiber:mats.stone;}
  else if(kind==='output'){const col=i%3,row=Math.floor(i/3)%2,level=Math.floor(i/6);dim=[.21,.085,.24];x=r.center[0]-.10+(col-1)*.23;y=r.center[1]+rackTop+.045+level*.09;z=r.center[2]+(row-.5)*.25;m=mats.tile;}
  else {const row=i%3,level=Math.floor(i/3);dim=[.10,.10,.12];x=r.center[0]+.39;y=r.center[1]+rackTop+.05+level*.105;z=r.center[2]+(row-1)*.16;m=mats.trim;}
  const b=box(root,...dim,m,[x,y,z],true);b.name='stock:'+kind+':'+i;b.visible=false;array.push(b);}}
 pile(feed,model.feedCapacity,'feed',workface.racks.feed);pile(output,model.outputCapacity,'output',workface.racks.output);pile(residue,model.residueCapacity,'residue',workface.racks.output);
 function apply(state){ram.position.fromArray(state.link.carriage);blank.visible=!!state.stock.active;blank.position.set((state.tool.blankFront+ch.stopX)/2,ch.y,ch.z);blank.scale.x=state.tool.blankLength;for(const [array,n] of [[feed,state.stock.counts.feed],[output,state.stock.counts.product],[residue,state.stock.counts.residue]])array.forEach((m,i)=>m.visible=i<n);root.updateMatrixWorld(true);}
 function receipt(){const wp=o=>o.getWorldPosition(new T.Vector3()).toArray(),center=blank.getWorldPosition(new T.Vector3()).x,length=blank.scale.x;return {tip:wp(tip),blank:blank.visible?{visible:true,length,front:center-length/2,back:center+length/2}: {visible:false},rackAnchors:{feed:workface.racks.feed.center,output:workface.racks.output.center},visibleFeed:feed.filter(x=>x.visible).length,visibleProduct:output.filter(x=>x.visible).length,visibleResidue:residue.filter(x=>x.visible).length,parts:count,ink:inkStyle.receipt()};}
 function dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of Object.values(mats))m.dispose();ink.dispose();stockInk.dispose();inkStyle.clear();}
 return {root,apply,receipt,dispose};
}
