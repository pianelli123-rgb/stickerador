// Todo lo que hace el mouse (o el dedo) sobre la imagen esta aca
{
let accion=null;          // recuadro que se esta moviendo o agrandando
let pendiente=null, cuadro=0;

const enImagen=p=>({x:(p.x-view.x)/view.z,y:(p.y-view.y)/view.z});
const encima=(p,o)=>p.x>=o.x&&p.x<=o.x+o.w&&p.y>=o.y&&p.y<=o.y+o.h;

function tocarRecuadro(e,p){
  const q=enImagen(p), r=handle()/view.z;
  if(bsel&&boxes.includes(bsel)){
    for(const [cx,cy] of [[0,0],[1,0],[0,1],[1,1]]){
      if(Math.hypot(q.x-bsel.x-cx*bsel.w,q.y-bsel.y-cy*bsel.h)<=r){
        accion={fx:bsel.x+(1-cx)*bsel.w,fy:bsel.y+(1-cy)*bsel.h}; // la esquina opuesta queda fija
        return true;
      }
    }
  }
  bsel=[...boxes].reverse().find(b=>!b.pts&&encima(q,b))||null;
  if(bsel) accion={dx:q.x-bsel.x,dy:q.y-bsel.y};
  draw();
  return !!bsel;
}

function moverRecuadro(p){
  const q=enImagen(p);
  q.x=Math.max(0,Math.min(base.width,q.x)); q.y=Math.max(0,Math.min(base.height,q.y));
  if('fx' in accion){
    bsel.x=Math.min(q.x,accion.fx); bsel.y=Math.min(q.y,accion.fy);
    bsel.w=Math.max(8,Math.abs(q.x-accion.fx)); bsel.h=Math.max(8,Math.abs(q.y-accion.fy));
  }else{
    bsel.x=Math.max(0,Math.min(base.width-bsel.w,q.x-accion.dx));
    bsel.y=Math.max(0,Math.min(base.height-bsel.h,q.y-accion.dy));
  }
  draw();
}

function tocarSticker(p){
  if(fingers.size===2&&sel){pinch={d:spread(),w:sel.w};grab=null;scaling=false;return}
  if(sel&&Math.hypot(p.x-sel.x-sel.w,p.y-sel.y-sel.h)<=handle()*1.5){scaling=true;return}
  sel=[...stickers].reverse().find(s=>encima(p,s))||null;
  if(sel){
    grab={x:p.x-sel.x,y:p.y-sel.y};
    stickers.splice(stickers.indexOf(sel),1); stickers.push(sel);
    $('ssize').value=sel.w/c.width*100;
  }
  draw();
}

function empezarTrazo(q){
  const lapiz=tool()==='draw';
  stroke={pts:[q],w:c.width*$('size').value/100/view.z*(lapiz?.4:1),color:lapiz?$('pcol').value:null};
  boxes.push(stroke); draw();
}

function crearRecuadro(p){
  const x0=Math.max(0,Math.min(p.x,drag.x)), y0=Math.max(0,Math.min(p.y,drag.y));
  const b={x:x0,y:y0,w:Math.min(c.width,Math.max(p.x,drag.x))-x0,h:Math.min(c.height,Math.max(p.y,drag.y))-y0};
  drag=null;
  if(b.w>5&&b.h>5){
    const l=Math.max(0,(b.x-view.x)/view.z), t=Math.max(0,(b.y-view.y)/view.z);
    const nuevo={x:l,y:t,w:Math.min(base.width,(b.x+b.w-view.x)/view.z)-l,h:Math.min(base.height,(b.y+b.h-view.y)/view.z)-t};
    boxes.push(nuevo);
    if(tool()==='pix') bsel=nuevo;
  }
  draw();
}

c.onpointerdown=e=>{
  if(!base||e.button===2) return;
  c.setPointerCapture(e.pointerId);
  const p=pos(e);
  if(cropping){drag=p;return}
  if(tool()==='pix'&&tocarRecuadro(e,p)) return;
  fingers.set(e.pointerId,p);
  const t=tool();
  if(t==='pan') pan={x:e.clientX-cam.x,y:e.clientY-cam.y};
  else if(t==='move') tocarSticker(p);
  else if(t==='blur'||t==='draw') empezarTrazo(enImagen(p));
  else drag={x:p.x,y:p.y};
};

function mover(e){
  const p=pos(e);
  if(cropping){if(drag){drag.to=p;draw()}return}
  if(accion){moverRecuadro(p);return}
  if(fingers.has(e.pointerId)) fingers.set(e.pointerId,p);
  if(pan){cam.x=e.clientX-pan.x;cam.y=e.clientY-pan.y;show()}
  else if(pinch&&fingers.size===2) resize(pinch.w*spread()/pinch.d);
  else if(scaling) resize(2*Math.max(p.x-sel.x-sel.w/2,p.y-sel.y-sel.h/2));
  else if(grab){sel.x=p.x-grab.x;sel.y=p.y-grab.y;draw()}
  else if(stroke){stroke.pts.push(enImagen(p));draw()}
  else if(drag){drag.to=p;draw()}
}

// al mover stickers alcanza con un redibujo por cuadro (el lapiz necesita todos los puntos)
const aplicar=()=>{cancelAnimationFrame(cuadro);cuadro=0;const e=pendiente;pendiente=null;if(e)mover(e)};
c.onpointermove=e=>{
  if(tool()!=='move'||cropping) return mover(e);
  pendiente=e; cuadro||=requestAnimationFrame(aplicar);
};

c.onpointerup=e=>{
  aplicar();
  if(cropping) return terminarRecorte(e);
  if(accion){accion=null;return}
  fingers.delete(e.pointerId);
  stroke=grab=pinch=pan=null; scaling=false;
  if(drag) crearRecuadro(pos(e));
};

c.onpointercancel=e=>{
  aplicar();
  fingers.delete(e.pointerId);
  accion=stroke=drag=grab=pinch=pan=null; scaling=false; draw();
};
}
