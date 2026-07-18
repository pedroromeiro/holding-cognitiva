<#
 .SYNOPSIS
   Configura tunel CLOUDFLARE PERMANENTE com URL fixa para a Holding Cognitiva.

 .DESCRIPTION
   Este script guia voce por todo o processo de configuracao de um tunel
   permanente Cloudflare, com URL fixa para usar no Zapier e SoWorK.

 .USO
   powershell -ExecutionPolicy Bypass -File tunnel-permanent.ps1

 .REQUISITOS
   - Conta Cloudflare (gratuita)
   - Um dominio configurado no Cloudflare
#>

$cf = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"

if (!(Test-Path $cf)) {
    Write-Host "Baixando cloudflared..." -ForegroundColor Yellow
    $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    New-Item -ItemType Directory -Path "$env:LOCALAPPDATA\cloudflared" -Force | Out-Null
    Invoke-WebRequest -Uri $url -OutFile $cf
    Write-Host "cloudflared instalado!" -ForegroundColor Green
}

Clear-Host
Write-Host @"
╔══════════════════════════════════════════════════════════╗
║     TUNEL PERMANENTE — HOLDING COGNITIVA               ║
║     URL fixa para Zapier + SoWorK                      ║
╚══════════════════════════════════════════════════════════╝

Este script configura um tunel Cloudflare PERMANENTE.
Diferente do tunel rapido (trycloudflare.com), este tem URL FIXA.

Requisito: Conta Cloudflare (gratuita) + dominio configurado.

"@ -ForegroundColor Cyan

Write-Host "PASSO A PASSO:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Autenticar no Cloudflare (abre o navegador)"
Write-Host "2. Criar o tunel"
Write-Host "3. Configurar DNS (URL fixa)"
Write-Host "4. Testar o tunel"
Write-Host ""
Write-Host "Escolha uma opcao:" -ForegroundColor Cyan
Write-Host "  [1] Configuracao COMPLETA (passo a passo)"
Write-Host "  [2] SO INICIAR tunel (ja configurado antes)"
Write-Host "  [0] Voltar"
Write-Host ""
$opt = Read-Host "Digite"

if ($opt -eq "0") { exit }

if ($opt -eq "1") {
    Write-Host @"

------------------------------------------------------------
PASSO 1: AUTENTICAR NO CLOUDFLARE
------------------------------------------------------------
Vai abrir uma janela do navegador.
Faca login na sua conta Cloudflare e autorize.

"@ -ForegroundColor Yellow
    pause

    Start-Process $cf -ArgumentList "tunnel login"

    Write-Host @"
Depois de autorizar, volte AQUI e pressione Enter.
"@ -ForegroundColor Yellow
    pause

    Write-Host @"

------------------------------------------------------------
PASSO 2: CRIAR O TUNEL
------------------------------------------------------------
"@ -ForegroundColor Yellow
    $tunnelName = Read-Host "Nome do tunel (ex: holding-cognitiva)"

    & $cf tunnel create $tunnelName

    Write-Host @"

------------------------------------------------------------
PASSO 3: CONFIGURAR URL FIXA
------------------------------------------------------------
Digite o subdominio que voce quer usar.
Exemplo: se seu dominio é "meusite.com.br", digite "api"
Resultado: api.meusite.com.br

"@ -ForegroundColor Yellow
    $subdomain = Read-Host "Subdominio"
    $domain = Read-Host "Dominio (ex: meusite.com.br)"

    & $cf tunnel route dns $tunnelName "$subdomain.$domain"

    Write-Host @"

------------------------------------------------------------
PASSO 4: CONFIGURAR ARQUIVO
------------------------------------------------------------
"@ -ForegroundColor Yellow

    # Gera o arquivo de config automatico
    $configDir = "$env:USERPROFILE\.cloudflared"
    New-Item -ItemType Directory -Path $configDir -Force | Out-Null

    $configContent = @"
tunnel: $tunnelName
credentials-file: $configDir\$tunnelName.json

ingress:
  - hostname: $subdomain.$domain
    service: http://localhost:3000
  - service: http_status:404
"@

    $configPath = "$configDir\config.yml"
    Set-Content -Path $configPath -Value $configContent
    Write-Host "Configuracao salva em: $configPath" -ForegroundColor Green

    Write-Host @"

------------------------------------------------------------
PRONTO! Tunel permanente criado e configurado.

Para INICIAR o tunel agora, use a opcao [2] deste script
ou execute manualmente:

  cloudflared tunnel run $tunnelName

URL FIXA: https://$subdomain.$domain

NO ZAPIER:  https://$subdomain.$domain/api/agente/sdr
NO SOWORK:  https://$subdomain.$domain/api/sowork/task

"@ -ForegroundColor Green
}

if ($opt -eq "2" -or $opt -eq "1") {
    # Tenta iniciar o tunel
    $configDir = "$env:USERPROFILE\.cloudflared"

    # Tenta detectar tunnel name
    $tunnelName = $null
    if (Test-Path "$configDir\config.yml") {
        $config = Get-Content "$configDir\config.yml"
        if ($config -match 'tunnel:\s*(.+)') {
            $tunnelName = $matches[1].Trim()
        }
    }

    if (!$tunnelName) {
        Write-Host "Tunel nao encontrado. Execute a opcao [1] primeiro." -ForegroundColor Red
        exit
    }

    Write-Host @"

------------------------------------------------------------
INICIANDO TUNEL: $tunnelName
------------------------------------------------------------

"@ -ForegroundColor Green

    # Inicia o tunel em nova janela
    Start-Process cmd -ArgumentList "/K title Tunel-Permanente-$tunnelName && $cf tunnel run $tunnelName"

    Write-Host @"
Tunel iniciado em nova janela!
Mantenha a janela aberta para o tunel funcionar.

Para testar, acesse no navegador:
  http://localhost:3000/api/status

"@ -ForegroundColor Green
}

pause
