// BIO01A: declared dimensionless response experiment on actual native geometry and water.
// No mineral chemistry, absolute elevation, physical climatology, population or seed store.
import {GUILDS} from '../qualification/sylva/ecology.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),round=v=>Math.round(v*1e9)/1e9,req=(v,m)=>{if(!v)throw Error(m)},smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const HABITAT_POLICY=Object.freeze({id:'habitat-response-v1',units:'dimensionless nutrient equivalents and declared model-day rates; grade m/m; depth m; no realworld species calibration',direction:'declared z-direction light response, independent of actual latitude/time; not cast shadows',gradeDiagnostic:{gentle:.18,steep:.55},profiles:[
 {id:'willow',grade:[.28,1.05],moisture:.62,depth:[.12,.65],convexPenalty:.28,stressLoss:.026},
 {id:'chestnut',grade:[.40,1.45],moisture:.38,depth:[.035,.30],convexPenalty:.18,stressLoss:.023},
 {id:'rye',grade:[.23,.95],moisture:.29,depth:[.025,.24],convexPenalty:.12,stressLoss:.023},
 {id:'sedge',grade:[.18,.78],moisture:.68,depth:[.16,.70],convexPenalty:.30,stressLoss:.020},
 {id:'moss',grade:[.70,2.20],moisture:.54,depth:[.035,.40],convexPenalty:.35,stressLoss:.013}
]});
export function createHabitatGrid({size:n,spacing:s,heights},collar){
 req(Number.isSafeInteger(n)&&n>=3&&Number.isFinite(s)&&s>0&&heights.length===n*n&&collar.size===n+2&&collar.spacing===s&&collar.heights.length===(n+2)**2,'qualified collared habitat source');const C=n+2,hs=collar.heights,grid=[];
 for(let z=1;z<=n;z++)for(let x=1;x<=n;x++){const i=z*C+x,j=(z-1)*n+x-1,y=hs[i];req(y===heights[j],'native habitat collar center identity');const a=[hs[i-1],hs[i+1],hs[i-C],hs[i+C]],grade=round(Math.max(...a.map(h=>Math.abs(y-h)/s))),dx=round((a[1]-a[0])/(2*s)),dz=round((a[3]-a[2])/(2*s)),relativeM=round(y-a.reduce((u,v)=>u+v,0)/4),convex=round(clamp(relativeM/(s*.15))),direction=round(clamp(1+.12*dz/(1+grade),.88,1.12));grid.push({cell:j,grade,gradient:[dx,dz],relativeM,convex,direction});}
 return grid;
}
// Same inputs as native ecology; actual local water depth distinct from moisture diagnostic.
export function guildResponse(j,site,{moisture,depth,temperature,light,shade=0,ocean=false}){
 const g=GUILDS[j],p=HABITAT_POLICY.profiles[j];req(g?.id===p?.id&&site&&[moisture,depth,temperature,light,shade].every(Number.isFinite)&&moisture>=0&&moisture<=1&&depth>=0&&light>=0&&light<=1&&shade>=0&&shade<=1,'habitat response inputs');
 const slope=1-smooth(...p.grade,site.grade), exposure=1-p.convexPenalty*site.convex, moistureFit=clamp(moisture/p.moisture),floodFit=1-smooth(...p.depth,depth), thermal=clamp(1-Math.abs(temperature-g.opt)/g.span),illumination=clamp(light*site.direction)*(j>=2?1-shade:1),habitat=clamp(slope*exposure*moistureFit*floodFit),suitability=ocean?0:clamp(habitat*thermal*illumination),stress=ocean?1:clamp(1-habitat*(.8+.2*thermal)),lossRate=ocean?0:g.turnover*(1+.8*(1-suitability))+p.stressLoss*stress*stress;
 return {slope,exposure,moistureFit,floodFit,thermal,illumination,habitat,suitability,stress,lossRate};
}
// This is the actual opt-in native cell operator, not a projected habitat classifier.
// Reuse the v3 pool-transfer structure and space/nutrient limits.
export function advanceHabitatCell(p,site,{moisture,depth,ocean,temperature,light,disturbance}){
 const q=structuredClone(p),gain=Array(5).fill(0),loss=Array(5).fill(0),decay=q.detritus*.012*Math.max(.1,Math.min(1,(temperature+8)/28))*moisture;q.detritus-=decay;q.nutrient+=decay;
 for(let j=0;j<5;j++){const v=q.cover[j]*(ocean?1:disturbance);q.cover[j]-=v;q.detritus+=v;loss[j]+=v;}
 if(!ocean){const space=Math.max(0,1-q.cover.reduce((a,b)=>a+b,0)),shade=Math.min(.85,(q.cover[0]+q.cover[1])*.8),response=GUILDS.map((g,j)=>guildResponse(j,site,{moisture,depth,temperature,light,shade})),growth=GUILDS.map((g,j)=>space*g.rate*response[j].suitability*(.02+q.cover[j])),sum=growth.reduce((a,b)=>a+b,0),scale=Math.min(1,q.nutrient/Math.max(sum,1e-30),space/Math.max(sum,1e-30));
  for(let j=0;j<5;j++){const a=growth[j]*scale,b=q.cover[j]*response[j].lossRate;q.cover[j]+=a-b;q.nutrient-=a;q.detritus+=b;gain[j]+=a;loss[j]+=b;}
 }return {cell:q,gain,loss,decay};
}
export const HABITAT_GROUPS=['gentle','steep','wet-depth','dry-moisture','convex','sheltered'];
export function habitatSummary(frame,grid,forcing){const groups=Object.fromEntries(HABITAT_GROUPS.map(k=>[k,{count:0,cover:[0,0,0,0,0],nutrient:0,detritus:0,moisture:0,depth:0,fit:[0,0,0,0,0]}]));const w=frame.land.water,mo=frame.land.moisture;for(let i=0;i<grid.length;i++){const t=grid[i],p=frame.cells[i],depth=w.depth[i],moisture=mo[i],shade=Math.min(.85,(p.cover[0]+p.cover[1])*.8),keys=[t.grade<=.18?'gentle':null,t.grade>=.55?'steep':null,depth>.1?'wet-depth':null,moisture<.2?'dry-moisture':null,t.relativeM>=.1?'convex':null,t.relativeM<=-.1?'sheltered':null].filter(Boolean);if(!keys.length)continue;const fit=forcing?GUILDS.map((_,j)=>guildResponse(j,t,{moisture,depth,temperature:forcing.temperature,light:forcing.light,shade,ocean:w.ocean[i]}).suitability):null;for(const key of keys){const g=groups[key];g.count++;g.nutrient+=p.nutrient;g.detritus+=p.detritus;g.moisture+=moisture;g.depth+=depth;for(let j=0;j<5;j++){g.cover[j]+=p.cover[j];if(fit)g.fit[j]+=fit[j];}}}
 return {schema:1,policy:HABITAT_POLICY.id,day:frame.day,groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{count:v.count,meanCover:v.count?v.cover.map(x=>round(x/v.count)):null,meanTreeCover:v.count?round((v.cover[0]+v.cover[1])/v.count):null,meanNutrient:v.count?round(v.nutrient/v.count):null,meanDetritus:v.count?round(v.detritus/v.count):null,meanMoisture:v.count?round(v.moisture/v.count):null,meanDepthM:v.count?round(v.depth/v.count):null,meanSuitability:forcing&&v.count?v.fit.map(x=>round(x/v.count)):null}])),lastFlux:frame.habitatFlux??null,qualification:'overlapping diagnostic groups from actual node terrain/water/cover; no independent habitat inventory or biome assignment'};
}
