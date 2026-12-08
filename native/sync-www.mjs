import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import { execSync } from 'child_process';

mkdirSync('www/vendor', { recursive: true });
if (!existsSync('www/vendor/tailwind.js')) {
  execSync('curl -sL https://cdn.tailwindcss.com -o www/vendor/tailwind.js');
}
let s = readFileSync('../app.html', 'utf8');
s = s.replace('<script src="https://cdn.tailwindcss.com"></script>', '<script src="vendor/tailwind.js"></script>');
s = s.replace('</body>', '<script src="native.js"></script>\n</body>');
writeFileSync('www/index.html', s);
for (const f of ['app.js', 'observer.js', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest']) {
  copyFileSync('../' + f, 'www/' + f);
}
console.log('www synced: offline tailwind + native bridge');