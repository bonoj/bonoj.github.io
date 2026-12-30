// MCH01 — pure fixed-axis illustrative assembly/kinematic authority. No Three, clocks, work or energy.
export const SCHEMA=1;
export const MODULE=.12,BASE_TOP=.22,SHAFT_LENGTH=3.6,BEARING_Z=1.12,EPS=1e-8;
const TAU=2*Math.PI,axis=[0,0,1],vertical=[0,1,0],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),norm=a=>Math.hypot(...a),near=(a,b,t=EPS)=>norm(sub(a,b))<=t,wrap=(v,m)=>((v%m)+m)%m;
const copy=x=>JSON.parse(JSON.stringify(x));
const ordered=(a,b)=>a.id.localeCompare(b.id,'en');
export function canonical(value){return JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);}
export function fingerprint(value){let h=2166136261;for(const c of canonical(value))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,'0');}
export class AssemblyError extends Error{constructor(code,detail){super(code+': '+detail);this.code=code;this.detail=detail;}}
const fail=(code,detail)=>{throw new AssemblyError(code,detail)};
const assert=(ok,code,detail)=>{if(!ok)fail(code,detail);};
const number=(v,min,max,code)=>{assert(Number.isFinite(v)&&v>=min&&v<=max,'parameter',code);return v};
const port=(domain,origin,ax=axis,trait={})=>({domain,origin,axis:ax.slice(),...trait});
export const CATALOG=Object.freeze({
 base:{label:'Workbench',motion:false,geometry:'plinth',parameters:['width','depth','datumX','datumY']},
 shaft:{label:'Shaft',motion:true,geometry:'axle',parameters:['dualHub']},
 bearing:{label:'Bearing and pedestal',motion:false,geometry:'bearing',parameters:['height']},
 gear:{label:'External wheel',motion:true,geometry:'toothed-wheel',parameters:['teeth']},
 drive:{label:'Commanded driver',motion:true,geometry:'driver',parameters:['height']},
 load:{label:'Output indicator',motion:true,geometry:'output-drum',parameters:['height']},
 crank:{label:'Crank disc',motion:true,geometry:'crank-disc',parameters:['radius']}
});
export function defineComponent(instance){
 const {id,type,params:p={}}=instance;assert(typeof id==='string'&&/^[a-zA-Z0-9:_-]+$/.test(id),'id','invalid component identity');assert(Object.hasOwn(CATALOG,type),'component-type',String(type));assert(p&&typeof p==='object'&&!Array.isArray(p),'parameter',id);
 const allowed=CATALOG[type].parameters;assert(Object.keys(p).every(k=>allowed.includes(k)),'parameter',id+' unknown parameter');
 let ports={},geometry={},moving=CATALOG[type].motion;
 if(type==='base'){const width=number(p.width,2,30,id+'.width'),depth=number(p.depth,3,30,id+'.depth'),x=number(p.datumX,-width/2,width/2,id+'.datumX'),y=number(p.datumY,.6,10,id+'.datumY');ports.mount=port('datum',[x,y,0]);geometry={width,depth,top:BASE_TOP};}
 if(type==='shaft'){ports={datum:port('datum',[0,0,0]),input:port('rotary',[0,0,-SHAFT_LENGTH/2]),output:port('rotary',[0,0,SHAFT_LENGTH/2]),hub:port('rotary',[0,0,0]),supportA:port('bearing',[0,0,-BEARING_Z]),supportB:port('bearing',[0,0,BEARING_Z])};if(p.dualHub!==undefined){assert(typeof p.dualHub==='boolean','parameter',id+'.dualHub');if(p.dualHub){ports.frontHub=port('rotary',[0,0,-.52]);ports.rearHub=port('rotary',[0,0,.52]);}}geometry={radius:.115,length:SHAFT_LENGTH};}
 if(type==='bearing'){const height=number(p.height,.35,9.8,id+'.height');ports={bore:port('bearing',[0,0,0]),foot:port('support',[0,-height,0],vertical)};geometry={height,width:.64,depth:.46,bore:.12,outer:.30};}
 if(type==='gear'){const teeth=number(p.teeth,8,48,id+'.teeth');assert(Number.isInteger(teeth),'parameter',id+'.teeth integer');const r=MODULE*teeth/2;ports={hub:port('rotary',[0,0,0]),mesh:port('tooth',[0,0,0],axis,{teeth,module:MODULE,pitchRadius:r})};geometry={teeth,module:MODULE,pitchRadius:r,rootRadius:r-MODULE*1.12,tipRadius:r+MODULE*.83,width:.28};}
 if(type==='drive'){const height=number(p.height,.35,9.8,id+'.height');ports={output:port('rotary',[0,0,.42]),foot:port('support',[0,-height,0],vertical)};geometry={radius:.36,length:.84,height};}
 if(type==='load'){const height=number(p.height,.35,9.8,id+'.height');ports={input:port('rotary',[0,0,-.32]),foot:port('support',[0,-height,0],vertical)};geometry={radius:.38,length:.64,height};}
 if(type==='crank'){const radius=number(p.radius,.20,.68,id+'.radius');ports={input:port('rotary',[0,0,-.16]),pin:port('revolute',[radius,0,.19])};geometry={radius,discRadius:radius+.14,width:.16,pinRadius:.065,pinZ:.19};}
 return {id,type,params:copy(p),ports,geometry,moving};
}
const edge=(id,kind,a,ap,b,bp,extra={})=>({id,kind,a:{id:a,port:ap},b:{id:b,port:bp},...extra});
export function makeFixture({mode='reduce',coupled=true}={}){
 assert(['direct','reduce','increase','equal'].includes(mode),'configuration',String(mode));assert(typeof coupled==='boolean','configuration','coupled boolean');
 const gearMode=mode!=='direct',teeth=mode==='increase'?[24,12]:mode==='equal'?[18,18]:[12,24],r=teeth.map(n=>MODULE*n/2),distance=gearMode?r[0]+r[1]:0,height=(gearMode?Math.max(...r):.45)+.57,y=height+BASE_TOP,x=-distance/2;
 const components=[{id:'bench',type:'base',params:{width:Math.max(4.6,distance+2.1),depth:6.4,datumX:x,datumY:y}}],relations=[];
 const item=(id,type,params={})=>components.push({id,type,params});
 const mate=(...args)=>relations.push(edge(...args));
 item('shaft-a','shaft');item('driver','drive',{height});mate('datum-a','mount','bench','mount','shaft-a','datum');mate('drive-link','coaxial','shaft-a','input','driver','output',{engaged:coupled,gap:coupled?0:.40});
 function supports(id){for(const [suffix,socket] of [['1','supportA'],['2','supportB']]){const bid=id+'-bearing-'+suffix;item(bid,'bearing',{height});mate('support-'+bid,'bearing',id,socket,bid,'bore');}}
 supports('shaft-a');
 if(gearMode){item('wheel-a','gear',{teeth:teeth[0]});item('wheel-b','gear',{teeth:teeth[1]});item('shaft-b','shaft');mate('hub-a','coaxial','shaft-a','hub','wheel-a','hub',{engaged:true});mate('mesh-ab','mesh','wheel-a','mesh','wheel-b','mesh',{bearing:0});mate('hub-b','coaxial','wheel-b','hub','shaft-b','hub',{engaged:true});supports('shaft-b');}
 const out=gearMode?'shaft-b':'shaft-a';item('indicator','load',{height});mate('output-link','coaxial',out,'output','indicator','input',{engaged:true});
 return {schema:SCHEMA,id:'workbench:'+mode+(coupled?':engaged':':separated'),mode,root:'bench',components,relations};
}
const effective=(e,a,b)=>{
 const pa=a.ports[e.a.port],pb=b.ports[e.b.port];assert(pa&&pb,'port',e.id+' missing endpoint');assert(near(pa.axis,pb.axis),'axis',e.id+' axes differ');
 const kinds={mount:'datum',bearing:'bearing',coaxial:'rotary',mesh:'tooth'};assert(Object.hasOwn(kinds,e.kind),'relation-kind',e.id);assert(pa.domain===kinds[e.kind]&&pb.domain===kinds[e.kind],'port-domain',e.id+' requires '+kinds[e.kind]);
 let delta=sub(pa.origin,pb.origin),transfer=null;
 if(e.kind==='coaxial'){
  assert(a.moving&&b.moving,'rotary',e.id);const active=e.engaged!==false,gap=e.gap??0;
  assert(typeof(e.engaged??true)==='boolean'&&Number.isFinite(gap)&&gap>=0&&gap<=1,'gap',e.id);
  if(active)assert(gap===0,'gap',e.id+' engaged but separated');
  else {assert(gap>=.15,'gap',e.id+' separated without axial clearance');const sign=Math.sign(pa.origin[2])||-Math.sign(pb.origin[2]);assert(sign!==0,'gap',e.id+' separation requires end ports');delta=add(delta,mul(axis,sign*gap));}
  if(active)transfer={id:e.id,a:a.id,b:b.id,ratio:1,offset:0};
 }
 if(e.kind==='mesh'){
  assert(pa.module===pb.module,'pitch',e.id+' mismatched module');assert(a.moving&&b.moving,'rotary',e.id);const angle=number(e.bearing??0,-TAU,TAU,e.id+'.bearing');const dist=pa.pitchRadius+pb.pitchRadius;
  delta=add(delta,[Math.cos(angle)*dist,Math.sin(angle)*dist,0]);
  const r=-pa.teeth/pb.teeth;let offset=angle*(1-r)+Math.PI-Math.PI/pb.teeth;offset=wrap(offset+Math.PI/pb.teeth,TAU/pb.teeth)-Math.PI/pb.teeth;
  transfer={id:e.id,a:a.id,b:b.id,ratio:r,offset,contactAngle:angle,pitchDistance:dist,teeth:[pa.teeth,pb.teeth]};
 }
 return {id:e.id,kind:e.kind,a:a.id,b:b.id,delta,transfer,engaged:e.kind==='coaxial'?e.engaged!==false:true};
};
// Public generic transfer validator. Test conflicting ratios and affine phase cycles independent of geometry.
export function resolveTransfers(ids,transfers,preferred=[]){
 const graph=Object.fromEntries(ids.map(id=>[id,[]]));for(const e of transfers){assert(graph[e.a]&&graph[e.b]&&Number.isFinite(e.ratio)&&Math.abs(e.ratio)>EPS&&Number.isFinite(e.offset),'transfer',e.id);
  graph[e.a].push({id:e.id,to:e.b,ratio:e.ratio,offset:e.offset});graph[e.b].push({id:e.id,to:e.a,ratio:1/e.ratio,offset:-e.offset/e.ratio});}
 const nodes={},groups=[];const candidates=[...new Set([...preferred,...ids.slice().sort()])];
 for(const id of candidates){if(nodes[id])continue;const group={root:id,ids:[]},q=[id];nodes[id]={root:id,factor:1,offset:0};for(let n=0;n<q.length;n++){const a=q[n],v=nodes[a];group.ids.push(a);for(const e of graph[a].sort((a,b)=>a.id.localeCompare(b.id))){const x={root:id,factor:v.factor*e.ratio,offset:v.offset*e.ratio+e.offset};if(!nodes[e.to]){nodes[e.to]=x;q.push(e.to);}else{const y=nodes[e.to];assert(Math.abs(y.factor-x.factor)<=EPS,'ratio-cycle',e.id);assert(Math.abs(wrap(y.offset-x.offset+Math.PI,TAU)-Math.PI)<=EPS,'phase-cycle',e.id);}}}group.ids.sort();groups.push(group);}
 return {nodes,groups};
}
export function compileAssembly(spec){
 assert(spec?.schema===SCHEMA&&Array.isArray(spec.components)&&Array.isArray(spec.relations),'schema','invalid assembly');
 const components=spec.components.slice().sort(ordered).map(defineComponent),by=Object.create(null);
 for(const c of components){assert(!by[c.id],'duplicate-id',c.id);by[c.id]=c;}assert(by[spec.root]?.type==='base','root','base required');assert(components.filter(c=>c.type==='base').length===1,'root','single base fixture');
 const rels=[],used=new Set(),ids=new Set();
 for(const e of spec.relations.slice().sort(ordered)){assert(typeof e.id==='string'&&!ids.has(e.id),'duplicate-relation',e.id);ids.add(e.id);const a=by[e.a?.id],b=by[e.b?.id];assert(a&&b&&a!==b,'endpoint',e.id);
  for(const p of [e.a,e.b]){const k=p.id+'/'+p.port;assert(!used.has(k),'occupied-port',k);used.add(k);}rels.push(effective(e,a,b));}
 // Affine placement constraints on fixed parallel world axes. All parts connected to root by structural / geometric edges.
 const graph=Object.fromEntries(components.map(c=>[c.id,[]]));for(const e of rels){graph[e.a].push({to:e.b,d:e.delta,id:e.id});graph[e.b].push({to:e.a,d:mul(e.delta,-1),id:e.id});}
 const positions={[spec.root]:[0,0,0]},queue=[spec.root];for(let i=0;i<queue.length;i++){const a=queue[i];for(const e of graph[a]){const p=add(positions[a],e.d);if(!positions[e.to]){positions[e.to]=p;queue.push(e.to);}else assert(near(positions[e.to],p),'placement-cycle',e.id);}}
 assert(queue.length===components.length,'unplaced','all objects require assembly relation');
 const plinth=by[spec.root].geometry,ground=plinth.top,checks=[];
 for(const c of components){const pos=positions[c.id];
  if(c.type==='shaft'){const supports=rels.filter(e=>e.kind==='bearing'&&(e.a===c.id||e.b===c.id));assert(supports.length===2,'support',c.id+' needs two bearing mounts');for(const e of supports){const other=by[e.a===c.id?e.b:e.a];assert(other.type==='bearing','support',e.id);}}
  if(c.ports.foot){const p=add(pos,c.ports.foot.origin);assert(Math.abs(p[1]-ground)<=EPS,'ground-contact',c.id);assert(Math.abs(p[0])+.5<=plinth.width/2+EPS&&Math.abs(p[2])+.30<=plinth.depth/2+EPS,'base-footprint',c.id);checks.push({id:c.id,kind:'support',point:p,error:Math.abs(p[1]-ground)});}
  if(c.type==='gear'){assert(pos[1]-c.geometry.tipRadius>ground+.1,'gear-clearance',c.id);assert(rels.some(e=>e.kind==='coaxial'&&e.engaged&&(e.a===c.id||e.b===c.id)),'gear-support',c.id);}
  if(c.type==='crank'){assert(pos[1]-c.geometry.discRadius>ground+.1,'crank-clearance',c.id);assert(rels.some(e=>e.kind==='coaxial'&&e.engaged&&(e.a===c.id||e.b===c.id)&&by[e.a===c.id?e.b:e.a].type==='shaft'),'crank-support',c.id);}
 }
 for(const e of rels.filter(e=>e.kind==='mesh')){const d=sub(positions[e.b],positions[e.a]),dist=Math.hypot(d[0],d[1]),error=Math.abs(dist-e.transfer.pitchDistance);assert(error<=EPS&&Math.abs(d[2])<=EPS,'pitch-distance',e.id);checks.push({id:e.id,kind:'pitch',distance:dist,expected:e.transfer.pitchDistance,error});}
 const gears=components.filter(c=>c.type==='gear');for(let i=0;i<gears.length;i++)for(let j=i+1;j<gears.length;j++){const a=gears[i],b=gears[j];if(rels.some(e=>e.kind==='mesh'&&[e.a,e.b].includes(a.id)&&[e.a,e.b].includes(b.id)))continue;const d=sub(positions[a.id],positions[b.id]),axial=Math.abs(d[2])-(a.geometry.width+b.geometry.width)/2,radial=Math.hypot(d[0],d[1])-a.geometry.tipRadius-b.geometry.tipRadius;assert(axial>EPS||radial>EPS,'gear-envelope',a.id+' '+b.id+' unmeshed overlap');checks.push({kind:'unmeshed-clearance',ids:[a.id,b.id],axial,radial});}
 const transfers=rels.filter(e=>e.transfer).map(e=>e.transfer),kin=resolveTransfers(components.filter(c=>c.moving).map(c=>c.id),transfers,components.filter(c=>c.type==='drive').map(c=>c.id));
 return {schema:SCHEMA,id:spec.id,mode:spec.mode,components:components.map(c=>({...c,position:positions[c.id]})),relations:rels,transfers,kin,checks,signature:fingerprint({components:components.map(c=>({...c,position:positions[c.id]})),rels,kin})};
}
export function tryAssembly(original,candidate){try{return {accepted:true,spec:copy(candidate),assembly:compileAssembly(candidate)};}catch(e){if(!(e instanceof AssemblyError))throw e;return {accepted:false,spec:original,error:{code:e.code,detail:e.detail}};}}
export function driveState(commands,time){
 assert(Number.isFinite(time)&&time>=0&&time<=3600,'clock','time outside fixture');assert(Array.isArray(commands)&&commands.length>0&&commands[0].at===0,'command','schedule starts at zero');
 let angle=0,rpm=0,on=false,last=0,previous=-1;
 for(const c of commands){assert(Number.isFinite(c.at)&&c.at>previous&&c.at>=0&&c.at<=3600&&Number.isFinite(c.rpm)&&Math.abs(c.rpm)<=120&&typeof c.on==='boolean','command','invalid or unordered drive command');previous=c.at;}
 for(const c of commands){if(c.at>time)break;angle+=(on?rpm:0)*TAU/60*(c.at-last);last=c.at;rpm=c.rpm;on=c.on;}
 angle+=(on?rpm:0)*TAU/60*(time-last);
 return {angle,omega:(on?rpm:0)*TAU/60,rpm:on?rpm:0,on,commandedRPM:rpm};
}
export function evaluateCoordinates(assembly,{time=0,drives={}}={}){
 assert(Number.isFinite(time)&&time>=0&&time<=3600,'clock','time outside fixture');const by=Object.fromEntries(assembly.components.map(c=>[c.id,c])),state={};
 for(const g of assembly.kin.groups){const sources=g.ids.filter(id=>by[id].type==='drive'),root=g.root;let angle=0,omega=0,reason='disconnected: no driver';
  if(sources.length){let first=true;for(const id of sources){assert(drives[id]&&Number.isFinite(drives[id].angle)&&Number.isFinite(drives[id].omega),'command','missing resolved driver '+id);const s=drives[id],m=assembly.kin.nodes[id],a=(s.angle-m.offset)/m.factor,w=s.omega/m.factor;if(first){angle=a;omega=w;reason=s.reason??(s.on?'commanded':'driver off: hold phase');first=false;}else assert(Math.abs(a-angle)<EPS&&Math.abs(w-omega)<EPS,'conflicting-drive',id);}}
  for(const id of g.ids){const m=assembly.kin.nodes[id],a=(angle*m.factor+m.offset)||0,w=(omega*m.factor)||0;state[id]={id,angle:a,omega:w,rpm:w*60/TAU,root,reason};}}
 const checks=assembly.transfers.map(e=>{const a=state[e.a],b=state[e.b];return {id:e.id,ratio:e.ratio,angleError:Math.abs(wrap(b.angle-a.angle*e.ratio-e.offset+Math.PI,TAU)-Math.PI),velocityError:Math.abs(b.omega-a.omega*e.ratio)};});
 return {schema:SCHEMA,time,assembly:assembly.signature,authority:'kinematic-fixture',state,checks,output:state.indicator??state.crank??null,energy:null,work:null,production:null,hash:fingerprint({time,assembly:assembly.signature,state})};
}

