#!/usr/bin/env bash
# Run this script on Linux to launch MASK-ON locally on fixed port 8420.

cd "$(dirname "$0")" || exit 1
PORT=8420
URL="http://127.0.0.1:${PORT}"

echo "============================================"
echo "  MASK-ON — Local Masks Character Sheet"
echo "============================================"
echo ""

open_browser() {
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 || true
  fi
}

if command -v ss >/dev/null 2>&1 && ss -ltn | grep -q ":${PORT} "; then
  echo "MASK-ON is already running at ${URL}"
  open_browser
  exit 0
fi

echo "Starting local server at ${URL}"
echo "Keep this terminal open while playing. Press Ctrl+C when done."
echo ""

(sleep 1 && open_browser) &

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
  echo "Could not find Python 3 or Node.js. Install Python 3 and run this script again."
  exit 1
fi
