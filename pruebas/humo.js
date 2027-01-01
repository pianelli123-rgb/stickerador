// Prueba rapida: abre la app oculta, carga una imagen, pone un sticker, difumina y exporta.
// Se corre con: npm.cmd run probar
const { app, BrowserWindow } = require('electron');
const path = require('path'), fs = require('fs'), os = require('os');

// perfil temporal: no toca tus stickers, plantillas ni historial
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'stk-prueba-'));
app.setPath('userData', perfil);

const pagina = `(async () => {
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const pasos = [];
  const revisar = (nombre, ok) => pasos.push([nombre, !!ok]);
  await esperar(1000);
  $('ayuda').hidden = true;

  // imagen de rayas blancas y negras
  const o = document.createElement('canvas'); o.width = 600; o.height = 800;
  const g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 800);
  g.fillStyle = '#000'; for (let i = 0; i < 600; i += 4) g.fillRect(i, 0, 2, 800);
  const blob = await new Promise(r => o.toBlob(r));
  await $('f').onchange({ target: { files: [new File([blob], 'prueba.png', { type: 'image/png' })] } });
  await esperar(1500);
  revisar('Carga la imagen', base && c.width === 600 && c.height === 800);

  const punto = (x, y) => c.getContext('2d').getImageData(x, y, 1, 1).data;
  const rojo = document.createElement('canvas'); rojo.width = rojo.height = 50;
  rojo.getContext('2d').fillStyle = '#f00'; rojo.getContext('2d').fillRect(0, 0, 50, 50);
  stickers = [{ x: 100, y: 100, w: 100, h: 100, r: 0, item: rojo }]; boxes = []; sel = null; draw();
  revisar('Pone un sticker', punto(150, 150)[0] > 200 && punto(150, 150)[1] < 50);

  boxes = [{ x: 300, y: 300, w: 200, h: 100 }]; draw();
  const gris = punto(400, 350)[0];
  revisar('Difumina', gris > 40 && gris < 215);

  let salida = null;
  downloads = { save: async ({ data }) => { salida = data; } };
  $('save').disabled = false; $('save').click(); for (let i = 0; i < 150 && !salida; i++) await esperar(100);
  await esperar(1000);
  revisar('Exporta PNG', salida && salida.type === 'image/png' && salida.size > 1000);
  return pasos;
})()`;

app.whenReady().then(async () => {
  const errores = [];
  const win = new BrowserWindow({ show: false, width: 1200, height: 850, webPreferences: { backgroundThrottling: false } });
  win.webContents.on('console-message', e => { if (e.level === 'error') errores.push(e.message); });
  let fallas = 0;
  const limite = setTimeout(() => { console.log('FALLA: la prueba se colgo'); app.exit(1); }, 30000);
  try {
    await win.loadFile(path.join(__dirname, '..', 'index.html'));
    for (const [nombre, ok] of await win.webContents.executeJavaScript(pagina)) {
      console.log((ok ? 'OK     ' : 'FALLA  ') + nombre);
      if (!ok) fallas++;
    }
    for (const e of errores) { console.log('ERROR  ' + e); fallas++; }
  } catch (e) {
    console.log('FALLA: ' + e.message); fallas++;
  }
  clearTimeout(limite);
  console.log(fallas ? `\nHay ${fallas} falla(s): no publiques.` : '\nTodo bien.');
  app.exit(fallas ? 1 : 0);
});

