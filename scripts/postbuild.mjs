// GitHub Pages serves 404.html for unknown paths, so a copy of the built index
// keeps deep links such as /dashboard-react/products working on a reload.
import { copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

await copyFile(path.join(dist, 'index.html'), path.join(dist, '404.html'));
console.log('postbuild: wrote dist/404.html');
