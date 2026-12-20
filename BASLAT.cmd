@echo off
setlocal
cd /d "%~dp0"
py -3 -c "import http.server" >nul 2>&1
if not errorlevel 1 (
  py -3 scripts\serve.py
  goto done
)
python -c "import http.server" >nul 2>&1
if not errorlevel 1 (
  python scripts\serve.py
  goto done
)
where node >nul 2>&1
if not errorlevel 1 (
  node scripts\serve.mjs --open
  goto done
)
echo Python 3 veya Node.js bulunamadi. README.md dosyasindaki yerel calistirma adimina bakin.
:done
pause
