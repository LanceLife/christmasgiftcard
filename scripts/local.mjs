import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import config from '../api/config.js';
import billing from '../api/billing.js';

const directory = resolve('public');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.wav': 'audio/wav',
};

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/api/config') return config(req, res);
  if (path === '/api/billing') return billing(req, res);
  const routes = {
    '/': '/index.html', '/winter': '/winter.html', '/login': '/account.html',
    '/register': '/account.html', '/forgot-password': '/account.html', '/auth/confirm': '/account.html',
  };
  const target = resolve(directory, '.' + (routes[path] || path));
  try {
    if (!target.startsWith(directory + sep) || !(await stat(target)).isFile()) throw new Error('Not found');
    res.setHeader('Content-Type', types[extname(target)] || 'application/octet-stream');
    res.setHeader('Referrer-Policy', 'no-referrer');
    createReadStream(target).pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(4328, 'localhost', () => console.log('http://localhost:4328/account.html'));
