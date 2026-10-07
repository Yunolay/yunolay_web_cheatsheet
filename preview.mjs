// 依存パッケージなし。`node preview.mjs` で dist/ を http://localhost:8080/ に配信する。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from './site.config.mjs';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const BASE = config.base ? '/' + config.base + '/' : '/';
const START_PORT = Number(process.env.PORT) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

const server = createServer(async (req, res) => {
  try {
    let rel = decodeURIComponent(req.url.split('?')[0]);
    // ルートアクセスは base へ誘導（公開時の …/cheatsheet/ と同じ見え方にする）
    if (rel === '/' && BASE !== '/') { res.writeHead(302, { Location: BASE }); res.end(); return; }
    if (rel.endsWith('/')) rel += 'index.html';
    let file = path.join(DIST, rel);
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file) && existsSync(file + '.html')) file += '.html';
    if (!existsSync(file)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});

// ポートが埋まっていたら次のポートを試す。
let port = START_PORT;
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && port < START_PORT + 20) { server.listen(++port); }
  else { console.error(e.message); process.exit(1); }
});
server.on('listening', () => console.log(`\n  http://localhost:${port}${BASE}  (Ctrl+C で停止)\n`));
server.listen(port);
