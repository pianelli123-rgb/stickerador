// cartel unico para avisos y confirmaciones
{
const el=(t,o)=>Object.assign(document.createElement(t),o);
window.cartel=({titulo,texto='',si,no='Cancelar',peligro=false})=>new Promise(resolve=>{
  if($('confirmar')) return resolve(false);
  const d=el('div',{id:'confirmar'}), caja=el('div',{role:'alertdialog',ariaModal:'true'});
  const bNo=el('button',{type:'button',textContent:no||'',hidden:!no}), bSi=el('button',{type:'button',textContent:si,className:peligro?'si peligro':'si'});
  caja.append(el('h2',{textContent:titulo}),el('p',{textContent:texto}),bNo,bSi); d.append(caja);
  const fin=ok=>{removeEventListener('keydown',esc,true);d.remove();resolve(ok)};
  const esc=e=>{if(e.key==='Escape')fin(false)};
  d.onclick=e=>{if(e.target===d||e.target===bNo)fin(false);else if(e.target===bSi)fin(true)};
  addEventListener('keydown',esc,true);
  document.body.append(d); (no?bNo:bSi).focus();
});
}
