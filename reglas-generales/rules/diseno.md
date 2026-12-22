---
paths:
  - "**/*.{tsx,jsx,vue,svelte,astro,html,css,scss}"
  - "**/res/**/*.xml"
  - "**/tailwind.config.*"
  - "docs-base/**"
---
# Diseño (carga solo al tocar pantallas o estilos)

## Bases que ya existen (úsalas sin que te las pida)
Antes de diseñar una pantalla, un menú, un color o una animación, lee el índice `bases-diseno/README.md` y solo el archivo que necesites:
- En un repo: `.claude/bases-diseno/`. En la laptop: `~/.claude/bases-diseno/`.
- Patrones de pantalla (24 modelos, códigos SEC-xx-MOD-x-SCR-xx), lenguaje de movimiento y tokens, generador del sistema de color, 33 comportamientos de menú, informes técnicos.
- Kit del repo en `docs-base/`: paletas (roles `var(--hero)`, `var(--tint)`…, nunca hex sueltos), íconos, efectos de flujo, pantallas de ingreso, movimientos, catálogo de motion. Si falta `docs-base/`, tráelo con la skill kit-documentos-base.
- Fuentes: skill fuentes-exactas (y fuentes-a-medida). Capas en movimiento: skill capas-de-imagen.
Si una base no está a mano, dilo y usa la más parecida; no inventes desde cero.

## Reglas
- Modo claro y oscuro en todas las pantallas, con botón para cambiar y respetando el modo del sistema. Revisa contraste en los dos.
- Imagen antes que código: pantalla nueva = mockup aprobado primero (claro y oscuro).
- Todo se mueve: cada interacción con la animación de MOTION; duraciones y curvas solo con sus tokens.
- Nada común: evita la plantilla de tarjetas cuadradas y menú plano.
- Táctil cómodo en Android (zonas de 48 dp) y usable con mouse y teclado en Windows.
- Textos de pantalla cortos y claros (skill textos-de-pantalla).
- Lo que verá la gente (pantalla, landing, informe): primero una versión que funcione de punta a punta y luego mejórala. Cuando creas que terminaste, tómalo como primer borrador: pide a un subagente nuevo que lo critique como un experto exigente y haz otra pasada completa. Una ronda; una segunda solo si la primera encontró problemas de fondo.
