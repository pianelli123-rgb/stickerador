{
const el=(t,o)=>Object.assign(document.createElement(t),o), say=t=>$('msg').textContent=t;
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('StickeradorHist',1);r.onupgradeneeded=()=>r.result.createObjectStore('h',{keyPath:'t'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const run=async(mode,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('h',mode), r=f(t.objectStore('h'));t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onerror=()=>{d.close();no(t.error)}})};
const grid=el('div',{id:'hist'}), panel=el('div',{className:'panel',hidden:true});
let urls=[];
async function show(){
  const all=(await run('readonly',s=>s.getAll())).reverse();
  urls.forEach(URL.revokeObjectURL); urls=[];
  grid.replaceChildren(...all.map(x=>{
    const src=URL.createObjectURL(x.blob); urls.push(src);
    const f=el('figure'), img=el('img',{src,alt:'Comprobante editado'});
    const copy=el('button',{type:'button',textContent:'Copiar',onclick:async()=>{
      try{await navigator.clipboard.write([new ClipboardItem({'image/png':x.blob})]);say('Copiado. Pegalo con Ctrl+V.')}catch(e){say('No se pudo copiar.')}}});
    const del=el('button',{type:'button',textContent:'Borrar',onclick:async()=>{await run('readwrite',s=>s.delete(x.t));show()}});
    f.append(img,el('div',{textContent:new Date(x.t).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'})}),copy,del);
    return f;
  }));
}
window.addHist=cv=>cv.toBlob(async blob=>{
  try{
    await run('readwrite',s=>s.put({t:Date.now(),blob}));
    const keys=await run('readonly',s=>s.getAllKeys());
    for(const k of keys.slice(0,-30)) await run('readwrite',s=>s.delete(k));
    show();
  }catch(e){}
},'image/png');
panel.append(grid,el('button',{type:'button',textContent:'Borrar historial',onclick:async()=>{await run('readwrite',s=>s.clear());show()}}));
const tab=el('button',{type:'button',textContent:'🕘 Historial',ariaPressed:'false'});
tab.onclick=()=>{document.querySelectorAll('.panel').forEach(p=>p.hidden=p!==panel);[...$('cats').children].forEach(b=>b.ariaPressed=String(b===tab));show()};
$('cats').append(tab); $('side').append(panel);
}
