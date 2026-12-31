module.exports = (main) => main.webContents.executeJavaScript(`cartel({
  titulo: '¿Desinstalar Stickerador?',
  texto: 'Se borran tus stickers, plantillas e historial. No se puede deshacer.',
  si: 'Desinstalar', no: 'Cancelar', peligro: true })`);
