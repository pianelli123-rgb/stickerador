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
    return { action: 'deny' };
  });
  win.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());
