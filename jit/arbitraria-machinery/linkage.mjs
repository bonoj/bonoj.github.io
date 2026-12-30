// MCH02 — additive compound transmission and an explicit planar slider-crank
// constraint system. The rotary graph remains authoritative for angular coordinates.
import {makeFixture,compileAssembly,evaluate,AssemblyError,fingerprint,BASE_TOP,MODULE} from './mechanism.mjs';
const EPS=1e-8,TAU=2*Math.PI,add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),copy=x=>JSON.parse(JSON.stringify(x));
const require=(v,code,detail)=>{if(!v)throw new AssemblyError(code,detail);};
export const ADVANCED_MODES=Object.freeze(['compound','crank','compound-crank']),RADII=Object.freeze([.28,.45,.62]),ROD_LENGTH=1.9;
const edge=(id,kind,a,ap,b,bp,extra={})=>({id,kind,a:{id:a,port:ap},b:{id:b,port:bp},...extra});
function compoundSpec(coupled){
 // Two external gear stages on independent axial planes. All rotation is inherited
 // from regular coaxial/mesh relations; the middle shaft has two named hub sockets.
 const height=MODULE*24/2+.57,distance=MODULE*(12+24)/2,y=BASE_TOP+height;
 const components=[{id:'bench',type:'base',params:{width:2*distance+3.5,depth:6.4,datumX:-distance,datumY:y}}],relations=[];
 const item=(id,type,params={})=>components.push({id,type,params}),mate=(...a)=>relations.push(edge(...a));
 for(const id of ['shaft-a','shaft-b','shaft-c']){item(id,'shaft',{dualHub:true});for(const [n,p] of [['1','supportA'],['2','supportB']]){const name=id+'-bearing-'+n;item(name,'bearing',{height});mate('support-'+name,'bearing',id,p,name,'bore');}}
 item('driver','drive',{height});item('indicator','load',{height});
 mate('datum-a','mount','bench','mount','shaft-a','datum');
 mate('drive-link','coaxial','shaft-a','input','driver','output',{engaged:coupled,gap:coupled?0:.40});
 for(const [id,teeth] of [['wheel-a',12],['wheel-b',24],['wheel-c',12],['wheel-d',24]])item(id,'gear',{teeth});
 mate('hub-a','coaxial','shaft-a','frontHub','wheel-a','hub',{engaged:true});
 mate('mesh-ab','mesh','wheel-a','mesh','wheel-b','mesh',{bearing:0});
 mate('hub-b','coaxial','wheel-b','hub','shaft-b','frontHub',{engaged:true});
 mate('hub-c','coaxial','shaft-b','rearHub','wheel-c','hub',{engaged:true});
 mate('mesh-cd','mesh','wheel-c','mesh','wheel-d','mesh',{bearing:0});
 mate('hub-d','coaxial','wheel-d','hub','shaft-c','rearHub',{engaged:true});
 mate('output-link','coaxial','shaft-c','output','indicator','input',{engaged:true});
 return {schema:1,id:'workbench:compound'+(coupled?':engaged':':separated'),mode:'compound',root:'bench',components,relations};
}
export function makeExtendedFixture({mode='reduce',coupled=true,radius=.45}={}){
 if(!ADVANCED_MODES.includes(mode))return {spec:makeFixture({mode,coupled}),linkage:null};
 require(typeof coupled==='boolean','configuration','coupled boolean');
 let spec=mode==='crank'?makeFixture({mode:'reduce',coupled}):compoundSpec(coupled);
 if(mode==='compound')return {spec,linkage:null};
 require(Number.isFinite(radius)&&radius>=.20&&radius<=.68,'crank-radius','outside fixture bounds');
 const out=spec.relations.find(e=>e.id==='output-link'),stage=mode==='crank'?1:2,shaftX=stage===1?MODULE*(12+24)/4:MODULE*(12+24)/2;
 spec.components=spec.components.filter(c=>c.id!=='indicator');spec.components.push({id:'crank',type:'crank',params:{radius}});
 out.b={id:'crank',port:'input'};
 const base=spec.components.find(c=>c.id==='bench');base.params.width=Math.max(base.params.width,2*(shaftX+ROD_LENGTH+radius+.76));spec.id='workbench:'+mode+':r'+radius+(coupled?':engaged':':separated');spec.mode=mode;
 const linkage={schema:1,id:'slider-crank',driver:{id:'crank',port:'pin'},parts:[
  {id:'rod',type:'rigid-link',length:ROD_LENGTH,ports:{head:{domain:'revolute',origin:[0,0,0],axis:[0,0,1]},tail:{domain:'revolute',origin:[ROD_LENGTH,0,0],axis:[0,0,1]}}},
  {id:'carriage',type:'slider',width:.42,ports:{pin:{domain:'revolute',origin:[0,0,0],axis:[0,0,1]},rail:{domain:'prismatic',origin:[0,0,0],axis:[1,0,0]}}},
  {id:'guide',type:'grounded-guide',ports:{rail:{domain:'prismatic',axis:[1,0,0]}}}],
  relations:[edge('crank-joint','revolute','crank','pin','rod','head'),edge('slider-joint','revolute','rod','tail','carriage','pin'),edge('guide-joint','prismatic','guide','rail','carriage','rail')],
  branch:'positive-x',guideOffset:0};
 return {spec,linkage};
}
function sameAxis(a,b){return Array.isArray(a)&&Array.isArray(b)&&len(sub(a,b))<EPS;}
export function compileLinkage(assembly,spec){
 require(spec?.schema===1&&spec.branch==='positive-x'&&spec.guideOffset===0,'linkage-schema','limited inline planar solver');
 const crank=assembly.components.find(c=>c.id===spec.driver?.id&&c.type==='crank');require(crank&&spec.driver.port==='pin','linkage-driver','actual rotary crank/pin required');
 const by=Object.create(null);by[crank.id]=crank;
 require(Array.isArray(spec.parts)&&Array.isArray(spec.relations),'linkage-schema','parts and relations');
 for(const p of spec.parts){require(typeof p.id==='string'&&!by[p.id],'linkage-id',p.id);by[p.id]=p;}
 const rod=by.rod,slider=by.carriage,guide=by.guide;require(rod?.type==='rigid-link'&&slider?.type==='slider'&&guide?.type==='grounded-guide'&&Object.keys(by).length===4,'linkage-parts','one rod, carriage, guide and crank');
 const r=crank.geometry.radius,L=rod.length,w=slider.width;
 require(Number.isFinite(L)&&L>r+.25&&L<4,'rod-reach','rod must exceed crank radius with clearance');
 require(Number.isFinite(w)&&w>=.24&&w<=.65,'slider-envelope','invalid carriage width');
 const expected=[['crank-joint','revolute',crank.id,'pin','rod','head'],['slider-joint','revolute','rod','tail','carriage','pin'],['guide-joint','prismatic','guide','rail','carriage','rail']];
 const used=new Set();require(spec.relations.length===expected.length,'linkage-relations','three required joints');
 for(const [id,kind,a,ap,b,bp] of expected){const e=spec.relations.find(e=>e.id===id);require(e&&e.kind===kind&&e.a?.id===a&&e.a.port===ap&&e.b?.id===b&&e.b.port===bp,'linkage-relation',id);
  const pa=by[a].ports[ap],pb=by[b].ports[bp];require(pa?.domain===kind&&pb?.domain===kind&&sameAxis(pa.axis,pb.axis),'linkage-port',id);
  for(const k of [a+'/'+ap,b+'/'+bp]){require(!used.has(k),'linkage-occupied-port',k);used.add(k);}}
 require(Math.abs(len(sub(rod.ports.tail.origin,rod.ports.head.origin))-L)<EPS&&len(rod.ports.head.origin)<EPS&&len(sub(rod.ports.tail.origin,[L,0,0]))<EPS&&len(slider.ports.pin.origin)<EPS&&len(slider.ports.rail.origin)<EPS,'rod-frame','rod joint spacing');
 const frame=crank.position,pinZ=frame[2]+crank.ports.pin.origin[2],center=[frame[0]+L,frame[1],pinZ],railHalf=r+w/2+.14,base=assembly.components.find(c=>c.type==='base').geometry;
 const supports=[center[0]-railHalf+.10,center[0]+railHalf-.10].map(x=>[x,base.top,pinZ]);
 require(supports.every(p=>Math.abs(p[0])+.20<=base.width/2+EPS&&Math.abs(p[2])+.35<=base.depth/2+EPS),'guide-support','guide feet outside base');
 require(frame[1]-r-.12>base.top,'linkage-ground','rod sweep hits ground');
 const gap=L-r-crank.geometry.discRadius-w/2;require(gap>.1,'linkage-clearance','carriage sweep overlaps crank disc');
 const plan={schema:1,id:spec.id,crank:crank.id,radius:r,rodLength:L,carriageWidth:w,frame:frame.slice(),pinZ,guide:{center,axis:[1,0,0],halfLength:railHalf,supports,baseTop:base.top},relations:copy(spec.relations),stroke:2*r,clearance:gap,assembly:assembly.signature,authority:'ideal-planar-linkage'};
 return {...plan,signature:fingerprint(plan)};
}
export function evaluateLinkage(plan,observation){
 require(plan?.assembly===observation?.assembly,'linkage-authority','assembly does not match driver observation');
 const driver=observation.state[plan.crank];require(driver&&Number.isFinite(driver.angle)&&Number.isFinite(driver.omega),'linkage-driver','invalid drive observation');
 const r=plan.radius,L=plan.rodLength,theta=driver.angle,s=Math.sin(theta),c=Math.cos(theta),root=Math.sqrt(L*L-r*r*s*s);
 const x=r*c+root,pin=[plan.frame[0]+r*c,plan.frame[1]+r*s,plan.pinZ],carriage=[plan.frame[0]+x,plan.frame[1],plan.pinZ],delta=sub(carriage,pin);
 const velocity=(-r*s-r*r*s*c/root)*driver.omega,angle=Math.atan2(delta[1],delta[0]),stroke=x-L,margin=plan.guide.halfLength-Math.abs(stroke)-plan.carriageWidth/2;
 require(margin>=-EPS,'slider-bounds','carriage outside guide');
 return {id:plan.id,signature:plan.signature,time:observation.time,authority:'kinematic-fixture',driver:plan.crank,theta,omega:driver.omega,pin,carriage,rod:{angle,length:len(delta),head:pin,tail:carriage},stroke,fullStroke:plan.stroke,velocity:velocity||0,checks:{rodLengthError:Math.abs(len(delta)-L),guideError:Math.abs(carriage[1]-plan.guide.center[1])+Math.abs(carriage[2]-plan.guide.center[2]),guideMargin:margin},energy:null,work:null};
}
export function tryLinkage(assembly,original,candidate){try{return {accepted:true,spec:copy(candidate),plan:compileLinkage(assembly,candidate)};}catch(e){if(!(e instanceof AssemblyError))throw e;return {accepted:false,spec:original,error:{code:e.code,detail:e.detail}};}}
export function buildFixture(opts){const {spec,linkage}=makeExtendedFixture(opts),assembly=compileAssembly(spec),plan=linkage?compileLinkage(assembly,linkage):null;return {spec,assembly,linkage,plan};}
