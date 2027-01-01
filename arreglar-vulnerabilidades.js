const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));
p.overrides={'semver@^7':'7.8.6','minimatch@^9':'11.0.26','minimatch@^10':'11.0.26',tar:'8.2.2','@electron/universal':{minimatch:'11.0.26'}};
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');console.log('Listo');
