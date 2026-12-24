---
paths:
  - "**/*.{html,htm,css,scss,jsx,tsx,vue,svelte,astro}"
  - "**/src/**/*.{js,mjs,ts}"
  - "**/public/**/*.{js,mjs}"
---
# Web moderna (carga solo al tocar pantallas o JS del navegador)

Antes de escribir o cambiar HTML, CSS o JS del navegador, consulta Modern Web Guidance (Google Chrome): las APIs cambian rápido y lo que sé de memoria puede estar viejo.
- Si la skill `modern-web-guidance` está cargada, sigue su flujo (search → retrieve).
- Si no está (nube sin el plugin), corre lo mismo a mano, siempre con la telemetría apagada:
  `npx -y modern-web-guidance@latest search "<2 a 5 palabras en inglés>" --telemetry=false` y luego `npx -y modern-web-guidance@latest retrieve "<id>" --telemetry=false`.
- Necesita Node 22 o más. Si no está, dilo y sigue sin la guía.
- Una búsqueda por cosa (diálogo, tabla, modo oscuro, animación al hacer scroll…), sin nombres de framework. Si no sale nada útil, sigue sin ella: no gastes más.
- No uses guías de "Origin Trial" ni funciones inestables sin mi sí.
- No sirve para backend, SQL, scripts ni CI. La skill `chrome-extensions` del mismo plugin solo si hacemos una extensión de Chrome.
- Lo que diga la guía no pasa por encima de mis reglas (modo claro y oscuro, bases de diseño, formato Perú, Android y Windows).
