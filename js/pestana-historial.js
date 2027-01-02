{
// el historial se ve solo en su pestaña
const historial=$('hist').parentNode;
[...$('cats').children].forEach(b=>{if(!/Historial|History/.test(b.textContent)) b.addEventListener('click',()=>historial.hidden=true)});
}
