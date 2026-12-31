// cartel unico, quitar imagen, teclas Supr/Borrar y menu de click derecho
{
const el=(t,o)=>Object.assign(document.createElement(t),o), say=t=>$('msg').textContent=t;

window.cartel=({titulo,texto='',si,no='Cancelar',peligro=false})=>new Promise(resolve=>{
  if($('confirmar')) return resolve(false);
  const d=el('div',{id:'confirmar'}), caja=el('div',{role:'alertdialog',ariaModal:'true'});
  const bNo=el('button',{type:'button',textContent:no||'',hidden:!no}), bSi=el('button',{type:'button',textContent:si,className:peligro?'si peligro':'si'});
  caja.append(el('h2',{textContent:titulo}),el('p',{textContent:texto}),bNo,bSi); d.append(caja);
  const fin=ok=>{removeEventListener('keydown',esc,true);d.remove();resolve(ok)};
  const esc=e=>{if(e.key==='Escape')fin(false)};
  d.onclick=e=>{if(e.target===d||e.target===bNo)fin(false);else if(e.target===bSi)fin(true)};
  addEventListener('keydown',esc,true);
  document.body.append(d); (no?bNo:bSi).focus();
});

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
// el click derecho no tiene que dibujar ni arrastrar
const down=c.onpointerdown;
c.onpointerdown=e=>{if(e.button!==2) down(e)};

Object.assign(EN,{'Quitar imagen':'Remove image','¿Quitar la imagen?':'Remove the image?','Se pierden los stickers y difuminados de esta imagen.':'Stickers and blurs on this image will be lost.','Quitar':'Remove','Cancelar':'Cancel','Imagen quitada.':'Image removed.','Sticker copiado.':'Sticker copied.','Pegar':'Paste','Cortar':'Cut','Poner emoji al azar':'Add random emoji','Elegir plantilla':'Choose template','No hay plantillas guardadas':'No saved templates','No hay ninguna imagen copiada.':'No image in the clipboard.','No se pudo pegar. Probá con Ctrl+V.':'Could not paste. Try Ctrl+V.','¿Desinstalar Stickerador?':'Uninstall Stickerador?','Se borran tus stickers, plantillas e historial. No se puede deshacer.':'Your stickers, templates and history will be deleted. This cannot be undone.','Desinstalar':'Uninstall','Actualizar ahora':'Update now','Después':'Later'});
translate();
}

