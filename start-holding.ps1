$VERSION = "3.0"
$VAULT = "C:\Users\SHARK\Documents\Obsidian Vault"
$CF_PATH = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
$PORT = 3000

Clear-Host
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  HOLDING COGNITIVA v$VERSION" -ForegroundColor Cyan
Write-Host "  Sem Zapier. Conexao direta com SoWorK." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node
try { $nv = node --version } catch { $nv = $null }
if (!$nv) { Write-Host "Node.js nao encontrado!" -ForegroundColor Red; exit }
Write-Host "  Node: $nv" -ForegroundColor Green

# Verificar cloudflared
if (!(Test-Path $CF_PATH)) {
    try {
        $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
        New-Item -ItemType Directory -Path "$env:LOCALAPPDATA\cloudflared" -Force | Out-Null
        Invoke-WebRequest -Uri $url -OutFile $CF_PATH
        Write-Host "  Cloudflared instalado" -ForegroundColor Green
    } catch { Write-Host "  Cloudflared: FALHA" -ForegroundColor Red }
} else {
    Write-Host "  Cloudflared: OK" -ForegroundColor Green
}

Write-Host ""

# Matar processos antigos
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep 1

# Iniciar servidor unificado
Write-Host "Iniciando servidor unificado (porta $PORT)..." -ForegroundColor Yellow
Start-Process -WindowStyle Hidden -FilePath "node" -WorkingDirectory $VAULT -ArgumentList "_mcp-server\holding-full.js"

# Aguardar
for ($i = 0; $i -lt 10; $i++) {
    Start-Sleep 1
    try { $test = Invoke-RestMethod "http://localhost:$PORT/status" -ErrorAction Stop; break } catch { }
}

Write-Host "  Servidor rodando em http://localhost:$PORT" -ForegroundColor Green
Write-Host "  Webhook SoWorK: http://localhost:$PORT/webhook" -ForegroundColor Cyan
Write-Host ""

# Menu tunel
Write-Host "TUNEL CLOUDFLARE (opcional):" -ForegroundColor Yellow
Write-Host "  [1] Tunel Rapido — URL publica para internet"
Write-Host "  [2] Tunel Permanente — URL fixa (precisa configurar)"
Write-Host "  [0] Sem tunel — apenas localhost"
Write-Host ""
$opt = Read-Host "Digite"

switch ($opt) {
    "1" {
        Start-Process cmd -ArgumentList "/K title Cloudflare-Tunnel && $CF_PATH tunnel --url http://localhost:$PORT --no-autoupdate"
        Start-Sleep 3
        Write-Host ""
        Write-Host "Tunel iniciado! A URL esta na janela azul que abriu." -ForegroundColor Green
        Write-Host "Cole essa URL no SoWorK como webhook de saida." -ForegroundColor Yellow
        Write-Host ""
    }
    "2" {
        $configDir = "$env:USERPROFILE\.cloudflared"
        $tunnelName = $null
        if (Test-Path "$configDir\config.yml") { $c = Get-Content "$configDir\config.yml" -Raw; if ($c -match 'tunnel:\s*(\S+)') { $tunnelName = $matches[1] } }
        if ($tunnelName) { Start-Process cmd -ArgumentList "/K title Tunel-Permanente && $CF_PATH tunnel run $tunnelName"; Write-Host "Tunel $tunnelName iniciado!" -ForegroundColor Green }
        else { Write-Host "Nenhum tunel configurado. Execute _mcp-server\tunnel-permanent.ps1 primeiro." -ForegroundColor Red }
    }
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SISTEMA PRONTO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Seu servidor: http://localhost:$PORT" -ForegroundColor White
Write-Host "  Status:       http://localhost:$PORT/status" -ForegroundColor White
Write-Host "  Webhook:      http://localhost:$PORT/webhook" -ForegroundColor White
Write-Host ""
Write-Host "  NO SOWORK (Configuracoes > Automations > Webhooks):" -ForegroundColor Yellow
if ($opt -eq "1") {
    Write-Host "  URL: [URL da janela azul]/webhook" -ForegroundColor Cyan
} else {
    Write-Host "  URL: http://localhost:$PORT/webhook" -ForegroundColor Cyan
}
Write-Host "  Eventos: Task Created, Task Updated" -ForegroundColor Cyan
Write-Host ""
Write-Host "  AGENTES DISPONIVEIS:" -ForegroundColor Yellow
Write-Host "  SDR / Closer / Analista / Roteirista / CEO" -ForegroundColor White
Write-Host "  Nutricao / Monitor / Orquestrador / Jarvis" -ForegroundColor White
Write-Host ""
Write-Host "  ROTEAMENTO AUTOMATICO por palavra-chave:" -ForegroundColor Gray
Write-Host "  'lead' → SDR | 'venda' → Closer | 'analise' → Analista" -ForegroundColor Gray
Write-Host "  'conteudo' → Roteirista | 'estrategia' → CEO" -ForegroundColor Gray
Write-Host ""

Read-Host "Pressione Enter para abrir o status no navegador"
Start-Process "http://localhost:$PORT/status"
