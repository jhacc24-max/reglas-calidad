# Pruebas del vigía de tokens en Windows (no toca tu ~/.claude real: usa una carpeta temporal).
# Uso, desde la carpeta vigia-tokens:  powershell -ExecutionPolicy Bypass -File .\pruebas\probar-windows.ps1
$ErrorActionPreference = 'Stop'
$aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'Falta Node.js (node no está en el PATH).' -ForegroundColor Red; exit 1 }
Write-Host ("Node " + (node --version))
node (Join-Path $aqui 'probar.mjs')
if ($LASTEXITCODE -ne 0) { Write-Host 'Alguna prueba falló. No instales todavía.' -ForegroundColor Red; exit 1 }
Write-Host 'Todo bien. Ya puedes instalar con: node .\instalar-vigia.mjs global' -ForegroundColor Green
