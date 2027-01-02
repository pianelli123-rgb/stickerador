{
// ayuda de tres pasos
Object.assign(EN,{'Cómo se usa':'How it works','1. Cargá el comprobante.':'1. Load the receipt.','2. Tapá los datos con «Difuminar (recuadro)».':'2. Hide the data with “Blur (box)”.','3. Copiá o descargá la imagen.':'3. Copy or download the image.','Entendido':'Got it','Ver ayuda':'Show help'});
const ayuda=document.createElement('div'); ayuda.id='ayuda';
ayuda.innerHTML='<div><b>Cómo se usa</b><p>1. Cargá el comprobante.</p><p>2. Tapá los datos con «Difuminar (recuadro)».</p><p>3. Copiá o descargá la imagen.</p><button type="button">Entendido</button></div>';
document.querySelector('main').append(ayuda);
let visto=false; try{visto=localStorage.getItem('st:ayuda')==='1'}catch(e){}
ayuda.hidden=visto;
ayuda.querySelector('button').onclick=()=>{ayuda.hidden=true;try{localStorage.setItem('st:ayuda','1')}catch(e){}};
const ver=document.createElement('button'); ver.type='button'; ver.textContent='Ver ayuda'; ver.onclick=()=>ayuda.hidden=false;
document.getElementById('ajustes').append(ver);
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
