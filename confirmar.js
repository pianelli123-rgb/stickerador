// Cartel de confirmación dibujado dentro de la app (ver js/carteles.js)
module.exports = (main) => main.webContents.executeJavaScript(`cartel({
  titulo: '¿Desinstalar Stickerador?',
  texto: 'Se borran tus stickers, plantillas e historial. No se puede deshacer.',
  si: 'Desinstalar', peligro: true })`);
