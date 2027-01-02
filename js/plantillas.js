{
const el=(t,o)=>Object.assign(document.createElement(t),o);
const name=el('input',{id:'tplName',placeholder:'Nombre de la plantilla'}), list=el('select',{id:'tplList',ariaLabel:'Plantillas'});
const bSave=el('button',{type:'button',textContent:'Guardar plantilla'}), bUse=el('button',{type:'button',textContent:'Aplicar',className:'main'}), bDel=el('button',{type:'button',textContent:'Borrar plantilla'});
const auto=el('input',{type:'checkbox'}), autoL=el('label',{}); autoL.append(auto,' Aplicar sola al cargar');
const row=(...k)=>{const d=el('div',{className:'bar'});d.append(...k);return d};
const box=el('details',{open:true}); box.append(el('summary',{textContent:'Plantillas'}),row(list,bUse,bDel),row(name,bSave),row(autoL));
$('side').querySelector('details').before(box);
for(const n of [name,list]) n.style.cssText='font:inherit;padding:7px 12px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);max-width:100%';
const say=t=>$('msg').textContent=t;
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('StickeradorTpl',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'name'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const run=async(mode,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('t',mode), r=f(t.objectStore('t'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})};
let all=[];
async function refresh(pick){
  try{all=await run('readonly',s=>s.getAll())}catch(e){all=[]}
  list.replaceChildren(...all.map(t=>el('option',{value:t.name,textContent:t.name})));
  if(pick) list.value=pick;
  bUse.disabled=bDel.disabled=!all.length;
}
const scale=(b,kx,ky)=>b.pts?{...b,w:b.w*kx,pts:b.pts.map(p=>({x:p.x*kx,y:p.y*ky}))}:{x:b.x*kx,y:b.y*ky,w:b.w*kx,h:b.h*ky};
bSave.onclick=async()=>{
  if(!base) return say('Primero cargá un comprobante y armalo a tu gusto.');
  const n=name.value.trim()||'Plantilla '+(all.length+1), W=c.width, H=c.height;
  const s=stickers.map(o=>({...o,x:o.x/W,y:o.y/H,w:o.w/W,h:o.h/W,item:typeof o.item==='string'?o.item:o.item._dataUrl||o.item.toDataURL()}));
  try{await run('readwrite',st=>st.put({name:n,s,b:boxes.map(b=>scale(b,1/W,1/H))}));await refresh(n);name.value='';say('Plantilla guardada.')}
  catch(e){say('No se pudo guardar la plantilla en este navegador.')}
};
async function apply(){
  const t=all.find(t=>t.name===list.value);
  if(!t) return;
  if(!base) return say('Primero cargá un comprobante.');
  const W=c.width, H=c.height;
  const s=await Promise.all(t.s.map(async o=>{
    let item=o.item;
    if(item.startsWith('data:')){
      item=own.find(i=>i._dataUrl===o.item);
      if(!item){item=new Image();item.src=o.item;await item.decode();item._dataUrl=o.item}
    }
    return {...o,item,x:o.x*W,y:o.y*H,w:o.w*W,h:o.h*W};
  }));
  stickers=s; boxes=t.b.map(b=>scale(b,W,H)); sel=null; draw(); record();
  say('Plantilla aplicada. Revisá que los datos queden tapados.');
}
bUse.onclick=apply; window.applyTpl=apply;
bDel.onclick=async()=>{try{await run('readwrite',s=>s.delete(list.value));await refresh();say('Plantilla borrada.')}catch(e){say('No se pudo borrar.')}};
try{auto.checked=localStorage.getItem('st:auto')==='1'}catch(e){}
auto.onchange=()=>{try{localStorage.setItem('st:auto',auto.checked?'1':'0')}catch(e){}};
list.onchange=()=>{try{localStorage.setItem('st:tpl',list.value)}catch(e){}};
const load=$('f').onchange;
$('f').onchange=async e=>{const before=base;await load(e);if(auto.checked&&base!==before)await apply()};
Object.assign(EN,{'Plantillas':'Templates','Guardar plantilla':'Save template','Aplicar':'Apply','Borrar plantilla':'Delete template','Aplicar sola al cargar':'Apply on load','Plantilla guardada.':'Template saved.','Plantilla borrada.':'Template deleted.'});
const bExp=el('button',{type:'button',textContent:'Exportar pack'}), imp=el('input',{type:'file',accept:'.json,application/json'}), impL=el('label',{className:'file'});
impL.append('Importar pack',imp); box.append(row(bExp,impL));
bExp.onclick=async()=>{
  if(!own.length&&!all.length) return say('Todavía no hay stickers ni plantillas para compartir.');
  const data=new Blob([JSON.stringify({stickers:own.map(i=>i._dataUrl).filter(Boolean),templates:all})],{type:'application/json'});
  try{await downloads.save({filename:'pack_stickerador.json',data});say('Pack descargado. Mandaselo a tus compañeros.')}
  catch(e){say('No se pudo descargar el pack.')}
};
imp.onchange=async()=>{
  const file=imp.files[0]; if(!file) return;
  try{
    const p=JSON.parse(await file.text());
    for(const url of p.stickers){
      if(!url.startsWith('data:image/')||own.some(i=>i._dataUrl===url)) continue;
      const img=new Image(); img.src=url; await img.decode(); img._dataUrl=url; own.push(img);
    }
    updateClearBtn(); palette(); await saveStickersToDB(own.map(i=>i._dataUrl).filter(Boolean));
    for(const t of p.templates) await run('readwrite',s=>s.put(t));
    await refresh(); say('Pack importado.');
  }catch(e){say('Ese archivo no es un pack válido.')}
  imp.value='';
};
Object.assign(EN,{'Exportar pack':'Export pack','Importar pack':'Import pack','Pack importado.':'Pack imported.'});
let last=null; try{last=localStorage.getItem('st:tpl')}catch(e){}
refresh().then(()=>{if(all.some(t=>t.name===last))list.value=last});
}
