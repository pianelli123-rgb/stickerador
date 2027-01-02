// Proyectos .stk y recuperación automática
{
const lienzo=src=>{const o=document.createElement('canvas');o.width=src.width;o.height=src.height;o.getContext('2d').drawImage(src,0,0);return o};
const imagen=url=>new Promise((ok,mal)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=mal;i.src=url});
const avisar=t=>cartel({titulo:t,si:'Entendido',no:null});
// cada imagen se convierte una sola vez: hacerlo en cada guardado trababa el arrastre
const urls=new WeakMap(), url=img=>urls.get(img)||urls.set(img,lienzo(img).toDataURL()).get(img);
let arrastrando=false;
addEventListener('pointerdown',e=>{if(e.target===c)arrastrando=true},true);
for(const ev of ['pointerup','pointercancel','blur']) addEventListener(ev,()=>arrastrando=false,true);
const datos=()=>({app:'stickerador',v:1,base:url(base),boxes,
  stickers:stickers.map(s=>typeof s.item==='string'?{...s}:{...s,item:null,png:url(s.item)})});
async function cargar(p){
  if(!p||p.app!=='stickerador'||!p.base) throw new Error('formato');
  const fondo=lienzo(await imagen(p.base)), cache={};
  const lista=await Promise.all(p.stickers.map(async({png,...s})=>png?{...s,item:await (cache[png]||=imagen(png))}:s));
  setBase(fondo); stickers=lista; boxes=p.boxes; sel=null; hist=[]; at=-1;
  $('random').disabled=false; $('mix').disabled=false; saveButtons.forEach(id=>$(id).disabled=false);
  $('f').value=''; draw(); record();
}
const bd=new Promise((ok,mal)=>{const r=indexedDB.open('stk-recuperacion',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
const tx=async(modo,fn)=>{const db=await bd;return new Promise((ok,mal)=>{const t=db.transaction('p',modo),r=fn(t.objectStore('p'));t.oncomplete=()=>ok(r.result);t.onerror=()=>mal(t.error)})};
window.guardarProyecto=()=>{
  if(!base) return avisar('Primero cargá un comprobante.');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(datos())],{type:'application/json'}));
  a.download=`proyecto_${new Date().toISOString().slice(0,10)}.stk`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
const elegir=Object.assign(document.createElement('input'),{type:'file',accept:'.stk',id:'stk',hidden:true});
elegir.onchange=async()=>{const f=elegir.files[0];elegir.value='';if(!f)return;
  try{await cargar(JSON.parse(await f.text()))}catch{avisar('No se pudo abrir ese proyecto.')}};
document.body.append(elegir);
let ultimo='', listo=false, habia=false;
let cola=Promise.resolve();
const guardar=async()=>{
  if(!listo||arrastrando) return;
  try{
    if(!base){ if(habia){await tx('readwrite',s=>s.delete('ultimo'));habia=false;ultimo=''} return }
    const firma=JSON.stringify([base.width,base.height,boxes,stickers.map(s=>[s.x,s.y,s.w,s.r,s.a,s.flip])]);
    if(firma===ultimo) return;
    await tx('readwrite',s=>s.put(datos(),'ultimo'));ultimo=firma;habia=true;
  }catch(e){console.warn('recuperación',e)}
};
// de a uno, y también lo llama la ventana antes de cerrarse
window.guardarRecuperacion=()=>cola=cola.then(guardar);
let espera;
const pronto=()=>{clearTimeout(espera);espera=setTimeout(window.guardarRecuperacion,500)};
addEventListener('pointerup',pronto,true);addEventListener('keyup',pronto,true);
setInterval(window.guardarRecuperacion,2000);
setTimeout(async()=>{
  try{
    const p=await tx('readonly',s=>s.get('ultimo'));
    if(p&&!base){
      if(await cartel({titulo:'Recuperar trabajo',texto:'Quedó un comprobante sin cerrar. ¿Querés seguir donde estabas?',si:'Recuperar',no:'Descartar'})) await cargar(p);
      else await tx('readwrite',s=>s.delete('ultimo'));
    }
  }catch(e){console.warn('recuperación',e)}
  listo=true;
},600);
}
