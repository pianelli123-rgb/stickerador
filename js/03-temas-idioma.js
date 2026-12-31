document.querySelector('main').append(document.getElementById('corner'));
// colores: fondo, texto, paneles, acento, bordes
const THEMES={"wa": ["#0b141a", "#e9edef", "#202c33", "#00a884", "#3b4a54", "#0b141a"], "light": ["#efeae2", "#111b21", "#ffffff", "#008069", "#d1d7db", "#ffffff"], "tgl": ["#e7ebf0", "#17212b", "#ffffff", "#2481cc", "#cfd8e0", "#ffffff"], "tgd": ["#0e1621", "#f5f5f5", "#17212b", "#5eb5f7", "#2b3a4a", "#0e1621"], "igl": ["#fafafa", "#262626", "#ffffff", "#d6246e", "#dbdbdb", "#ffffff"], "igd": ["#000000", "#f5f5f5", "#1c1c1c", "#ff4d8d", "#363636", "#000000"], "xl": ["#ffffff", "#0f1419", "#f1f4f5", "#1a8cd8", "#cfd9de", "#ffffff"], "xd": ["#000000", "#e7e9ea", "#16181c", "#1d9bf0", "#2f3336", "#000000"], "fbl": ["#f0f2f5", "#050505", "#ffffff", "#0866ff", "#ced0d4", "#ffffff"], "fbd": ["#18191a", "#e4e6eb", "#242526", "#4599ff", "#3e4042", "#18191a"], "violet": ["#140f24", "#efeaff", "#231b3d", "#a78bfa", "#43366b", "#140f24"], "blue": ["#0a1424", "#e6efff", "#15233d", "#4ea1ff", "#2c4369", "#0a1424"], "pink": ["#1d0d17", "#ffeaf4", "#331a29", "#ff6fae", "#60334c", "#1d0d17"]};
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const theme=document.getElementById('theme'), langBtn=document.getElementById('lang');
function paint(){const t=THEMES[theme.value];['--bg','--ink','--panel','--acc','--line','--on'].forEach((n,i)=>document.documentElement.style.setProperty(n,t[i]));const n=parseInt(t[0].slice(1),16);document.documentElement.style.colorScheme=((n>>16)+((n>>8)&255)+(n&255))>382?'light':'dark';store('st:theme',theme.value)}
theme.value=THEMES[store('st:theme')]?store('st:theme'):'wa'; theme.onchange=paint; paint();
const EN={'Texto':'Text','Lápiz':'Pencil','Difuminar':'Blur','Descargar':'Download','Agregar texto':'Add text','Cargar imagen o PDF':'Load image or PDF','Mis stickers':'My stickers','Tamaño y efectos':'Size and effects','Al azar':'Random','Comprobante':'Receipt','Subir stickers':'Upload stickers','Borrar guardados':'Delete saved','Sumar':'Add','Tamaño del sticker':'Sticker size','Borrar sticker':'Delete sticker','Tirar al azar':'Scatter randomly','Cantidad':'Amount','Girados':'Rotated','Tamaños variados':'Mixed sizes','Girar':'Rotate','Opacidad':'Opacity','Duplicar':'Duplicate','Espejar':'Mirror','Quitar todos':'Remove all','Zoom del comprobante':'Receipt zoom','Centrar':'Center','Re-acomodar automático':'Auto arrange','Deshacer':'Undo','Rehacer':'Redo','Mover stickers':'Move stickers','Mover comprobante':'Move receipt','Difuminar (pincel)':'Blur (brush)','Difuminar (recuadro)':'Blur (box)','Grosor':'Thickness','WhatsApp oscuro':'WhatsApp dark','Claro':'Light','Violeta':'Violet','Azul':'Blue','Rosa':'Pink','Otro emoji':'Another emoji',
'Sin emojis predeterminados. Tocá "Subir stickers" para cargar tus imágenes.':'No default emojis. Tap "Upload stickers" to add your images.','Subí tus stickers y cargá una imagen o PDF para acomodarlos automáticamente.':'Upload your stickers and load an image or PDF to arrange them.','No hay stickers cargados. Usá "Subir stickers" para agregar los tuyos.':'No stickers loaded. Use "Upload stickers" to add yours.','Listo. Revisá que no queden datos visibles y descargalo.':'Done. Check that no data is visible, then download.','Cargando…':'Loading…','Tocá primero un sticker.':'Tap a sticker first.','Primero subí tus stickers.':'Upload your stickers first.','Primero cargá la imagen o PDF.':'Load an image or PDF first.','Se borraron los stickers guardados.':'Saved stickers deleted.','No se descargó. Tocá el botón de nuevo.':'Download failed. Tap the button again.','No se pudo abrir el archivo. Probá con un PNG, JPG o PDF sin contraseña.':'Could not open the file. Try a PNG, JPG or PDF without password.','Alguno de los stickers no es una imagen válida.':'One of the stickers is not a valid image.','No se pudieron guardar en el navegador (revisá modo incógnito o permisos).':'Could not save in the browser (check private mode or permissions).'};
const RX=[[/^Cargados (\d+) .*/,'Loaded $1 saved sticker(s). Upload an image or PDF.'],[/^Guardados (\d+) .*próximas sesiones\.$/,'Saved $1 sticker(s) for next time.'],[/^Guardados (\d+) .*/,'Saved $1 sticker(s). Now load an image or PDF.']];
let lang=store('st:lang')==='en'?'en':'es';
function translate(){
  const walk=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
  for(let n;n=walk.nextNode();){
    if(lang==='es'){if(n._es!==undefined){n.data=n._es;delete n._es}continue}
    const t=n.data.trim(); let out=EN[t];
    if(!out){const r=RX.find(r=>r[0].test(t)); if(r) out=t.replace(r[0],r[1])}
    if(out){n._es=n.data;n.data=n.data.replace(t,()=>out)}
  }
  
  langBtn.value=lang; document.documentElement.lang=lang;
}
langBtn.onchange=()=>{lang=langBtn.value;store('st:lang',lang);translate()};
new MutationObserver(translate).observe(document.querySelector('main'),{childList:true,subtree:true});
translate();
