// Lista de versiones publicadas para instalar la que se quiera
{
const actual=new URLSearchParams(location.search).get('v')||'';
const num=v=>v.split('.').reduce((n,p)=>n*1000+Number(p),0);
const caja=document.createElement('div');caja.hidden=true;
caja.style.cssText='position:fixed;inset:0;z-index:200;background:#000a;display:flex;align-items:center;justify-content:center';
caja.innerHTML=`<div role="dialog" style="background:#22272e;color:#eee;border:1px solid #8886;border-radius:6px;box-shadow:0 16px 40px #000a;width:420px;max-height:75vh;display:flex;flex-direction:column;font-size:13px">
<header style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid #8884"><button type="button" data-x title="Volver (Esc)">← Volver</button><b style="flex:1">Versiones</b><button type="button" data-x title="Cerrar (Esc)">✕</button></header>
<small style="padding:10px 14px 0;opacity:.75">Se descarga el instalador: cerrá Stickerador y abrilo. Antes, exportá tu pack de stickers.</small>
<div data-lista style="overflow:auto;min-height:0;padding:6px 14px 14px"></div></div>`;
const lista=caja.querySelector('[data-lista]');
document.body.append(caja);
const abrir=document.createElement('button');abrir.type='button';abrir.textContent='Versiones';
abrir.onclick=async()=>{
  document.getElementById('ajustes').hidden=true;caja.style.display='';caja.hidden=false;caja.style.display='flex';lista.textContent='Cargando…';
  try{
    const r=await fetch('https://api.github.com/repos/pianelli123-rgb/stickerador/releases?per_page=30');
    if(!r.ok) throw 0;
    lista.textContent='';
    for(const rel of await r.json()){
      const v=rel.tag_name.replace(/^v/,''), exe=rel.assets.find(a=>a.name.endsWith('.exe'));
      // antes de la 1.3.14 la app podía volver a actualizarse sola
      if(rel.draft||!exe||num(v)<num('1.3.14')) continue;
      const fila=document.createElement('div');fila.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #8884';
      fila.append(`v${v} · ${new Date(rel.published_at).toLocaleDateString('es-AR')}`);
      const b=document.createElement('button');b.type='button';b.textContent=v===actual?'Instalada':'Descargar';b.disabled=v===actual;
      b.onclick=()=>window.open(exe.browser_download_url);
      fila.append(b);lista.append(fila);
    }
    if(!lista.children.length) lista.textContent='No hay versiones para mostrar.';
  }catch{lista.textContent='No se pudo cargar la lista. Revisá tu conexión.'}
};
const cerrar=()=>{caja.hidden=true;caja.style.display='none'};
caja.querySelectorAll('[data-x]').forEach(b=>b.onclick=cerrar);cerrar();
caja.onclick=e=>{if(e.target===caja)cerrar()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!caja.hidden){cerrar();document.getElementById('gear').click()}});
document.getElementById('ajustes').append(abrir);
}
