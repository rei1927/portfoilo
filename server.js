const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080; // Using 8080 for the combined server
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.otf': 'font/otf', '.eot': 'application/vnd.ms-fontobject',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.pdf': 'application/pdf', '.xml': 'application/xml',
  '.wasm': 'application/wasm', '.mjs': 'application/javascript',
};

function getMime(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function tryFile(filePath) {
  try { return fs.statSync(filePath).isFile() ? filePath : null; } catch { return null; }
}

function resolveFile(urlPath) {
  let decoded = decodeURIComponent(urlPath);
  let filePath = path.join(ROOT, decoded);

  // Direct file match
  let found = tryFile(filePath);
  if (found) return found;

  // Try as directory with index.html
  found = tryFile(path.join(filePath, 'index.html'));
  if (found) return found;

  // Try with .html extension (clean URLs)
  found = tryFile(filePath + '.html');
  if (found) return found;

  // SPA fallback
  return tryFile(path.join(ROOT, 'index.html'));
}

const server = http.createServer((req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    });
    res.end();
    return;
  }

  const urlPath = req.url.split('?')[0];

  // Resolve the file locally
  const localFile = resolveFile(urlPath);

  if (localFile) {
    const mime = getMime(localFile);
    const stat = fs.statSync(localFile);

    const headers = {
      'Content-Type': mime,
      'Access-Control-Allow-Origin': '*',
    };

    // For video/audio, support Range requests for seeking
    if (mime.startsWith('video/') || mime.startsWith('audio/')) {
      const range = req.headers.range;
      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
        const chunkSize = end - start + 1;

        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
        headers['Accept-Ranges'] = 'bytes';
        headers['Content-Length'] = chunkSize;

        res.writeHead(206, headers);
        fs.createReadStream(localFile, { start, end }).pipe(res);
        return;
      }
    }

    // Cache static assets (not HTML)
    if (!mime.includes('text/html')) {
      headers['Cache-Control'] = 'public, max-age=86400';
    }

    headers['Content-Length'] = stat.size;
    res.writeHead(200, headers);
    fs.createReadStream(localFile).pipe(res);
  } else {
    // 404 - file not found
    console.log('  404:', urlPath);
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found: ' + urlPath);
  }
});

server.listen(PORT, () => {
  console.log('');
  console.log('  \x1b[32m✅ Server running (fully local)!\x1b[0m');
  console.log('  \x1b[36m🔗 http://localhost:' + PORT + '\x1b[0m');
  console.log('  \x1b[36m🔗 Portfolio URL: http://localhost:' + PORT + '/portfolio\x1b[0m');
  console.log('');
  console.log('  Serving from: ' + ROOT);
  console.log('  Press Ctrl+C to stop');
  console.log('');
});
