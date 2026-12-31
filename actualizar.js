const { BrowserWindow } = require('electron');
const { autoUpdater } = require('electron-updater');

module.exports = async (version, notas) => {
  // las novedades llegan como HTML desde GitHub: se pasan a texto plano
  const texto = String(typeof notas === 'string' ? notas : '')
    .replace(/<\/(li|p|h\d)>|<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').trim().slice(0, 600);
  const main = BrowserWindow.getAllWindows()[0];
  const datos = { titulo: 'Nueva versión ' + version, texto: 'Ya está descargada. Tarda unos segundos.',
    notas: texto, si: 'Actualizar ahora', no: 'Después' };
  if (await main.webContents.executeJavaScript(`cartel(${JSON.stringify(datos)})`))
    autoUpdater.quitAndInstall(true, true);
};
