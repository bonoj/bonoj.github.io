// A0004 finite authored fixture, no external inference or observations.
const catalog = {
  "m:goal": {
    "type": "question",
    "deps": [
      "m:rate",
      "m:proof"
    ],
    "answer": "derivative of x² is 2x"
  },
  "m:rate": {
    "type": "concept",
    "deps": [
      "m:function",
      "m:limit"
    ],
    "answer": "instantaneous rate is a limit of average rates"
  },
  "m:function": {
    "type": "concept",
    "deps": [],
    "answer": "output depends on input"
  },
  "m:limit": {
    "type": "concept",
    "deps": [],
    "answer": "approach a value without requiring equality at the limiting input"
  },
  "m:proof": {
    "type": "method",
    "deps": [
      "m:rate",
      "m:expand"
    ],
    "answer": "divide for h nonzero; then take limit",
    "late": [
      "m:nonzero"
    ]
  },
  "m:expand": {
    "type": "concept",
    "deps": [],
    "answer": "(x+h)^2-x^2=2xh+h²"
  },
  "m:nonzero": {
    "type": "constraint",
    "deps": [],
    "answer": "cancellation requires h nonzero"
  },
  "h:goal": {
    "type": "question",
    "deps": [
      "h:chronology",
      "h:sourcing",
      "h:causation"
    ],
    "answer": "rail caused port growth"
  },
  "h:chronology": {
    "type": "claim",
    "deps": [],
    "answer": "toy archive dates rail before growth"
  },
  "h:sourcing": {
    "type": "method",
    "deps": [
      "h:reports"
    ],
    "late": [
      "h:provenance"
    ],
    "answer": "two reports describe growth"
  },
  "h:reports": {
    "type": "evidence",
    "deps": [],
    "answer": "toy documents A and B repeat one account"
  },
  "h:provenance": {
    "type": "evidence",
    "deps": [],
    "answer": "A and B derive from one account; not independent"
  },
  "h:causation": {
    "type": "method",
    "deps": [
      "h:chronology",
      "h:alternative"
    ],
    "answer": "evaluate rival causes"
  },
  "h:alternative": {
    "type": "evidence",
    "deps": [],
    "missing": true,
    "answer": "independent comparison archive unavailable"
  },
  "c:goal": {
    "type": "question",
    "deps": [
      "c:compound",
      "c:measurement"
    ],
    "answer": "salt A more soluble than salt B under comparable conditions"
  },
  "c:compound": {
    "type": "concept",
    "deps": [
      "c:ion"
    ],
    "answer": "distinct compounds may have distinct solubilities"
  },
  "c:ion": {
    "type": "concept",
    "deps": [],
    "answer": "charged chemical species"
  },
  "c:measurement": {
    "type": "method",
    "deps": [
      "c:units",
      "c:values"
    ],
    "late": [
      "c:conditions"
    ],
    "answer": "compare like measurements"
  },
  "c:units": {
    "type": "concept",
    "deps": [],
    "answer": "convert to common units"
  },
  "c:values": {
    "type": "evidence",
    "deps": [],
    "answer": "invented numerical dataset, same units"
  },
  "c:conditions": {
    "type": "constraint",
    "deps": [
      "c:temperature"
    ],
    "answer": "compare temperature and solvent"
  },
  "c:temperature": {
    "type": "evidence",
    "deps": [],
    "missing": true,
    "answer": "one measurement lacks temperature"
  }
};
const roots = ["m:goal","h:goal","c:goal"];
function run(root,{late=true,missingGate=true,returnLoop=true}={}){
 const nodes=new Map(),edges=new Set(),trace=[],active=new Set(),status=new Map();
 function visit(id,parent=null){
  if(parent)edges.add(parent+" -> "+id);
  if(status.has(id)){trace.push(["reuse",id,status.get(id)]);return status.get(id)}
  if(active.has(id)){trace.push(["cycle",id]);return "blocked"}
  const n=catalog[id];if(!n){trace.push(["unavailable",id]);return "blocked"}
  nodes.set(id,n.type);active.add(id);trace.push(["enter",id]);let outcomes=[];
  for(const d of n.deps){outcomes.push(visit(d,id));if(returnLoop)trace.push(["return",id,d]);}
  if(late)for(const d of n.late||[]){trace.push(["discover",id,d]);outcomes.push(visit(d,id));if(returnLoop)trace.push(["return",id,d]);}
  const result=(missingGate&&n.missing)||outcomes.includes("blocked")?"blocked":"resolved";
  active.delete(id);status.set(id,result);trace.push([result,id]);return result;
 }
 const result=visit(root);const witnessMissing=[...nodes.keys()].filter(id=>catalog[id].missing);const skippedLate=[...nodes.keys()].flatMap(id=>(catalog[id].late||[]).filter(d=>!edges.has(id+" -> "+d)).map(d=>id+" -> "+d));
 return {root,result,nodes:nodes.size,edges:edges.size,returns:trace.filter(e=>e[0]==="return").length,discovered:trace.filter(e=>e[0]==="discover").length,witnessMissing,skippedLate,trace};
}
function witness(){
 const full=roots.map(r=>run(r));const frozen=roots.map(r=>run(r,{late:false}));const noGate=roots.map(r=>run(r,{missingGate:false}));const noReturn=roots.map(r=>run(r,{returnLoop:false}));const compact=xs=>xs.map(({trace,...x})=>x);
 return {fixture:"author-designed finite catalog; not human data, not an empirical knowledge model",catalogNodes:Object.keys(catalog).length,full:compact(full),frozen:compact(frozen),noGate:compact(noGate),noReturn:compact(noReturn),fullTraces:full.map(x=>({root:x.root,trace:x.trace}))};
}
export {run,witness};