export function evaluate(assembly,{time=0,commands={driver:[{at:0,rpm:36,on:true}]}}={}){
 const drives={};for(const c of assembly.components.filter(c=>c.type==='drive')){assert(Array.isArray(commands[c.id]),'command','missing driver '+c.id);drives[c.id]=driveState(commands[c.id],time);}
 return evaluateCoordinates(assembly,{time,drives});
}

// Shared tooth silhouette: bounded involute-style flank approximation. The renderer
// uses these exact points. Not a certified manufacturing or contact-force model.
export function gearOutline(g,{baseline=false}={}){
 const points=[],period=TAU/g.teeth,rb=g.pitchRadius*Math.cos(Math.PI/9),inv=a=>Math.tan(a)-a;
 const half=r=>period*.24+inv(Math.PI/9)-inv(Math.acos(Math.min(1,rb/r)));
 function append(angle,r){const p=[Math.cos(angle)*r,Math.sin(angle)*r].map(v=>Math.round(v*1e9)/1e9||0);if(!points.length||Math.hypot(p[0]-points.at(-1)[0],p[1]-points.at(-1)[1])>1e-10)points.push(p);}
 for(let i=0;i<g.teeth;i++){const a=i*period;if(baseline){for(const [v,r] of [[-.5,g.rootRadius],[-.31,g.rootRadius],[-.20,g.tipRadius],[.20,g.tipRadius],[.31,g.rootRadius],[.5,g.rootRadius]])append(a+v*period,r);continue;}
  const lo=Math.max(g.rootRadius,rb),h=half(lo);append(a-.5*period,g.rootRadius);append(a-h,g.rootRadius);
  for(let j=0;j<=8;j++){const r=lo+(g.tipRadius-lo)*j/8;append(a-half(r),r);}for(let j=8;j>=0;j--){const r=lo+(g.tipRadius-lo)*j/8;append(a+half(r),r);}
  append(a+h,g.rootRadius);append(a+.5*period,g.rootRadius);
 }
 if(Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<1e-10)points.pop();return points;
}
const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const pointSegment=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],q=((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),t=Math.max(0,Math.min(1,q));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t);};
export function gearContactReceipt(assembly,observation,{baseline=false}={}){
 const by=Object.fromEntries(assembly.components.map(c=>[c.id,c])),rows=[];
 const poly=(c)=>{const angle=observation.state[c.id].angle,co=Math.cos(angle),si=Math.sin(angle);return gearOutline(c.geometry,{baseline}).map(([x,y])=>[c.position[0]+co*x-si*y,c.position[1]+si*x+co*y]);};
 for(const e of assembly.transfers.filter(e=>e.contactAngle!==undefined)){const pa=poly(by[e.a]),pb=poly(by[e.b]);let crossings=0,clearance=Infinity;
  for(let i=0;i<pa.length;i++)for(let j=0;j<pb.length;j++){const a=pa[i],b=pa[(i+1)%pa.length],c=pb[j],d=pb[(j+1)%pb.length];if(Math.max(a[0],b[0])+.08<Math.min(c[0],d[0])||Math.max(c[0],d[0])+.08<Math.min(a[0],b[0])||Math.max(a[1],b[1])+.08<Math.min(c[1],d[1])||Math.max(c[1],d[1])+.08<Math.min(a[1],b[1]))continue;
   if(cross2(a,b,c)*cross2(a,b,d)<-1e-13&&cross2(c,d,a)*cross2(c,d,b)<-1e-13)crossings++;clearance=Math.min(clearance,pointSegment(a,c,d),pointSegment(b,c,d),pointSegment(c,a,b),pointSegment(d,a,b));}
  rows.push({edge:e.id,crossings,clearance:crossings?0:Number.isFinite(clearance)?clearance:null,outlinePoints:[pa.length,pb.length],profile:baseline?'original radial comparator':'bounded involute-style flank'});
 }
 return rows;
}

export function invalidCandidate(spec,kind='occupied-port'){const p=copy(spec);if(kind==='occupied-port'){p.relations.push(edge('invalid','coaxial','shaft-a','input','driver','output',{engaged:true}));}else if(kind==='port-domain'){p.relations.find(e=>e.id==='drive-link').a.port='supportA';}else if(kind==='unsupported'){p.relations=p.relations.filter(e=>e.id!=='support-shaft-a-bearing-2');p.components=p.components.filter(c=>c.id!=='shaft-a-bearing-2');}else if(kind==='duplicate-id'){p.components.push(copy(p.components[0]));}else if(kind==='separation'){p.relations.find(e=>e.id==='drive-link').gap=.4;}return p;}
