// Vista previa del lote e iconos de las herramientas
{
const nuevo=(t,o)=>Object.assign(document.createElement(t),o);
window.revisarLote=(n,total,nombre)=>new Promise(fin=>{
  const d=nuevo('dialog',{});d.style.cssText='background:#22272e;color:#eee;border:1px solid #8886;border-radius:6px;width:min(620px,90vw);padding:12px';
  const ver=nuevo('canvas',{});ver.style.cssText='display:block;max-width:100%;max-height:68vh;margin:8px auto';
  const pintar=()=>{const s=sel;sel=null;draw();ver.width=c.width;ver.height=c.height;ver.getContext('2d').drawImage(c,0,0);sel=s};
  let paso='cancelar';
  const boton=(t,fn)=>nuevo('button',{type:'button',textContent:t,onclick:fn});
  const salir=v=>()=>{paso=v;d.close()};
  const barra=nuevo('div',{});barra.style.cssText='display:flex;gap:8px;justify-content:flex-end';
  if(window.ocr&&window.buscarDatos){
    const b=boton('Detectar y tapar',async()=>{
      b.disabled=guardar.disabled=true;b.textContent='Leyendo…';
      try{const halla=buscarDatos(await window.ocr(base.toDataURL?base.toDataURL():ver.toDataURL()));
        if(d.isConnected){boxes.push(...halla.map(h=>h.caja));record();pintar();b.textContent=`Tapados: ${halla.length}`}}
      catch{b.textContent='No se pudo leer'}
      guardar.disabled=false;
    });barra.append(b);
  }
  const guardar=boton('Guardar y seguir',salir('guardar'));
  barra.append(boton('Saltear',salir('saltear')),boton('Cancelar lote',salir('cancelar')),guardar);
  d.append(nuevo('b',{textContent:`Revisá ${n} de ${total}: ${nombre}`}),ver,barra);
  d.onclose=()=>{d.remove();fin(paso)};
  document.body.append(d);pintar();d.showModal();guardar.focus();
});
const ICONOS=['M5 3l14 8-6 2-3 6z','M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3','M4 20l4-1L19 8l-3-3L5 16z','M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z','M4 4h16v16H4zM4 12h16M12 4v16'];
const icono=p=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" style="display:block;margin:0 auto 4px"><path d="${p}"/></svg>`;
document.querySelectorAll('#rail label').forEach((l,i)=>{if(ICONOS[i]){l.insertAdjacentHTML('afterbegin',icono(ICONOS[i]));l.style.flexDirection='column'}});
const detectar=[...document.querySelectorAll('#rail>button')].pop();
if(detectar){
  detectar.style.cssText='background:none;border:0;color:inherit;font:inherit;font-size:11px;padding:10px 2px;cursor:pointer';
  const vestir=()=>{if(!detectar.querySelector('svg'))detectar.insertAdjacentHTML('afterbegin',icono('M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8'))};
  new MutationObserver(vestir).observe(detectar,{childList:true});vestir();
}
}
