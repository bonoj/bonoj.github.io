// Catch errors from the entire module graph, including worker startup.
const body=document.body,status=document.getElementById('tm-status'),canvas=document.getElementById('world'),retry=document.getElementById('present-retry');
function showError(message){body.dataset.presentBoot='failed';body.dataset.presentBootError=String(message);status.textContent='World could not start: '+message;status.style.whiteSpace='normal';retry.hidden=false;document.getElementById('present-play').disabled=true;document.getElementById('present-step').disabled=true;}
retry.onclick=()=>{const u=new URL(location.href);u.searchParams.set('retry',Date.now());location.replace(u);};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();showError('graphics context lost; reload to retry');});
body.dataset.presentBoot='Loading world modules';
try{await import('./present-main-v3.mjs');}catch(e){showError(e.message||String(e));console.error('Present world boot:',e);}
