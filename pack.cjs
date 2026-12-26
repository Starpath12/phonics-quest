const fs = require('node:fs');
const read = name => fs.readFileSync(name, 'utf8');
const assets = {};

for (const [folder, type] of Object.entries({art:'image/webp', audio:'audio/mpeg'})) {
  for (const name of fs.readdirSync(folder).sort()) {
    if (!/\.(webp|mp3)$/.test(name)) continue;
    const path = folder + '/' + name;
    assets[path] = 'data:' + type + ';base64,' + fs.readFileSync(path, 'base64');
  }
}

const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace('<script src="lessons.js"></script>', () => '<script>window.assets=' + JSON.stringify(assets) + ';\n' + read('lessons.js') + '</script>')
  .replace('<script src="game.js"></script>', () => '<script>' + read('game.js') + '</script>');
fs.writeFileSync('拼读奇遇岛.html', html);
