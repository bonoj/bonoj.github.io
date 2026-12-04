// Storytime — deterministic domain engine; no network, no model API.
function assert(ok,msg){if(!ok)throw new Error(msg)}

function clone(x){return JSON.parse(JSON.stringify(x))}

function str(x){return typeof x==="string"&&x.trim().length>0}

function strings(x){return Array.isArray(x)&&x.every(str)}

function unique(xs){return [...new Set(xs)]}

function named(x){return typeof x==="string"?x:x.name}

function includesName(text,name){return text.toLowerCase().includes(name.toLowerCase())}

function random(s){s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296}

function createState({title,description,locations=[],seed=1,genre={primaryGenre:"high fantasy",tone:"comedic",realism:"surreal"}}){
 assert(str(title)&&str(description)&&strings(locations)&&locations.length<=2&&unique([title,...locations]).length===locations.length+1,"invalid initial scene");
 assert(Number.isInteger(seed)&&seed>=0&&seed<=4294967295,"invalid seed");
 return {schema:"storytime/v1",turn:0,rng:seed,scene:{title,description},locations:locations.map(title=>({title,age:0,visited:false})),facts:[],inventory:[],presences:[],environment:{weather:"clear",visibility:"clear",ambientThreat:"low",timeOfDay:"night",age:0},genre:clone(genre),pressure:{mode:"normal",note:""},history:[],chapters:[]}
}

function checkState(s){assert(s?.schema==="storytime/v1"&&Number.isInteger(s.turn)&&s.history.length===s.turn,"bad state");assert(s.locations.length<=2&&unique([s.scene.title,...s.locations.map(x=>x.title)]).length===s.locations.length+1,"location invariant");assert(unique(s.inventory.map(named)).length===s.inventory.length&&unique(s.presences.map(named)).length===s.presences.length,"duplicate entity");return s}

function context(s){return {scene:s.scene.title,possibleLocations:s.locations.map(x=>x.title),genre:clone(s.genre),environment:clone(s.environment),presences:s.presences.map(named),inventory:s.inventory.map(named),facts:clone(s.facts),pressure:clone(s.pressure),recentActions:s.history.slice(-5).map(h=>h.chosen.action)}}

function perturb(s,{mode="normal",note=""}={}){checkState(s);assert(["normal","escape","dialogue","dialogue-bias"].includes(mode)&&typeof note==="string","invalid pressure");let n=clone(s);n.pressure={mode,note};return n}

function beginTurn(s){checkState(s);assert(s.turn===0||s.turn%10!==0||s.chapters.at(-1)?.through===s.turn,"chapter due");return {phase:"affordances",base:clone(s),request:{role:"storyteller",kind:"affordances",description:s.scene.description,world:context(s),count:3}}}

function acceptAffordances(p,response){assert(p.phase==="affordances","wrong phase");let a=response?.affordances;assert(Array.isArray(a)&&a.length===3&&a.every(x=>str(x.action)&&str(x.intent)),"need three action/intent pairs");assert(unique(a.map(x=>x.action.trim().toLowerCase())).length===3,"duplicate actions");assert(a.every(x=>!p.base.history.slice(-5).some(h=>h.chosen.action.trim().toLowerCase()===x.action.trim().toLowerCase())),"recently repeated action");let choices=a.map((x,i)=>({key:"choice_"+(i+1),action:x.action,intent:x.intent}));return {...clone(p),phase:"decision",choices,request:{role:"wanderer",kind:"decision",description:p.base.scene.description,affordances:clone(choices)}}}

function tick(s,events){
 let e=s.environment;
 const transitions={clear:["drizzle",.3],drizzle:["rain",.3],rain:["storm",.2],storm:["rain",.3]};
 let [weather,p]=transitions[e.weather];if(random(s)<p)e.weather=weather;
 e.visibility={clear:"clear",drizzle:"hazy",rain:"poor",storm:"very poor"}[e.weather];
 if(e.ambientThreat!=="high"&&random(s)<.2)e.ambientThreat=e.ambientThreat==="low"?"rising":"high";
 if(++e.age>=5){let times=["night","late night","dawn","morning","afternoon","evening"];e.timeOfDay=times[(times.indexOf(e.timeOfDay)+1)%times.length];e.age=0}
 for(let x of s.inventory)x.age++;for(let x of s.presences)x.age++;for(let x of s.locations)x.age++;
 for(let [field,pred] of [["inventory",x=>x.age>=5],["presences",x=>x.age>=7],["locations",x=>x.age>=(x.visited?5:10)]]){
  for(let x of s[field].filter(pred))events.push({type:field+"-faded",name:x.name??x.title});s[field]=s[field].filter(x=>!pred(x))
 }
}

