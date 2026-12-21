# Sistema de color (resumen)

Un color base genera primario, secundario, acento y neutros (escalas 50 a 950, OKLab) y 22 variables con pareja exacta en claro y oscuro. Modo oscuro: `data-theme="dark"` en `<html>`.
Generar el CSS de una app: `node generar-colores.mjs "#2563EB" complementaria > colores.css` (o un nombre de la lista). Combinaciones: analoga, complementaria, dividida, triada.
Si el repo tiene `docs-base/08-PALETAS-DE-COLOR.md`, manda la paleta elegida ahí; este generador es para elegir o crear una base nueva.

Variables: `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-primary`, `--color-on-primary`, `--color-primary-soft`, `--color-on-primary-soft`, `--color-secondary`, `--color-on-secondary`, `--color-secondary-soft`, `--color-on-secondary-soft`, `--color-accent`, `--color-on-accent`, `--color-accent-soft`, `--color-on-accent-soft`, `--color-success`, `--color-warning`, `--color-error`, `--color-info`

Colores base: Rojo #DC2626, Coral #F4623A, Naranja #EA580C, Ámbar #D97706, Amarillo #EAB308, Lima #65A30D, Verde #16A34A, Esmeralda #059669, Turquesa #0D9488, Cian #0891B2, Celeste #0EA5E9, Azul #2563EB, Índigo #4F46E5, Violeta #7C3AED, Púrpura #9333EA, Fucsia #C026D3, Magenta #DB2777, Rosa #E11D48, Vino #9F1239, Terracota #B4532A, Café #7C4A2D, Oliva #6B7A2A, Bosque #1F6B45, Petróleo #155E75, Marino #1E3A8A, Pizarra #475569, Grafito #3F3F46
