#!/bin/bash
# Double-click this file on macOS to launch MASK-ON locally.
# Uses a fixed local port (8420) so your browser always remembers your saved characters.

cd "$(dirname "$0")" || exit 1
PORT=8420
URL="http://127.0.0.1:${PORT}"

echo "============================================"
echo "  MASK-ON — Local Masks Character Sheet"
echo "============================================"
echo ""

# If MASK-ON is already running on port 8420, just open the browser tab.
if lsof -iTCP:${PORT} -sTCP:LISTEN -t >/dev/null 2>&1; then
  echo "MASK-ON is already running at ${URL}"
  open "${URL}"
  exit 0
fi

echo "Starting local server at ${URL}"
echo "Keep this window open while playing. Press Ctrl+C (or close this window) when done."
echo ""

# Open the browser shortly after the server starts.
(sleep 1 && open "${URL}") &

if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "${PORT}" --bind 127.0.0.1
elif command -v node >/dev/null 2>&1; then
  exec node -e "
    const http = require('http');
    const fs = require('fs');
    const path = require('path');
    const types = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.ttf': 'font/ttf',
      '.pdf': 'application/pdf',
    };
    const root = process.cwd();
    http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || '/').split('?')[0]);
      const target = path.resolve(root, '.' + (clean === '/' ? '/index.html' : clean));
      if (!target.startsWith(root)) { res.writeHead(403); return res.end('Forbidden'); }
      fs.readFile(target, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': types[path.extname(target).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      });
    }).listen(${PORT}, '127.0.0.1');
  "
else
  echo "Could not find Python 3 or Node.js on this Mac."
  echo "Install Python 3 from https://www.python.org/downloads/ and double-click this file again."
  read -r -p "Press Enter to close..."
  exit 1
fi
