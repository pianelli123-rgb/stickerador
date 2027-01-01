const fs = require('fs');
const cambiar = (f, de, a) => {
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(a)) return;
  if (!s.includes(de)) throw new Error('No encontré dónde cambiar en ' + f);
  fs.writeFileSync(f, s.replace(de, () => a));
};
cambiar('index.html', '<script src="js/19-capas.js"></script>', '<script src="js/19-capas.js"></script>\n<script src="js/20-detectar.js"></script>');
cambiar('main.js', 'show: false, ', "show: false, webPreferences: { preload: require('path').join(__dirname, 'preload.js') }, ");
cambiar('main.js', "require('./escritorio').armar(win);", "require('./escritorio').armar(win);\n  const { ipcMain } = require('electron');\n  ipcMain.removeHandler('ocr');\n  ipcMain.handle('ocr', (e, png) => require('./ocr').leer(png, require('electron').app.getPath('userData')));");
const p = JSON.parse(fs.readFileSync('package.json', 'utf8'));
p.build.files = [...new Set([...p.build.files, 'preload.js', 'ocr.js'])];
p.build.asarUnpack = ['node_modules/tesseract.js/**', 'node_modules/tesseract.js-core/**', 'node_modules/@tesseract.js-data/**'];
fs.writeFileSync('package.json', JSON.stringify(p, null, 2) + '\n');
console.log('OCR agregado');
cambiar('index.html', '<script src="js/20-detectar.js"></script>', '<script src="js/20-detectar.js"></script>\n<script src="js/21-lote-iconos.js"></script>');
console.log('Lote e iconos agregados');
