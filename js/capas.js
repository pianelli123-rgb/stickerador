// Panel ordenado, capas y animaciones
{
const q=s=>document.querySelector(s), nuevo=(t,o)=>Object.assign(document.createElement(t),o);
const css=nuevo('style');css.textContent=`
@keyframes entrar{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
#side .panel:not([hidden]),#side details[open]>:not(summary),#ajustes:not([hidden]),.capa{animation:entrar .2s ease-out}
#stage canvas{animation:entrar .25s ease-out}
button,#rail label{transition:background-color .15s,border-color .15s,transform .1s}
button:active:not(:disabled){transform:scale(.96)}
#capas{margin-top:8px;border-top:1px solid #8884;padding-top:6px}#capas summary{cursor:pointer;font-weight:600;padding:4px 0}
.capa{display:flex;gap:4px;align-items:center;padding:2px 0}.capa.activa{background:#8883}.capa span{flex:1;cursor:pointer;padding:3px 6px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.append(css);

// una sola sección abierta por vez
const secciones=[...document.querySelectorAll('#side .panel details')];
secciones.forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open) d.parentElement.querySelectorAll(':scope>details').forEach(o=>{if(o!==d)o.open=false});
}));
document.querySelectorAll('#side .panel').forEach(p=>p.querySelectorAll(':scope>details').forEach((d,i)=>d.open=i===0));

// grosor y color solo con lápiz o pincel
const grosor=q('#side input[type=color]')?.closest('.bar');
const ajustar=()=>{const t=q('input[name=tool]:checked')?.closest('label').textContent||'';if(grosor)grosor.style.display=/Lápiz|Pencil|pincel|brush/i.test(t)?'':'none'};
document.addEventListener('change',ajustar);ajustar();

const caja=nuevo('details',{id:'capas',open:true}), titulo=nuevo('summary',{textContent:'Capas'}), lista=nuevo('div',{});
caja.append(titulo,lista);q('#side').append(caja);
let firma='';
const cambio=()=>{draw();record();pintar()};
const boton=(t,titulo,fn)=>nuevo('button',{type:'button',textContent:t,title:titulo,onclick:fn});
function fila(nombre,activa,elegir,botones){
  const f=nuevo('div',{className:'capa'+(activa?' activa':'')});
  f.append(nuevo('span',{textContent:nombre,onclick:elegir}),...botones);lista.append(f);
}
function pintar(){
  const nueva=stickers.length+'|'+boxes.length+'|'+stickers.indexOf(sel);
  firma=nueva;titulo.textContent=`Capas (${stickers.length+boxes.length})`;lista.textContent='';
  // arriba de la lista = arriba en la imagen
  for(let i=stickers.length-1;i>=0;i--){
    const s=stickers[i], mover=d=>{const j=i+d;if(j<0||j>=stickers.length)return;[stickers[i],stickers[j]]=[stickers[j],stickers[i]];cambio()};
    fila(`Sticker ${i+1}`,s===sel,()=>{sel=s;draw();pintar()},[boton('↑','Subir',()=>mover(1)),boton('↓','Bajar',()=>mover(-1)),boton('✕','Borrar',()=>{stickers.splice(i,1);sel=null;cambio()})]);
  }
  boxes.forEach((b,i)=>fila(`Tapado ${i+1} (${b.pts?'pincel':'recuadro'})`,false,null,[boton('✕','Quitar tapado',()=>{boxes.splice(i,1);cambio()})]));
}
setInterval(()=>{if(firma!==stickers.length+'|'+boxes.length+'|'+stickers.indexOf(sel))pintar()},300);
pintar();
}
