# Hook de calidad de código

Cada vez que Claude Code edita o crea un archivo, este hook lo revisa solo, fuera del modelo:
1. Arregla el estilo (formato) con la mejor herramienta de ese lenguaje.
2. Busca errores y se los devuelve a Claude en pocas líneas para que los corrija.
3. Si ve una clave filtrada, solo avisa: no toca nada y Claude debe preguntarte.
4. Anota cada error. Si uno se repite (3 veces en 2 días o 2 proyectos), Claude te propone una regla o lección. Solo se agrega con tu sí.

Si el archivo está limpio no escribe nada (0 tokens). Si falta una herramienta, la salta sin fallar.
Funciona en Windows, Linux y Mac (solo necesita Node 18+).

## Instalar
Laptop (Windows, PowerShell), una sola vez:
```
git clone https://github.com/jhacc24-max/reglas-calidad "$HOME\.claude\calidad\repo"
node "$HOME\.claude\calidad\repo\instalar.mjs" global
```
Queda para todos los proyectos. Cada día, al abrir Claude Code, baja solo las reglas y el script nuevos (git pull).

- Un repo, para que funcione también en la nube: `node "$HOME\.claude\calidad\repo\instalar.mjs" repo <carpeta>` y commit de `.claude/`
- Ver qué herramientas faltan: `node "$HOME\.claude\calidad\repo\instalar.mjs" herramientas` (con `--ejecutar` instala las de npm, uv y go)
- Desinstalar: `node "$HOME\.claude\calidad\repo\instalar.mjs" quitar global` o `node "$HOME\.claude\calidad\repo\instalar.mjs" quitar repo <carpeta>` (queda copia de respaldo `settings.json.bak-calidad`)

Si un repo trae su propia copia, la global no corre en ese repo (no revisa dos veces).

## Comandos del script
- `--doctor`: qué herramientas hay y cómo instalar las que faltan.
- `--inicio`: lo corre Claude Code al abrir sesión; muestra las lecciones (máx. 30 líneas) y actualiza el repo central una vez al día (y, si cambiaron, las reglas generales de la laptop).
- `--sincronizar`: copia las reglas centrales y el script al repo actual.
- `--archivo <ruta>`: revisar un archivo a mano.

## Ajustes (`~/.claude/calidad/config.json` o `.claude/calidad/config.json` del repo)
- `formatear` (sí): arreglar estilo. Ojo: la primera vez que toca un archivo viejo puede cambiarlo bastante; conviene un commit aparte "formateo inicial".
- `formatearSql` (no): el formateador de SQL es nuevo; por ahora solo revisa errores en migraciones.
- `revisarSecretos` (sí), `repetir` (3), `ignorar` (partes de ruta a saltar), `noProponer` (reglas que dijiste que no).

## Qué se salta
node_modules, dist, build, .git, vendor, Pods, .gradle, assets/public de Capacitor, archivos .min, lockfiles, .env, binarios y archivos de más de 1.5 MB.

## Dónde queda el historial
- Laptop: `~/.claude/calidad/historial.jsonl` (solo id de la regla, fecha y nombre del proyecto; nunca el código).
- Nube de este canal: `/mnt/project-files/.calidad/`. En otras sesiones de nube se pierde al cerrar; lo aprendido de verdad vive en el repo central.

## Archivos
- `calidad/revisar.mjs`: el hook.
- `instalar.mjs`: el instalador.
- `reglas-central/`: reglas aprendidas y lecciones (ver su README).
- `HERRAMIENTAS.md`: herramienta por lenguaje y cómo instalarla.
- `iniciar-proyecto-cambio.md`: cambio para que los proyectos nuevos lo traigan solo.
- `mapa.md`: mapa mental del proyecto.
- `reglas-generales/`: tus reglas de siempre (CLAUDE.md global, reglas por tipo de archivo) y bases de diseño (patrones de pantalla, movimiento, color, menús, informes), con su instalador `instalar-reglas.mjs`. Ver su README.
- `probar-windows.ps1`: prueba en Windows con archivos de ejemplo.
- `vigia-tokens/`: vigía de tokens (avisa y propone cómo gastar menos tokens). Se instala junto con este hook en un solo comando: ver `vigia-tokens/README.md`.

## Probado (16-dic-2026, Linux en la nube)
TS, JS, HTML, CSS, JSON, Python, SQL, XML Android, VBA, Bash, YAML de GitHub Actions, Markdown, TOML, .bat y claves. Archivo limpio: sin salida. Sin herramientas: no falla. Instalar dos veces: no duplica. Quitar: deja settings como estaba.
Falta probar: Windows real, Kotlin, Java, Swift, PowerShell, Dockerfile y C# (sus herramientas no estaban instaladas aquí).
