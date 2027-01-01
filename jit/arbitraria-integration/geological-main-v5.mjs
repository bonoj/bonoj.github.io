import {geologicalProjection} from './temporal-host-v23-water.mjs';
const $=id=>document.getElementById(id),pick=$('dt-case');
let busy=false;
async function present(mode=null){if(busy)return;busy=true;pick.disabled=true;if(mode?.startsWith('water-'))$('tm-status').textContent='Advancing native landscape history…';try{const p=await geologicalProjection(mode);pick.value=p.mode;$('dt-epoch').value=p.epoch.toLocaleString()+' yr';$('tm-status').textContent=(p.hydrology?'Water '+Math.round(p.hydrology.water.storage).toLocaleString()+' m³ · sediment '+Math.round(p.hydrology.grossMovedM3).toLocaleString()+' m³ · ':'')+(p.volcanism.length?'Vent · '+Math.round(p.volcanism[0].depositedM3).toLocaleString()+' m³ deposited · '+Math.round(p.volcanism[0].remainingM3).toLocaleString()+' m³ remaining · ': '')+(p.featureKinds.join(' → ')||'Analytic initial prior')+(p.craters.length?' · '+Math.round(p.craters.at(-1).cutM3).toLocaleString()+' m³ redistributed':'')+' · 504 m · no inhabitants';const u=new URL(location.href);u.searchParams.set('case',p.mode);history.replaceState(null,'',u);return p;}finally{pick.disabled=false;busy=false;}}
pick.onchange=()=>present(pick.value).catch(e=>{$('tm-status').textContent=e.message;throw e});
$('dt-overview').onclick=()=>$('overview').click();
$('dt-projection').onclick=()=>{$('projection').click();$('dt-projection').textContent=$('projection').textContent;};
window.geologicalProjection=present;
await present();
