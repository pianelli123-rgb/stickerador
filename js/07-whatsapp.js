{
const say=t=>$('msg').textContent=t;
const num=Object.assign(document.createElement('input'),{placeholder:'Número (opcional): 549223…',ariaLabel:'Número de WhatsApp',inputMode:'numeric'});
num.style.cssText='font:inherit;padding:7px 12px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);max-width:100%';
try{num.value=localStorage.getItem('st:wa')||''}catch(e){}
num.onchange=()=>{try{localStorage.setItem('st:wa',num.value)}catch(e){}};
const b=Object.assign(document.createElement('button'),{type:'button',className:'main',textContent:'Copiar y abrir WhatsApp'});
b.onclick=async()=>{
  if(!base) return say('Primero cargá un comprobante.');
  sel=null; draw();
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':await new Promise(ok=>c.toBlob(ok,'image/png'))})])}
  catch(e){return say('No se pudo copiar. Probá de nuevo.')}
  const n=num.value.replace(/\D/g,'');
  window.addHist?.(c);
  window.open('https://web.whatsapp.com/'+(n?'send?phone='+n:''));
  say('Imagen copiada. En el chat: Ctrl+V y Enter.');
};
const bar=document.createElement('div'); bar.className='bar'; bar.append(num,b);
$('save').closest('.panel').append(bar);
}
