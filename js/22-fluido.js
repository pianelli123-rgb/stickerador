// arrastre fluido: un solo redibujo por cuadro y los difuminados se calculan una vez
{
const mover=c.onpointermove, soltar=c.onpointerup, cancelar=c.onpointercancel;
let ultimo=null, cuadro=0;
const aplicar=()=>{cancelAnimationFrame(cuadro);cuadro=0;const e=ultimo;ultimo=null;if(e)mover(e)};
c.onpointermove=e=>{
  // el lapiz y el pincel necesitan todos los puntos del trazo
  if(document.querySelector('[name=tool]:checked').value!=='move') return mover(e);
  ultimo=e; cuadro||=requestAnimationFrame(aplicar);
};
c.onpointerup=e=>{aplicar();soltar(e)};
c.onpointercancel=e=>{aplicar();cancelar(e)};

const cache=new WeakMap();
pixelate=b=>{
  if(b.w<2||b.h<2) return;
  const clave=[b.x,b.y,b.w,b.h,c.width].join();
  let m=cache.get(b);
  if(!m||m.clave!==clave||m.base!==base){
    const k=Math.max(8,c.width/50), t=document.createElement('canvas');
    t.width=Math.max(1,Math.round(b.w/k)); t.height=Math.max(1,Math.round(b.h/k));
    const g=t.getContext('2d'); g.imageSmoothingQuality='high';
    g.drawImage(base,b.x,b.y,b.w,b.h,0,0,t.width,t.height);
    cache.set(b,m={clave,base,t});
  }
  x.imageSmoothingEnabled=false; x.drawImage(m.t,b.x,b.y,b.w,b.h); x.imageSmoothingEnabled=true;
};
}
