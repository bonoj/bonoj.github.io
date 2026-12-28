// Environmental fields derived from terrain and drainage; provisional ecological model.
export function environment(t,d,{rain=.6,temperature=15,season=0}={}){
 if(![rain,temperature,season].every(Number.isFinite)||rain<0)throw Error('invalid climate');
 let n=t.size;return t.heights.map((h,i)=>{let x=i%n,z=Math.floor(i/n),left=t.heights[z*n+Math.max(0,x-1)],right=t.heights[z*n+Math.min(n-1,x+1)],slope=Math.abs(right-left)/(2*t.spacing),moisture=Math.min(1,rain*Math.log1p(d.accum[i])/3),light=Math.max(.1,Math.min(1,.7+(left-right)*.15)),temp=temperature-h*.0065+5*Math.sin(season*2*Math.PI);return {moisture,light,temp,slope}});
}
export function succession(fields,biomass,dt){
 if(!Number.isFinite(dt)||dt<0||dt>1||fields.length!==biomass.length)throw Error('invalid step');
 return fields.map((f,i)=>{let b=biomass[i];if(!Number.isFinite(b)||b<0||b>1)throw Error('invalid biomass');let suitability=f.moisture*f.light*Math.max(0,1-Math.abs(f.temp-18)/25)/(1+f.slope);return Math.max(0,Math.min(1,b+dt*(.1*suitability*(1-b)-.03*(1-suitability)*b)))});
}
