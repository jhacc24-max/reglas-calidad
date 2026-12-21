# Prueba del hook de calidad en Windows. Crea archivos de ejemplo en una carpeta temporal y revisa cada uno.
# Uso (PowerShell): powershell -ExecutionPolicy Bypass -File "$HOME\.claude\calidad\repo\probar-windows.ps1"
$d = Join-Path $env:TEMP 'prueba-calidad'
New-Item -ItemType Directory -Force $d | Out-Null
Set-Location $d
# La prueba guarda su historial aparte, para no contar como errores repetidos tuyos.
$env:CALIDAD_DATOS = Join-Path $d '.datos'
if (-not (Test-Path .git)) { git init -q }
Set-Content a.ts 'const x = 1'
Set-Content a.kt 'fun main() { val x=1 }'
Set-Content A.java 'class A { void f(){ int x=1; } }'
Set-Content s.ps1 'function f { Write-Host $args }'
Set-Content Dockerfile "FROM node:20`nRUN apt-get update && apt-get install -y curl"
Set-Content p.cs 'class P{void F(){var x=1;}}'
Set-Content m.bas "Sub A()`n  Range(""A1"").Select`nEnd Sub"
$h = Join-Path $HOME '.claude\calidad\repo\calidad\revisar.mjs'
foreach ($f in 'a.ts','a.kt','A.java','s.ps1','Dockerfile','p.cs','m.bas') {
  "== $f"
  node $h --archivo (Join-Path $d $f)
  "rc=$LASTEXITCODE (0 = limpio o herramienta faltante, 2 = encontró algo)"
}
"Herramientas:"; node $h --doctor
if (-not (Get-Module -ListAvailable PSScriptAnalyzer)) { "Para revisar PowerShell falta: Install-Module PSScriptAnalyzer -Scope CurrentUser" }
