{
// barra de "Cargando" y aparición suave al subir una imagen o PDF
const stage=document.querySelector('main>#stage');
const capa=Object.assign(document.createElement('div'),{id:'cargando',hidden:true});
capa.setAttribute('role','status');
capa.innerHTML='<section><p aria-hidden="true"><b>🎉</b><img src="build/icon.png" alt=""><b>✨</b></p><span>Cargando…</span><div><i></i></div></section>';
stage.append(capa);
EN['Cargando…']='Loading…'; translate();
const cargar=$('f').onchange;
$('f').onchange=async e=>{
  if(!e.target.files[0]) return cargar(e);
  capa.hidden=false; c.classList.remove('entra');
  // deja que la barra se dibuje antes de empezar a procesar
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  try{ await Promise.all([cargar(e), new Promise(r=>setTimeout(r,500))]); }
  finally{ capa.hidden=true; c.classList.add('entra'); }
};
}
