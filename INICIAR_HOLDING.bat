@echo off
title HOLDING COGNITIVA — Servidor Unificado
color 0A

echo.
echo ╔══════════════════════════════════════════════════════════╗
echo ║     HOLDING COGNITIVA — Inicializando...               ║
echo ╚══════════════════════════════════════════════════════════╝
echo.

:: Verificar se Node.js esta instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERRO] Node.js nao encontrado!
    echo Instale em: https://nodejs.org
    pause
    exit /b 1
)

echo [OK] Node.js encontrado
echo.

:: Verificar se o servidor ja esta rodando
netstat -an | find "LISTEN" | find ":3000" >nul
if %ERRORLEVEL% EQU 0 (
    echo [ATENCAO] Porta 3000 ja esta em uso!
    echo.
    echo O servidor ja pode estar rodando.
    echo.
    echo Abra no navegador: http://localhost:3000
    echo.
    pause
    exit /b 0
)

echo [OK] Porta 3000 disponivel
echo.

:: Criar diretorios necessarios
if not exist "03_FACTORY_AGENTES\_Tickets" mkdir "03_FACTORY_AGENTES\_Tickets"
if not exist "03_FACTORY_AGENTES\_Reports" mkdir "03_FACTORY_AGENTES\_Reports"
if not exist "05_DATALAKE\Clientes\Captacao" mkdir "05_DATALAKE\Clientes\Captacao"
if not exist "_Logs" mkdir "_Logs"

echo [OK] Diretorios verificados
echo.

:: Iniciar servidor
echo.
echo ╔══════════════════════════════════════════════════════════╗
echo ║     INICIANDO SERVIDOR UNIFICADO...                    ║
echo ╚══════════════════════════════════════════════════════════╝
echo.
echo  Pressione CTRL+C para parar o servidor
echo.

cd /d "%~dp0"
node _mcp-server/holding-full.js

echo.
echo [SERVIDOR PARADO]
pause
