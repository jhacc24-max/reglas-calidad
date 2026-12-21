# Bases de diseño de F (léelas antes de diseñar; no inventes desde cero)

Cada app o web nueva se arma con estas piezas. Lee solo el archivo que la tarea necesita.

| Necesito | Archivo | Para F (vista) |
|---|---|---|
| Elegir la estructura de una pantalla o un flujo completo (24 modelos × 10 pantallas, códigos SEC-xx-MOD-x-SCR-xx) | `patrones-pantalla/indice.md`; detalle de un código en `datos.json` y `navegacion.json` | `patrones-pantalla/catalogo.html` |
| Animaciones: velocidades, curvas, nivel estándar o expresivo, 5 materias, recetas por grupo | `movimiento/motion.tokens.css` y `movimiento/lenguaje.md` | `movimiento/lenguaje-movimiento.html` |
| Colores de una app desde un color base, claro y oscuro | `node color/generar-colores.mjs "#2563EB" complementaria` y `color/sistema-color.md` | `color/sistema-color.html` |
| Menú o cabecera con comportamiento (33, se piden por nombre) | `menus/comportamientos.md` | `menus/catalogo-menus.html` |
| Informe técnico o documento formal para imprimir | `informes-tecnicos/README.md`, `tokens.json`, `componentes.css` | — |

Además, en cada repo con `docs-base/` (kit de documentos base; si falta, trae el kit con la skill kit-documentos-base): paletas (`docs-base/paletas/`), íconos (`docs-base/iconos/`), efectos de flujo, pantallas de ingreso, movimientos de interacción, app de pedidos y catálogo de motion.
Fuentes: skill fuentes-exactas (y fuentes-a-medida). Capas en movimiento para landing y videos: skill capas-de-imagen.

## Cómo combinarlas
1. Pantalla nueva: busca el modelo más parecido en `indice.md` y adapta su estructura y su menú; dilo con su código.
2. Color: la paleta elegida en `docs-base/08-PALETAS-DE-COLOR.md`; si no hay, genera una con `generar-colores.mjs` y pásale a F 2 o 3 opciones.
3. Movimiento: solo tokens de `motion.tokens.css`, nivel estándar o expresivo; cada interacción con una receta de `lenguaje.md` o del catálogo de motion.
4. Menú: uno de `comportamientos.md`, por su nombre.
5. Siempre modo claro y oscuro, Android y Windows.

Si F te da un código (por ejemplo SEC-05-MOD-B-SCR-04), el nombre de una receta de movimiento o de un menú, búscalo aquí antes de preguntar.

## Actualizar
Los HTML vienen de los artefactos de F en claude.ai. Si F cambia uno, baja de nuevo sus HTML y corre `python3 -I herramientas/extraer.py <carpeta-con-los-html> .`
