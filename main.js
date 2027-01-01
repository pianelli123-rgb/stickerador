const electron = require('electron');
if (!electron.app.requestSingleInstanceLock()) {
  electron.app.exit(0);
}
electron.app.on('second-instance', () => {
  const w = electron.BrowserWindow.getAllWindows()[0];
  if (!w) return;
  if (w.isMinimized()) w.restore();
  w.show();
  w.focus();
});
const { app, BrowserWindow } = require('electron');
const path = require('path');
const { shell } = require('electron');
const { dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
app.whenReady().then(() => {
  autoUpdater.on('update-downloaded', (info) => require('./actualizar')(info.version, info.releaseNotes));
  autoUpdater.autoInstallOnAppQuit = false; // solo actualiza si tocan "Actualizar ahora"
  autoUpdater.checkForUpdates().catch(() => {});
  const win = new BrowserWindow({ width: 1200, height: 850, show: false, webPreferences: { preload: require('path').join(__dirname, 'preload.js') }, minWidth: 900, minHeight: 600, ...require('./escritorio').leer(), icon: __dirname + '/build/icon.png', backgroundColor: '#0b141a' });
  require('./escritorio').armar(win);
  const { ipcMain } = require('electron');
  ipcMain.removeHandler('ocr');
  ipcMain.handle('ocr', (e, png) => require('./ocr').leer(png, require('electron').app.getPath('userData')));
  let abrir;
  win.webContents.session.on('will-download', (e, item) => {
    // al terminar, mostrar el archivo en su carpeta (una sola vez si son varios)
    item.once('done', (ev, estado) => {
      if (estado !== 'completed') return;
      const ruta = item.getSavePath();
      clearTimeout(abrir);
      abrir = setTimeout(() => shell.showItemInFolder(ruta), 800);
    });
    // los del lote se guardan sin preguntar
    if (item.getFilename().startsWith('lote_'))
      item.setSavePath(path.join(app.getPath('downloads'), 'Stickerador', item.getFilename()));
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://desinstalar.local')) desinstalar(win);
    if (url.startsWith('https://buscar.local')) buscar(win);
    if (url.startsWith('https://github.com/pianelli123-rgb/stickerador/releases/download/')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.loadFile('index.html', { query: { v: app.getVersion() } });
});
app.on('window-all-closed', () => app.quit());

async function desinstalar(win) {
  const fs = require('fs'), path = require('path');
  const { app, dialog } = require('electron');
  const dir = path.dirname(app.getPath('exe'));
  const exe = ['Uninstall Stickerador.exe', 'Desinstalar.exe']
    .map(n => path.join(dir, n)).find(p => fs.existsSync(p));
  if (!exe) return win.webContents.executeJavaScript(`cartel({ titulo: 'No se encontró el desinstalador', si: 'Entendido', no: null })`);
  if (!(await require('./confirmar')(win))) return;
  require('child_process').spawn(exe, ['/S'], { detached: true, stdio: 'ignore' }).unref();
  app.quit();
}

async function buscar(win) {
  const decir = t => win.webContents.executeJavaScript(
    `document.getElementById('estado').textContent=${JSON.stringify(t)}`).catch(() => {});
  try {
    const r = await autoUpdater.checkForUpdates();
    decir(r && r.isUpdateAvailable
      ? 'Hay una versión nueva. Se está descargando…' : 'Ya tenés la última versión.');
  } catch (e) {
    decir('No se pudo buscar. Revisá tu conexión.');
  }
}
