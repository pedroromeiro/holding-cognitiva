param()

$pluginsDir = "C:\Users\SHARK\Documents\Obsidian Vault\.obsidian\plugins"
$tempDir = "$env:TEMP\obsidian-plugins"

New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
New-Item -ItemType Directory -Path $pluginsDir -Force | Out-Null

$plugins = @(
    @{name="dataview"; repo="blacksmithgu/obsidian-dataview"; tag="0.5.67"}
    @{name="templater-obsidian"; repo="SilentVoid13/Templater"; tag="2.9.0"}
    @{name="obsidian-git"; repo="Vinzent03/obsidian-git"; tag="2.31.0"}
    @{name="quickadd"; repo="chhoumann/quickadd"; tag="1.13.0"}
    @{name="metadata-menu"; repo="mdelobelle/metadatamenu"; tag="0.8.38"}
    @{name="calendar"; repo="liamcain/obsidian-calendar-plugin"; tag="2.0.0"}
)

Write-Host "=== Instalando plugins do Obsidian ===" -ForegroundColor Cyan

foreach ($plugin in $plugins) {
    $name = $plugin["name"]
    $repo = $plugin["repo"]
    $tag = $plugin["tag"]
    $destDir = "$pluginsDir\$name"

    Write-Host ""
    Write-Host "Instalando: $name" -ForegroundColor Yellow

    New-Item -ItemType Directory -Path $destDir -Force | Out-Null

    # manifest.json
    try {
        $manifestUrl = "https://raw.githubusercontent.com/$repo/$tag/manifest.json"
        Write-Host "  manifest.json..." -NoNewline
        Invoke-WebRequest -Uri $manifestUrl -OutFile "$destDir\manifest.json" -ErrorAction Stop
        Write-Host " OK" -ForegroundColor Green
    } catch {
        Write-Host " FALHOU" -ForegroundColor Red
    }

    # main.js
    try {
        $jsUrl = "https://raw.githubusercontent.com/$repo/$tag/main.js"
        Write-Host "  main.js..." -NoNewline
        Invoke-WebRequest -Uri $jsUrl -OutFile "$destDir\main.js" -ErrorAction Stop
        Write-Host " OK" -ForegroundColor Green
    } catch {
        Write-Host " FALHOU - tentando zip..." -ForegroundColor Yellow
        $zipUrl = "https://github.com/$repo/releases/download/$tag/$name.zip"
        $zipFile = "$tempDir\$name.zip"
        try {
            Invoke-WebRequest -Uri $zipUrl -OutFile $zipFile -ErrorAction Stop
            Expand-Archive -Path $zipFile -DestinationPath $destDir -Force -ErrorAction Stop
            Write-Host " OK (zip)" -ForegroundColor Green
        } catch {
            Write-Host " FALHOU (zip tambem)" -ForegroundColor Red
        }
    }

    # styles.css
    try {
        $cssUrl = "https://raw.githubusercontent.com/$repo/$tag/styles.css"
        Invoke-WebRequest -Uri $cssUrl -OutFile "$destDir\styles.css" -ErrorAction Stop
        Write-Host "  styles.css OK" -ForegroundColor Green
    } catch {
        # Optional file
    }

    if ((Test-Path "$destDir\main.js") -and (Test-Path "$destDir\manifest.json")) {
        Write-Host "  Instalado com sucesso!" -ForegroundColor Green
    }
}

# community-plugins.json
$pluginNames = @()
foreach ($p in $plugins) { $pluginNames += $p["name"] }
$json = $pluginNames | ConvertTo-Json
$json | Set-Content "C:\Users\SHARK\Documents\Obsidian Vault\.obsidian\community-plugins.json" -Force

Write-Host ""
Write-Host "community-plugins.json atualizado" -ForegroundColor Cyan
Write-Host "Plugins instalados: $($plugins.Count)" -ForegroundColor Green
Write-Host "Abra o Obsidian e ative os plugins em Configuracoes > Plugins Community" -ForegroundColor Yellow
