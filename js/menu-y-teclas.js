// quitar imagen, teclas Supr/Borrar y menu de click derecho
{
const el=(t,o)=>Object.assign(document.createElement(t),o), say=t=>$('msg').textContent=t;

function quitarImagen(){
  if(!base) return;
  base=null; soft=null; stickers=[]; boxes=[]; sel=null; hist=[]; at=-1; cropping=false;
  c.width=c.height=0; $('f').value=''; draw();
  for(const id of ['random','mix','del','undo','redo',...saveButtons]) $(id).disabled=true;
  quitar.disabled=true;
  say('Imagen quitada.');
}
const preguntarQuitar=async()=>{if(base&&await cartel({titulo:'¿Quitar la imagen?',texto:'Se pierden los stickers y difuminados de esta imagen.',si:'Quitar',peligro:true}))quitarImagen()};
const quitar=el('button',{type:'button',textContent:'Quitar imagen',disabled:true,onclick:preguntarQuitar});
$('f').closest('.bar').append(quitar);
new MutationObserver(()=>quitar.disabled=!base).observe(c,{attributes:true});

// Supr o Borrar: primero lo seleccionado, despues el ultimo trazo y si no hay nada, la imagen
const herramienta=()=>document.querySelector('[name=tool]:checked').value;
addEventListener('keydown',e=>{
  if(e.key!=='Delete'&&e.key!=='Backspace') return;
  if(e.target.matches('input:not([type=radio]):not([type=range]):not([type=checkbox]):not([type=file]),textarea,select')) return;
  if($('confirmar')||!$('ayuda').hidden||!$('acerca').hidden||!base) return;
  e.preventDefault();
  if(sel){$('del').click();record();return}
  if(borrarRecuadro()) return;
  const t=herramienta();
  if(t==='blur'||t==='draw'){
    const i=boxes.findLastIndex(b=>b.pts&&!!b.color===(t==='draw'));
    if(i>=0){boxes.splice(i,1);draw();record();return}
  }
  preguntarQuitar();
});

// menu de click derecho
const AZAR=['😂','😍','😎','🤣','🥳','😜','🤩','😇','🔥','✨','❤️','👍','🎉','💯','⭐','🌈','🐶','🐱','🍕','⚽'];
let porta=null, donde=null, menu=null;
addEventListener('blur',()=>porta=null); // si se copia algo afuera, manda el portapapeles de Windows
const cerrar=()=>{menu?.remove();menu=null};
const debajo=p=>[...stickers].reverse().find(s=>p.x>=s.x&&p.x<=s.x+s.w&&p.y>=s.y&&p.y<=s.y+s.h)||null;
const poner=(item,w=c.width*$('ssize').value/100)=>{
  const p=donde||{x:c.width/2,y:c.height/2};
  sel={x:p.x-w/2,y:p.y-w/2,w,h:w,item,r:0};
  stickers.push(sel); document.querySelector('[value=move]').checked=true; draw(); record();
};
async function copiar(){
  if(sel){porta={...sel};say('Sticker copiado.');return true}
  porta=null;
  try{
    const blob=await new Promise(ok=>{draw();c.toBlob(ok,'image/png')});
    await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
    window.addHist?.(c); say('Copiado. Pegalo con Ctrl+V.'); return true;
  }catch(e){say('No se pudo copiar. Probá de nuevo.');return false}
}
async function cortar(){
  const sticker=sel;
  if(!await copiar()) return;
  if(sticker){stickers=stickers.filter(s=>s!==sticker);sel=null;draw();record()}
  else quitarImagen();
}
async function pegar(){
  if(porta&&base){const {item,w,r,a,flip}=porta;poner(item,w);Object.assign(sel,{r,a,flip});draw();record();return}
  try{
    for(const i of await navigator.clipboard.read()){
      const tipo=i.types.find(t=>t.startsWith('image/'));
      if(!tipo) continue;
      const file=new File([await i.getType(tipo)],'pegado.png',{type:tipo});
      if(!base) return $('f').onchange({target:{files:[file]}});
      return poner(await loadImg(file),c.width*.4);
    }
    say('No hay ninguna imagen copiada.');
  }catch(e){say('No se pudo pegar. Probá con Ctrl+V.')}
}
window.abrirMenuPaleta=(e,item)=>{
  cerrar();
  menu=el('div',{id:'menu'});
  const b=el('button',{type:'button',textContent:'Eliminar',onclick:()=>{cerrar();window.removePaletteItem?.(item)}});
  menu.append(b);
  document.body.append(menu); translate();
  menu.style.left=Math.max(4,Math.min(e.clientX,innerWidth-menu.offsetWidth-4))+'px';
  menu.style.top=Math.max(4,Math.min(e.clientY,innerHeight-menu.offsetHeight-4))+'px';
};
const stage=document.querySelector('main>#stage');
stage.addEventListener('contextmenu',e=>{
  e.preventDefault(); cerrar();
  donde=null;
  if(base&&e.target===c){donde=pos(e);sel=debajo(donde);draw()}
  else if(base) sel=null;
  menu=el('div',{id:'menu'});
  const item=(t,f,off=false)=>menu.append(el('button',{type:'button',textContent:t,disabled:off,onclick:()=>{cerrar();f()}}));
  item('Copiar',copiar,!base);
  item('Pegar',pegar);
  item('Cortar',cortar,!base);
  item('Poner emoji al azar',()=>poner(AZAR[Math.random()*AZAR.length|0]),!base);
  item('Quitar todos los stickers',()=>{stickers=[];sel=null;draw();record()},!stickers.length);
  item('Quitar imagen',preguntarQuitar,!base);
  menu.append(el('small',{textContent:'Elegir plantilla'}));
  const nombres=[...$('tplList').options].map(o=>o.value);
  if(!nombres.length) item('No hay plantillas guardadas',()=>{},true);
  for(const n of nombres) item('📋 '+n,async()=>{$('tplList').value=n;$('tplList').dispatchEvent(new Event('change'));await applyTpl()},!base);
  document.body.append(menu); translate();
  menu.style.left=Math.max(4,Math.min(e.clientX,innerWidth-menu.offsetWidth-4))+'px';
  menu.style.top=Math.max(4,Math.min(e.clientY,innerHeight-menu.offsetHeight-4))+'px';
});
addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target))cerrar()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});
addEventListener('resize',cerrar); addEventListener('blur',cerrar);

Object.assign(EN,{'Quitar todos los stickers':'Remove all stickers','Quitar imagen':'Remove image','¿Quitar la imagen?':'Remove the image?','Se pierden los stickers y difuminados de esta imagen.':'Stickers and blurs on this image will be lost.','Quitar':'Remove','Cancelar':'Cancel','Imagen quitada.':'Image removed.','Sticker copiado.':'Sticker copied.','Pegar':'Paste','Cortar':'Cut','Poner emoji al azar':'Add random emoji','Elegir plantilla':'Choose template','No hay plantillas guardadas':'No saved templates','No hay ninguna imagen copiada.':'No image in the clipboard.','No se pudo pegar. Probá con Ctrl+V.':'Could not paste. Try Ctrl+V.','¿Desinstalar Stickerador?':'Uninstall Stickerador?','Se borran tus stickers, plantillas e historial. No se puede deshacer.':'Your stickers, templates and history will be deleted. This cannot be undone.','Desinstalar':'Uninstall','Actualizar ahora':'Update now','Después':'Later'});
translate();
}

