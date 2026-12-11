// Exact equivalent of legacy siteCustody constraint, with a single relation scan.
export function indexedCivilizationConstraints(constraints){
 return constraints.map(x=>x.id!=="siteCustody"?x:{...x,run(s){
 const bounds={},custody={},located={},owns={};
 for(const r of Object.values(s.relations)){if(r.type==="bounds")bounds[r.a]=(bounds[r.a]??0)+1;else if(r.type==="custody")custody[r.b]=(custody[r.b]??0)+1;else if(r.type==="located")located[r.a]=(located[r.a]??0)+1;else if(r.type==="owns")owns[r.b]=(owns[r.b]??0)+1;}
 for(const e of Object.values(s.entities)){if(e.type==="site"){const n=custody[e.id]??0;if(bounds[e.id]!==2||n>1||!["open","restricted"].includes(e.attrs.mode)||e.attrs.mode==="restricted"&&n!==1)throw Error("site invariant");for(const k of ["traffic","incidents","rites"])if(!Number.isInteger(e.attrs[k])||e.attrs[k]<0)throw Error("site count");}
 if(e.type==="object"&&(located[e.id]!==1||owns[e.id]!==1))throw Error("object custody invariant");}
 }});
}
