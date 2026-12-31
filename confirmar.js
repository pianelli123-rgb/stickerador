const { BrowserWindow } = require('electron');

module.exports = async (main) => {
  let t = {};
  try {
    t = await main.webContents.executeJavaScript(`(() => {
      const s = getComputedStyle(document.body), o = {};
      for (const k of ['bg','ink','acc']) o[k] = s.getPropertyValue('--' + k).trim();
      return o;
    })()`);
  } catch (e) {}
  const bg = t.bg || '#0b141a', ink = t.ink || '#e9edef', acc = t.acc || '#00a884';
  const w = new BrowserWindow({ width: 380, height: 270, frame: false, resizable: false,
    parent: main, modal: true, backgroundColor: bg });
  const html = `<meta charset="utf-8"><style>
    body{margin:0;height:100vh;box-sizing:border-box;padding:22px;background:${bg};color:${ink};
      font:15px 'Segoe UI',sans-serif;text-align:center;border:1px solid ${acc}}
    h2{margin:6px 0} a{display:block;margin-top:10px;padding:11px;border-radius:999px;
      text-decoration:none;color:${ink}} .no{background:${acc};color:${bg};font-weight:600}
    .si{color:#ff6b6b}
    </style>
    <h2>&iquest;Desinstalar Stickerador?</h2>
    <div>Se borran tus stickers, plantillas e historial. No se puede deshacer.</div>
    <a class="no" href="https://no.local">Cancelar</a>
    <a class="si" href="https://si.local">S&iacute;, desinstalar</a>`;
  return new Promise((resolve) => {
    let ok = false;
    w.webContents.on('will-navigate', (e, url) => {
      e.preventDefault();
      ok = url.startsWith('https://si.local');
      w.close();
    });
    w.on('closed', () => resolve(ok));
    w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  });
};
