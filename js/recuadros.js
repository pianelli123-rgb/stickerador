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
}
