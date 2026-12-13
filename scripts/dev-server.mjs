import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import checkout from '../api/checkout.js';
import price from '../api/price.js';
import quoteRequest from '../api/quote-request.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const routes = {
  '/api/price': price,
  '/api/checkout': checkout,
  '/api/quote-request': quoteRequest,
};
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const port = Number(process.env.PORT || 4173);

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
  const route = routes[url.pathname];
  if (route) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    req.body = Buffer.concat(chunks).toString('utf8');
    await route(req, res);
    return;
  }
  const requested = decodeURIComponent(url.pathname);
  const relative = requested === '/' ? 'index.html' : requested.replace(/^\/+/, '');
  const file = normalize(join(root, relative));
  const rootPrefix = root.endsWith(sep) ? root : root + sep;
  const blocked = file.startsWith(join(root, '_private')) || file.startsWith(join(root, 'node_modules'));
  if (!file.startsWith(rootPrefix) && file !== root.replace(/\/$/, '') || blocked) {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }
  try {
    const data = await readFile(file);
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${port}/estimate.html`);
});
