// Shared overlay behavior. Host retains authority over all simulation and control actions.
export function installWorldFirstHud(root=document){
 const toggle=root.querySelector('[data-hud-toggle]'),menu=root.querySelector('[data-hud-menu]'),receipt=root.querySelector('[data-hud-receipt]'),scene=root.querySelector('#scene');
 if(!toggle||!menu||!scene) return null;
 function setOpen(open,{focus=false}={}){
  menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(open){if(receipt)receipt.hidden=true;menu.scrollTop=0;if(focus)menu.querySelector('[data-hud-close]')?.focus({preventScroll:true});}
  else if(focus)toggle.focus({preventScroll:true});
 }
 toggle.addEventListener('click',e=>setOpen(menu.hidden,{focus:e.detail===0}));
 menu.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(btn&&!btn.disabled&&!btn.hasAttribute('data-hud-stay'))setOpen(false,{focus:e.detail===0});
 });
 menu.addEventListener('change',e=>{if(e.target.matches('select'))setOpen(false);});
 scene.addEventListener('pointerdown',()=>{if(!menu.hidden)setOpen(false);if(receipt&&!receipt.hidden)receipt.hidden=true;});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!menu.hidden){setOpen(false,{focus:true});e.preventDefault();}else if(receipt&&!receipt.hidden){receipt.hidden=true;toggle.focus({preventScroll:true});e.preventDefault();}}});
 return {setOpen};
}
if(document.body.classList.contains('world-first-hud'))installWorldFirstHud();
