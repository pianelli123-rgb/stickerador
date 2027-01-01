// Comportamiento de programa de escritorio: menú de Windows, atajos y recordar la ventana
const { app, Menu } = require('electron');
const fs = require('fs'), path = require('path');
const archivo = () => path.join(app.getPath('userData'), 'ventana.json');
let guardado = null;

exports.leer = () => {
  try { guardado = JSON.parse(fs.readFileSync(archivo(), 'utf8')); } catch { guardado = null; }
  const { screen } = require('electron');
  const b = guardado && guardado.bounds;
  // si el monitor donde estaba ya no existe, no usar la posición vieja
  const visible = b && screen.getAllDisplays().some(({ workArea: a }) =>
    b.x < a.x + a.width - 50 && b.x + b.width > a.x + 50 && b.y >= a.y - 10 && b.y < a.y + a.height - 50);
  return visible ? b : {};
};

exports.armar = win => {
  win.once('ready-to-show', () => { if (guardado && guardado.max) win.maximize(); win.show(); });
  let guardado_ok = false;
  win.on('close', e => {
    if (!guardado_ok) { // guardar el trabajo antes de cerrar, con 3 s de tope
      e.preventDefault();
      const tope = new Promise(ok => setTimeout(ok, 3000));
      Promise.race([win.webContents.executeJavaScript('window.guardarRecuperacion&&guardarRecuperacion()'), tope])
        .catch(() => {}).finally(() => { guardado_ok = true; if (!win.isDestroyed()) win.close(); });
      return;
    }
    try { fs.writeFileSync(archivo(), JSON.stringify({ bounds: win.getNormalBounds(), max: win.isMaximized() })); } catch {}
  });
  const clic = sel => () => win.webContents.executeJavaScript(`document.querySelector('${sel}')?.click()`, true);
  const item = (label, sel, accelerator, registrar = true) =>
    ({ label, accelerator, registerAccelerator: registrar, click: clic(sel) });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Archivo', submenu: [
      item('Abrir…', '#f', 'Ctrl+O'), item('Subir stickers…', '#own'), { type: 'separator' },
      item('Abrir proyecto…', '#stk', 'Ctrl+Shift+O'),
      { label: 'Guardar proyecto', accelerator: 'Ctrl+S', click: () => win.webContents.executeJavaScript('guardarProyecto()', true) },
      { type: 'separator' },
      item('Exportar PNG', '#save', 'Ctrl+E'), item('Exportar JPG', '#savejpg', 'Ctrl+Shift+E'),
      { type: 'separator' }, { label: 'Salir', role: 'quit' }] },
    // Ctrl+Z y Ctrl+Y ya los maneja el editor: acá solo se muestran
    { label: 'Editar', submenu: [
      item('Deshacer', '#undo', 'Ctrl+Z', false), item('Rehacer', '#redo', 'Ctrl+Y', false),
      item('Quitar todos los stickers', '#clearAll')] },
    { label: 'Ver', submenu: [
      item('Centrar comprobante', '#center', 'Ctrl+0'), item('Ajustes', '#gear', 'Ctrl+,'),
      { role: 'togglefullscreen', label: 'Pantalla completa' }] },
  ]));
};
