// Direct intensity/connected-component pupil candidate; no gaze model.
export function inspect(gray,w,h,bounds,thresholdOffset=0){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<8||h<8||w*h!==gray.length||w*h>65536)return null;
 const input=gray;gray=new Uint8Array(w*h);gray.set(input);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x;gray[i]=Math.round((input[i]*4+input[i-1]+input[i+1]+input[i-w]+input[i+w])/8)}
 const n=w*h,mask=new Uint8Array(n),binary=new Uint8Array(n),edges=new Uint8Array(n),hist=new Uint32Array(256);
 const [x0,y0,x1,y1]=bounds;let count=0;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const dx=(x-(x0+x1)/2)/Math.max(1,(x1-x0)/2),dy=(y-(y0+y1)/2)/Math.max(1,(y1-y0)/2);
  if(dx*dx+dy*dy>1)continue;let i=y*w+x;mask[i]=1;hist[gray[i]]++;count++;
 }
 if(count<20)return null;
 const quant=q=>{let sum=0;for(let i=0;i<256;i++){sum+=hist[i];if(sum>=q*count)return i}return 255};
 const p02=quant(.02),p10=quant(.10),p50=quant(.50),p90=quant(.90),cut=Math.max(0,Math.min(255,Math.round(p02+(p50-p02)*.38+thresholdOffset)));
 for(let i=0;i<n;i++)if(mask[i]&&gray[i]<=cut)binary[i]=1;
 const seen=new Uint8Array(n),queue=new Int32Array(n),candidates=[];
 for(let seed=0;seed<n;seed++){
  if(!binary[seed]||seen[seed])continue;let tail=1,head=0;queue[0]=seed;seen[seed]=1;let sx=0,sy=0,sxx=0,syy=0,sxy=0,perimeter=0,touch=0,dark=0;
  while(head<tail){
   const i=queue[head++],x=i%w,y=Math.floor(i/w);sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;dark+=gray[i];
   for(const j of [i-1,i+1,i-w,i+w]){
    if(!binary[j]){perimeter++;edges[i]=1;if(!mask[j])touch++;}else if(!seen[j]){seen[j]=1;queue[tail++]=j;}
   }
  }
  if(tail<Math.max(12,Math.PI*((x1-x0)*.035)**2)||tail>count*.5||touch>perimeter*.12)continue;
  const cx=sx/tail,cy=sy/tail,xx=sxx/tail-cx*cx,yy=syy/tail-cy*cy,xy=sxy/tail-cx*cy;
  const root=Math.hypot(xx-yy,2*xy),major=2*Math.sqrt(Math.max(0,(xx+yy+root)/2)),minor=2*Math.sqrt(Math.max(0,(xx+yy-root)/2));
  if(minor<Math.max(2.5,(x1-x0)*.025)||major>Math.max(2,(x1-x0)*.48)||minor/major<.35)continue;
  const round=4*Math.PI*tail/(perimeter*perimeter),fill=tail/(Math.PI*major*minor),angle=.5*Math.atan2(2*xy,xx-yy);
  const score=round*.55+Math.min(1,minor/major)*.25+Math.min(1,(p50-dark/tail)/48)*.20-Math.abs(1-fill)*.15;
  candidates.push({cx,cy,major,minor,angle,area:tail,score,round,fill});
 }
 candidates.sort((a,b)=>b.score-a.score);
 const best=p90>=35&&p50>=16&&p90-p02>=15&&candidates[0]?.score>=.35?candidates[0]:null;
 return {mask,binary,edges,best,candidates:candidates.length,cut,p02,p10,p50,p90,count};
}
