// exportar: suma PDF y WEBP, y muestra el historial abajo
{
const el=(t,o)=>Object.assign(document.createElement(t),o), say=t=>$('msg').textContent=t;
const aBlob=(cv,tipo)=>new Promise(ok=>cv.toBlob(ok,tipo,.95));
function lienzo(){
  sel=null; draw();
  const o=el('canvas',{width:c.width,height:c.height}), g=o.getContext('2d');
  g.fillStyle='#fff'; g.fillRect(0,0,o.width,o.height); g.drawImage(c,0,0); return o;
}
// PDF de una pagina con la imagen adentro, sin librerias
async function aPdf(cv){
  const jpg=new Uint8Array(await (await aBlob(cv,'image/jpeg')).arrayBuffer());
  const w=cv.width*.75, h=cv.height*.75, dibujo=`q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  const partes=[], inicios=[]; let largo=0;
  const meter=p=>{const b=typeof p==='string'?new TextEncoder().encode(p):p;partes.push(b);largo+=b.length};
  const objeto=(...p)=>{inicios.push(largo);meter(`${inicios.length} 0 obj\n`);p.forEach(meter);meter('\nendobj\n')};
  meter('%PDF-1.4\n');
  objeto('<</Type/Catalog/Pages 2 0 R>>');
  objeto('<</Type/Pages/Kids[3 0 R]/Count 1>>');
  objeto(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
  objeto(`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`,jpg,'\nendstream');
  objeto(`<</Length ${dibujo.length}>>\nstream\n${dibujo}\nendstream`);
  const tabla=largo;
  meter(`xref\n0 ${inicios.length+1}\n0000000000 65535 f \n`);
  inicios.forEach(i=>meter(String(i).padStart(10,'0')+' 00000 n \n'));
  meter(`trailer\n<</Size ${inicios.length+1}/Root 1 0 R>>\nstartxref\n${tabla}\n%%EOF`);
  return new Blob(partes,{type:'application/pdf'});
}
function boton(ext,crear){
  return el('button',{type:'button',id:'save'+ext,className:'main',textContent:ext.toUpperCase(),disabled:!base,onclick:async()=>{
    if(!base) return;
    const cv=lienzo(); window.addHist?.(cv);
    try{await downloads.save({filename:'comprobante_editado.'+ext,data:await crear(cv)})}
    catch(e){say('No se descargó. Tocá el botón de nuevo.')}
  }});
}
const extras=[boton('pdf',aPdf),boton('webp',cv=>aBlob(cv,'image/webp'))];
$('savejpeg').after(...extras);
new MutationObserver(()=>extras.forEach(b=>b.disabled=!base)).observe(c,{attributes:true});
}
