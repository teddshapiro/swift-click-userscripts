import {validateSnapshot,MAX_BYTES} from './core.mjs';
const status=document.getElementById('organizer-sync-status'),file=document.getElementById('snapshot-file'),button=document.getElementById('import');
button.addEventListener('click',async()=>{
  const selected=file.files[0];if(!selected||selected.size>MAX_BYTES){status.textContent='Choose a valid Organizer JSON file within the size limit.';return;}
  button.disabled=true;
  try{
    const data=JSON.parse(await selected.text());
    if(!validateSnapshot(data)){status.textContent='Invalid snapshot. Previous data unchanged.';return;}
    if(!confirm('Replace this private Site snapshot with this newer exported Organizer snapshot?'))return;
    const r=await fetch('/api/organizer/snapshot',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',body:JSON.stringify(data)});
    const body=await r.json();
    status.textContent=r.status===200&&body.ok===true?'Synced': 'Import not confirmed. Previous valid snapshot retained on rejected writes.';
  }catch{status.textContent='Import not confirmed. Check sign-in or connection and retry.';}finally{button.disabled=false;}
});
