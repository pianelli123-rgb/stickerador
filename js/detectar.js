// Detecta datos sensibles y propone taparlos
{
const REGLAS=[['Código',/\b(?:[0-9a-z]{3,}-){3,}[0-9a-z]{3,}\b/gi],['CUIT',/\b\d{2}[- .]?\d{8}[- .]?\d\b/g],['CVU/CBU',/\d{22}/g],['Número',/\b(?=[A-Z0-9]*\d)[A-Z0-9]{10,}\b/g],['Alias',/\b[a-z]{2,}(\.[a-z]{2,}){2}\b/gi]];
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
// el nombre va arriba del banco o billetera, o abajo de estos titulos
const TITULO_NOMBRE=/^\W*(\S{1,2}\s+)?(cuenta (de )?(origen|destino)|origen y destino|env[ií]a|destinatario|remitente|titular|de|para|(transferencia enviada|transferiste|le enviaste|enviaste)( a)?)\W*$/i;
const BANCO=/^(\W*\S{1,2}\s+)?(mercado\s?pa\w{1,2}|naranja\s?x|brubank|ual[aá]|lemon|personal pay|cuenta dni|modo|prex|belo|(banco|bbva|galicia|santander|macro|supervielle|icbc|hsbc)\b[^:\d]{0,30})\W*$/i;
const NO_ES_NOMBRE=/comprobante|transferencia|cuenta|origen|destino|enviaste|recibiste|motivo/i;
// despues de este titulo, el codigo viene en el renglon de abajo
const TITULO_CODIGO=/c[oó]digo de (transacci[oó]n|identificaci[oó]n)/i;
window.buscarDatos=lineas=>{
  const halla=[];
  const filas=renglones(lineas), escrito=f=>f.map(w=>w.t).join(' ');
  for(const [i,palabras] of filas.entries()){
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
    const antes=filas[i-1];
    if(antes&&TITULO_CODIGO.test(escrito(antes))) sumar('Código',0,texto.length);
    const arriba=antes&&BANCO.test(texto.trim())&&palabras[0].y0-antes[0].y1<(antes[0].y1-antes[0].y0)*2.5?antes:null;
    // entre el titulo y el nombre puede colarse un renglon de basura (un icono o un sticker)
    const basura=f=>f&&f.filter(w=>/^[a-záéíóúñü.'-]{3,}$/i.test(w.t)).length===0;
    const titulo=basura(antes)?filas[i-2]:antes;
    const abajo=titulo&&!basura(palabras)&&TITULO_NOMBRE.test(escrito(titulo))?palabras:null;
    for(const fila of [arriba,abajo]) if(fila&&!NO_ES_NOMBRE.test(escrito(fila))){
      // se saltea lo que el lector toma del logo
      const ws=fila.filter(w=>/^[a-záéíóúñü.'-]{2,}$/i.test(w.t)&&!/^(nx|mp)$/i.test(w.t));
      if(ws.length>1){
        const x=Math.min(...ws.map(w=>w.x0))-4,y=Math.min(...ws.map(w=>w.y0))-4;
        if(!halla.some(h=>h.tipo==='Nombre'&&h.caja.y===y)) halla.push({tipo:'Nombre',texto:escrito(ws),caja:{x,y,w:Math.max(...ws.map(w=>w.x1))+4-x,h:Math.max(...ws.map(w=>w.y1))+4-y}});
      }
    }
    // el pie se tapa entero, incluida la fecha de generacion
    if(/opera con cuentas|generad[oa] por|de generaci[oó]n/i.test(texto)) sumar('Pie',0,texto.length);
    // la fecha de generacion va justo abajo y es tan chica que a veces no se lee
    if(/generad[oa] por/i.test(texto)){
      const x=Math.min(...palabras.map(w=>w.x0))-4, y=Math.max(...palabras.map(w=>w.y1)), alto=y-Math.min(...palabras.map(w=>w.y0));
      halla.push({tipo:'Pie',texto:'Fecha de generación',caja:{x,y:y+2,w:Math.max(...palabras.map(w=>w.x1))+4-x,h:alto*3}});
    }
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
