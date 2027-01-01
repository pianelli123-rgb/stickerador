const $=id=>document.getElementById(id), c=$('c'), x=c.getContext('2d');
const EMOJIS=[];
const SVG_CACHE={};
const DB_NAME='StickeradorDB';
const DB_STORE='stickers';

const view={x:0,y:0,z:1};
let hist=[], at=-1;
let pan=null, sel=null, grab=null, base=null, soft=null, stroke=null, boxes=[], stickers=[], own=[], drag=null, downloads=null, dbReady=false;
const rnd=(a,b)=>a+Math.random()*(b-a);

function openDB(){
  return new Promise((resolve,reject)=>{
    if(!('indexedDB' in window)) return reject(new Error('IndexedDB no disponible'));
    const req=indexedDB.open(DB_NAME,1);
    req.onupgradeneeded=e=>{
      const db=e.target.result;
      if(!db.objectStoreNames.contains(DB_STORE)){
        db.createObjectStore(DB_STORE,{keyPath:'id',autoIncrement:true});
      }
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}

async function saveStickersToDB(dataUrls){
  try{
    const db=await openDB();
    const tx=db.transaction(DB_STORE,'readwrite');
    const store=tx.objectStore(DB_STORE);
    store.clear();
    for(const url of dataUrls){
      store.add({dataUrl:url});
    }
    await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
    db.close();
  }catch(err){
    $('msg').textContent='No se pudieron guardar en el navegador (revisá modo incógnito o permisos).';
  }
}

async function loadStickersFromDB(){
  try{
    const db=await openDB();
    const tx=db.transaction(DB_STORE,'readonly');
    const store=tx.objectStore(DB_STORE);
    const rows=await new Promise((res,rej)=>{
      const r=store.getAll();
      r.onsuccess=()=>res(r.result||[]);
      r.onerror=()=>rej(r.error);
    });
    db.close();
    const loaded=[];
    for(const row of rows){
      if(!row.dataUrl) continue;
      const img=await new Promise((res,rej)=>{
        const i=new Image();
        i.onload=()=>res(i);
        i.onerror=rej;
        i.src=row.dataUrl;
      }).catch(()=>null);
      if(img){
        img._dataUrl=row.dataUrl;
        loaded.push(img);
      }
    }
    own=loaded;
    dbReady=true;
    updateClearBtn();
    palette();
    if(own.length){
      $('msg').textContent=`Cargados ${own.length} sticker(s) guardados. Subí una imagen o PDF.`;
    }
  }catch(err){
    dbReady=true;
    updateClearBtn();
    palette();
  }
}

async function clearStickersDB(){
  try{
    const db=await openDB();
    const tx=db.transaction(DB_STORE,'readwrite');
    tx.objectStore(DB_STORE).clear();
    await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
    db.close();
  }catch(err){}
  own=[];
  stickers=stickers.filter(s=>typeof s.item==='string');
  sel=null;
  updateClearBtn();
  palette();
  if(base) draw();
  $('msg').textContent='Se borraron los stickers guardados.';
}

function updateClearBtn(){
  $('clearOwn').disabled=own.length===0;
}

function fileToDataUrl(file){
  return new Promise((ok,no)=>{
    const fr=new FileReader();
    fr.onload=()=>ok(fr.result);
    fr.onerror=no;
    fr.readAsDataURL(file);
  });
}

function emojiCode(emoji){
  return [...emoji]
    .map(ch=>ch.codePointAt(0).toString(16))
    .filter(cp=>cp!=='fe0f')
    .join('-');
}

function emojiSvgUrl(emoji){
  return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${emojiCode(emoji)}.svg`;
}

function getEmojiImg(emoji){
  if(SVG_CACHE[emoji]) return SVG_CACHE[emoji];
  const img=new Image();
  img.crossOrigin='anonymous';
  img.onload=()=>{ img.ready=true; if(base) draw(); };
  img.onerror=()=>{ img.failed=true; };
  img.src=emojiSvgUrl(emoji);
  SVG_CACHE[emoji]=img;
  return img;
}

function autoLayout(){
  if(!base) return;
  stickers=[];
  sel=null;
  if(!own.length && !EMOJIS.length){
    draw();
    $('msg').textContent='No hay stickers cargados. Usá "Subir stickers" para agregar los tuyos.';
    return;
  }
  const W=c.width, H=c.height;
  const pool=own.length?own:EMOJIS;
  const slots=[
    {x:.11, y:.12, s:.21, r:0},
    {x:.87, y:.12, s:.21, r:0},
    {x:.13, y:.41, s:.21, r:-.04},
    {x:.42, y:.39, s:.21, r:-.08},
    {x:.86, y:.45, s:.22, r:0},
    {x:.19, y:.62, s:.22, r:0},
    {x:.50, y:.64, s:.21, r:0},
    {x:.85, y:.69, s:.22, r:0},
    {x:.14, y:.82, s:.20, r:-.05},
    {x:.42, y:.83, s:.21, r:0},
    {x:.69, y:.82, s:.20, r:-.06},
    {x:.90, y:.86, s:.19, r:0}
  ];

  stickers=slots.map((p,idx)=>{
    const sz=W*p.s;
    const item=pool[idx%pool.length];
    return {
      x:W*p.x - sz/2,
      y:H*p.y - sz/2,
      w:sz,
      h:sz,
      item,
      r:p.r + rnd(-.02,.02)
    };
  });
  draw();
}

function pixelate(b){
  if(b.w<2||b.h<2) return;
  const k=Math.max(8,c.width/50);
  const t=document.createElement('canvas');
  t.width=Math.max(1,Math.round(b.w/k)); t.height=Math.max(1,Math.round(b.h/k));
  const g=t.getContext('2d'); g.imageSmoothingQuality='high';
  g.drawImage(base,b.x,b.y,b.w,b.h,0,0,t.width,t.height);
  x.imageSmoothingEnabled=false; x.drawImage(t,b.x,b.y,b.w,b.h); x.imageSmoothingEnabled=true;
}
function makeSoft(){
  const k=c.width/70, t=document.createElement('canvas');
  t.width=Math.max(1,Math.round(c.width/k)); t.height=Math.max(1,Math.round(c.height/k));
  const g=t.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(base,0,0,t.width,t.height);
  soft=document.createElement('canvas'); soft.width=c.width; soft.height=c.height;
  const s=soft.getContext('2d'); s.imageSmoothingQuality='high'; s.drawImage(t,0,0,c.width,c.height);
}
function blur(b){
  x.save(); x.strokeStyle=b.color||x.createPattern(soft,'no-repeat'); x.lineWidth=b.w; x.lineCap=x.lineJoin='round';
  x.beginPath(); x.moveTo(b.pts[0].x,b.pts[0].y);
  b.pts.forEach(p=>x.lineTo(p.x+.1,p.y)); x.stroke(); x.restore();
}
const handle=()=>18*c.width/(c.getBoundingClientRect().width||c.width);
function resize(w){
  if(!sel) return;
  w=Math.max(c.width*.04,Math.min(c.width*.9,w));
  sel.x+=(sel.w-w)/2; sel.y+=(sel.h-w)/2; sel.w=sel.h=w;
  $('ssize').value=w/c.width*100; draw();
}
function draw(){
  if(!base) return;
  x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
  x.save(); x.translate(view.x,view.y); x.scale(view.z,view.z);
  x.drawImage(base,0,0);
  x.imageSmoothingEnabled=true;
  x.imageSmoothingQuality='high';
  boxes.forEach(b=>b.pts?blur(b):pixelate(b));
  x.restore();
  for(const s of stickers){
    x.save(); x.globalAlpha=s.a??1; x.translate(s.x+s.w/2,s.y+s.h/2); x.rotate(s.r); if(s.flip) x.scale(-1,1);
    if(typeof s.item==='string'){
      const img=getEmojiImg(s.item);
      if(img && img.ready){
        x.drawImage(img,-s.w/2,-s.h/2,s.w,s.h);
      }else{
        x.font=s.w*.82+'px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(s.item,0,0);
      }
    }else{
      const k=s.w/Math.max(s.item.width,s.item.height);
      x.drawImage(s.item,-s.item.width*k/2,-s.item.height*k/2,s.item.width*k,s.item.height*k);
    }
    x.restore();
  }
  if(sel){
    x.save(); x.strokeStyle='#d6246e'; x.lineWidth=c.width/250;
    x.setLineDash([c.width/60,c.width/90]); x.strokeRect(sel.x,sel.y,sel.w,sel.h);
    x.setLineDash([]); x.fillStyle='#00a884'; x.beginPath(); x.arc(sel.x+sel.w,sel.y+sel.h,handle(),0,7); x.fill(); x.restore();
  }
  if(drag&&drag.to){
    x.save(); x.fillStyle='rgba(0,168,132,.25)'; x.strokeStyle='#00a884'; x.lineWidth=c.width/200;
    const a=[drag.x,drag.y,drag.to.x-drag.x,drag.to.y-drag.y]; x.fillRect(...a); x.strokeRect(...a); x.restore();
  }
  $('del').disabled=!sel;
  $('undo').disabled=at<1; $('redo').disabled=at>=hist.length-1;
}
const loadImg=file=>new Promise((ok,no)=>{
  const i=new Image(), u=URL.createObjectURL(file);
  i.onload=()=>{URL.revokeObjectURL(u);ok(i)}; i.onerror=no; i.src=u;
});
async function loadPdf(file){
  const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  const page=await doc.getPage(1), vp=page.getViewport({scale:2});
  const cv=document.createElement('canvas'); cv.width=vp.width; cv.height=vp.height;
  await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
  return cv;
}
$('f').onchange=async e=>{
  const file=e.target.files[0]; if(!file) return;
  $('msg').textContent='Cargando…';
  try{
    boxes=[];
    base=file.type==='application/pdf'?await loadPdf(file):await loadImg(file);
    c.width=base.width; c.height=base.height; makeSoft(); view.x=view.y=0; view.z=1; $('zoom').value=100; cam.x=cam.y=0; show(); $('random').disabled=false;
    $('mix').disabled=false; saveButtons.forEach(id=>$(id).disabled=!downloads);
    hist=[]; at=-1; autoLayout(); record();
    if(own.length || EMOJIS.length){
      $('msg').textContent='Listo. Revisá que no queden datos visibles y descargalo.';
    }
  }catch(err){
    $('msg').textContent='No se pudo abrir el archivo. Probá con un PNG, JPG o PDF sin contraseña.';
  }
};
$('own').onchange=async e=>{
  const files=[...e.target.files];
  if(!files.length) return;
  try{
    const items=await Promise.all(files.map(async file=>{
      const dataUrl=await fileToDataUrl(file);
      const img=await loadImg(file);
      img._dataUrl=dataUrl;
      return img;
    }));
    own.push(...items);
    updateClearBtn();
    palette();
    await saveStickersToDB(own.map(i=>i._dataUrl).filter(Boolean));
    if(base){
      if(!stickers.length) autoLayout();
      else items.forEach(place);
      $('msg').textContent=`Guardados ${own.length} sticker(s) para próximas sesiones.`;
    }else{
      $('msg').textContent=`Guardados ${own.length} sticker(s). Ya podés cargar una imagen o PDF.`;
    }
  }catch(err){
    $('msg').textContent='Alguno de los stickers no es una imagen válida.';
  }
  e.target.value='';
};
$('clearOwn').onclick=clearStickersDB;

const cam={x:0,y:0};
const show=()=>{c.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${$('zoom').value/100})`};
const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};
function place(item){
  if(!base){$('msg').textContent='Primero cargá la imagen o PDF.';return}
  const s=c.width*$('ssize').value/100;
  sel={x:(c.width-s)/2+rnd(-s,s)/2,y:(c.height-s)/2+rnd(-s,s)/2,w:s,h:s,item,r:0};
  stickers.push(sel); document.querySelector('[value=move]').checked=true; draw();
}
function palette(){
  const all=[...EMOJIS,...own];
  if(!all.length){
    const p=document.createElement('span');
    p.className='muted';
    p.textContent='Sin emojis predeterminados. Tocá "Subir stickers" para cargar tus imágenes.';
    $('pal').replaceChildren(p);
    return;
  }
  $('pal').replaceChildren(...all.map(item=>{
    const b=document.createElement('button');
    b.type='button';
    if(typeof item==='string'){
      const i=new Image(); i.src=emojiSvgUrl(item); i.alt=item;
      i.onerror=()=>{b.textContent=item}; b.append(i);
    }else{
      const i=document.createElement('canvas'); i.width=i.height=68; i.style.width='34px';
      const k=68/Math.max(item.width,item.height);
      i.getContext('2d').drawImage(item,0,0,item.width*k,item.height*k); b.append(i);
    }
    b.onclick=()=>place(item);
    b.addEventListener('contextmenu',e=>{
      e.preventDefault(); e.stopPropagation();
      window.abrirMenuPaleta?.(e,item);
    });
    return b;
  }));
}
$('addb').onclick=()=>{
  const v=$('add').value.trim(); if(!v) return;
  const ch=[...new Intl.Segmenter().segment(v)][0].segment;
  getEmojiImg(ch);
  if(!EMOJIS.includes(ch)){EMOJIS.push(ch);palette()}
  $('add').value=''; place(ch);
};
$('ssize').oninput=()=>resize(c.width*$('ssize').value/100);
const step=k=>{if(!sel){$('msg').textContent='Tocá primero un sticker.';return}resize(sel.w*k)};
$('smaller').onclick=()=>step(1/1.15);
$('bigger').onclick=()=>step(1.15);
c.addEventListener('wheel',e=>{if(!sel)return;e.preventDefault();resize(sel.w*(e.deltaY<0?1.08:1/1.08))},{passive:false});
$('del').onclick=()=>{stickers=stickers.filter(s=>s!==sel);sel=null;draw()};
document.querySelectorAll('[name=tool]').forEach(r=>r.onchange=()=>{sel=null;if(base)draw()});

const fingers=new Map();
let scaling=false, pinch=null;
const spread=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
const tool=()=>document.querySelector('[name=tool]:checked').value;
function scatter(){
  if(!base) return;
  const pool=own.length?own:EMOJIS;
  if(!pool.length){$('msg').textContent='Primero subí tus stickers.';return}
  sel=null;
  const n=+$('count').value, cols=Math.ceil(Math.sqrt(n*c.width/c.height)), rows=Math.ceil(n/cols);
  const cells=[...Array(cols*rows).keys()].sort(()=>Math.random()-.5).slice(0,n);
  stickers=cells.map(i=>{
    const w=c.width*$('ssize').value/100*($('vary').checked?rnd(.6,1.25):1);
    const cx=(i%cols+rnd(.2,.8))*c.width/cols, cy=(Math.floor(i/cols)+rnd(.2,.8))*c.height/rows;
    return {x:Math.max(0,Math.min(c.width-w,cx-w/2)),y:Math.max(0,Math.min(c.height-w,cy-w/2)),w,h:w,item:pool[Math.random()*pool.length|0],r:$('tilt').checked?rnd(-.45,.45):0};
  });
  draw();
}
const edit=f=>{if(!sel){$('msg').textContent='Tocá primero un sticker.';return}f(sel);draw()};
$('random').onclick=scatter; $('count').oninput=scatter;
$('rot').oninput=()=>edit(s=>s.r=$('rot').value*Math.PI/180);
$('alpha').oninput=()=>edit(s=>s.a=$('alpha').value/100);
$('flip').onclick=()=>edit(s=>s.flip=!s.flip);
$('dup').onclick=()=>edit(s=>{sel={...s,x:s.x+s.w*.25,y:s.y+s.h*.25};stickers.push(sel)});
$('clearAll').onclick=()=>{stickers=[];sel=null;draw()};
$('zoom').oninput=show;
const center=()=>{cam.x=cam.y=0;$('zoom').value=100;show()};
$('center').onclick=center;
c.onpointerdown=e=>{
  if(!base) return;
  c.setPointerCapture(e.pointerId);
  const p=pos(e); fingers.set(e.pointerId,p);
  const q={x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z};
  if(tool()==='pan'){pan={x:e.clientX-cam.x,y:e.clientY-cam.y};return}
  if(tool()==='move'){
    if(fingers.size===2&&sel){pinch={d:spread(),w:sel.w};grab=null;scaling=false;return}
    if(sel&&Math.hypot(p.x-sel.x-sel.w,p.y-sel.y-sel.h)<=handle()*1.5){scaling=true;return}
    sel=[...stickers].reverse().find(s=>p.x>=s.x&&p.x<=s.x+s.w&&p.y>=s.y&&p.y<=s.y+s.h)||null;
    if(sel){grab={x:p.x-sel.x,y:p.y-sel.y};stickers.splice(stickers.indexOf(sel),1);stickers.push(sel);$('ssize').value=sel.w/c.width*100}
    draw();
  }else if(tool()==='blur'||tool()==='draw'){
    stroke={pts:[q],w:c.width*$('size').value/100/view.z*(tool()==='draw'?.4:1),color:tool()==='draw'?$('pcol').value:null}; boxes.push(stroke); draw();
  }else drag={x:p.x,y:p.y};
};
c.onpointermove=e=>{
  const p=pos(e);
  if(fingers.has(e.pointerId)) fingers.set(e.pointerId,p);
  if(pan){cam.x=e.clientX-pan.x;cam.y=e.clientY-pan.y;show()}
  else if(pinch&&fingers.size===2) resize(pinch.w*spread()/pinch.d);
  else if(scaling) resize(2*Math.max(p.x-sel.x-sel.w/2,p.y-sel.y-sel.h/2));
  else if(grab){sel.x=p.x-grab.x;sel.y=p.y-grab.y;draw()}
  else if(stroke){stroke.pts.push({x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z});draw()}
  else if(drag){drag.to=p;draw()}
};
c.onpointercancel=e=>{fingers.delete(e.pointerId);stroke=drag=grab=pinch=pan=null;scaling=false;draw()};
c.onpointerup=e=>{
  fingers.delete(e.pointerId);
  stroke=grab=pinch=pan=null; scaling=false;
  if(!drag) return;
  const p=pos(e), x0=Math.max(0,Math.min(p.x,drag.x)), y0=Math.max(0,Math.min(p.y,drag.y));
  const b={x:x0,y:y0,w:Math.min(c.width,Math.max(p.x,drag.x))-x0,h:Math.min(c.height,Math.max(p.y,drag.y))-y0};
  drag=null;
  if(b.w>5&&b.h>5){
    const l=Math.max(0,(b.x-view.x)/view.z), t=Math.max(0,(b.y-view.y)/view.z);
    boxes.push({x:l,y:t,w:Math.min(base.width,(b.x+b.w-view.x)/view.z)-l,h:Math.min(base.height,(b.y+b.h-view.y)/view.z)-t});
  }
  draw();
};
$('mix').onclick=autoLayout;
const snap=()=>({s:stickers.map(o=>({...o})),b:boxes.map(o=>({...o,pts:o.pts&&[...o.pts]})),v:{...view}});
const sign=h=>JSON.stringify(h,(k,v)=>k==='item'&&typeof v!=='string'?own.indexOf(v):v);
function record(){
  if(!base) return;
  const h=snap();
  if(at>=0&&sign(h)===sign(hist[at])) return;
  hist=[...hist.slice(0,at+1),h].slice(-60); at=hist.length-1; draw();
}
function go(d){
  if(!hist[at+d]) return;
  at+=d;
  const h=hist[at];
  stickers=h.s.map(o=>({...o})); boxes=h.b.map(o=>({...o,pts:o.pts&&[...o.pts]})); Object.assign(view,h.v);
  $('zoom').value=view.z*100; sel=null; draw();
}
$('undo').onclick=()=>go(-1);
$('redo').onclick=()=>go(1);
for(const ev of ['pointerup','click','change','keyup']) document.addEventListener(ev,e=>{if(!['undo','redo','f'].includes(e.target.id)) setTimeout(record)});
const saveButtons=['save','savejpg','savejpeg'];
function exportAs(ext){
  sel=null; draw();
  const out=document.createElement('canvas'); out.width=c.width; out.height=c.height;
  const g=out.getContext('2d');
  if(ext!=='png'){g.fillStyle='#fff';g.fillRect(0,0,out.width,out.height)}
  g.drawImage(c,0,0);
  window.addHist?.(out);
  out.toBlob(async b=>{
    try{await downloads.save({filename:'comprobante_editado.'+ext,data:b})}
    catch(err){$('msg').textContent='No se descargó. Tocá el botón de nuevo.'}
  },ext==='png'?'image/png':'image/jpeg',.95);
}
$('save').onclick=()=>exportAs('png');
$('savejpg').onclick=()=>exportAs('jpg');
$('savejpeg').onclick=()=>exportAs('jpeg');

// Detector / muestreador de estilo para editar fechas, horas o nombres sobre el lienzo
{
  const panel=document.createElement('div');
  panel.id='edTextBar';
  panel.style.cssText='display:none;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;padding:8px;border-radius:10px;background:var(--panel);border:1px solid var(--line)';
  panel.innerHTML=`
    <button type="button" id="btnMuestrearTexto">Muestrear zona</button>
    <input type="text" id="inpTextoReemplazo" placeholder="Nueva fecha, hora o nombre" style="flex:1;min-width:150px;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink)">
    <label style="font-size:.8rem;display:flex;align-items:center;gap:4px">Tamaño
      <input type="number" id="inpTamTexto" min="8" max="200" value="22" style="width:62px;padding:5px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink)">
    </label>
    <label style="font-size:.8rem;display:flex;align-items:center;gap:4px">Fuente
      <select id="selFuenteTexto" style="padding:5px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink)">
        <option value="sans">Sans</option>
        <option value="mono">Mono</option>
        <option value="serif">Serif</option>
      </select>
    </label>
    <label style="font-size:.8rem;display:flex;align-items:center;gap:4px">Negrita
      <input type="checkbox" id="chkBoldTexto" checked>
    </label>
    <input type="color" id="colFondoTexto" title="Color de fondo" value="#ffffff">
    <input type="color" id="colInkTexto" title="Color del texto" value="#111b21">
    <button type="button" class="main" id="btnAplicarTexto">Aplicar texto</button>
  `;

  const ancla=document.querySelector('#side')||document.querySelector('main');
  if(ancla) ancla.prepend(panel);

  let modoMuestreo=false, inicioMuestra=null, cajaMuestra=null;
  const rgbHex=([r,g,b])=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');

  function muestrearRectangulo(rx,ry,rw,rh){
    if(!base||rw<2||rh<2) return;
    const x0=Math.max(0,Math.floor(rx));
    const y0=Math.max(0,Math.floor(ry));
    const w=Math.min(base.width-x0,Math.ceil(rw));
    const h=Math.min(base.height-y0,Math.ceil(rh));
    if(w<2||h<2) return;
    const tmp=document.createElement('canvas');
    tmp.width=w; tmp.height=h;
    const g=tmp.getContext('2d');
    g.drawImage(base,x0,y0,w,h,0,0,w,h);
    const data=g.getImageData(0,0,w,h).data;

    // Fondo aproximado desde el borde superior/izquierdo
    let fr=0,fg=0,fb=0,fn=0;
    for(let px=0;px<w;px++){
      const i=(0*w+px)*4; fr+=data[i]; fg+=data[i+1]; fb+=data[i+2]; fn++;
      const j=((h-1)*w+px)*4; fr+=data[j]; fg+=data[j+1]; fb+=data[j+2]; fn++;
    }
    const bgRgb=[fr/fn,fg/fn,fb/fn];
    $('colFondoTexto').value=rgbHex(bgRgb);

    // Tinta mas contrastada respecto al fondo
    let bestDist=-1, inkRgb=[20,24,28];
    for(let i=0;i<data.length;i+=4){
      const r=data[i], gC=data[i+1], bC=data[i+2];
      const dist=Math.hypot(r-bgRgb[0],gC-bgRgb[1],bC-bgRgb[2]);
      if(dist>bestDist){bestDist=dist; inkRgb=[r,gC,bC];}
    }
    $('colInkTexto').value=rgbHex(inkRgb);

    // Estimar tamano de fuente segun alto de la zona
    const tamEstimado=Math.max(10,Math.min(180,Math.round(h*0.78)));
    $('inpTamTexto').value=tamEstimado;

    cajaMuestra={x:x0,y:y0,w,h,bg:$('colFondoTexto').value,ink:$('colInkTexto').value,size:tamEstimado};
    $('msg').textContent='Zona muestreada ('+w+'x'+h+'px). Escribi el nuevo texto y toca Aplicar texto.';
  }

  $('btnMuestrearTexto').onclick=()=>{
    if(!base){$('msg').textContent='Primero carga una imagen o PDF.';return}
    modoMuestreo=!modoMuestreo;
    $('btnMuestrearTexto').style.outline=modoMuestreo?'2px solid var(--acc)':'';
    $('msg').textContent=modoMuestreo
      ?'Arrastra sobre la fecha, hora o nombre que queres reemplazar.'
      :'Muestreo desactivado.';
  };

  c.addEventListener('pointerdown',e=>{
    if(!modoMuestreo||!base||e.button!==0) return;
    e.stopImmediatePropagation();
    const p=pos(e);
    inicioMuestra={x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z};
    cajaMuestra=null;
  },true);

  c.addEventListener('pointermove',e=>{
    if(!modoMuestreo||!inicioMuestra) return;
    const p=pos(e);
    const cur={x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z};
    const x0=Math.min(inicioMuestra.x,cur.x), y0=Math.min(inicioMuestra.y,cur.y);
    const w=Math.abs(cur.x-inicioMuestra.x), h=Math.abs(cur.y-inicioMuestra.y);
    draw();
    x.save(); x.translate(view.x,view.y); x.scale(view.z,view.z);
    x.strokeStyle='#00a884'; x.lineWidth=2/view.z; x.setLineDash([6/view.z,4/view.z]);
    x.strokeRect(x0,y0,w,h); x.restore();
  },true);

  c.addEventListener('pointerup',e=>{
    if(!modoMuestreo||!inicioMuestra) return;
    e.stopImmediatePropagation();
    const p=pos(e);
    const cur={x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z};
    const x0=Math.min(inicioMuestra.x,cur.x), y0=Math.min(inicioMuestra.y,cur.y);
    const w=Math.abs(cur.x-inicioMuestra.x), h=Math.abs(cur.y-inicioMuestra.y);
    inicioMuestra=null; modoMuestreo=false;
    $('btnMuestrearTexto').style.outline='';
    muestrearRectangulo(x0,y0,w,h);
    draw();
  },true);

  $('btnAplicarTexto').onclick=()=>{
    if(!base){$('msg').textContent='Primero carga una imagen o PDF.';return}
    const texto=$('inpTextoReemplazo').value;
    if(!texto.trim()){$('msg').textContent='Escribi el texto nuevo (por ejemplo fecha, hora o nombre).';return}
    const tam=Math.max(8,Math.min(240,Number($('inpTamTexto').value)||22));
    const peso=$('chkBoldTexto').checked?'700 ':'400 ';
    const fSel=$('selFuenteTexto').value;
    const familia=fSel==='mono'?'"Cascadia Mono",Consolas,monospace':fSel==='serif'?'Georgia,"Times New Roman",serif':'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    const fontStr=peso+tam+'px '+familia;

    const patch=document.createElement('canvas');
    const med=document.createElement('canvas').getContext('2d');
    med.font=fontStr;
    const metrics=med.measureText(texto);
    const padX=Math.max(6,Math.round(tam*0.35));
    const padY=Math.max(4,Math.round(tam*0.25));
    const w=cajaMuestra?Math.max(cajaMuestra.w,Math.ceil(metrics.width+padX*2)):Math.ceil(metrics.width+padX*2);
    const h=cajaMuestra?Math.max(cajaMuestra.h,Math.ceil(tam+padY*2)):Math.ceil(tam+padY*2);

    patch.width=w; patch.height=h;
    const pg=patch.getContext('2d');
    pg.fillStyle=cajaMuestra?cajaMuestra.bg:$('colFondoTexto').value;
    pg.fillRect(0,0,w,h);
    pg.fillStyle=cajaMuestra?cajaMuestra.ink:$('colInkTexto').value;
    pg.font=fontStr;
    pg.textBaseline='middle';
    pg.fillText(texto,padX,h/2);

    const posX=cajaMuestra?cajaMuestra.x:(c.width-w)/2;
    const posY=cajaMuestra?cajaMuestra.y:(c.height-h)/2;
    const img=new Image();
    img.onload=()=>{
      own.push(img);
      sel={x:posX,y:posY,w,h,item:img,r:0};
      stickers.push(sel);
      document.querySelector('[value=move]').checked=true;
      cajaMuestra=null;
      draw();
      record();
      $('msg').textContent='Texto aplicado. Podes moverlo o ajustarlo con el mouse.';
    };
    img.src=patch.toDataURL('image/png');
  };

  new MutationObserver(()=>{
    panel.style.display=base?'flex':'none';
  }).observe(c,{attributes:true});
}

(async()=>{
  downloads=window.claude?await window.claude.use('downloads'):null;
  if(!window.claude)downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click()}};
  saveButtons.forEach(id=>$(id).disabled=!(base&&downloads));
  await loadStickersFromDB();
})();

window.removePaletteItem=async item=>{
  let changed=false;
  if(typeof item==='string'){
    const idx=EMOJIS.indexOf(item);
    if(idx>=0){EMOJIS.splice(idx,1);changed=true}
  }else{
    const idx=own.indexOf(item);
    if(idx>=0){
      own.splice(idx,1);
      await saveStickersToDB(own.map(i=>i._dataUrl).filter(Boolean));
      updateClearBtn();
      changed=true;
    }
  }
  if(!changed) return;
  if(sel&&sel.item===item) sel=null;
  stickers=stickers.filter(s=>s.item!==item);
  palette();
  if(base){draw();record()}
  $('msg').textContent='Sticker eliminado.';
};