// exportar: suma PDF y WEBP, y muestra el historial abajo
{
const el=(t,o)=>Object.assign(document.createElement(t),o), say=t=>$('msg').textContent=t;
const aBlob=(cv,tipo)=>new Promise(ok=>cv.toBlob(ok,tipo,.95));
function lienzo(){
  sel=null; draw();
  const o=el('canvas',{width:c.width,height:c.height}), g=o.getContext('2d');
  g.fillStyle='#fff'; g.fillRect(0,0,o.width,o.height); g.drawImage(c,0,0); return o;
}
// PDF de una pagina con la imagen adentro, sin librerias
async function aPdf(cv){
  const jpg=new Uint8Array(await (await aBlob(cv,'image/jpeg')).arrayBuffer());
  const w=cv.width*.75, h=cv.height*.75, dibujo=`q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  const partes=[], inicios=[]; let largo=0;
  const meter=p=>{const b=typeof p==='string'?new TextEncoder().encode(p):p;partes.push(b);largo+=b.length};
  const objeto=(...p)=>{inicios.push(largo);meter(`${inicios.length} 0 obj\n`);p.forEach(meter);meter('\nendobj\n')};
  meter('%PDF-1.4\n');
  objeto('<</Type/Catalog/Pages 2 0 R>>');
  objeto('<</Type/Pages/Kids[3 0 R]/Count 1>>');
  objeto(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
  objeto(`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`,jpg,'\nendstream');
  objeto(`<</Length ${dibujo.length}>>\nstream\n${dibujo}\nendstream`);
  const tabla=largo;
  meter(`xref\n0 ${inicios.length+1}\n0000000000 65535 f \n`);
  inicios.forEach(i=>meter(String(i).padStart(10,'0')+' 00000 n \n'));
  meter(`trailer\n<</Size ${inicios.length+1}/Root 1 0 R>>\nstartxref\n${tabla}\n%%EOF`);
  return new Blob(partes,{type:'application/pdf'});
}
function boton(ext,crear){
  return el('button',{type:'button',id:'save'+ext,className:'main',textContent:ext.toUpperCase(),disabled:!base,onclick:async()=>{
    if(!base) return;
    const cv=lienzo(); window.addHist?.(cv);
    try{await downloads.save({filename:'comprobante_editado.'+ext,data:await crear(cv)})}
    catch(e){say('No se descargó. Tocá el botón de nuevo.')}
  }});
}
const extras=[boton('pdf',aPdf),boton('webp',cv=>aBlob(cv,'image/webp'))];
$('savejpeg').after(...extras);
new MutationObserver(()=>extras.forEach(b=>b.disabled=!base)).observe(c,{attributes:true});

// el historial se ve solo en su pestaña
const historial=$('hist').parentNode;
[...$('cats').children].forEach(b=>{if(!/Historial|History/.test(b.textContent)) b.addEventListener('click',()=>historial.hidden=true)});
}

// ayuda completa: se abre sola la primera vez
{
const PASOS=[
  ['Cargar','Botón «Cargar imagen o PDF», arrastrando el archivo o pegando con Ctrl+V.','Load','“Load image or PDF” button, drag the file or paste with Ctrl+V.'],
  ['Stickers','Subí los tuyos o sumá un emoji. Se mueven, agrandan, giran, duplican y espejan.','Stickers','Upload yours or add an emoji. Move, resize, rotate, duplicate and mirror them.'],
  ['Al azar','Reparte stickers por toda la imagen.','Random','Scatters stickers over the image.'],
  ['Tapar datos','Difuminar con pincel o recuadro. El recuadro se puede mover y ajustar.','Hide data','Blur with a brush or a box. The box can be moved and resized.'],
  ['Lápiz y texto','Dibujá o escribí encima.','Pencil and text','Draw or write on top.'],
  ['Imagen','Zoom, centrar, recortar, rotar y volver al original.','Image','Zoom, center, crop, rotate and restore.'],
  ['Plantillas','Guardá un diseño, aplicalo a otros o procesá varios a la vez.','Templates','Save a layout, apply it to others or batch process.'],
  ['Exportar','PNG, JPG, JPEG, PDF, WEBP o Copiar.','Export','PNG, JPG, JPEG, PDF, WEBP or Copy.'],
  ['Historial','Tus últimas imágenes exportadas.','History','Your latest exported images.'],
  ['Click derecho','Copiar, pegar, cortar, emoji al azar, quitar imagen y elegir plantilla.','Right click','Copy, paste, cut, random emoji, remove image and choose template.'],
  ['Teclado','Supr o Borrar quita lo seleccionado. Ctrl+Z deshace, Ctrl+Y rehace y Ctrl+C copia.','Keyboard','Delete or Backspace removes the selection. Ctrl+Z undo, Ctrl+Y redo, Ctrl+C copy.'],
  ['Ajustes ⚙️','Idioma, colores, ayuda, actualizaciones y desinstalar.','Settings ⚙️','Language, colors, help, updates and uninstall.'],
];
const caja=$('ayuda').firstElementChild, ok=caja.querySelector('button');
const lista=document.createElement('dl');
for(const [t,d,te,de] of PASOS){
  lista.append(Object.assign(document.createElement('dt'),{textContent:t}),Object.assign(document.createElement('dd'),{textContent:d}));
  EN[t]=te; EN[d]=de;
}
caja.querySelectorAll('p').forEach(p=>p.remove()); ok.before(lista);
let visto=false; try{visto=localStorage.getItem('st:ayuda2')==='1'}catch(e){}
$('ayuda').hidden=visto;
ok.addEventListener('click',()=>{try{localStorage.setItem('st:ayuda2','1')}catch(e){}});
translate();
}
