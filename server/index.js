import http from 'node:http';
import { loadLocalEnv } from './env.js';
import { createContactHandler } from './contactHandler.js';

loadLocalEnv();

const port = Number(process.env.PORT || 3001);
const contactHandler = createContactHandler({ env: process.env });

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (url.pathname === '/api/contact') {
    contactHandler(req, res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: 'Not found.' }));
});

server.listen(port, () => {
  console.log(`Contact API server listening on http://localhost:${port}`);
});