function acceptDecision(p,d){
 assert(p.phase==="decision"&&str(d?.reason),"invalid decision");let chosen=p.choices.find(x=>x.key===d.key);assert(chosen,"unknown choice key");assert(d.reason.trim().toLowerCase()!==chosen.intent.trim().toLowerCase(),"reason merely repeats intent");
 let s=clone(p.base),events=[],text=chosen.action+" "+chosen.intent,consumed=[];
 for(let i of s.inventory.filter(x=>includesName(text,x.name))){consumed.push(i.name);events.push({type:"item-consumed",name:i.name})}s.inventory=s.inventory.filter(x=>!consumed.includes(x.name));
 let matches=s.locations.filter(x=>includesName(text,x.title));assert(matches.length<=1,"ambiguous destination");let shift=null;
 if(matches.length){let dest=matches[0];shift={from:s.scene.title,to:dest.title};s.locations=s.locations.filter(x=>x.title!==dest.title);s.locations.push({title:shift.from,age:0,visited:true});s.scene.title=dest.title;events.push({type:"travel",...shift})}
 tick(s,events);
 return {...clone(p),phase:"mutation",chosen:clone(chosen),decision:{key:d.key,reason:d.reason},provisional:s,events,request:{role:"storyteller",kind:"mutation",previousDescription:p.base.scene.description,world:context(s),sceneShift:shift,action:chosen.action,intent:chosen.intent,consumedItems:consumed,locationVacancies:2-s.locations.length}}
}

function commitTurn(p,m){
 assert(p.phase==="mutation","wrong phase");assert(str(m?.description)&&m.description!==p.base.scene.description&&strings(m.new_facts)&&strings(m.new_items)&&strings(m.new_presences)&&strings(m.new_locations),"bad mutation");
 assert(m.new_presences.length<=1,"at most one new presence");assert(m.new_locations.length<=p.request.locationVacancies,"too many new locations");assert(unique(m.new_locations).length===m.new_locations.length,"duplicate location");
 let s=clone(p.provisional),events=clone(p.events);
 for(let name of p.request.consumedItems)assert(includesName(m.description+" "+m.new_facts.join(" "),name),"consumed item omitted from consequence");
 for(let name of m.new_presences)assert(includesName(m.description,name),"new presence absent from prose");
 assert(m.new_locations.every(x=>x!==s.scene.title&&!s.locations.some(l=>l.title===x)),"location already known");
 assert(m.new_facts.every(x=>!s.facts.includes(x))&&unique(m.new_facts).length===m.new_facts.length,"duplicate fact");
 s.scene.description=m.description;s.facts.push(...m.new_facts);
 for(let [field,names] of [["inventory",m.new_items],["presences",m.new_presences]])for(let name of names)if(!s[field].some(x=>x.name===name)){s[field].push({name,age:0});events.push({type:field+"-added",name})}
 for(let title of m.new_locations){s.locations.push({title,age:0,visited:false});events.push({type:"location-added",name:title})}
 s.turn++;s.history.push({turn:s.turn,before:context(p.base),previousDescription:p.base.scene.description,affordances:clone(p.choices),chosen:clone(p.chosen),reason:p.decision.reason,mutation:clone(m),events,after:context(s),rng:s.rng});return checkState(s)
}

function chapterRequest(s){checkState(s);assert(s.turn>0&&s.turn%10===0&&s.chapters.at(-1)?.through!==s.turn,"no chapter due");return {role:"summarizer",kind:"chapter",from:s.turn-9,through:s.turn,events:clone(s.history.slice(-10))}}

function acceptChapter(s,r){let q=chapterRequest(s);assert(str(r?.chapter_summary)&&str(r.current_place),"invalid chapter");let n=clone(s);n.chapters.push({from:q.from,through:q.through,chapter_summary:r.chapter_summary,current_place:r.current_place});return n}

function replay(initial,records){let s=clone(initial);for(let r of records){if(r.perturbation)s=perturb(s,r.perturbation);s=commitTurn(acceptDecision(acceptAffordances(beginTurn(s),{affordances:r.affordances}),r.decision),r.mutation);if(r.chapter)s=acceptChapter(s,r.chapter)}return s}

export {createState,checkState,context,perturb,beginTurn,acceptAffordances,acceptDecision,commitTurn,chapterRequest,acceptChapter,replay};
