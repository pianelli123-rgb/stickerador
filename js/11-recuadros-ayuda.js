{
// recuadros de difuminado que se mueven y se ajustan
let bsel=null, accion=null;
const stage=document.createElement('div'); stage.id='stage'; c.before(stage); stage.append(c);
const marco=document.createElement('div'); marco.id='marco'; marco.hidden=true;
for(const [l,t] of [[0,0],[100,0],[0,100],[100,100]]){const i=document.createElement('i');i.style.left=l+'%';i.style.top=t+'%';marco.append(i)}
const quitar=document.createElement('button'); quitar.type='button'; quitar.textContent='\u2715'; quitar.setAttribute('aria-label','Quitar recuadro'); marco.append(quitar); stage.append(marco);
const enPix=()=>document.querySelector('[name=tool]:checked').value==='pix';
function ubicar(){
  marco.hidden=!(bsel&&boxes.includes(bsel)&&enPix());
  if(marco.hidden) return;
  const k=c.clientWidth/c.width;
  marco.style.left=c.offsetLeft+(view.x+bsel.x*view.z)*k+'px';
  marco.style.top=c.offsetTop+(view.y+bsel.y*view.z)*k+'px';
  marco.style.width=bsel.w*view.z*k+'px'; marco.style.height=bsel.h*view.z*k+'px';
}
const dibujar=draw; draw=()=>{dibujar();ubicar()};
addEventListener('resize',ubicar);
const borrar=()=>{if(!bsel)return;boxes=boxes.filter(b=>b!==bsel);bsel=null;draw();record()};
quitar.onclick=borrar;
addEventListener('keydown',e=>{if((e.key==='Delete'||e.key==='Backspace')&&!marco.hidden&&!/INPUT|TEXTAREA/.test(e.target.tagName))borrar()});
const enBase=e=>{const p=pos(e);return{x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z}};
const down=c.onpointerdown, move=c.onpointermove, up=c.onpointerup;
c.onpointerdown=e=>{
  if(!base||!enPix()||cropping) return down(e);
  const q=enBase(e), r=handle()/view.z;
  if(bsel&&boxes.includes(bsel)){
    for(const [cx,cy] of [[0,0],[1,0],[0,1],[1,1]]){
      if(Math.hypot(q.x-bsel.x-cx*bsel.w,q.y-bsel.y-cy*bsel.h)<=r){
        // la esquina opuesta queda fija
        accion={fx:bsel.x+(1-cx)*bsel.w,fy:bsel.y+(1-cy)*bsel.h}; c.setPointerCapture(e.pointerId); return;
      }
    }
  }
  bsel=[...boxes].reverse().find(b=>!b.pts&&q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h)||null;
  if(bsel){accion={dx:q.x-bsel.x,dy:q.y-bsel.y};c.setPointerCapture(e.pointerId);draw();return}
  draw(); down(e);
};
c.onpointermove=e=>{
  if(!accion) return move(e);
  const q=enBase(e);
  q.x=Math.max(0,Math.min(base.width,q.x)); q.y=Math.max(0,Math.min(base.height,q.y));
  if('fx' in accion){bsel.x=Math.min(q.x,accion.fx);bsel.y=Math.min(q.y,accion.fy);bsel.w=Math.max(8,Math.abs(q.x-accion.fx));bsel.h=Math.max(8,Math.abs(q.y-accion.fy))}
  else{bsel.x=Math.max(0,Math.min(base.width-bsel.w,q.x-accion.dx));bsel.y=Math.max(0,Math.min(base.height-bsel.h,q.y-accion.dy))}
  draw();
};
c.onpointerup=e=>{
  if(accion){accion=null;return}
  const antes=boxes.length; up(e);
  if(enPix()&&boxes.length>antes){bsel=boxes[boxes.length-1];draw()}
};
document.querySelectorAll('[name=tool]').forEach(r=>r.addEventListener('change',ubicar));

// ayuda de tres pasos
Object.assign(EN,{'Cómo se usa':'How it works','1. Cargá el comprobante.':'1. Load the receipt.','2. Tapá los datos con «Difuminar (recuadro)».':'2. Hide the data with “Blur (box)”.','3. Copiá o descargá la imagen.':'3. Copy or download the image.','Entendido':'Got it','Ver ayuda':'Show help'});
const ayuda=document.createElement('div'); ayuda.id='ayuda';
ayuda.innerHTML='<div><b>Cómo se usa</b><p>1. Cargá el comprobante.</p><p>2. Tapá los datos con «Difuminar (recuadro)».</p><p>3. Copiá o descargá la imagen.</p><button type="button">Entendido</button></div>';
document.querySelector('main').append(ayuda);
let visto=false; try{visto=localStorage.getItem('st:ayuda')==='1'}catch(e){}
ayuda.hidden=visto;
ayuda.querySelector('button').onclick=()=>{ayuda.hidden=true;try{localStorage.setItem('st:ayuda','1')}catch(e){}};
const ver=document.createElement('button'); ver.type='button'; ver.textContent='Ver ayuda'; ver.onclick=()=>ayuda.hidden=false;
document.getElementById('ajustes').append(ver);
}
