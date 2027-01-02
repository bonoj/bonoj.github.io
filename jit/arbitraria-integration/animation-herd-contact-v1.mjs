// ANIM02 compatible actual crop-feed grasp, lift, carriage and release.
// Receipt-driven action only. No animal mouth contact or material issuance here.
import {BUNDLE_GRIPS,supportLocal,applyPortableSemantic} from './animation-prop-contact-v1.mjs';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,w)=>a.map((x,i)=>x+(b[i]-x)*w);
export const HERD_CONTACT_PIPELINE='herd-feed-contact-v1';
export function herdGaze(intent,q,animal,tick){if(!intent||!animal||q.authority!=='work')return null;const dx=animal.x-q.position[0],dz=animal.z-q.position[2],c=Math.cos(q.heading),s=Math.sin(q.heading),target=[c*dx-s*dz,animal.y+.52*animal.scale-q.position[1],s*dx+c*dz];return {kind:'look',phase:.35+.25*Math.sin(tick/120*.7),target};}
export function herdContact(intent,q,tick,root,basePelvis,elevation){if(!intent)return null;const j=intent.job,work=j?.status==='work'&&q.authority==='work',u=work?clamp((tick-j.start)/(j.end-j.start)):0,packet=intent.feedPacket,carry=[0,basePelvis+.12,.38],h=q.heading,ground=[0,elevation(root[0]+Math.sin(h)*.34,root[2]+Math.cos(h)*.34)-root[1]+.24,.34],recent=intent.recentFeed;let center=null,grip=0,crouch=0,phase=intent.kind,id=packet?.id??null;
 if(packet){const lift=smooth((tick-packet.loadedAt)/240),low=supportLocal(packet.support,root,h);center=mix(low,carry,lift);grip=1;crouch=1-lift;phase=lift<1?'feed-lift':'feed-carry';if(recent&&recent.at>=packet.loadedAt&&tick-recent.at<240){const up=smooth((tick-recent.at)/240);center=mix(ground,carry,up);crouch=1-up;phase='partial-feed-lift';}if(intent.kind==='herd-fodder'&&work&&intent.mode==='open'){const lower=smooth((u-.65)/.35);center=mix(carry,ground,lower);crouch=lower;phase='feed-lower';}}
 else if(intent.kind==='herd-fodder-pickup'&&work&&j.support){center=supportLocal(j.support,root,h);grip=smooth((u-.64)/.36);crouch=grip;phase='cache-grasp';}
 else if(recent&&tick>=recent.at&&tick-recent.at<240){const release=1-smooth((tick-recent.at)/240);center=ground;grip=release;crouch=release;phase='feed-release';}
 if(!center)return null;return {pipeline:HERD_CONTACT_PIPELINE,id,packet:packet??null,phase,center,grip,crouch,grips:Object.fromEntries(Object.entries(BUNDLE_GRIPS).map(([k,v])=>[k,v.map((x,i)=>x+center[i])]))};}
export const applyHerdContact=(pose,feet,semantic)=>applyPortableSemantic(pose,feet,semantic);
