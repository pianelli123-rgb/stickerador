// Lectura de texto sin internet. Solo devuelve líneas y palabras con su posición.
const path = require('path');
let motor;
exports.leer = async (png, cache) => {
  const { createWorker } = require('tesseract.js');
  motor ||= createWorker('spa', 1, {
    langPath: path.join(path.dirname(require.resolve('@tesseract.js-data/spa/package.json')), '4.0.0_best_int')
      .replace('app.asar', 'app.asar.unpacked'),
    cachePath: cache,
  });
  try {
    const { data } = await (await motor).recognize(Buffer.from(png.split(',')[1], 'base64'), {}, { blocks: true });
    return (data.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines)
      .map(l => l.words.map(w => ({ t: w.text, ...w.bbox })));
  } catch (e) { motor = null; throw e; }
};
