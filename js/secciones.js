{
const main=document.querySelector('main'), bar=id=>$(id).closest('.bar'), el=(t,o)=>Object.assign(document.createElement(t),o);
const row=(...k)=>{const d=el('div',{className:'bar'});d.append(...k);return d};
const load=$('f').parentNode, top=row(load), saves=bar('save'), tools=bar('size'), randoms=bar('random');
const txt=el('input',{id:'txt',placeholder:'Escribí algo'}), tcol=el('input',{type:'color',value:'#ffffff',title:'Color del texto'}), add=el('button',{type:'button',textContent:'Agregar texto'});
const pen=el('label',{}); pen.append(el('input',{type:'radio',name:'tool',value:'draw'}),' Lápiz');
tools.querySelector('[value=blur]').parentNode.before(pen);
tools.append(el('input',{type:'color',id:'pcol',value:'#ff3b30',title:'Color del lápiz'}));
randoms.append($('mix'));
const own=bar('own');
$('c').before(top,saves,tools,$('msg'));
let last=$('c');
for(const [name,kids] of [['Mis stickers',[own,$('pal')]],['Tamaño y efectos',[bar('ssize'),bar('rot')]],['Al azar',[randoms]],['Texto',[row(txt,tcol,add)]],['Comprobante',[bar('zoom')]]]){
  const d=el('details',{open:true}); d.append(el('summary',{textContent:name}),...kids);
  last.after(d); last=d;
  try{d.open=localStorage.getItem('st:sec:'+name)!=='0'}catch(e){}
  d.ontoggle=()=>{try{localStorage.setItem('st:sec:'+name,d.open?'1':'0')}catch(e){}};
}
add.onclick=()=>{
  const v=txt.value.trim(); if(!v) return;
  if(!base){$('msg').textContent='Primero cargá la imagen o PDF.';return}
  const cv=el('canvas',{}), g=cv.getContext('2d'), font='700 120px system-ui,sans-serif';
  g.font=font; cv.width=Math.ceil(g.measureText(v).width)+40; cv.height=170;
  g.font=font; g.textAlign='center'; g.textBaseline='middle'; g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=14; g.fillStyle=tcol.value; g.fillText(v,cv.width/2,85);
  const w=c.width*.6; sel={x:(c.width-w)/2,y:(c.height-w)/2,w,h:w,item:cv,r:0};
  stickers.push(sel); txt.value=''; document.querySelector('[value=move]').checked=true; draw();
};
txt.onkeydown=e=>{if(e.key==='Enter')add.onclick()};
}
