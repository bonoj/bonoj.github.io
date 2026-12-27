// Metres. Welded portal with bolted base plates and triangular knee gussets.
export function portal(){const parts=[];const box=(id,kind,x,y,z,w,h,d)=>parts.push({id,kind,shape:'box',position:[x,y,z],size:[w,h,d]});
for(const side of [-1,1]){const x=side*1.2,k=side<0?'L':'R';box(k+'-base','rolled',x,.06,0,.65,.12,.65);box(k+'-web','rolled',x,1.56,0,.035,2.88,.30);for(const z of [-.17,.17])box(k+'-flange-'+z,'rolled',x,1.56,z,.34,2.88,.04);for(const dx of [-.24,.24])for(const z of [-.24,.24])parts.push({id:k+'-bolt-'+dx+'-'+z,kind:'machined',shape:'bolt',position:[x+dx,.155,z],size:[.055,.07,.055]});for(const z of [-.17,.17])parts.push({id:k+'-gusset-'+z,kind:'rolled',shape:'gusset',position:[x,3,z],side,size:[.55,.55,.04]});}
box('beam-web','rolled',0,3.15,0,2.74,.30,.035);for(const y of [3.02,3.28])box('beam-flange-'+y,'rolled',0,y,0,2.74,.04,.34);
return parts}
