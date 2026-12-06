export function sampleTimeline(frames,elapsed,rate=1,fixed=null){
 const end=frames[frames.length-1].tick,begin=frames[0].tick,span=end-begin;
 const raw=Number.isFinite(elapsed)?Math.max(0,elapsed)*rate:0;
 const tick=fixed===null?begin+(span>0?raw%span:0):Math.max(begin,Math.min(end,fixed));
 let lo=0,hi=frames.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(frames[mid].tick<=tick)lo=mid;else hi=mid-1}
 const a=frames[lo],b=frames[Math.min(lo+1,frames.length-1)],mix=b.tick>a.tick?(tick-a.tick)/(b.tick-a.tick):0;
 return {tick,a,b,mix,index:lo};
}

export function occupancy(current,previous,age,settle=2){
 const before=new Set(previous),now=new Set(current);
 return [...now].map(id=>({id,growth:before.has(id)?1:Math.max(.08,Math.min(1,age/settle))}));
}
