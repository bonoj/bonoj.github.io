export function world(){
const zones=[{id:'hub',x:0,z:0,y:2.3},{id:'maze',x:-9,z:-8,y:3.6},{id:'kitchen',x:0,z:-11,y:3},{id:'logic',x:10,z:-8,y:3.8},{id:'pad',x:10,z:7,y:2.8},{id:'race',x:-10,z:7,y:2.1}];
const edges=[['hub','maze'],['hub','kitchen'],['hub','logic'],['hub','pad'],['hub','race'],['maze','kitchen'],['kitchen','logic'],['logic','pad'],['pad','race'],['race','maze']];
const by=id=>zones.find(z=>z.id===id);
function route(from,to){let q=[[from]],seen=new Set([from]);while(q.length){let p=q.shift(),a=p.at(-1);if(a===to)return p;for(const e of edges){let b=e[0]===a?e[1]:e[1]===a?e[0]:null;if(b&&!seen.has(b)){seen.add(b);q.push([...p,b]);}}}return [];}
const actors=[{id:'red',zone:'hub',offset:-.65},{id:'gold',zone:'maze',offset:.65},{id:'teal',zone:'pad',offset:0},{id:'courier',zone:'kitchen',offset:-.4}].map(a=>({...a,path:[],progress:0,visits:0}));
let selected=0,deliveries=0,tokens=0,marks=[],board=Array(9).fill(''),winner='',laps=0;
const mazeW=7,mazeH=7;let seed=26;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const cells=Array.from({length:49},()=>[true,true,true,true]);let seen=new Set([0]),stack=[0];const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
while(stack.length){let i=stack.at(-1),x=i%7,z=Math.floor(i/7),ns=dirs.map(([dx,dz],k)=>({x:x+dx,z:z+dz,k})).filter(n=>n.x>=0&&n.x<7&&n.z>=0&&n.z<7&&!seen.has(n.z*7+n.x));if(!ns.length){stack.pop();continue}let n=ns[Math.floor(rand()*ns.length)],j=n.z*7+n.x;cells[i][n.k]=false;cells[j][(n.k+2)%4]=false;seen.add(j);stack.push(j);}
let mazePos=0,mazeWins=0;function mazeMove(k){if(cells[mazePos][k])return false;mazePos+=dirs[k][0]+dirs[k][1]*7;if(mazePos===48){mazeWins++;tokens++;mazePos=0;}return true;}
function go(id,a=actors[selected]){if(!by(id))return false;let start=a.path.length?a.path[1]:a.zone;if(a.path.length){a.path=[a.path[0],...route(start,id)];}else{let p=route(start,id);a.path=p.length>1?p:[];a.progress=0;}return true;}
function step(dt){for(const a of actors){if(a.path.length>1){let p=by(a.path[0]),q=by(a.path[1]),len=Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y);a.progress+=dt*(a.id==='courier'?4.6:3.5)/len;if(a.progress>=1){a.zone=a.path.shift()&&a.path[0];a.progress=0;a.visits++;if(a.path.length===1){a.path=[];if(a.id==='courier'&&a.zone==='hub'){deliveries++;tokens++;}}}}else if(a.id==='courier')go(a.zone==='hub'?'kitchen':'hub',a);}}
function position(a){let p=by(a.path[0]||a.zone),q=by(a.path[1]||a.zone),u=a.progress,dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);let y=p.y;if(L>0){let r=z=>z.id==='hub'?4.55:z.id==='race'?4.65:z.id==='pad'?4.45:3.75;let edge=z=>['pad','kitchen','race'].includes(z.id)?r(z)/Math.max(Math.abs(dx/L),Math.abs(dz/L)):r(z);let pa=edge(p),qa=edge(q),gap=L-pa-qa;let t=gap>0?Math.max(0,Math.min(1,(u*L-pa)/gap)):u;y=p.y+(q.y-p.y)*t;}return {x:p.x+dx*u+a.offset,z:p.z+dz*u,y};}
function check(){for(const l of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(board[l[0]]&&l.every(i=>board[i]===board[l[0]]))return board[l[0]];return board.every(Boolean)?'draw':'';}
function tile(i){if(winner||board[i]||i<0||i>8)return;board[i]='X';winner=check();if(winner==='X')tokens++;if(!winner){let free=board.map((v,j)=>v?-1:j).filter(j=>j>=0);if(free.length)board[free[Math.floor(rand()*free.length)]]='O';winner=check();}}
function stamp(x,z,color){if(marks.length<500)marks.push({x,z,color});}
return {zones,edges,actors,cells,route,go,step,position,mazeMove,tile,stamp,marks,select:i=>selected=i,resetBoard(){board.fill('');winner='';},clearPad(){marks.length=0;},lap(){laps++;tokens++;},get selected(){return selected},get mazePos(){return mazePos},get board(){return board},get winner(){return winner},stats:()=>({deliveries,tokens,mazeWins,laps})};
}
