// Deteccion agresiva: tapa todo el texto menos logo, titulo, monto, fecha y hora
{
const MES='(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)[a-z]*';
const FECHA=new RegExp(`\\b\\d{1,2}\\s?[\\/-]\\s?(\\d{1,2}|${MES})\\s?[\\/-]\\s?\\d{2,4}\\b|\\b\\d{1,2} de ${MES}( de \\d{4})?`,'i');
const HORA=/\b\d{1,2}:\d{2}(:\d{2})?\b/;
const MONTO=/^\W*(\S{1,2}\s+)?-?\s*\$\s?\d[\d.,%*°º ]*$|^\W*s\s?\d{1,3}(\.\d{3})+\S{0,4}$/i;
const TITULO=/^\W*(\S{1,2}\s+)?(comprobante( de \w+)?|transferencia( (enviada|recibida))?( a)?|enviaste|fecha)\W*$/i;
const MARCA=/personal\s?pay|mercado|^pago$|naranja|gallo\s?pay/i;

// recibe las lineas del lector y devuelve las cajas a tapar
window.buscarTodo=(lineas,alto)=>lineas.flatMap(palabras=>{
  const texto=palabras.map(w=>w.t).join(' ').trim();
  const utiles=palabras.filter(w=>/[a-z0-9áéíóúñ]{2,}|\d/i.test(w.t));
  if(!utiles.length) return [];
  const pie=/generad[oa] por|de generaci[oó]n/i.test(texto);
  if(!pie&&(MONTO.test(texto)||TITULO.test(texto)||FECHA.test(texto)||HORA.test(texto))) return [];
  if(palabras[0].y0<alto*.12&&MARCA.test(texto)&&!/\d{4}/.test(texto)) return [];
  const x=Math.min(...utiles.map(w=>w.x0))-4, y=Math.min(...utiles.map(w=>w.y0))-4;
  const caja={x,y,w:Math.max(...utiles.map(w=>w.x1))+4-x,h:Math.max(...utiles.map(w=>w.y1))+4-y};
  // debajo de "generado por" va la fecha de generacion, que a veces no se lee
  return /generad[oa] por/i.test(texto)?[caja,{...caja,y:caja.y+caja.h,h:caja.h*2}]:[caja];
});

const rail=document.getElementById('rail');
if(rail){
  const boton=document.createElement('button'); boton.type='button';
  boton.style.cssText='background:none;border:0;color:inherit;font:inherit;font-size:11px;padding:10px 2px;cursor:pointer';
  Object.assign(EN,{'Detección agresiva':'Aggressive detection'});
  const vestir=t=>{boton.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" style="display:block;margin:0 auto 4px"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 9h10M7 12h10M7 15h10"/></svg>';boton.append(t)};
  const avisar=t=>cartel({titulo:t,si:'Entendido',no:null});
  vestir('Detección agresiva');
  boton.onclick=async()=>{
    if(!base) return avisar('Primero cargá un comprobante.');
    if(!window.ocr) return avisar('La detección solo funciona en la app de Windows.');
    const usado=base; boton.disabled=true; vestir('Leyendo…');
    try{
      // agrandada, el lector encuentra tambien la letra chica y gris
      const k=base.width<1500?2:1, o=document.createElement('canvas');
      o.width=base.width*k; o.height=base.height*k; o.getContext('2d').drawImage(base,0,0,o.width,o.height);
      const lineas=await window.ocr(o.toDataURL());
      if(usado!==base) return;
      const cajas=buscarTodo(lineas,o.height).map(b=>({x:b.x/k,y:b.y/k,w:b.w/k,h:b.h/k}));
      if(!cajas.length) return avisar('No encontré texto. Revisá y tapá a mano.');
      boxes.push(...cajas); draw(); record();
      $('msg').textContent=`Tapé ${cajas.length} zonas. Revisá la imagen; con Deshacer se quitan.`;
    }catch(e){console.warn(e);avisar('No se pudo leer la imagen.')}
    finally{boton.disabled=false; vestir('Detección agresiva')}
  };
  rail.append(boton);
}
}
