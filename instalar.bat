@echo off
title Widget - Instalacao

echo.
echo  ================================
echo   WIDGET - INSTALACAO
echo  ================================
echo.

:: Verificar Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERRO] Node.js nao encontrado.
    echo         Instale em: https://nodejs.org
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  [OK] Node.js %NODE_VER%

:: Verificar Python
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERRO] Python nao encontrado.
    echo         Instale em: https://python.org
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('python --version') do set PY_VER=%%v
echo  [OK] %PY_VER%

echo.
echo  Instalando dependencias Node.js...
call npm install
if %errorlevel% neq 0 (
    echo  [ERRO] Falha no npm install.
    pause
    exit /b 1
)
echo  [OK] npm install concluido

echo.
echo  Instalando dependencias Python...
python -m pip install psutil requests beautifulsoup4
if %errorlevel% neq 0 (
    echo  [AVISO] Falha em alguma dependencia Python.
    echo          Rode manualmente: pip install psutil requests beautifulsoup4
) else (
    echo  [OK] psutil, requests, beautifulsoup4 instalados
)

echo.
echo  ================================
echo   Instalacao concluida!
echo  ================================
echo.

set /p AUTOSTART="  Configurar autostart com Windows? (s/n): "
if /i "%AUTOSTART%"=="s" (
    node autostart.js
    echo  [OK] Autostart configurado
)

echo.
set /p INICIAR="  Iniciar o widget agora? (s/n): "
if /i "%INICIAR%"=="s" (
    start cmd /k npm start
)

echo.
pause
