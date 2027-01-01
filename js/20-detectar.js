// Detecta datos sensibles y propone taparlos
{
const REGLAS=[['CUIT',/\b\d{2}[- .]?\d{8}[- .]?\d\b/g],['CVU/CBU',/\d{22}/g],['Fecha',/\b\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}\b/g],
  ['Hora',/\b\d{1,2}:\d{2}(:\d{2})?\b/g],['Número',/\b(?=[A-Z0-9]*\d)[A-Z0-9]{10,}\b/g],['Alias',/\b[a-z]{2,}(\.[a-z]{2,}){2}\b/gi]];
// lo que viene después de estas etiquetas, al principio del renglón
const ETIQUETA=/^\W{0,3}((?:\S{0,3}\s*)?coelsa(?:\s*id)?|destino|destinatario|titular|banco|entidad receptora|psp(?!\s*:)|nombre( \/ raz[oó]n social)?|raz[oó]n social|(n\S{0,3}\s*)?operaci[oó]n|remitente:)(?![a-záéíóúñ])\s*:?\s*/i;
// junta las palabras por altura: la etiqueta y su valor suelen quedar en columnas separadas
const renglones=lineas=>{
  const filas=[];
  for(const w of lineas.flat().sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1))){
    const f=filas.at(-1), centro=(w.y0+w.y1)/2;
    if(f&&centro<f.abajo&&centro>f.arriba) f.ws.push(w); else filas.push({arriba:w.y0,abajo:w.y1,ws:[w]});
  }
  return filas.map(f=>f.ws.sort((a,b)=>a.x0-b.x0));
};
window.buscarDatos=lineas=>{
  const halla=[];
  for(const palabras of renglones(lineas)){
    let texto='';const tramos=palabras.map(w=>{const a=texto.length;texto+=w.t+' ';return {...w,a,b:a+w.t.length}});
    const sumar=(tipo,a,b)=>{
      const ws=tramos.filter(w=>w.b>a&&w.a<b);if(!ws.length)return;
      const x=Math.min(...ws.map(w=>w.x0))-4,y=Math.min(...ws.map(w=>w.y0))-4;
      const c={x,y,w:Math.max(...ws.map(w=>w.x1))+4-x,h:Math.max(...ws.map(w=>w.y1))+4-y};
      if(!halla.some(h=>h.caja.x<=c.x&&h.caja.y<=c.y&&h.caja.x+h.caja.w>=c.x+c.w&&h.caja.y+h.caja.h>=c.y+c.h))
        halla.push({tipo,texto:ws.map(w=>w.t).join(' '),caja:c});
    };
    const e=ETIQUETA.exec(texto);
    if(e&&texto.slice(e.index+e[0].length).trim()) sumar(e[1].replace(/:$/,''),e.index+e[0].length,texto.length);
    if(/opera con cuentas/i.test(texto)) sumar('Pie',0,texto.length);
    for(const [tipo,re] of REGLAS) for(const m of texto.matchAll(re)) sumar(tipo,m.index,m.index+m[0].length);
  }
  return halla;
};
const nuevo=(t,o)=>Object.assign(document.createElement(t),o);
const boton=nuevo('button',{type:'button',textContent:'Detectar datos'});
const avisar=t=>cartel({titulo:t,si:'Entendido',no:null});
boton.onclick=async()=>{
  if(!base) return avisar('Primero cargá un comprobante.');
  if(!window.ocr) return avisar('La detección solo funciona en la app de Windows.');
  const usado=base;boton.disabled=true;boton.textContent='Leyendo…';
  try{
    const o=nuevo('canvas',{width:base.width,height:base.height});o.getContext('2d').drawImage(base,0,0);
    const halla=buscarDatos(await window.ocr(o.toDataURL()));
    if(usado!==base) return;
    if(!halla.length) return avisar('No encontré datos. Revisá y tapá a mano.');
    const d=nuevo('dialog',{});d.style.cssText='background:#22272e;color:#eee;border:1px solid #8886;border-radius:6px;width:420px;max-height:75vh;font-size:13px';
    d.append(nuevo('b',{textContent:'Datos encontrados'}),nuevo('p',{textContent:'Marcá lo que querés tapar. Puede faltar algo: revisá la imagen.'}));
    const filas=halla.map(h=>{const l=nuevo('label',{}),i=nuevo('input',{type:'checkbox',checked:true});l.style.cssText='display:flex;gap:8px;padding:3px 0';l.append(i,`${h.tipo}: ${h.texto}`);d.append(l);return [i,h]});
    const ok=nuevo('button',{type:'button',textContent:'Tapar marcados'}),no=nuevo('button',{type:'button',textContent:'Cancelar'});
    ok.onclick=()=>{const s=filas.filter(([i])=>i.checked).map(([,h])=>h.caja);if(s.length&&usado===base){boxes.push(...s);draw();record()}d.close()};
    no.onclick=()=>d.close();d.onclose=()=>d.remove();d.append(ok,' ',no);document.body.append(d);d.showModal();
  }catch(e){console.warn(e);avisar('No se pudo leer la imagen.')}
  finally{boton.disabled=false;boton.textContent='Detectar datos'}
};
document.getElementById('rail').append(boton);
}
