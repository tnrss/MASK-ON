@echo off
setlocal
REM Double-click this file on Windows to launch MASK-ON locally.
REM Uses a fixed local port (8420) so your browser always remembers your saved characters.

cd /d "%~dp0"
set PORT=8420
set URL=http://127.0.0.1:%PORT%

echo ============================================
echo   MASK-ON - Local Masks Character Sheet
echo ============================================
echo.

REM If port 8420 is already listening, just open the browser tab.
netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul 2>&1
if %errorlevel%==0 (
  echo MASK-ON is already running at %URL%
  start "" "%URL%"
  exit /b 0
)

echo Starting local server at %URL%
echo Keep this window open while playing. Close this window when done.
echo.

start "" "%URL%"

where py >nul 2>&1
if %errorlevel%==0 (
  py -3 -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

where python >nul 2>&1
if %errorlevel%==0 (
  python -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

where node >nul 2>&1
if %errorlevel%==0 (
  node -e "const http=require('http'),fs=require('fs'),path=require('path');const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf','.pdf':'application/pdf'};const root=process.cwd();http.createServer((req,res)=>{const clean=decodeURIComponent((req.url||'/').split('?')[0]);const target=path.resolve(root,'.'+(clean==='/'?'/index.html':clean));if(!target.startsWith(root)){res.writeHead(403);return res.end('Forbidden');}fs.readFile(target,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':types[path.extname(target).toLowerCase()]||'application/octet-stream'});res.end(data);});}).listen(%PORT%,'127.0.0.1');"
  goto :eof
)

echo Could not find Python 3 or Node.js on this PC.
echo Install Python 3 from https://www.python.org/downloads/ (check "Add Python to PATH") and double-click this file again.
pause
