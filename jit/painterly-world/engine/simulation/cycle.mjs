// Fixed-step resource loop. Units: seconds, water volume in m³, energy in joules.
export function createState(){return {tick:0,upper:8,lower:2,energy:0,pumpInput:0,rotor:0,biomass:1}}
export function step(s,dt=1/30){if(!(dt>0&&dt<=.1))throw Error('invalid step');const flow=Math.min(s.upper,.12*dt),pump=Math.min(s.lower,.08*dt);return {tick:s.tick+1,upper:s.upper-flow+pump,lower:s.lower+flow-pump,energy:s.energy+flow*9810*2*.65,pumpInput:s.pumpInput+pump*9810*2/.7,rotor:s.rotor+flow*30,biomass:s.biomass+dt*.0002*s.lower/(1+s.lower)}}
export function advance(s,n){for(let i=0;i<n;i++)s=step(s);return s}
