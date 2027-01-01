// Regional cell-centred finite storage proxy; geology owns elevation.
export function waterModel(geology,{region='region',seaLevel=0,hydraulicOffsets=null,previous=null,checkpoint=null}={}){
 const read=()=>geology.snapshot().entities[region].data;
 const g=read(),n=g.size,N=n*n,A=g.spacing**2;
 if(!Number.isFinite(seaLevel))throw Error('sea level');
 const offsets=hydraulicOffsets===null?Array(N).fill(0):Array.from(hydraulicOffsets);
 if(offsets.length!==N||offsets.some(v=>!Number.isFinite(v)||Math.abs(v)>g.spacing*.01))throw Error('hydraulic offsets');
 const bed=g.heights.map((v,i)=>v+offsets[i]);
 const neighbors=i=>[i%n>0?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<N-n?i+n:-1].filter(j=>j>=0);
 const edge=i=>i%n===0||i%n===n-1||i<n||i>=N-n;
 const ocean=Array(N).fill(false),queue=[];
 for(let i=0;i<N;i++)if(edge(i)&&g.heights[i]<=seaLevel){ocean[i]=true;queue.push(i)}
 for(let k=0;k<queue.length;k++)for(const j of neighbors(queue[k]))if(!ocean[j]&&g.heights[j]<=seaLevel){ocean[j]=true;queue.push(j)}
 const down=bed.map((h,i)=>ocean[i]?-1:neighbors(i).filter(j=>!ocean[j]&&bed[j]<h||ocean[j]&&seaLevel<=h).sort((a,b)=>(ocean[a]?seaLevel:bed[a])-(ocean[b]?seaLevel:bed[b])||a-b)[0]??-1);
 const order=Array.from({length:N},(_,i)=>i).sort((a,b)=>(ocean[a]?seaLevel:bed[a])-(ocean[b]?seaLevel:bed[b])||Number(ocean[b])-Number(ocean[a])||a-b);
 const catchment=Array(N);for(const i of order)catchment[i]=ocean[i]?'ocean':down[i]<0?'basin:'+i:catchment[down[i]];
 let depth=Array(N).fill(0),input=0,exported=0,evaporated=0,events=[];
 let fluxes=[];
 if(previous){if(previous.region!==region||previous.depth.length!==N||previous.epoch>=g.epoch||previous.seaLevel!==seaLevel||JSON.stringify(previous.hydraulicOffsets)!==JSON.stringify(offsets))throw Error('remap identity');depth=previous.depth.map((v,i)=>ocean[i]?0:v);input=previous.input;exported=previous.exported+previous.depth.reduce((s,v,i)=>s+(ocean[i]?v*A:0),0);evaporated=previous.evaporated;events=structuredClone(previous.events);events.push({remap:g.epoch});}
 if(checkpoint){if(previous||checkpoint.region!==region||checkpoint.epoch!==g.epoch||checkpoint.seaLevel!==seaLevel||JSON.stringify(checkpoint.hydraulicOffsets)!==JSON.stringify(offsets)||JSON.stringify(checkpoint.ocean)!==JSON.stringify(ocean)||JSON.stringify(checkpoint.down)!==JSON.stringify(down)||JSON.stringify(checkpoint.catchment)!==JSON.stringify(catchment)||checkpoint.depth.length!==N)throw Error('water checkpoint identity');({depth,input,exported,evaporated,events,fluxes}=structuredClone(checkpoint));if(depth.some(v=>!Number.isFinite(v)||v<0)||Math.abs(input-exported-evaporated-depth.reduce((s,v)=>s+v*A,0))>1e-8*Math.max(1,input))throw Error('water checkpoint balance');}
 function step({rain=0,evap=0}={}){
  if(read().epoch!==g.epoch)throw Error('geology changed; remapping required');
  if(![rain,evap].every(x=>Number.isFinite(x)&&x>=0&&x<=100))throw Error('forcing');
  const d=depth.map((v,i)=>ocean[i]?0:v+rain),delta=Array(N).fill(0);let out=0,loss=0,added=0;const moves=[];
  for(let i=0;i<N;i++){if(ocean[i])continue;added+=rain*A;const links=neighbors(i).map(j=>[j,Math.max(0,bed[i]+d[i]-(ocean[j]?seaLevel:bed[j]+d[j]))]).filter(x=>x[1]>0);const sum=links.reduce((s,x)=>s+x[1],0),flux=Math.min(d[i]*.45,sum*.18);if(sum)for(const [j,h] of links){const f=flux*h/sum;delta[i]-=f;moves.push({from:i,to:j,volume:f*A});if(ocean[j])out+=f*A;else delta[j]+=f}}
  for(let i=0;i<N;i++){d[i]+=delta[i];const e=Math.min(d[i],evap);d[i]-=e;loss+=e*A}
  const storage=d.reduce((s,v)=>s+v*A,0),I=input+added,O=exported+out,E=evaporated+loss;
  if(d.some(v=>v<0||!Number.isFinite(v))||Math.abs(I-O-E-storage)>1e-8*Math.max(1,I))throw Error('water budget');
  fluxes=moves;depth=d;input=I;exported=O;evaporated=E;events.push({rain,evap});return snapshot();
 }
 function snapshot(){return structuredClone({region,epoch:g.epoch,seaLevel,hydraulicOffsets:offsets,fluxes,ocean,down,catchment,depth,input,exported,evaporated,storage:depth.reduce((s,v)=>s+v*A,0),events})}
 return {step,snapshot};
}
