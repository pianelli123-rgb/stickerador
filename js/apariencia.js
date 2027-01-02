// Dos aspectos: "Editor" (el de siempre) y "Suave". Se cambian con un boton.
{
const css=document.createElement('style');
css.textContent=`
body.suave main{grid-template:"menu menu" 30px "stage side" minmax(0,1fr) "rail side" auto "st st" 24px/minmax(0,1fr) 320px!important}
body.suave #rail{justify-self:center;flex-direction:row;gap:6px;margin:8px 12px 10px;padding:6px 10px;border:1px solid var(--line);border-radius:999px;background:var(--panel);box-shadow:0 8px 24px #0005;max-width:calc(100% - 24px);overflow-x:auto}
body.suave #rail label,body.suave #rail>button{flex:none;min-width:76px;border-radius:999px!important;padding:7px 12px!important;box-shadow:none}
body.suave #rail label:has(:checked){background:var(--acc);color:var(--on);box-shadow:none}
body.suave main>#stage{margin:10px 10px 0!important;border-radius:22px;background:var(--panel)}
body.suave #stage canvas{max-height:calc(100vh - 180px)!important;border-radius:12px!important}
body.suave #side{border:0;margin:10px 10px 10px 0;padding:12px!important;border-radius:22px;background:var(--panel)}
body.suave #side button,body.suave #side label.file,body.suave #side input,body.suave #side select,body.suave #side .bar{border-radius:999px!important}
body.suave #side .panel,body.suave #side>*:not(.bar):not(button){border-radius:16px!important}
body.suave #status{border-top:0;justify-content:center}
#aspecto{width:100%;margin:0 0 8px;flex:none}
`;
if(navigator.userAgent.includes('Electron')) css.textContent+='body.suave main{grid-template-rows:0 minmax(0,1fr) auto 24px!important}';
document.head.append(css);

const boton=Object.assign(document.createElement('button'),{type:'button',id:'aspecto'});
const poner=suave=>{
  document.body.classList.toggle('suave',suave);
  boton.textContent=suave?'Aspecto: Suave':'Aspecto: Editor';
  boton.title='Cambiar aspecto';
};
boton.onclick=()=>{
  const suave=!document.body.classList.contains('suave');
  poner(suave); try{localStorage.setItem('st:aspecto',suave?'suave':'editor')}catch(e){}
  translate();
};
Object.assign(EN,{'Aspecto: Suave':'Look: Soft','Aspecto: Editor':'Look: Editor','Cambiar aspecto':'Change look'});
let guardado=''; try{guardado=localStorage.getItem('st:aspecto')}catch(e){}
poner(guardado==='suave');
document.getElementById('corner')?.after(boton);
translate();
}
