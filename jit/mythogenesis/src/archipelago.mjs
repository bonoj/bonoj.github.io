import {bindMechanisms} from "./mechanisms.mjs";
// M0019 compatibility adapter: preserve canonical manifest and implementation identity.
export const archipelagoRegistry={
 ...bindMechanisms({"supply":{"sourceType":"source","targetType":"archive","sourceStock":"charge","targetStock":"charge","sourceCapacity":"capacity","targetCapacity":"capacity","rate":"rate","relation":"cable","lot":1},"propagation":{"consumerType":"archive","relation":"mirror","quantity":"copies","costStock":"charge","cost":1,"limit":3},"decay":{"offsetPrefix":"A","period":3}},"signal-archipelago-js/1"),
 genesis:{archipelago(config){const seed=config.seed??1;if(!Number.isInteger(seed)||seed<0)throw Error("seed");const entities={},relations={},origins={},add=(id,type,attrs)=>{entities[id]={id,type,attrs};origins["entity:"+id]="genesis";for(const k of Object.keys(attrs))origins["attr:"+id+":"+k]="genesis";},link=(type,a,b)=>{const id=type+":"+a+":"+b;relations[id]={id,type,a,b,value:1,since:0};origins["rel:"+id]="genesis";};add("S0","source",{charge:0,rate:config.rate??(2+seed%4),capacity:12});for(let i=0;i<3+seed%5;i++){add("A"+i,"archive",{charge:0,copies:i===0?3:0,capacity:2+seed%3});link("cable","S0","A"+i);if(i)link("mirror","A"+(i-1),"A"+i);}return {tick:0,entities,relations,origins};}},
 interventions:{rate(w,i){if(!Number.isInteger(i.n)||i.n<0)throw Error("rate");return {...w.manifest.config,rate:i.n};},outage(w,i){return {a:i.a,b:i.b};}}

};
