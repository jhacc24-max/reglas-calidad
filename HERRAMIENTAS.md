# Herramientas que usa el hook

Revisadas el 16-dic-2026: todas tienen cambios en diciembre de 2026 salvo actionlint (abril 2026, estable) y yamllint (septiembre 2026).
Si falta alguna, el hook la salta sin fallar. `node <ruta>/revisar.mjs --doctor` muestra cuáles faltan.

## Requisitos base
- Node 18 o más (ya lo tienes por tus apps).
- uv para las de Python: Windows `winget install astral-sh.uv` · Linux `curl -LsSf https://astral.sh/uv/install.sh | sh`
- Go solo para betterleaks, shfmt y actionlint: Windows `winget install GoLang.Go` · Linux `apt install golang` (o desde go.dev)

## Por lenguaje
| Lenguaje | Arregla estilo | Encuentra errores | Instalar (Windows y Linux igual) |
|---|---|---|---|
| JS, TS, JSX, TSX, Vue, Svelte | oxfmt | oxlint (si falta: Biome) | `npm i -g oxfmt oxlint` |
| JSON | oxfmt | revisión interna | ya incluido |
| CSS, SCSS, Less | oxfmt | Biome (CSS) | `npm i -g @biomejs/biome` |
| HTML | oxfmt | html-validate | `npm i -g html-validate` |
| SQL Supabase / Postgres | (apagado; `formatearSql: true` lo prende) | Postgres Language Server | `npm i -g @postgres-language-server/cli` |
| Python | Ruff | Ruff | `uv tool install ruff` |
| Markdown | rumdl | rumdl | `uv tool install rumdl` |
| YAML | oxfmt | yamllint (+ actionlint en .github/workflows) | `uv tool install yamllint` · `go install github.com/rhysd/actionlint/cmd/actionlint@latest` |
| TOML | tombi | tombi | `npm i -g tombi` |
| Bash | shfmt | ShellCheck | `go install mvdan.cc/sh/v3/cmd/shfmt@latest` · `uv tool install shellcheck-py` |
| Kotlin y .gradle.kts | ktlint | ktlint | releases de github.com/pinterest/ktlint |
| Java (Android, estilo AOSP de 4 espacios) | google-java-format | PMD (opcional) | releases de cada proyecto en GitHub (necesitan Java) |
| XML Android | — | xmllint o revisión interna | Linux `apt install libxml2-utils`; en Windows basta la interna |
| Swift (iOS) | SwiftFormat | SwiftLint | solo Mac: `brew install swiftformat swiftlint` |
| VBA / Excel (.bas .cls .frm .vbs) | — | revisión interna (Option Explicit, On Error Resume Next, Select/Activate) | ya incluido. Para revisar el proyecto entero: xlflow (`winget install HarumiWeb.Xlflow`, comando `xlflow lint`) |
| PowerShell | — | PSScriptAnalyzer | `Install-Module PSScriptAnalyzer -Scope CurrentUser` |
| .bat / .cmd | — | revisión interna (borrados peligrosos) | no hay herramienta activa; se suma a lecciones |
| Dockerfile | — | hadolint | releases de github.com/hadolint/hadolint |
| C# | CSharpier | — | `dotnet tool install -g csharpier` |
| C/C++, Go, Rust | clang-format, gofmt, rustfmt | — | vienen con LLVM, Go y Rust |
| Reglas aprendidas | — | ast-grep | `npm i -g @ast-grep/cli` |
| Claves filtradas (cualquier archivo) | nunca toca | Betterleaks + revisión interna (Supabase sb_secret_, service_role, GitHub, Stripe, AWS, Google, llaves privadas) | `go install github.com/betterleaks/betterleaks/v2@latest` |

## Lo que no tiene herramienta
- .gradle en Groovy: no hay un revisor ligero y activo; se revisa al compilar. Los .gradle.kts sí pasan por ktlint.
- .bat: ninguna herramienta mantenida; solo la revisión interna y las lecciones.
