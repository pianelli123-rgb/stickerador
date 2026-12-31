// Cartel único para avisos y confirmaciones, con el tema y el idioma de la app
Object.assign(EN,{'¿Desinstalar Stickerador?':'Uninstall Stickerador?','Se borran tus stickers, plantillas e historial. No se puede deshacer.':'Your stickers, templates and history will be deleted. This cannot be undone.','Cancelar':'Cancel','Desinstalar':'Uninstall','Ya está descargada. Tarda unos segundos.':'Already downloaded. It takes a few seconds.','Actualizar ahora':'Update now','Después':'Later'});
RX.push([/^Nueva versión (.+)$/,'New version $1']);
window.cartel=({titulo,texto,notas,si,no,peligro})=>new Promise(resolve=>{
  if(document.getElementById('cartel')) return resolve(false);
  const el=(t,o)=>Object.assign(document.createElement(t),o);
  const d=el('div',{id:'cartel',className:'velo'}), caja=el('div',{}), pie=el('footer',{});
  caja.setAttribute('role','alertdialog'); caja.setAttribute('aria-modal','true'); caja.setAttribute('aria-label',titulo);
  const fin=ok=>{removeEventListener('keydown',esc);d.remove();resolve(ok)};
  const esc=e=>{if(e.key==='Escape')fin(false)};
  const bno=el('button',{type:'button',textContent:no,onclick:()=>fin(false)});
  const bsi=el('button',{type:'button',textContent:si,className:peligro?'peligro':'main',onclick:()=>fin(true)});
  pie.append(bsi,bno);
  caja.append(el('img',{src:'build/icon.png',alt:''}),el('h2',{textContent:titulo}),el('p',{textContent:texto}));
  if(notas){const ul=el('ul',{});ul.append(...notas.split('\n').filter(n=>n.trim()).map(n=>el('li',{textContent:n.trim()})));caja.append(ul)}
  caja.append(pie); d.append(caja); document.querySelector('main').append(d); translate();
  addEventListener('keydown',esc); (peligro?bno:bsi).focus();
});
