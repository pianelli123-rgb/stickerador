// Cartel de confirmación dibujado dentro de la app, con los colores del tema
module.exports = (main) => main.webContents.executeJavaScript(`new Promise(resolve => {
  if (document.getElementById('confirmar')) return resolve(false);
  const d = document.createElement('div');
  d.id = 'confirmar';
  d.innerHTML = '<div role="alertdialog" aria-modal="true" aria-labelledby="ct"><h2 id="ct">¿Desinstalar Stickerador?</h2><p>Se borran tus stickers, plantillas e historial. No se puede deshacer.</p><footer><button type="button" class="no">Cancelar</button><button type="button" class="si">Desinstalar</button></footer></div>';
  const fin = ok => { removeEventListener('keydown', esc); d.remove(); resolve(ok); };
  const esc = e => { if (e.key === 'Escape') fin(false); };
  d.onclick = e => { if (e.target === d || e.target.className === 'no') fin(false); else if (e.target.className === 'si') fin(true); };
  addEventListener('keydown', esc);
  document.body.append(d);
  d.querySelector('.no').focus();
})`);
