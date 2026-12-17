# Cambio propuesto a la skill iniciar-proyecto

Borrador. Se aplica con el sí del usuario. No hace falta copiar archivos a la skill:
todo sale del repo privado jhacc24-max/reglas-calidad, que siempre tiene la última versión del hook y de las reglas.

## 1. Descripción (frontmatter)
Antes: "... genera CLAUDE.md, .gitignore, .env.example, el hook que protege .env y el subagente de seguridad."
Después: "... genera CLAUDE.md, .gitignore, .env.example, el hook que protege .env, el hook de calidad de código y el subagente de seguridad."

## 2. Paso 3, nueva viñeta al final
> - Hook de calidad (repo jhacc24-max/reglas-calidad): después de copiar `settings.json`, instalarlo en el proyecto para que funcione también en la nube:
>   - Si existe `~/.claude/calidad/repo` (laptop con el hook global): `node ~/.claude/calidad/repo/instalar.mjs repo <proyecto>`.
>   - Si no (por ejemplo en la nube): clonar `https://github.com/jhacc24-max/reglas-calidad` en una carpeta temporal (en la nube, primero agregar el repo a la sesión) y correr `node <carpeta>/instalar.mjs repo <proyecto>`. No instalar el hook global sin permiso del usuario.
>   - El instalador agrega sus entradas a `.claude/settings.json` sin borrar la de `bloquear-env.js` y deja `.claude/calidad/` con el script y las reglas aprendidas.
>   - Luego `node .claude/calidad/revisar.mjs --doctor`; si faltan herramientas, pasa al usuario los comandos (están en HERRAMIENTAS.md del repo). No las instales sin su permiso.

## 3. Paso 7 (Cierre), agregar al resumen
> Di qué herramientas del hook de calidad faltan (según `--doctor`).

## 4. claude-extras.md (lo que va al CLAUDE.md del proyecto), agregar
> ## Calidad de código
> Un hook revisa cada archivo que editas. Si escribe "calidad ·", corrige esos errores antes de seguir. Si escribe "AVISO DE SEGURIDAD", no cambies nada: avisa al usuario. Si escribe "REPETIDO", propón al usuario una regla o lección en una línea y espera su sí.
> Para traer reglas nuevas del repo central: `node .claude/calidad/revisar.mjs --sincronizar` y commit.

Nota: claude-extras.md es un archivo de apoyo de la skill. Si la tarjeta de mejora solo guarda SKILL.md, este punto 4 se puede poner dentro del paso 3 como texto a agregar al CLAUDE.md.
