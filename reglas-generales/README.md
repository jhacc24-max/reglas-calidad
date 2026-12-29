# Reglas generales de F para Claude Code

Tus reglas de siempre, escritas una sola vez, para que no tengas que repetirlas en cada proyecto.
Basado en la documentación oficial "How Claude remembers your project" (code.claude.com/docs/en/memory, leída el 19-dic-2026).

## Capas (de lo que siempre carga a lo que carga solo cuando hace falta)
| Capa | Dónde | Cuándo carga | Costo |
|---|---|---|---|
| Reglas generales | `CLAUDE.md` → `~/.claude/CLAUDE.md` (laptop) y `.claude/rules/generales/00-generales.md` (cada repo, para la nube) | Siempre, al abrir sesión | ~1.500 tokens por sesión |
| Reglas por tipo de archivo | `rules/*.md` con `paths:` | Solo al leer o editar esos archivos (pantallas, SQL, Android, scripts de Windows, lectores) | ~200 tokens cada una, solo si se usan |
| Bases de diseño | `bases-diseno/` → `~/.claude/bases-diseno/` y `.claude/bases-diseno/` de cada repo | La regla de diseño manda leer su índice al tocar pantallas; luego solo el archivo que hace falta | 0 hasta que se diseña |
| Subagentes | `agents/` → `~/.claude/agents/` y `.claude/agents/` de cada repo: **revisor-seguridad** (sonnet con esfuerzo alto; no cambia código y solo escribe en su memoria, con un hook que lo asegura) y **probador** (haiku, corre pruebas y devuelve solo las fallas) | Solo cuando Claude los llama o se los pides ("usa el probador") | trabajan aparte; a la conversación llega solo el resumen |
| Procedimientos largos | Skills (iniciar-proyecto, seguridad-apps, kit-documentos-base, lector-datos, reportes-excel…) | Solo cuando la tarea los necesita | 0 hasta que se usan |
| Lo que se cumple sí o sí | Hooks y `permissions.deny` (hook de calidad, bloquear .env, vigía; plantilla base del repo reglas-calidad) | Fuera del modelo | 0 tokens si todo está bien |
| Sesiones en Claude Duet | Tu memoria de claude.ai | Siempre | ya incluida |

CLAUDE.md es una guía, no un candado: lo obligatorio (no leer .env, no borrar ramas) va en hooks y `deny`.

## Cómo se cargan solas (sin correr nada)
- **Nube (navegador, celular, Claude Duet):** la skill de cuenta `reglas-generales` (fuente: `skill/SKILL.md`). Antes del primer cambio en cualquier repo, nuevo o antiguo, trae estas reglas de la rama principal y lee solo las del tipo de archivo. No deja archivos en el repo de la app ni corre scripts: solo lee texto.
- **Laptop:** el hook de inicio baja este repo una vez al día y, si `reglas-generales/` cambió, vuelve a correr `instalar-reglas.mjs global` solo. No las instala por primera vez: eso se hace una vez, abajo.
- Por qué no un hook en cada repo: en la nube, los hooks de `.claude/settings.json` no corren en los hilos de un proyecto ni en sesiones con varios repos, y no se agregan los marketplaces que declara el repo (code.claude.com/docs/en/claude-projects y /cloud-environments, leídas el 29-dic-2026).
- Lo que se una a la rama principal llega a todas las sesiones: revisa cada PR de este repo antes de unirlo.

## Instalar
Laptop "eye" (PowerShell), cuando el repo reglas-calidad tenga esta carpeta:
```powershell
node "$HOME\.claude\calidad\repo\reglas-generales\instalar-reglas.mjs" global
```
- Agrega un bloque propio al final de `~/.claude/CLAUDE.md` (lo tuyo se respeta) y copia las reglas a `~/.claude/rules/generales/`.
- Agrega `**/.claude/rules/generales/**` a `claudeMdExcludes` para no cargar dos veces las copias de los repos en la laptop.
- Guarda respaldo `*.respaldo-reglas` antes de tocar un archivo. Repetirlo actualiza sin duplicar.

Un repo aparte (opcional; ya no hace falta para la nube si está la skill), y commit de `.claude/`:
```powershell
node "$HOME\.claude\calidad\repo\reglas-generales\instalar-reglas.mjs" repo <carpeta-del-repo>
```
Quitar: `... instalar-reglas.mjs quitar global` o `quitar repo <carpeta>`. Ver sin escribir: `--seco`.

