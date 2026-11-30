function run(seed,mode,sub=1,leak=true){
const n=60,z=()=>Array(n).fill(0),e=z(),a=z(),s=z(),l=z(),r=z(),net=z(),integral=z();let residual=0;
const rnd=(t,c,k)=>{let v=(Math.imul(seed,0x9e3779b9)^Math.imul(t+1,0x85ebca6b)^Math.imul(c+1,0xc2b2ae35)^Math.imul(k+1,0x27d4eb2d))>>>0;v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);return ((v^(v>>>16))>>>0)/4294967296};
for(let t=1;t<=3000;t++){
if(mode==='integer')for(let i=58;i>=0;i--){let d=e[i]-e[i+1];if(Math.abs(d)>1){let q=Math.sign(d);e[i]-=q;e[i+1]+=q;net[i]-=q;net[i+1]+=q}}
if(mode==='fractional')for(let j=0;j<sub;j++){let d=z();for(let i=0;i<59;i++){let q=(e[i]-e[i+1])*.25/sub;d[i]-=q;d[i+1]+=q}for(let i=0;i<n;i++){e[i]+=d[i];net[i]+=d[i]}}
for(let k=0;k<40;k++){let i=Math.floor(rnd(t,6,k)*1200);if(i<20){let q=Math.min(1,24-e[i]);e[i]+=q;a[i]+=q;s[i]+=1-q}}
for(let i=0;i<n;i++){if(e[i]>=3&&rnd(t,8,i)<.018){e[i]-=3;r[i]++}if(leak&&e[i]>0&&rnd(t,10,i)<.025){let q=Math.min(1,e[i]);e[i]-=q;l[i]+=q}integral[i]+=e[i];residual=Math.max(residual,Math.abs(e[i]-a[i]-net[i]+3*r[i]+l[i]));if(e[i]<-1e-10||e[i]>24+1e-10||residual>1e-8)throw Error('ledger')}
if(Math.abs(net.reduce((a,b)=>a+b,0))>1e-8)throw Error('global ledger')
}
const sum=a=>a.reduce((x,y)=>x+y,0);return {seed,mode,sub,leak,attempted:sum(a)+sum(s),accepted:sum(a),spilled:sum(s),leaked:sum(l),reactions:sum(r),farReactions:sum(r.slice(30)),farEnergyIntegral:sum(integral.slice(30)),normalizedFarThroughput:3*sum(r.slice(30))/sum(a),residual,energy:e,integral,perNodeReactions:r}}
if(typeof module!=='undefined')module.exports={run};
