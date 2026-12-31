// Sube la version, compila y publica el Release: npm.cmd run publicar
const { execSync, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const readline = require('readline');
const run = c => execSync(c, { stdio: 'inherit' });

function preguntar() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lineas = [];
  console.log('Que cambio en esta version? Una novedad por linea. Enter vacio para terminar.');
  return new Promise(ok => {
    rl.setPrompt('- '); rl.prompt();
    rl.on('line', l => {
      if (l.trim()) { lineas.push('- ' + l.trim()); rl.prompt(); }
      else if (lineas.length) rl.close();
      else rl.prompt();
    });
    rl.on('close', () => ok(lineas.join('\n')));
  });
}

(async () => {
  try { execSync('gh auth status', { stdio: 'ignore' }); }
  catch (e) { console.log('Falta iniciar sesion: gh auth login'); process.exit(1); }
  const notas = await preguntar();
  if (!notas) process.exit(1);
  // cerrar la app si quedo abierta, para que no trabe la compilacion
  try { execSync('taskkill /F /IM Stickerador.exe', { stdio: 'ignore' }); } catch (e) {}
  try {
    run('git pull --no-rebase --no-edit');
    run('npm version patch --no-git-tag-version');
    const v = 'v' + require('./package.json').version;
    run('npm run build -- --publish never');
    run('git add -A');
    run('git commit -m ' + v);
    run('git push');
    const archivo = path.join(os.tmpdir(), 'novedades.md');
    fs.writeFileSync(archivo, notas);
    const files = ['Stickerador-Instalador.exe', 'Stickerador-Instalador.exe.blockmap', 'latest.yml']
      .map(f => 'dist/' + f);
    execFileSync('gh', ['release', 'create', v, ...files, '--title', v, '--notes-file', archivo, '--latest'],
      { stdio: 'inherit' });
    console.log('Publicado ' + v);
  } catch (e) {
    console.log('Fallo un paso. Mandame captura del error.');
    process.exit(1);
  }
})();
