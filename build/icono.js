// Pone el ícono en el exe (funciona sin wine)
const fs = require('fs'), path = require('path');
exports.default = async ({ appOutDir }) => {
  fs.writeFileSync(path.join(appOutDir, 'resources', 'app-update.yml'),
    'provider: github\nowner: pianelli123-rgb\nrepo: stickerador\nupdaterCacheDirName: stickerador-updater\n');
  const R = await import('resedit');
  const file = path.join(appOutDir, 'Stickerador.exe');
  const exe = R.NtExecutable.from(fs.readFileSync(file), { ignoreCert: true });
  const res = R.NtExecutableResource.from(exe);
  const ico = R.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icon.ico')));
  for (const g of R.Resource.IconGroupEntry.fromEntries(res.entries))
    R.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, ico.icons.map(i => i.data));
  res.outputResource(exe);
  fs.writeFileSync(file, Buffer.from(exe.generate()));
};
