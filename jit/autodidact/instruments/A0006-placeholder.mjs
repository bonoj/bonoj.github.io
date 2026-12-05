// A0006: authored finite placeholder revision fixture.
function experiment(){
 const events=[
 {id:"e1",kind:"source",text:"Fictional 1891 register: vessel R17 named Lark."},
 {id:"e2",kind:"source",text:"Fictional 1894 register: vessel R82 named Lark."},
 {id:"e3",kind:"source",text:"Fictional 1894 arrival log: Lark brought a telescope; registry ID omitted."},
 {id:"e4",kind:"source",text:"Fictional rename certificate: R17 became Petrel in 1893."},
 {id:"e5",kind:"source",text:"Fictional arrival-log amendment: telescope shipment was aboard R82."},
 {id:"e6",kind:"source",text:"Fictional independent register correction: the amendment misread the number; arrival vessel was R17, using an old name."}
 ];
 const nodes={R17:{kind:"entity"},R82:{kind:"entity"},P:{kind:"placeholder",description:"vessel in arrival log",candidates:["R17","R82"],binding:null},T:{kind:"entity",description:"telescope"},Q:{kind:"question",description:"Who made the telescope?",state:"open"}};
 const claims={
 a:{text:"R17 bore name Lark in 1891",deps:["e1"],state:"supported"},
 b:{text:"R82 bore name Lark in 1894",deps:["e2"],state:"supported"},
 c:{text:"P brought telescope T",deps:["e3"],state:"supported"},
 d:{text:"R17 renamed Petrel in 1893",deps:["e4"],state:"pending"},
 e:{text:"P refers to R82",deps:["e5"],state:"pending"},
 f:{text:"R82 brought T",deps:["c","e"],state:"pending"},
 g:{text:"P refers to R17",deps:["e6"],state:"pending"},
 h:{text:"R17 brought T",deps:["c","g"],state:"pending"}
 };
 const active=new Set(["e1","e2","e3"]),invalid=new Set(),snapshots=[];
 function refresh(){for(let round=0;round<Object.keys(claims).length;round++){for(const [id,c] of Object.entries(claims)){c.state=invalid.has(id)?"superseded":c.deps.some(x=>invalid.has(x)||claims[x]?.state==="superseded"||claims[x]?.state==="withdrawn")?"withdrawn":c.deps.every(x=>active.has(x)||claims[x]?.state==="supported")?"supported":"pending"}}nodes.P.binding=claims.g.state==="supported"?"R17":claims.e.state==="supported"?"R82":null;}
 function snap(label){refresh();snapshots.push({label,binding:nodes.P.binding,placeholder:"P",candidates:[...nodes.P.candidates],claims:Object.fromEntries(Object.entries(claims).map(([id,c])=>[id,c.state])),openQuestion:nodes.Q.state});}
 snap("initial ambiguous arrival");
 active.add("e4");snap("rename; identity still ambiguous because log could use old name");
 active.add("e5");snap("provisional binding R82");
 active.add("e6");invalid.add("e5");snap("correction; binding R17");
 const last=snapshots.at(-1);
 const tests={initialUnbound:snapshots[0].binding===null,renameNotEnough:snapshots[1].binding===null,bindR82:snapshots[2].binding==="R82"&&snapshots[2].claims.f==="supported",correctR17:last.binding==="R17"&&last.claims.h==="supported",retractDependent:last.claims.f==="withdrawn",preserveObservation:last.claims.c==="supported",preserveUnrelated:last.claims.a==="supported"&&last.claims.b==="supported"&&last.claims.d==="supported",openQuestionPreserved:last.openQuestion==="open",stablePlaceholder:snapshots.every(s=>s.placeholder==="P")};
 if(!Object.values(tests).every(Boolean))throw Error("fixture check failed");
 return {events,nodes,claims,snapshots,tests,limitations:"Fictional curated facts and explicitly authored invalidation/dependencies. No automatic inference, identity matching, real evidence evaluation, comparative model run, or human outcome. Binding is provisional in the fixture, not proof. Notes can encode equivalent state."};
}
export {experiment};
