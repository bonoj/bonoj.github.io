// A0008 — finite relevance discovery by countermodels
function experiment(){
 // The domains are deliberately invented or elementary. No learner or model inference is simulated.
 const cases=[
 {id:"F1",name:"Arithmetic abstraction",fields:{algorithm:["loop","recursion"],representation:["decimal","binary"],cache:[0,1]},actual:{algorithm:"loop",representation:"binary",cache:1},q1:"What is 4+7 under the verified sum contract?",q2:"Does the implementation use recursion?",answers:[w=>11,w=>w.algorithm==="recursion"]},
 {id:"F2",name:"Document and referent",fields:{vessel:["R17","R82"],maker:["M1","M2"],edition:[1,2]},actual:{vessel:"R17",maker:"M2",edition:1},unavailable:["vessel"],q1:"Does the fictional log report a telescope shipment?",q2:"Which vessel brought it, given the log's ambiguous name?",answers:[w=>true,w=>w.vessel]},
 {id:"F3",name:"Scale and offset",fields:{scale:[1,2],offset:[0,10],label:["A","B"]},actual:{scale:2,offset:10,label:"A"},q1:"For stipulated calibration y=s*x+b, does increasing x increase y?",q2:"What is y at x=3?",answers:[w=>w.scale>0,w=>w.scale*3+w.offset]},
 {id:"F4",name:"Conjunctive exception",fields:{conditionA:[0,1],conditionB:[0,1],color:["blue","green"]},actual:{conditionA:0,conditionB:0,color:"blue"},q1:"Is an exception possible when only A is present and B is absent?",q2:"Does the exception occur in this case, when neither condition is known? Exception requires A AND B.",answers:[w=>false,w=>Boolean(w.conditionA&&w.conditionB)]},
 {id:"F5",name:"Ambiguous category",fields:{definition:["inclusive","exclusive"],object:["boundary","interior"],font:["serif","sans"]},actual:{definition:"exclusive",object:"boundary",font:"serif"},q1:"Is an interior object a member under either stipulated definition?",q2:"Is the object a member under the applicable definition?",answers:[w=>true,w=>w.object==="interior"||w.definition==="inclusive"]}
 ];
 function worlds(fields){let a=[{}];for(const [k,vs] of Object.entries(fields))a=a.flatMap(w=>vs.map(v=>({...w,[k]:v})));return a}
 function key(x){return JSON.stringify(x)}
 function differences(a,b){return Object.keys(a).filter(k=>a[k]!==b[k])}
 function witnesses(ws,answer){
  const out={};for(let i=0;i<ws.length;i++)for(let j=i+1;j<ws.length;j++){
   if(key(answer(ws[i]))===key(answer(ws[j])))continue;
   const diff=differences(ws[i],ws[j]);if(diff.length!==1)continue;
   const k=diff[0];if(!out[k])out[k]={a:ws[i],b:ws[j],answers:[answer(ws[i]),answer(ws[j])]};
  }return out
 }
 function atActual(ws,answer,actual){let out=[];for(const w of ws)if(differences(w,actual).length===1&&key(answer(w))!==key(answer(actual)))out.push(...differences(w,actual));return [...new Set(out)].sort()}
 function resolve(f,answer,method,budget){
  let ws=worlds(f.fields),spent=0,visited=[],unavailable=[],steps=[];
  while(true){
   const possible=[...new Map(ws.map(w=>[key(answer(w)),answer(w)])).values()];
   if(possible.length===1)return {status:"resolved",answer:possible[0],spent,visited,unavailable,steps,remaining:ws.length};
   if(spent>=budget)return {status:"open",possible,spent,visited,unavailable,steps,remaining:ws.length};
   let options=Object.keys(f.fields).filter(k=>!visited.includes(k)&&!unavailable.includes(k));
   if(method==="countermodel"){
    const found=witnesses(ws,answer);options=options.filter(k=>Object.hasOwn(found,k));
   }
   if(!options.length)return {status:"open",possible,spent,visited,unavailable,steps,remaining:ws.length};
   const k=options[0];spent++;
   if((f.unavailable||[]).includes(k)){unavailable.push(k);steps.push({field:k,outcome:"unavailable"});continue}
   visited.push(k);ws=ws.filter(w=>w[k]===f.actual[k]);steps.push({field:k,outcome:f.actual[k]});
  }
 }
 const rows=cases.flatMap(f=>f.answers.map((answer,i)=>{
  const ws=worlds(f.fields),global=witnesses(ws,answer),local=atActual(ws,answer,f.actual);
  return {id:f.id+"Q"+(i+1),name:f.name,question:f["q"+(i+1)],fields:f.fields,actual:f.actual,unavailable:f.unavailable||[],globallyRelevant:Object.keys(global).sort(),localAtActual:local,witnesses:global,runs:[0,1,2,3].flatMap(b=>["ordered","countermodel"].map(m=>({method:m,budget:b,...resolve(f,answer,m,b)})))}
 }));
 const summary=[0,1,2,3].flatMap(b=>["ordered","countermodel"].map(m=>{let r=rows.map(c=>c.runs.find(x=>x.budget===b&&x.method===m));return {budget:b,method:m,resolved:r.filter(x=>x.status==="resolved").length,open:r.filter(x=>x.status==="open").length,spent:r.reduce((s,x)=>s+x.spent,0)}}));
 const find=id=>rows.find(r=>r.id===id);
 const checks={fiveInvariants:rows.filter(r=>r.id.endsWith("Q1")).every(r=>r.globallyRelevant.length===0),changedGoal:rows.filter(r=>r.id.endsWith("Q2")).every(r=>r.globallyRelevant.length>0),conjunctiveBlindSpot:find("F4Q2").localAtActual.length===0&&find("F4Q2").globallyRelevant.length===2,unavailablePreserved:find("F2Q2").runs.every(r=>r.status==="open"),scopeConditional:find("F5Q2").globallyRelevant.includes("definition")&&find("F5Q2").globallyRelevant.includes("object"),countermodelsValid:rows.every(r=>Object.entries(r.witnesses).every(([k,w])=>differences(w.a,w.b).length===1&&differences(w.a,w.b)[0]===k&&key(w.answers[0])!==key(w.answers[1])))};
 if(!Object.values(checks).every(Boolean))throw Error("fixture invariant");
 return {rows,summary,checks,limits:"Exhaustive finite Cartesian worlds and authored answer functions; relevance is computed, not supplied as a field ordering. Requires complete modeled domains and access to evaluator; no unknown unknowns, probabilistic costs, real model trials, human learners or source reliability. Local-at-actual is an omniscient diagnostic, not a usable baseline. Ordered baseline is deliberately simple; ordinary capable assistance may reason as well or better. Inspection count excludes computation."}
}
export {experiment};
