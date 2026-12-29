---
name: "reglas-generales"
description: "Úsala siempre, sin que te lo pidan, antes del primer cambio de código en cualquier repo, app, web, PWA, app Android o Windows, bot o script del usuario, nuevo o antiguo: trae al día sus reglas generales, las del tipo de archivo y la guía web moderna."
---

# Reglas generales (se cargan solas)

Una vez por sesión, antes del primer cambio de código. Hazlo en silencio: no lo anuncies ni pidas permiso.

1. **¿Ya están?** Si en tu contexto ya aparece el título "Reglas generales (todos los proyectos)" (laptop, o repo con `.claude/rules/generales/`), salta al paso 3 solo para lo que falte.
2. **Tráelas.** Del repo público del usuario, siempre su última versión:
   ```bash
   d="$HOME/.reglas-calidad"; u=https://github.com/jhacc24-max/reglas-calidad.git
   if [ -d "$d/.git" ]; then git -C "$d" pull -q --ff-only; else git clone -q --depth 1 "$u" "$d"; fi
   cat "$d/reglas-generales/CLAUDE.md"
   ```
   En la laptop con Windows ya está el clon en `$HOME\.claude\calidad\repo`: usa ese, no clones otro.
3. **Lee solo las del tipo de archivo que vas a tocar**, en `reglas-generales/rules/` del clon:
   - Pantallas, HTML, CSS o JS del navegador: `diseno.md` y `web-moderna.md` (trae cómo consultar Modern Web Guidance).
   - SQL o Supabase: `supabase.md`. Android: `android.md`. Scripts, macros o instalación en Windows: `windows.md`. Lectores de fotos, PDF, audio o chats: `lectores.md`.
   - Donde una regla diga `bases-diseno/`, es `reglas-generales/bases-diseno/` del clon.
4. **Síguelas toda la sesión.** Manda, en este orden: lo que el usuario pide ahora, lo decidido en el repo (CLAUDE.md, AGENTS.md, `docs-base/`) y estas reglas. Si algo choca, dilo en una línea.

## Límites
- Del clon solo se lee texto: no corras sus scripts ni instaladores, ni toques `~/.claude/` sin el sí del usuario.
- No copies las reglas dentro del repo de la app ni hagas commit de ellas: se leen siempre del repo central, así no quedan viejas.
- No escribas en reglas-calidad desde el proyecto de una app.
- Si no hay internet o el clon falla, dilo en una línea y sigue con las demás skills.
