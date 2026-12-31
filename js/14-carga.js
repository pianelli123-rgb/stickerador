{
// barra de "Cargando" (0.78s) con tipo de archivo y exclamacion al recibir
const stage=document.querySelector('main>#stage');
const capa=Object.assign(document.createElement('div'),{id:'cargando',hidden:true});
capa.setAttribute('role','status');
capa.innerHTML='<section><b>?</b><b>??</b><b>??</b><b>?</b><img src="build/icon.png" alt=""><span>?Cargando?!</span><div><i></i></div></section>';
stage.append(capa);
const etiquetaCarga=capa.querySelector('span');
Object.assign(EN,{
  '?Cargando?!':'Loading?!',
  '?Cargando PDF!':'Loading PDF!',
  '?Cargando imagen!':'Loading image!',
  '?Cargando imagen PNG!':'Loading PNG image!',
  '?Cargando imagen JPG!':'Loading JPG image!',
  '?Cargando imagen JPEG!':'Loading JPEG image!',
  '?Cargando imagen WEBP!':'Loading WEBP image!',
  '?Cargando imagen GIF!':'Loading GIF image!',
  'Sticker eliminado.':'Sticker deleted.',
  'Eliminar':'Delete',
  'Editar texto':'Edit text',
  'Muestrear zona':'Sample area',
  'Aplicar texto':'Apply text'
});
translate();
function tipoArchivoTexto(file){
  const esPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name||'');
  if(esPdf) return '?Cargando PDF!';
  let ext='';
  if(file.type&&file.type.startsWith('image/')){
    ext=file.type.slice(6).replace('+xml','').toUpperCase();
  }else if(file.name&&file.name.includes('.')){
    ext=file.name.split('.').pop().toUpperCase();
  }
  if(['JPG','JPEG','PNG','WEBP','GIF'].includes(ext)) return '?Cargando imagen '+ext+'!';
  return '?Cargando imagen!';
}
const cargar=$('f').onchange;
$('f').onchange=async e=>{
  const file=e.target.files?.[0];
  if(!file) return cargar(e);
  const textoCarga=tipoArchivoTexto(file);
  etiquetaCarga.textContent=textoCarga;
  $('msg').textContent=textoCarga;
  translate();
  capa.hidden=false; c.classList.remove('entra');
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  try{ await Promise.all([cargar(e), new Promise(r=>setTimeout(r,780))]); }
  finally{ capa.hidden=true; c.classList.add('entra'); }
};
}
