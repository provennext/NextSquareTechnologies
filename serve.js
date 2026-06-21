const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const root = path.resolve(__dirname);
const port = Number(process.env.PORT || 8080);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'font/otf'
};

function sendResponse(res, statusCode, contentType, data) {
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=0'
  });
  res.end(data);
}

function send404(res) {
  res.writeHead(404, {
    'Content-Type': 'text/plain; charset=utf-8'
  });
  res.end('404 Not Found');
}

function getFilePath(requestPath) {
  const safePath = path.normalize(requestPath).replace(/^\.+/, '');
  const target = path.join(root, safePath);
  if (!target.startsWith(root)) return null;

  try {
    const stat = fs.statSync(target);
    if (stat.isFile()) return target;
    if (stat.isDirectory()) {
      const indexFile = path.join(target, 'index.html');
      if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) return indexFile;
      return null;
    }
  } catch {
    // continue to try fallback patterns
  }

  const hasExtension = path.extname(target) !== '';
  if (!hasExtension) {
    const htmlFile = `${target}.html`;
    if (fs.existsSync(htmlFile) && fs.statSync(htmlFile).isFile()) return htmlFile;
    return path.join(root, 'index.html');
  }

  return null;
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url || '/');
  const requestPath = decodeURIComponent(parsed.pathname || '/');
  const filePath = getFilePath(requestPath);

  if (!filePath) {
    send404(res);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      send404(res);
      return;
    }
    sendResponse(res, 200, contentType, data);
  });
});

server.listen(port, () => {
  console.log(`Local SPA server running at http://localhost:${port}`);
});
