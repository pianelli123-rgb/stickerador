// recuadro de difuminado elegido
let bsel=null;
{
// recuadros de difuminado que se mueven y se ajustan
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
window.ubicarMarco=ubicar;
addEventListener('resize',ubicar);
const borrar=()=>{if(!bsel)return;boxes=boxes.filter(b=>b!==bsel);bsel=null;draw();record()};
quitar.onclick=borrar;
window.borrarRecuadro=()=>{if(marco.hidden) return false; borrar(); return true};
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
