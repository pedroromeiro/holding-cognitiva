# Tunel Rapido Cloudflare — Holding Cognitiva
# Cria um tunel trycloudflare.com sem precisar de conta
# A URL gerada expira quando fechar o terminal
#
# Uso: powershell -ExecutionPolicy Bypass -File tunnel-quick.ps1

$cf = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"

if (!(Test-Path $cf)) {
    Write-Host "cloudflared nao encontrado. Baixando..." -ForegroundColor Yellow
    $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    New-Item -ItemType Directory -Path "$env:LOCALAPPDATA\cloudflared" -Force | Out-Null
    Invoke-WebRequest -Uri $url -OutFile $cf
    Write-Host "cloudflared instalado!" -ForegroundColor Green
}

Clear-Host
Write-Host @"

╔══════════════════════════════════════════════════════════╗
║     CLOUDFLARE TUNNEL — HOLDING COGNITIVA              ║
║     Tunel Rapido — sem conta necessaria                ║
╚══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# Verifica se o API Server esta rodando
try {
    $test = Invoke-RestMethod -Uri "http://localhost:3000/api/status" -ErrorAction Stop
    Write-Host "  API Server: ONLINE (http://localhost:3000)" -ForegroundColor Green
    Write-Host ("  Status: " + $test.status) -ForegroundColor Green
    Write-Host ("  Agentes: " + ($test.agentes_disponiveis -join ", ")) -ForegroundColor Cyan
} catch {
    Write-Host "  API Server: OFFLINE" -ForegroundColor Red
    Write-Host "  Iniciando API Server primeiro..." -ForegroundColor Yellow

    $vault = "C:\Users\SHARK\Documents\Obsidian Vault"
    Start-Process -WindowStyle Hidden -FilePath "node" -WorkingDirectory $vault -ArgumentList "_mcp-server\api-server.js"
    Start-Sleep 3

    try {
        $test = Invoke-RestMethod -Uri "http://localhost:3000/api/status" -ErrorAction Stop
        Write-Host "  API Server iniciado com sucesso!" -ForegroundColor Green
    } catch {
        Write-Host "  ERRO: API Server nao iniciou. Inicie manualmente." -ForegroundColor Red
        exit 1
    }
}

Write-Host @"

  INICIANDO TUNEL CLOUDFLARE...
  Aguardando URL publica ser gerada...

  ⚠  MANTENHA ESTA JANELA ABERTA
     Se fechar, o tunel cai e o Zapier/SoWorK perde conexao

"@ -ForegroundColor Yellow

# Inicia o tunel e captura a saida
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $cf
$psi.Arguments = "tunnel --url http://localhost:3000 --no-autoupdate"
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.CreateNoWindow = $true

$proc = [System.Diagnostics.Process]::Start($psi)

$urlFound = $false

# Le a saida em tempo real procurando a URL
while (!$proc.HasExited) {
    $line = $proc.StandardOutput.ReadLine()
    if ($line -match 'https://[a-zA-Z0-9-]+\.trycloudflare\.com') {
        $url = $matches[0]

        Clear-Host
        Write-Host @"

╔══════════════════════════════════════════════════════════╗
║     ✅ TUNEL ATIVO — HOLDING COGNITIVA                  ║
╚══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Green

        Write-Host "  🌐 URL PUBLICA (copie e cole no Zapier/SoWorK):" -ForegroundColor White
        Write-Host ""
        Write-Host "   " -NoNewline
        Write-Host $url -ForegroundColor Yellow -BackgroundColor Black
        Write-Host ""
        Write-Host "  ═════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "  📌 NO ZAPIER:" -ForegroundColor Cyan
        Write-Host "     Webhook POST: $url/api/agente/sdr" -ForegroundColor White
        Write-Host "     Body: { `"lead_name`": `"Nome`", `"produto`": `"obesidade`", `"origem`": `"zapier`" }" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  📌 NO SOWORK:" -ForegroundColor Cyan
        Write-Host "     Webhook POST: $url/api/sowork/task" -ForegroundColor White
        Write-Host "     Body: { `"task_type`": `"novo_lead`", `"payload`": { ... } }" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  📌 TESTAR:" -ForegroundColor Cyan
        Write-Host "     GET $url/api/status" -ForegroundColor White
        Write-Host ""
        Write-Host "  ⚠  NAO FECHE ESTA JANELA" -ForegroundColor Red
        Write-Host "     Enquanto ela estiver aberta, o tunel funciona."
        Write-Host "     Feche com Ctrl+C quando quiser parar."
        Write-Host ""

        $urlFound = $true

        # Abre o navegador no status
        Start-Process "$url/api/status"
    }
    if ($line -match 'error|Error|falha|ERRO') {
        Write-Host ("  " + $line) -ForegroundColor Red
    }
}

# Se caiu fora do loop, tunel encerrou
if ($urlFound) {
    Write-Host "  Tunel encerrado." -ForegroundColor Yellow
} else {
    Write-Host "  Nao foi possivel obter URL. Verifique o firewall." -ForegroundColor Red
}

Read-Host "`n  Pressione Enter para fechar"
