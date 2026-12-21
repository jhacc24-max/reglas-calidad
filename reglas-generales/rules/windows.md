---
paths:
  - "**/*.{ps1,bat,cmd,bas,cls,xlsm}"
  - "src-tauri/**"
  - "**/manifest.{json,webmanifest}"
---
# Windows (carga solo al tocar scripts, macros o instalación)
- Comandos en PowerShell; rutas con `$HOME` y barras compatibles. Prueba con `probar-windows.ps1` cuando exista.
- PWA: que se pueda instalar desde Chrome o Edge en Windows (manifest e íconos completos).
- Excel con macros: sigue la skill reportes-excel (botones, zoom 85 %, ejes en negro, miles y 2 decimales).
