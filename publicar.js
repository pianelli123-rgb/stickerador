// Sube la versión, compila y publica el Release: npm.cmd run publicar
const { execSync } = require('child_process');
const run = c => execSync(c, { stdio: 'inherit' });
try {
  execSync('gh auth status', { stdio: 'ignore' });
} catch (e) {
  console.log('Falta iniciar sesion: gh auth login');
  process.exit(1);
}
try {
  run('git pull --no-rebase --no-edit');
  run('npm version patch --no-git-tag-version');
  const v = 'v' + require('./package.json').version;
  run('npm run build -- --publish never');
  run('git add -A');
  run('git commit -m ' + v);
  run('git push');
  const files = ['Stickerador-Instalador.exe', 'Stickerador-Instalador.exe.blockmap', 'latest.yml']
    .map(f => 'dist/' + f).join(' ');
  run('gh release create ' + v + ' ' + files + ' --title ' + v + ' --notes ' + v + ' --latest');
  console.log('Publicado ' + v);
} catch (e) {
  console.log('Fallo un paso. Mandame captura del error.');
  process.exit(1);
}
