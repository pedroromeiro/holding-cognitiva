@echo off
title HOLDING COGNITIVA — INICIANDO...
color 0B
cls

echo.
echo  ╔══════════════════════════════════════════════════════════╗
echo  ║      HOLDING COGNITIVA — INICIALIZACAO COMPLETA        ║
echo  ╚══════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0.."

echo  [1/4] Verificando dependencias...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  ERRO: Node.js nao encontrado. Instale em https://nodejs.org
    pause
    exit /b
)
echo  Node.js OK
echo.

echo  [2/4] Iniciando Holding Full Server (localhost:3000)...
start "Holding-Full" cmd /k title "Holding-Full" ^& node _mcp-server\holding-full.js
timeout /t 3 /nobreak >nul
echo  Holding Full rodando em http://localhost:3000
echo.

echo  [3/4] Escolha o tipo de tunel:
echo.
echo    [1] Tunel Rapido (funciona AGORA, URL muda toda vez)
echo    [2] Tunel Permanente (URL fixa, precisa de conta Cloudflare)
echo    [0] Pular tunel (so localhost)
echo.
set /p tunnel_opt="  Digite: "

if "%tunnel_opt%"=="1" goto quick_tunnel
if "%tunnel_opt%"=="2" goto permanent_tunnel
if "%tunnel_opt%"=="0" goto no_tunnel
goto quick_tunnel

:quick_tunnel
echo.
echo  [3/4] Iniciando Cloudflare Tunnel RAPIDO...
echo.
echo  URL sera exibida abaixo. Copie e cole no Zapier/SoWorK.
echo  Pressione Ctrl+C no terminal do tunel para encerrar.
echo.
set CF="%LOCALAPPDATA%\cloudflared\cloudflared.exe"
start "Cloudflare-Tunnel" cmd /k title "Cloudflare-Tunnel" ^& %CF% tunnel --url http://localhost:3000 --no-autoupdate
echo.
echo  Tunel rapido iniciado!
echo  A URL vai aparecer na janela "Cloudflare-Tunnel" que abriu.
echo  Exemplo: https://exemplo.trycloudflare.com
echo.
goto done

:permanent_tunnel
echo.
echo  [3/4] Tunel Permanente — Configuracao:
echo.
echo  Para URL fixa, execute UMA VEZ:
echo.
echo    cloudflared tunnel login
echo    cloudflared tunnel create holding-cognitiva
echo    cloudflared tunnel route dns holding-cognitiva api.suaempresa.com
echo.
echo  Depois disso, execute este script novamente
echo  ou use o comando abaixo manualmente:
echo.
echo    cloudflared tunnel run holding-cognitiva
echo.
echo  Pressione qualquer tecla para voltar ao menu...
pause >nul
goto done

:no_tunnel
echo.
echo  [3/4] Pulando tunel. Servidor acessivel apenas em localhost.
echo  Para testes locais. Zapier/SoWorK nao conseguirao acessar.
echo.
goto done

:done
echo.
echo  [4/4] Inicializacao concluida!
echo.
echo  ╔══════════════════════════════════════════════════════════╗
echo  ║  SISTEMA OPERACIONAL                                   ║
echo  ╚══════════════════════════════════════════════════════════╝
echo.
echo  📡 Holding Full: http://localhost:3000
echo  📡 Status:       http://localhost:3000/api/status
echo.
echo  Para testar, abra http://localhost:3000/api/status
echo.
echo  Pressione qualquer tecla para abrir o status no navegador...
pause >nul
start http://localhost:3000/api/status
