(()=>{
const $=s=>document.querySelector(s), el=(t,i)=>Object.assign(document.createElement(t),{id:i});
const css=el('style');css.textContent=`
html,body{height:100%;margin:0;overflow:hidden}
body{font:12px "Segoe UI",system-ui,sans-serif}
main{display:grid!important;position:static!important;width:100vw!important;max-width:none!important;height:100vh!important;margin:0!important;padding:0!important;gap:0!important;box-sizing:border-box;grid-template:"menu menu menu" 30px "rail stage side" minmax(0,1fr) "st st st" 24px/96px minmax(0,1fr) 300px!important}
main>h1,#msg{display:none!important}
#menubar{grid-area:menu;display:flex;border-bottom:1px solid #8884;padding:0 6px}
#menubar details{position:relative}#menubar summary{list-style:none;padding:6px 10px;cursor:pointer}
#menubar details>div{position:absolute;z-index:50;top:30px;left:0;width:190px;display:flex;flex-direction:column;background:#22272e;border:1px solid #8886;box-shadow:0 8px 20px #0008}
#menubar details button{color:#eee;background:none;border:0;text-align:left;padding:7px 12px}#menubar details button:hover{background:#ffffff1c}
#corner{position:fixed!important;top:1px!important;right:6px!important;z-index:40}
#rail{grid-area:rail;display:flex;flex-direction:column;gap:2px;padding:6px 4px;border-right:1px solid #8884;overflow:auto}
#rail label{display:flex;justify-content:center;text-align:center;padding:10px 4px!important;margin:0!important;border-radius:3px!important;font-size:11px}
#rail input{position:absolute;opacity:0}
#rail label:hover{background:#ffffff14}#rail label:has(:checked){background:#8883;box-shadow:inset 2px 0 0 currentColor}
#menubar summary::after,#menubar summary::before{content:none!important}#menubar details,#side .panel>*{margin-top:0;border-top:0}
#side>*,#side .panel{border-radius:3px!important}
main>#stage{grid-area:stage!important;min-height:0!important;height:auto!important;margin:0!important;display:flex;align-items:center;justify-content:center;background:#0006}
#stage canvas{max-height:calc(100vh - 90px)!important;max-width:100%!important;border-radius:0!important}
#side{grid-area:side!important;position:static!important;width:auto!important;max-height:none!important;height:auto!important;overflow:auto!important;border-left:1px solid #8884;padding:6px!important}
#side button,#side label.file,#side input,#side select,#side .panel,#side .bar{border-radius:3px!important;font-size:12px!important}
#side button,#side label.file{padding:5px 9px!important;min-height:0!important}
#status{grid-area:st;display:flex;gap:20px;align-items:center;padding:0 10px;border-top:1px solid #8884;font-size:11px}`;
document.head.append(css);
const main=$('main'), bar=el('div','menubar');
const menus={Archivo:[['Abrir…','#f'],['Subir stickers…','#own'],['Exportar PNG','#save'],['Exportar JPG','#savejpg']],Editar:[['Deshacer','#undo'],['Rehacer','#redo'],['Quitar todos los stickers','#clearAll']],Ver:[['Centrar comprobante','#center'],['Ajustes','#gear']]};
for(const [name,items] of Object.entries(menus)){
  const d=document.createElement('details'),s=document.createElement('summary'),box=document.createElement('div');s.textContent=name;d.name='m';
  for(const [t,sel] of items){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=e=>{e.stopPropagation();d.open=false;$(sel)?.click()};box.append(b)}
  d.append(s,box);bar.append(d);
}
document.addEventListener('click',e=>bar.querySelectorAll('details').forEach(d=>{if(!d.contains(e.target))d.open=false}));
$('#stage #stage, main>#stage').style.overflow='hidden';
$('main>#stage').addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();const z=$('#zoom');z.value=+z.value*(e.deltaY<0?1.1:1/1.1);z.dispatchEvent(new Event('input'))},{passive:false});
if(navigator.userAgent.includes('Electron')){ // el menú lo pone Windows: acá queda una barra de botones
  bar.textContent='';bar.style.cssText='align-items:center;gap:4px';
  for(const [t,sel] of [['Abrir','#f'],['Deshacer','#undo'],['Rehacer','#redo'],['Exportar','#save']]){const b=el('button','');b.type='button';b.textContent=t;b.style.cssText='background:none;border:1px solid transparent;color:inherit;font:inherit;padding:3px 10px';b.onclick=e=>{e.stopPropagation();$(sel).click()};b.onmouseenter=()=>b.style.borderColor='#8886';b.onmouseleave=()=>b.style.borderColor='transparent';bar.append(b)}
}
css.textContent+='body{user-select:none;cursor:default}input,textarea{user-select:text}img{-webkit-user-drag:none}';
addEventListener('keydown',e=>{ // flechas: mover el sticker elegido
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!d||!sel||e.target.matches('input,select,textarea'))return;
  e.preventDefault();const n=e.shiftKey?10:1;sel.x+=d[0]*n;sel.y+=d[1]*n;draw();
});
const rail=el('div','rail');
document.querySelectorAll('input[name=tool]').forEach(i=>rail.append(i.closest('label')));
const st=el('div','status');main.append(bar,rail,st);
const t=$('#edTextBar');if(t){$('#side').append(t);t.innerHTML.includes('Tama?o')&&t.childNodes.forEach(function fix(n){n.nodeType==3?n.data=n.data.replace('Tama?o','Tamaño'):n.childNodes.forEach(fix)})}
setInterval(()=>{const c=$('#stage canvas'),tool=$('input[name=tool]:checked');
  st.textContent=(c&&c.width?`${c.width} × ${c.height} px`:'Sin imagen')+(tool?`   |   Herramienta: ${tool.closest('label').textContent.trim()}`:'')+`   |   Zoom: ${$('#zoom')?.value||100}%`},400);
})();
{ // zona de carga a todo el espacio y una sola fila de menú
  const s=document.createElement('style');
  s.textContent='main>#stage{position:relative;box-sizing:border-box;overflow:hidden!important}main>#stage #empty{position:absolute!important;inset:24px!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;box-sizing:border-box;font-size:18px!important}';
  if(navigator.userAgent.includes('Electron')) s.textContent+='main{grid-template-rows:0 minmax(0,1fr) 24px!important}#menubar{display:none!important}';
  document.head.append(s);
}
{ // botón Opciones bien visible, arriba del panel derecho
  const s=document.createElement('style');
  s.textContent='#corner{position:relative!important;top:auto!important;right:auto!important;margin:0 0 8px}#corner #gear{width:100%;padding:8px!important;font-size:13px!important}#corner #ajustes{position:absolute!important;top:100%!important;right:0!important;left:0!important;width:auto!important;z-index:60}';
  document.head.append(s);
  const g=document.getElementById('gear');g.textContent='⚙ Opciones';
  document.getElementById('side').prepend(document.getElementById('corner'));
}
