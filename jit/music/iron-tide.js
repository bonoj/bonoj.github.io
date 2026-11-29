/* 013 — The Iron Tide. Original sixteen-bar instrumental score; no external samples. */
(()=>{
'use strict';
const $=id=>document.getElementById('iron-'+id),panel=$('panel'),play=$('play'),stopButton=$('stop'),status=$('status'),progress=$('progress');
const bpm=142,beat=60/bpm,bar=beat*4,seconds=16*bar,roles=['Pipes','Fiddle','Bodhrán','Iron','Machine'],enabled=roles.map(()=>true);
const phrases=[
[62,65,67,69,67,65],[62,64,65,69,71,69],[72,71,69,67,65,64],[65,67,64,62,62,null],
[62,65,69,74,72,69],[67,69,71,72,69,67],[65,67,69,71,72,71],[69,67,65,64,62,null],
[74,72,69,71,69,67],[65,67,69,72,71,69],[74,76,74,72,71,69],[67,69,65,67,62,null],
[62,65,67,69,72,74],[76,74,72,71,69,67],[65,67,69,72,71,64],[65,67,64,62,62,null]
];
const roots=[38,38,36,38,38,43,41,38,38,36,43,38,38,43,36,38];
const score=[];function add(role,t,n,d,v,kind=''){score.push({role,t,n,d,v,kind})}
for(let b=0;b<16;b++){const t=b*bar,drop=b%4===3,root=roots[b],ph=phrases[b];
 for(let j=0;j<6;j++){const n=ph[j],at=t+j*bar/6,unit=bar/6;if(n!==null){if(j===0||j===3){add(0,at,n===62?64:n+2,.028,.48,'cut');add(0,at+.028,n,unit-.03,j===0?1:.84)}else add(0,at,n,unit*.96,.78);if(b>=4){add(1,at+(j%2?.009:0),n+12,unit*.44,.66);add(1,at+unit*.49,n===62?64:n,unit*.46,.52)}}if(j===0||j===3)add(2,at,0,.22,j===0?1:.84,'low');else if(j===2||j===4||b>=8)add(2,at,0,.12,.52,'rim')}
 if(b===0||b===4||b===8||b===12||drop)add(0,t,50,bar*.99,.22,'drone');
 if(!drop){for(let j=0;j<8;j++){const at=t+j*beat/2;add(3,at,root+(j===5?7:j===7&&b%2?12:0),beat*(j===0||j===6?.76:.30),j===0||j===4?1:.72);if(j%2===0)add(4,at,0,.24,1,'kick');if(j===2||j===6)add(4,at,0,.18,.74,'snare');add(4,at+beat*.25,0,.07,.31,'hat')}}
}
score.sort((a,b)=>a.t-b.t);
let ac,buses,master,noise,curve,timer=null,playing=false,epoch=0,start=0,index=0,voices=[],raf=0;
const hz=n=>440*2**((n-69)/12);
function setup(){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.7;const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=5;master.connect(comp);comp.connect(ac.destination);buses=roles.map((_,i)=>{const g=ac.createGain();g.gain.value=enabled[i]?1:0;g.connect(master);return g});noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let seed=24681357;const a=noise.getChannelData(0);for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed/2147483648-1}curve=new Float32Array(2048);for(let i=0;i<curve.length;i++)curve[i]=Math.tanh(3.5*(i/(curve.length-1)*2-1))}
function env(e,t,attack,level,release=.04){const g=ac.createGain(),end=t+e.d+release;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level),t+Math.min(attack,e.d*.4));g.gain.setValueAtTime(Math.max(.0002,level*.78),t+e.d*.85);g.gain.exponentialRampToValueAtTime(.0001,end);g.connect(buses[e.role]);voices.push({g,end});return {g,end}}
function osc(type,f,t,end,to,amp=1,detune=0){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=detune;a.gain.value=amp;o.connect(a);a.connect(to);o.start(t);o.stop(end+.01);return o}
function filter(type,f,q,to){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b}
function hiss(t,end,to,amp){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=noise;g.gain.value=amp;s.connect(g);g.connect(to);s.start(t,0,Math.min(.98,end-t));}
function reed(e,t){const f=hz(e.n),{g,end}=env(e,t,e.kind==='cut'?.004:.013,.055*e.v,.035);const body=filter('lowpass',e.kind==='drone'?900:2400,.6,g);const form=filter('peaking',1150,1.4,body);form.gain.value=5;for(let h=1;h<=9;h++)osc('sine',f*h,t,end,form,(h%2?.94:.56)/Math.pow(h,.91));if(e.kind!=='cut')hiss(t,end,filter('bandpass',1700,.7,g),.018)}
function fiddle(e,t){const f=hz(e.n),{g,end}=env(e,t,.019,.028*e.v,.065);const body=filter('lowpass',2300,.7,g);const bridge=filter('peaking',1050,2,body);bridge.gain.value=4;for(let h=1;h<=7;h++){const o=osc('sine',f*h,t,end,bridge,1/Math.pow(h,1.1),h%2?2:-2);o.frequency.linearRampToValueAtTime(f*h*1.003,t+e.d)}hiss(t,end,filter('bandpass',2400,1,g),.05)}
function iron(e,t){const {g,end}=env(e,t,.005,.105*e.v,.025),cab=filter('lowpass',1650,.6,g),hp=filter('highpass',80,.6,cab),sh=ac.createWaveShaper();sh.curve=curve;sh.oversample='2x';sh.connect(hp);const f=hz(e.n);for(const [ratio,amp,detune] of [[1,.32,-4],[1,.32,4],[1.5,.24,0],[2,.14,0]])osc('sawtooth',f*ratio,t,end,sh,amp,detune);osc('triangle',f*.5,t,end,g,.5)}
function drum(e,t){const {g,end}=env(e,t,.003,(e.role===2?.08:e.kind==='kick'?.16:e.kind==='snare'?.075:.025)*e.v,.03);if(e.kind==='low'||e.kind==='kick'){const o=osc('sine',e.kind==='kick'?125:175,t,end,g,.9);o.frequency.exponentialRampToValueAtTime(e.kind==='kick'?43:83,t+e.d*.55);hiss(t,end,filter('bandpass',e.kind==='kick'?1800:650,.9,g),.14)}else{hiss(t,end,filter('highpass',e.kind==='hat'?6500:e.kind==='snare'?1500:900,.7,g),.72);if(e.kind!=='hat')osc('triangle',e.kind==='snare'?185:280,t,end,g,.24)}}
function emit(e,t){if(e.role===0)reed(e,t);else if(e.role===1)fiddle(e,t);else if(e.role===3)iron(e,t);else drum(e,t)}
function schedule(){if(!playing)return;const now=ac.currentTime;while(index<score.length&&start+score[index].t<now+.15){const e=score[index++];if(start+e.t>=now-.06)emit(e,Math.max(now+.002,start+e.t))}voices=voices.filter(v=>v.end>now);if(now>=start+seconds+.2){halt(true);return}}
function halt(done=false){epoch++;playing=false;if(timer!==null){clearInterval(timer);timer=null}if(raf){cancelAnimationFrame(raf);raf=0}if(ac){const t=ac.currentTime;for(const v of voices){v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(.0001,t,.009)}voices=[];master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(.0001,t,.01)}play.textContent=done?'Play again':'Play instrumental';status.textContent=done?'Complete · 16 bars':'Ready · original instrumental study';if(done)progress.value=16;else progress.value=0}
function draw(){if(!playing)return;const t=Math.max(0,ac.currentTime-start),b=Math.min(15,Math.floor(t/bar));progress.value=Math.min(16,t/bar);status.textContent='Bar '+(b+1)+' / 16 · '+(b%4===3?'Acoustic break':b<4?'The awakening':b<8?'The iron enters':b<12?'The crossing':'The return');raf=requestAnimationFrame(draw)}
play.onclick=async()=>{if(playing)return;const token=++epoch;try{if(!ac)setup();await ac.resume();if(token!==epoch||panel.classList.contains('hidden'))return;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(.7,ac.currentTime);playing=true;index=0;start=ac.currentTime+.08;play.textContent='Playing';timer=setInterval(schedule,25);schedule();draw()}catch(e){halt();status.textContent='Audio unavailable: '+e.message}};
stopButton.onclick=()=>halt();document.querySelectorAll('nav button:not(#nav-iron)').forEach(b=>b.addEventListener('click',()=>halt()));document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});$('stems').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{enabled[i]=!enabled[i];b.setAttribute('aria-pressed',String(enabled[i]));if(ac)buses[i].gain.setTargetAtTime(enabled[i]?1:0,ac.currentTime,.015)});
})();
