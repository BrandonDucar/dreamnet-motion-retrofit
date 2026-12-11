import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const assets = {
  'index.html': 'text/html; charset=utf-8',
  'styles.css': 'text/css; charset=utf-8',
  'blueprint-sample.html': 'text/html; charset=utf-8',
  'blueprint-campaign.js': 'text/javascript; charset=utf-8',
  'blueprint-sample.css': 'text/css; charset=utf-8',
  'mark.svg': 'image/svg+xml',
  'demo.js': 'text/javascript; charset=utf-8',
  'observatory.js': 'text/javascript; charset=utf-8',
  'observatory-art.js': 'text/javascript; charset=utf-8',
  'assets/coastal-observatory-v2.webp': 'image/webp',
  'assets/coastal-observatory-v2-768.webp': 'image/webp',
  'motion-stage.js': 'text/javascript; charset=utf-8'
};

export function createPreview() {
  return createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const asset = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    if (!Object.hasOwn(assets, asset) || !['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(404).end('Not found');
      return;
    }
    try {
      const body = await readFile(new URL(asset, root));
      response.writeHead(200, { 'Content-Type': assets[asset], 'Content-Length': body.length });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(500).end('Preview unavailable');
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8174);
  createPreview().listen(port, '127.0.0.1', () => console.log(`Motion Retrofit: http://127.0.0.1:${port}/`));
}