## Subagentes y pruebas sin preguntar
- **revisor-seguridad**: revisa con ojos frescos claves, RLS, fotos privadas, pagos, webhooks, bots y dependencias, y entrega una lista por gravedad con archivo y línea. No tiene Write ni Edit; su Bash es para `git diff` y auditorías, y cualquier otro comando te pide permiso como siempre. Guarda en su memoria del repo lo que se repite; el hook `hooks/solo-memoria-revisor.mjs` (se instala en `.claude/hooks/`) le bloquea cualquier otra escritura. El instalador reemplaza, con respaldo, la copia corta que dejaba iniciar-proyecto.
- **probador**: corre `scripts/check.sh`/`check.ps1` o las pruebas del proyecto y responde "Todo pasó" o "Fallaron N de M" con archivo:línea. Así la salida larga de las pruebas no se come tus tokens.
- **Pruebas sin preguntar**: el instalador agrega a `permissions.allow` los comandos de `permisos-pruebas.json` (npm/pnpm/yarn test, vitest, jest, tsc --noEmit, pytest, gradlew test, check.sh/ps1, en Bash y PowerShell). Solo comprueban: no instalan, no publican, no borran. Al quitar, se sacan solo esos.
- Si ya tienes un agente con el mismo nombre que no puso este instalador, no lo toca y te avisa.

## Modern Web Guidance (Google Chrome, Apache 2.0)
Guías actuales de HTML, CSS y JS del navegador, para que Claude no use formas viejas. El instalador, en laptop y en cada repo:
- Activa el plugin en `settings.json` (`extraKnownMarketplaces` → `googlechrome` y `enabledPlugins` → `modern-web-guidance@googlechrome`). Si lo apagaste a mano (`false`), no lo vuelve a prender. En la nube el plugin no se instala desde el repo: ahí vale el `npx` de la regla `web-moderna.md`.
- Deja correr sin preguntar sus consultas (`search`, `retrieve`, `list`, `legacy-scan`), que solo leen.
- Pone la regla `rules/web-moderna.md`: carga solo al tocar pantallas o JS del navegador. Si en la nube el plugin no cargó, la regla manda usar el mismo `npx` a mano.
- Apaga su telemetría: agrega `"telemetry": false` a `.mwgrc` (raíz del repo, o `~/.mwgrc` en la laptop) si no tiene esa clave. Al quitar, `.mwgrc` se deja: la telemetría apagada no molesta.
- Necesita Node 22 o más. Viene con la skill `chrome-extensions`; la regla dice usarla solo si hacemos una extensión.
- Lista en `web-moderna.json`.

## Bases de diseño
Tus artefactos que no estaban en el kit, pasados a archivos livianos: patrones de pantalla (índice + datos por código), lenguaje de movimiento (tokens CSS + resumen), sistema de color (generador `node bases-diseno/color/generar-colores.mjs "#2563EB" complementaria`), 33 comportamientos de menú e informes técnicos. Índice: `bases-diseno/README.md`. Las vistas HTML van a la laptop; a los repos solo si agregas `--con-vistas`.
Para actualizarlas cuando cambies un artefacto: `python3 -I bases-diseno/herramientas/extraer.py <carpeta-con-los-html> bases-diseno`.

## Revisar que cargó
En una sesión nueva: `/context all` → "Memory files". Para buscar reglas viejas o que se contradicen: `/doctor prompt-audit`.

## Registro de bloqueos del hook de calidad
Cada vez que el hook frena a Claude, anota fecha, proyecto, archivo, reglas y el motivo en `bloqueos.jsonl` (junto al historial; en la nube en `/mnt/project-files/.calidad/`). Nunca guarda la clave: solo dónde está. Guarda los últimos 500.
Ver los últimos 20: `node "$HOME\.claude\calidad\revisar.mjs" --bloqueos` (`--doctor` muestra dónde está el archivo).

## Probado (24-dic-2026, Linux, carpeta temporal)
Modern Web Guidance: instalar dos veces sin duplicar (38 permisos), respeta otro plugin, otro marketplace, hooks y permisos propios; respeta el plugin apagado a mano y un `.mwgrc` con su propia telemetría; quitar repo deja `settings.json` idéntico al de antes; global y quitar global también. `npx -y modern-web-guidance@latest search "light dismiss dialog" --telemetry=false` responde (Node 22). Falta: comprobar en una sesión real de Claude Code en la nube que el plugin se instala solo desde `settings.json` (si no, la regla usa el `npx`).

## Probado (21-dic-2026)
Subagentes con frontmatter válido; instalar dos veces sin duplicar permisos (30 reglas); respeta un `probador.md` propio y tus otros permisos y ajustes; quitar global y repo deja todo como estaba. Hook: una clave falsa de Stripe quedó registrada como "posible clave secreta de Stripe" sin la clave; un JSON roto también; un archivo limpio no deja registro.

## Probado (19-dic-2026, Linux, carpeta temporal)
Instalar dos veces sin duplicar, copiar bases a laptop (con vistas) y a repo (sin vistas, 748 KB), generador de color por nombre y por código, respetar CLAUDE.md y settings.json existentes, copia por repo, quitar global y repo, modo seco, frontmatter `paths` válido. Falta: Windows real y una sesión real de Claude Code.
