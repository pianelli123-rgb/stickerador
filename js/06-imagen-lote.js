{
const el=(t,o)=>Object.assign(document.createElement(t),o), say=t=>$('msg').textContent=t;
const btn=(t,f,o={})=>el('button',{type:'button',textContent:t,onclick:f,...o});
const row=(...k)=>{const d=el('div',{className:'bar'});d.append(...k);return d};
const sec=id=>$(id).closest('details');
const copyOut=()=>new Promise(ok=>{sel=null;draw();c.toBlob(ok,'image/png')});

// recortar y rotar
let orig=null; window.cropping=false;
function flat(){
  const keep=stickers; stickers=[]; sel=null; draw();
  const o=el('canvas',{width:c.width,height:c.height}); o.getContext('2d').drawImage(c,0,0); stickers=keep; return o;
}
function setBase(cv){
  base=cv; c.width=cv.width; c.height=cv.height; makeSoft(); boxes=[];
  view.x=view.y=0; view.z=1; $('zoom').value=100; cam.x=cam.y=0; show(); hist=[]; at=-1; draw(); record();
}
function rotate(){
  if(!base) return say('Primero cargá un comprobante.');
  const f=flat(), H=f.height, o=el('canvas',{width:H,height:f.width}), g=o.getContext('2d');
  g.translate(H,0); g.rotate(Math.PI/2); g.drawImage(f,0,0);
  stickers=stickers.map(s=>({...s,x:H-(s.y+s.h/2)-s.w/2,y:s.x+s.w/2-s.h/2,r:s.r+Math.PI/2}));
  setBase(o);
}
const down=c.onpointerdown, move=c.onpointermove, up=c.onpointerup;
c.onpointerdown=e=>{if(!cropping) return down(e); c.setPointerCapture(e.pointerId); drag=pos(e)};
c.onpointermove=e=>{if(!cropping) return move(e); if(drag){drag.to=pos(e);draw()}};
c.onpointerup=e=>{
  if(!cropping) return up(e);
  if(!drag) return;
  const p=pos(e), x0=Math.max(0,Math.min(p.x,drag.x)), y0=Math.max(0,Math.min(p.y,drag.y));
  const w=Math.min(c.width,Math.max(p.x,drag.x))-x0, hh=Math.min(c.height,Math.max(p.y,drag.y))-y0;
  drag=null; cropping=false;
  if(w<20||hh<20){draw();return}
  const o=el('canvas',{width:Math.round(w),height:Math.round(hh)});
  o.getContext('2d').drawImage(flat(),x0,y0,w,hh,0,0,o.width,o.height);
  stickers=stickers.map(s=>({...s,x:s.x-x0,y:s.y-y0}));
  setBase(o);
};
const load=$('f').onchange;
$('f').onchange=async e=>{const before=base; cropping=false; await load(e); if(base!==before) orig=base};
sec('zoom').append(row(
  btn('Recortar',()=>{if(!base) return say('Primero cargá un comprobante.'); cropping=true; sel=null; draw(); say('Arrastrá sobre la parte que querés conservar.')}),
  btn('Rotar 90°',rotate),
  btn('Volver al original',()=>{if(orig){stickers=[];setBase(orig)}})));

// copiar
async function copy(){
  if(!base) return say('Primero cargá un comprobante.');
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':await copyOut()})]);window.addHist?.(c);say('Copiado. Pegalo con Ctrl+V.')}
  catch(e){say('No se pudo copiar. Probá de nuevo.')}
}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'&&!e.target.matches('input')){e.preventDefault();copy()}});

// lote
const files=el('input',{type:'file',accept:'image/*,application/pdf',multiple:true}), lab=el('label',{className:'file'});
lab.append('Procesar varios con esta plantilla',files);
files.onchange=async()=>{
  const list=[...files.files]; files.value='';
  if(!list.length) return;
  if(!$('tplList').value) return say('Primero guardá una plantilla.');
  let ok=0;
  for(const [i,f] of list.entries()){
    const before=base;
    await $('f').onchange({target:{files:[f]}});
    if(base===before) continue;
    await window.applyTpl();
    const paso=await window.revisarLote(i+1,list.length,f.name);
    if(paso==='cancelar') break;
    if(paso==='saltear') continue;
    const a=el('a',{href:URL.createObjectURL(await copyOut()),download:'lote_'+Date.now()+'_'+(i+1)+'.png'}); a.click(); window.addHist?.(c); ok++;
  }
  say('Listos '+ok+' de '+list.length+' en Descargas\\Stickerador. Revisá cada uno antes de enviarlo.');
};
sec('tplName').append(row(lab));

// panel por categorías
const side=$('side'), bars=[...side.children];
const saves=bars.find(n=>n.contains($('save')));
saves.append(btn('Copiar',copy,{className:'main'}));
const groups={'Stickers':[sec('pal'),sec('ssize'),sec('random')],'Texto':[sec('txt')],'Imagen':[sec('zoom')],'Plantillas':[sec('tplName')],'Exportar':[]};
const cats=el('div',{id:'cats'}), panels=[];
Object.entries(groups).forEach(([name,kids],i)=>{
  const p=el('div',{className:'panel',hidden:i>0}); p.append(...kids);
  if(name.includes('Exportar')){
    p.append(row(...['save','savejpg','savejpeg'].map($),saves.lastElementChild));
  }
  const b=btn(name,()=>{panels.forEach(q=>q.hidden=q!==p);[...cats.children].forEach(x=>x.ariaPressed=String(x===b))},{ariaPressed:String(i===0)});
  cats.append(b); panels.push(p);
});
side.append(cats,...panels);
}
