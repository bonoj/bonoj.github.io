import {tracks} from './tracks.mjs';
document.querySelector('#status').textContent='Deployment witness · research frontier M001 pending';
for(const t of tracks){const p=document.createElement('p');p.textContent=t.name+' — '+t.status;document.querySelector('#tracks').append(p)}
