/* Exordium: finite material ledger, staged assembly, bounded logistics. */
(function(root){
'use strict';
const STAGES=['Keel','Frame','Systems','Hull','Integration','Launch'],QUOTAS=[4,8,6,8,4],TOTAL=30,MAX=720;
const bays=[{x:500,y:210,name:'CREATE'},{x:500,y:400,name:'RECOVER'},{x:500,y:590,name:'EQUIP'}];
function create(seed=1){
 let rng=seed>>>0||1,tick=0,stock=MAX,exported=0,launched=0,next=1;
 const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return(rng>>>0)/4294967296};
 const fresh=(i,active)=>({id:active?next++:0,bay:i,active,installed:0,reserved:0,parts:[],depart:-1,variant:Math.floor(random()*3)});
 const ships=bays.map((_,i)=>fresh(i,true));
 const workers=Array.from({length:15},(_,id)=>({id,bay:id%3,phase:'idle',x:170+(id%5)*12,y:280+Math.floor(id/5)*96,fromX:0,fromY:0,toX:0,toY:0,start:0,end:0,ship:0,slot:-1,cargo:0}));
 const home=w=>({x:170+(w.id%5)*12,y:280+Math.floor(w.id/5)*96});
 function slot(s,i){const b=bays[s.bay];let x,y;
 if(i<4){x=-130+i*80;y=0;}
 else if(i<12){const j=i-4;x=-142+(j%4)*90;y=j<4?-25:25;}
 else if(i<18){const j=i-12;x=-120+(j%3)*110;y=j<3?-12:12;}
 else if(i<26){const j=i-18;x=-138+(j%4)*89;y=j<4?-43:43;}
 else{x=-140+(i-26)*92;y=0;}return{x:b.x+x,y:b.y+y};}
 function travel(w,x,y,phase){w.fromX=w.x;w.fromY=w.y;w.toX=x;w.toY=y;w.start=tick;w.end=tick+Math.max(8,Math.ceil(Math.hypot(x-w.x,y-w.y)/10.6));w.phase=phase;}
 function ceiling(n){let c=0;for(const q of QUOTAS){c+=q;if(n<c)return c;}return TOTAL;}
 const committed=()=>ships.reduce((a,s)=>a+(s.active?TOTAL-s.installed-s.reserved:0),0);
 function step(){
 tick++;
 for(let i=0;i<3;i++){const s=ships[i];if(s.depart>=0&&tick-s.depart>=125){exported+=TOTAL;launched++;ships[i]=fresh(i,false);}}
 for(let i=0;i<3;i++)if(!ships[i].active&&stock-committed()>=TOTAL)ships[i]=fresh(i,true);
 for(const w of workers){
 if(w.phase!=='idle'){const t=Math.min(1,(tick-w.start)/(w.end-w.start));const u=t*t*t*(10+t*(-15+6*t));w.x=w.fromX+(w.toX-w.fromX)*u;w.y=w.fromY+(w.toY-w.fromY)*u;if(t>=1){if(w.phase==='deliver'){const s=ships[w.bay];if(s.id!==w.ship||w.cargo!==1||s.parts.includes(w.slot))throw Error('reservation identity');s.parts.push(w.slot);s.installed++;s.reserved--;w.cargo=0;w.ship=0;w.slot=-1;const h=home(w);travel(w,h.x,h.y,'return');}else w.phase='idle';}}
 if(w.phase==='idle'){const s=ships[w.bay];if(s.active&&stock>0&&s.depart<0&&s.installed+s.reserved<ceiling(s.installed)){const i=s.installed+s.reserved,pos=slot(s,i);stock--;s.reserved++;w.cargo=1;w.ship=s.id;w.slot=i;travel(w,pos.x,pos.y,'deliver');}}
 }
 for(const s of ships)if(s.active&&s.installed===TOTAL&&s.reserved===0&&s.depart<0)s.depart=tick;
 const carried=workers.reduce((a,w)=>a+w.cargo,0),installed=ships.reduce((a,s)=>a+s.installed,0),reserved=ships.reduce((a,s)=>a+s.reserved,0);
 if(stock<committed()||carried!==reserved||stock+carried+installed+exported!==MAX||ships.some(s=>s.parts.length!==s.installed||s.installed+s.reserved>TOTAL||s.installed<0||s.reserved<0))throw Error('material ledger');
 }
 function inspect(){const carried=workers.reduce((a,w)=>a+w.cargo,0),installed=ships.reduce((a,s)=>a+s.installed,0);
 return {seed,tick,stock,committed:committed(),carried,installed,exported,launched,total:MAX,ledger:stock+carried+installed+exported===MAX,ships:ships.map(s=>({...s,parts:s.parts.slice().sort((a,b)=>a-b),stage:!s.active?'Idle':s.depart>=0?'Launch':STAGES[QUOTAS.reduce((a,q,i)=>a+(s.installed>=QUOTAS.slice(0,i+1).reduce((x,y)=>x+y,0)?1:0),0)]})),workers:workers.map(w=>({...w})),rng:rng>>>0};}
 return {step,inspect,slot};
}
const api={create,bays,STAGES,QUOTAS,TOTAL,MAX};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Foundry=api;
})(typeof globalThis!=='undefined'?globalThis:this);
