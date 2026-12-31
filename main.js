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
  autoUpdater.on('update-downloaded', async (info) => {
    const { response } = await dialog.showMessageBox({
      message: `Hay una versión nueva (${info.version}).`,
      buttons: ['Reiniciar y actualizar', 'Después'], cancelId: 1
    });
    if (response === 0) autoUpdater.quitAndInstall(true, true);
  });
  autoUpdater.checkForUpdates().catch(() => {});
  const win = new BrowserWindow({ width: 1200, height: 850, autoHideMenuBar: true, icon: __dirname + '/build/icon.png', backgroundColor: '#0b141a' });
  win.webContents.session.on('will-download', (e, item) => {
    // los del lote se guardan sin preguntar
    if (item.getFilename().startsWith('lote_'))
      item.setSavePath(path.join(app.getPath('downloads'), 'Stickerador', item.getFilename()));
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://web.whatsapp.com/')) shell.openExternal(url);
    if (url.startsWith('https://desinstalar.local')) desinstalar(win);
    return { action: 'deny' };
  });
  win.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());

async function desinstalar(win) {
  const fs = require('fs'), path = require('path');
  const { app, dialog } = require('electron');
  const dir = path.dirname(app.getPath('exe'));
  const exe = ['Uninstall Stickerador.exe', 'Desinstalar.exe']
    .map(n => path.join(dir, n)).find(p => fs.existsSync(p));
  if (!exe) return dialog.showMessageBox(win, { message: 'No se encontro el desinstalador.' });
  const { response } = await dialog.showMessageBox(win, {
    type: 'warning', buttons: ['Cancelar', 'Desinstalar'], defaultId: 0, cancelId: 0,
    message: 'Se va a borrar la app con sus stickers, plantillas e historial. No se puede deshacer.'
  });
  if (response !== 1) return;
  require('child_process').spawn(exe, [], { detached: true, stdio: 'ignore' }).unref();
  app.quit();
}
