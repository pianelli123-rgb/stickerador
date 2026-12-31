const { BrowserWindow } = require('electron');
const { autoUpdater } = require('electron-updater');

module.exports = async (version) => {
  const main = BrowserWindow.getAllWindows()[0];
  let t = {};
  try {
    t = await main.webContents.executeJavaScript(`(() => {
      const s = getComputedStyle(document.body), o = {};
      for (const k of ['bg','ink','acc']) o[k] = s.getPropertyValue('--' + k).trim();
      return o;
    })()`);
  } catch (e) {}
  const bg = t.bg || '#0b141a', ink = t.ink || '#e9edef', acc = t.acc || '#00a884';
  const w = new BrowserWindow({ width: 380, height: 260, frame: false, resizable: false,
    parent: main, modal: true, backgroundColor: bg });
  const html = `<meta charset="utf-8"><style>
    body{margin:0;height:100vh;box-sizing:border-box;padding:24px;background:${bg};color:${ink};
      font:15px 'Segoe UI',sans-serif;text-align:center;border:1px solid ${acc}}
    h2{margin:14px 0 6px} a{display:block;margin-top:10px;padding:11px;border-radius:999px;
      text-decoration:none;color:${ink}} .si{background:${acc};color:${bg};font-weight:600}
    </style>
    <h2>Nueva versi&oacute;n ${version}</h2>
    <div>Ya est&aacute; descargada. Tarda unos segundos.</div>
    <a class="si" href="https://si.local">Actualizar ahora</a>
    <a href="https://no.local">Despu&eacute;s</a>`;
  w.webContents.on('will-navigate', (e, url) => {
    e.preventDefault();
    w.close();
    if (url.startsWith('https://si.local')) autoUpdater.quitAndInstall(true, true);
  });
  w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
};
