// Acerca de: version instalada y busqueda de actualizaciones
{
const version=new URLSearchParams(location.search).get('v')||'';
Object.assign(EN,{'Acerca de':'About','Versión':'Version','Buscar actualizaciones':'Check for updates','Cerrar':'Close','Buscando…':'Checking…','Ya tenés la última versión.':'You have the latest version.','Hay una versión nueva. Se está descargando…':'New version found. Downloading…','No se pudo buscar. Revisá tu conexión.':'Could not check. Verify your connection.'});
const acerca=document.createElement('div'); acerca.id='acerca'; acerca.hidden=true;
acerca.innerHTML='<div><h2>Stickerador</h2><p><span>Versión</span> <b></b></p><p id="estado"></p><button type="button" id="buscar">Buscar actualizaciones</button> <button type="button" id="cerrar">Cerrar</button></div>';
acerca.querySelector('b').textContent=version;
document.querySelector('main').append(acerca);
const abrir=document.createElement('button'); abrir.type='button'; abrir.textContent='Acerca de';
abrir.onclick=()=>{document.getElementById('estado').textContent='';document.getElementById('ajustes').hidden=true;acerca.hidden=false};
document.getElementById('ajustes').append(abrir);
document.getElementById('cerrar').onclick=()=>acerca.hidden=true;
document.getElementById('buscar').onclick=()=>{document.getElementById('estado').textContent='Buscando…';window.open('https://buscar.local')};
}
