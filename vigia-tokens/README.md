# Vigía de tokens para Claude Code

Mide, avisa y propone cómo gastar menos tokens sin bajar la calidad. Si todo está bien, no dice nada (0 tokens).
Basado en las buenas prácticas de `shanraisshan/claude-code-best-practice` y en la documentación oficial de hooks de Claude Code (revisada el 19 dic 2026, Claude Code 2.1.353).

## Qué hace cada pieza

| Pieza | Cuándo actúa | A quién avisa | Costo |
|---|---|---|---|
| `SessionStart` (inicio) | Al abrir un repo, máx. 1 vez al día | A ti (`systemMessage`) | 0 tokens |
| | CLAUDE.md > 100 líneas (tope 200), reglas sin `paths:`, descripciones de skills largas, skills largas sin `context: fork`, total cargado > 6.000 tokens | | |
| | Al retomar una sesión vieja sin caché (> 50k tokens) | A ti | 0 tokens |
| `PreToolUse` en Read/Grep/Glob | Lecturas de `node_modules`, `dist`, `build`, `.next`, `coverage`, `vendor`, lockfiles, `.min.js`, `.map`, archivos > 120 KB sin `offset/limit` | A Claude (frena la lectura con la razón) | ~40 tokens, ahorra miles |
| | Búsqueda amplia en un repo con `graphify-out/` | A Claude, 1 vez por sesión | ~40 tokens |
| `PostToolUse` | Salida > 4.000 tokens (pruebas, builds, instalaciones, git log, listados…) | A Claude, 1 vez por tipo y sesión, con el consejo exacto (`pytest -q`, `--silent`…) | ~40 tokens |
| | El mismo archivo leído completo 3 veces sin cambios | A Claude, 1 vez | ~30 tokens |
| `UserPromptSubmit` | Contexto ≥ 40 % (o 250k): sugiere `/clear` si cambias de tema. ≥ 60 % (o 350k): sugiere `/compact` con qué conservar | A ti | 0 tokens |
| `PreCompact` | Al compactar | Al resumen: qué conservar y qué descartar + archivos cambiados | Mejora el resumen |
| `SessionEnd` | Al cerrar | Informe local en `~/.claude/vigia-tokens-datos/informes/AAAA-MM-DD.md` | 0 tokens |
| Línea de estado | Siempre (solo en tu laptop) | `Opus · ctx ▓▓▓▓░░░░░░ 42% ojo (84k) · 5h 23% · 7d 41%` | 0 tokens |
| Agente `explorador` | Cuando Claude o tú lo piden | Busca con Haiku, solo lectura, sin CLAUDE.md, responde en ≤ 200 palabras | Lo caro queda fuera del hilo |
| Agente `auditor-tokens` + skill `/auditoria-tokens` | Cuando lo pides (corre aparte con `context: fork`) | Lista priorizada de cambios con ahorro y riesgo; no edita nada | Solo el resultado vuelve al hilo |

Cambios frente a la propuesta: no hay hook antes de cada comando (solo se avisa cuando una salida realmente salió grande, así no gasta nada cuando está bien) y no se usa `Stop` (cualquier salida en `Stop` reabre el turno y gastaría tokens); el informe va en `SessionEnd`.

## Instalar

El vigía vive dentro del repo `reglas-calidad`, junto al hook de calidad. Primero hay que unir el PR del vigía a `main` (si no, el clon no trae la carpeta `vigia-tokens`).

En tu laptop Windows "eye", un solo comando en PowerShell (necesita Node 18+ y git). Trae o actualiza el repo en `~/.claude/calidad/repo`, instala el hook de calidad, corre las pruebas del vigía y solo si pasan instala el vigía:

```powershell
$r = "$HOME\.claude\calidad\repo"; if (Test-Path "$r\.git") { git -C $r pull --ff-only -q } else { git clone -q https://github.com/jhacc24-max/reglas-calidad $r }; node "$r\instalar.mjs" global; node "$r\vigia-tokens\pruebas\probar.mjs"; if ($LASTEXITCODE -eq 0) { node "$r\vigia-tokens\instalar-vigia.mjs" global } else { Write-Host 'Una prueba del vigía falló: no lo instalé.' -ForegroundColor Red }
```

- Se puede repetir sin duplicar nada; repetirlo también sirve para actualizar el vigía (el hook de calidad se actualiza solo cada día, el vigía no).
- Cada instalador solo agrega o quita sus propias entradas en `settings.json` y respeta las del otro (las pruebas lo comprueban con el instalador real de calidad).
- Antes de escribir guarda un respaldo: `~/.claude/settings.json.respaldo-vigia-<fecha>` (y el de calidad, `settings.json.bak-calidad`).
- Para ver cómo quedaría `settings.json` sin cambiar nada: `node "$HOME\.claude\calidad\repo\vigia-tokens\instalar-vigia.mjs" global --seco`.
- Si ya tienes otra línea de estado, no la toca (usa `--linea-estado-forzar` para reemplazarla).

Para las sesiones en la nube (por repo): `node instalar-vigia.mjs repo <ruta-del-repo>` y haz commit de `.claude/`. Si en la computadora también está la versión global, la del repo no hace nada (sin avisos dobles).

Desinstalar: `node "$HOME\.claude\calidad\repo\vigia-tokens\instalar-vigia.mjs" desinstalar global` (o `desinstalar repo <ruta>`). No toca el hook de calidad.

Medir un repo a mano: `node "$HOME\.claude\vigia-tokens\medir.mjs" <ruta>`.

## Umbrales

En `~/.claude/vigia-tokens/vigia.config.json`. Se conservan al reinstalar.

## Seguridad

- No lee el contenido de `.env` ni lo registra por su nombre (aparece como `(.env)`).
- No guarda contenido de archivos, respuestas de herramientas ni comandos completos: solo ruta corta, tipo de comando y tamaño.
- Del transcript solo lee los números de uso del último mensaje (respaldo cuando no hay línea de estado); no guarda texto. Se puede apagar con `"leerUsoDelTranscript": false`.
- Datos locales en `~/.claude/vigia-tokens-datos/`, fuera de los repos; se borran solos a los 14 días.
- Todos los hooks usan `onFailure: "continue"`: si el vigía falla, Claude Code sigue normal.
- Sin dependencias: solo Node.

## Pruebas

`node pruebas/probar.mjs` (Linux, macOS o Windows) o `pruebas\probar-windows.ps1` (Windows). Usan una carpeta HOME temporal; no tocan tu `~/.claude`. Dentro de este repo prueban la convivencia con el instalador real del hook de calidad (instalar, reinstalar y quitar cada uno).

## Mapa mental

`mapa.md` es el mapa del proyecto. Para verlo en el navegador: `node herramientas/mapa.mjs mapa.md herramientas/simple-mind-map.bundle.js mapa.html` (genera `mapa.html`, que no se sube al repo).
