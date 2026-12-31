{
const M=document.querySelector('main'), mk=id=>Object.assign(document.createElement('div'),{id});
const stage=mk('stage'), side=mk('side'), empty=mk('empty'), cv=$('c');
empty.textContent='Tocá, arrastrá o pegá tu comprobante acá';
empty.tabIndex=0; empty.setAttribute('role','button');
empty.onclick=()=>$('f').click();
empty.onkeydown=e=>{if(e.key==='Enter')$('f').click()};
side.append(...[...M.children].filter(n=>n!==cv&&n.id!=='msg'&&n.id!=='corner'&&n.tagName!=='H1'));
stage.append(empty,cv,$('msg'));
M.append(stage,side);
const sync=()=>{empty.hidden=!!base;cv.hidden=!base};
new MutationObserver(sync).observe(cv,{attributes:true,attributeFilter:['width','height']}); sync();
const open=file=>{if(file&&/^image\/|pdf$/.test(file.type))$('f').onchange({target:{files:[file]}})};
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();open(e.dataTransfer.files[0])});
addEventListener('paste',e=>open(e.clipboardData.files[0]));
addEventListener('keydown',e=>{
  if(e.target.matches('input:not([type=radio]):not([type=range]):not([type=checkbox]),select'))return;
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}
  else if(k==='delete'||k==='backspace'){e.preventDefault();$('del').click()}
});
EN['Tocá, arrastrá o pegá tu comprobante acá']='Tap, drop or paste your receipt here';
translate();
}
