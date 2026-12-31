const { BrowserWindow } = require('electron');
const { autoUpdater } = require('electron-updater');

module.exports = async (version, notas) => {
  // las novedades llegan como HTML desde GitHub: se pasan a texto plano
  const novedades = String(typeof notas === 'string' ? notas : '')
    .replace(/<\/(li|p|h\d)>|<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').trim().slice(0, 600);
  const main = BrowserWindow.getAllWindows()[0];
  if (!main) return;
  const datos = {
    titulo: 'Stickerador ' + version,
    texto: 'Ya está descargada. Tarda unos segundos.' + (novedades ? '\n\n' + novedades : ''),
    si: 'Actualizar ahora', no: 'Después',
  };
  const ok = await main.webContents.executeJavaScript(`cartel(${JSON.stringify(datos)})`);
  if (ok) autoUpdater.quitAndInstall(true, true);
};
