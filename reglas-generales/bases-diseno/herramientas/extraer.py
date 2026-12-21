#!/usr/bin/env python3
"""Convierte los artefactos de diseño de F (HTML) en archivos livianos que Claude Code lee solo cuando los necesita.
Uso: python3 -I extraer.py <carpeta-con-los-html> <carpeta-bases-diseno>
Espera: patrones-pantalla.html, lenguaje-movimiento.html, sistema-color.html, catalogo-menus.html.
Repetirlo cuando cambie un artefacto: regenera índices y copias sin tocar nada más."""
import json, re, sys, os, shutil

src, dst = sys.argv[1], sys.argv[2]
S = lambda *p: os.path.join(dst, *p)
def leer(n): return open(os.path.join(src, n), encoding='utf8').read()
def escribir(p, txt):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf8').write(txt)
ENVOLTORIO = re.compile(r'^<!doctype html><html><head><meta charset=utf8>.*?</style></head><body>\n', re.S)
def limpio(t):  # quita el envoltorio que agrega el visor de claude.ai
    if ENVOLTORIO.match(t):
        t = ENVOLTORIO.sub('', t, 1)
        t = re.sub(r'\n*</body></html>\s*$', '\n', t)
        t = '<!DOCTYPE html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n</head>\n<body>\n' + t + '</body>\n</html>\n'
    return t
cortar = lambda s, n: (s if len(s) <= n else s[:n - 1].rstrip() + '…')
Q = r"'((?:[^'\\]|\\.)*)'"
D = r'"((?:[^"\\]|\\.)*)"'

# 1. Catálogo Maestro de Patrones de Pantalla
t = leer('patrones-pantalla.html')
datos = json.loads(re.search(r'<script id="data" type="application/json">(.*?)</script>', t, re.S).group(1))
nav = json.loads(re.search(r'<script id="nav" type="application/json">(.*?)</script>', t, re.S).group(1))
sect = re.findall(r"\['(SEC-\d\d)','([^']+)','#[0-9a-f]{6}'\]", t)
escribir(S('patrones-pantalla', 'datos.json'), json.dumps(datos, ensure_ascii=False, separators=(',', ':')))
escribir(S('patrones-pantalla', 'navegacion.json'), json.dumps(nav, ensure_ascii=False, separators=(',', ':')))
escribir(S('patrones-pantalla', 'catalogo.html'), limpio(t))
L = ['# Catálogo Maestro de Patrones de Pantalla (índice)', '',
     'Código: SEC-xx (sector) · MOD-A/B/C (modelo) · SCR-01..10 (pantalla). Fases: SCR-01 a 03 ingreso, 04 a 06 núcleo, 07 a 08 acción crítica, 09 a 10 configuración y cierre.',
     'Detalle completo de un código (componentes, estados, transición, microinteracciones, librería): buscarlo en `datos.json` (pantallas) o `navegacion.json` (menú del modelo), por ejemplo `grep -o \'"id":"SEC-01-MOD-A-SCR-04"[^}]*\' datos.json`. Vista para F: `catalogo.html`.', '']
for sid, sname in sect:
    L.append(f'## {sid} · {sname}')
    for m in sorted([m for m in datos if m['sector'] == sid], key=lambda m: m['letter']):
        nv = nav.get(m['id'], {})
        L.append(f"### {m['id']} · {m['name']} ({m['archetype']}; {m['platformLabel']})")
        L.append(f"- Idea: {cortar(m.get('tagline',''), 180)}")
        if nv: L.append(f"- Menú: {nv.get('name','')}: {cortar(nv.get('concept',''), 160)}")
        L.append('- Pantallas: ' + ' · '.join(f"{s['id'][-6:]} {s['name']}" for s in m['screens']))
    L.append('')
escribir(S('patrones-pantalla', 'indice.md'), '\n'.join(L))

# 2. Lenguaje de movimiento
t = leer('lenguaje-movimiento.html')
js = re.findall(r'<script[^>]*>(.*?)</script>', t, re.S)[-1]
tok = re.search(r'const TOK=`(.*?)`;', js, re.S).group(1)
escribir(S('movimiento', 'motion.tokens.css'), tok.strip() + '\n')
escribir(S('movimiento', 'lenguaje-movimiento.html'), limpio(t))
L = ['# Lenguaje de movimiento (resumen)', '',
     'Tokens listos en `motion.tokens.css` (velocidades, curvas, nivel estándar o expresivo, movimiento reducido). Nunca duraciones ni curvas sueltas. Nivel sutil: no se usa.', '',
     '## Las cinco materias', '| Materia | Curva | Duración | Idea | Uso |', '|---|---|---|---|---|']
for m in re.finditer(r'\{k:"(\w+)",n:"([^"]+)",b:\[([^\]]+)\],d:(\d+),idea:' + D + r',uso:' + D, js):
    L.append(f'| {m.group(2)} (`--a-{m.group(1)}`) | cubic-bezier({m.group(3)}) | {m.group(4)} ms | {m.group(5)} | {m.group(6)} |')
L += ['', '## Movimientos por grupo (nombre de receta · materia · ms · qué hace)']
gi = js.find('const G=[')
grupos = list(re.finditer(r'\{k:"([A-Z0-9]+)",name:"([^"]+)"[^{]*?desc:' + D + r',items:\[', js[gi:]))
for i, g in enumerate(grupos):
    fin = grupos[i + 1].start() if i + 1 < len(grupos) else len(js) - gi
    bloque = js[gi + g.end(): gi + fin]
    L.append(f'### Mov {g.group(1)} · {g.group(2)}')
    L.append(cortar(g.group(3), 200))
    for it in re.finditer(r'\{n:"([^"]+)",t:"([^"]+)",m:"(\w+)",d:(\d+)[^{}]*?T:' + D, bloque):
        L.append(f'- `{it.group(1)}` {it.group(2)} · {it.group(3)} · {it.group(4)} ms · {cortar(it.group(5), 110)}')
L += ['', '## Ajustes recomendados a lo que ya existía (tema · dónde · hoy · propuesta)']
ri = js.find('const REV=['); rf = js.find('];', ri)
for r in re.finditer(r'\[' + D + ',' + D + ',' + D + ',' + D + r'\]', js[ri:rf]):
    L.append(f'- {r.group(1)} ({r.group(2)}): {cortar(r.group(4), 150)}')
L += ['', '## Librerías abiertas de referencia']
fi = js.find('const REFS=['); ff = js.find('];', fi)
for r in re.finditer(r'\[' + D + ',' + D + ',' + D + ',' + D + ',' + D + r'\]', js[fi:ff]):
    L.append(f'- {r.group(1)} (github.com/{r.group(2)}): {cortar(r.group(3), 110)} Grupos: {r.group(5)}')
escribir(S('movimiento', 'lenguaje.md'), '\n'.join(L) + '\n')

# 3. Sistema de color: copia y generador por línea de comandos (misma matemática OKLab)
t = leer('sistema-color.html')
escribir(S('color', 'sistema-color.html'), limpio(t))
js = re.findall(r'<script[^>]*>(.*?)</script>', t, re.S)[-1]
nucleo = js[js.find('  function rgb('): js.find('  var CHECK')]
render = js[js.find('    var ok = toOk(st.base)'): js.find('    var TL = theme(false)')]
cli = ('// Generado por extraer.py desde el artefacto "Sistema de color" de F. No editar a mano.\n'
       '// Uso: node generar-colores.mjs <#color-base o nombre> [analoga|complementaria|dividida|triada] > colores.css\n'
       "var K = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];\n"
       + nucleo +
       "var arg = (process.argv[2] || '#2563EB').toLowerCase(), cmb = (process.argv[3] || 'analoga').toLowerCase();\n"
       "var porNombre = baseDefs.find(function (b) { return b[0].toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '') === arg.normalize('NFD').replace(/[\\u0300-\\u036f]/g, ''); });\n"
       "var st = { base: porNombre ? porNombre[1] : arg.toUpperCase(), combo: ['analoga', 'complementaria', 'dividida', 'triada'].indexOf(cmb) };\n"
       "if (!/^#[0-9A-F]{6}$/.test(st.base)) { console.error('Color no válido. Usa #RRGGBB o un nombre: ' + baseDefs.map(function (b) { return b[0]; }).join(', ')); process.exit(1); }\n"
       "if (st.combo < 0) st.combo = 0;\n"
       + render +
       "var TL = theme(false), TD = theme(true), L = ['/* Sistema de color de F · base ' + st.base + ' · ' + cb.n + ' · modo oscuro con data-theme=\"dark\" en <html> */'];\n"
       "function block(sel, T) { L.push(sel + ' {'); tokDefs.forEach(function (d) { L.push('  ' + d[2] + ': ' + T[d[0]] + ';'); }); }\n"
       "block(':root', TL); L.push('');\n"
       "[['primary', P], ['secondary', S], ['accent', A], ['neutral', N]].forEach(function (x) { K.forEach(function (k) { L.push('  --' + x[0] + '-' + k + ': ' + x[1][k] + ';'); }); });\n"
       "L.push('}'); L.push(''); block('[data-theme=\"dark\"]', TD); L.push('}');\n"
       "console.log(L.join('\\n'));\n")
escribir(S('color', 'generar-colores.mjs'), cli)
bases = re.findall(r"\['([^']+)', '(#[0-9A-F]{6})'\]", js)
escribir(S('color', 'sistema-color.md'), '\n'.join([
 '# Sistema de color (resumen)', '',
 'Un color base genera primario, secundario, acento y neutros (escalas 50 a 950, OKLab) y 22 variables con pareja exacta en claro y oscuro. Modo oscuro: `data-theme="dark"` en `<html>`.',
 'Generar el CSS de una app: `node generar-colores.mjs "#2563EB" complementaria > colores.css` (o un nombre de la lista). Combinaciones: analoga, complementaria, dividida, triada.',
 'Si el repo tiene `docs-base/08-PALETAS-DE-COLOR.md`, manda la paleta elegida ahí; este generador es para elegir o crear una base nueva.', '',
 'Variables: ' + ', '.join(f'`{v}`' for v in re.findall(r"'(--color-[a-z0-9-]+)'", js)), '',
 'Colores base: ' + ', '.join(f'{n} {h}' for n, h in bases), '']))

# 4. Catálogo de menús (comportamientos de menú y cabecera)
t = leer('catalogo-menus.html')
escribir(S('menus', 'catalogo-menus.html'), limpio(t))
js = re.findall(r'<script[^>]*>(.*?)</script>', t, re.S)[0]
R = dict(re.findall(r"(\w+):'([^']+)'", js[js.find('R={'): js.find('};', js.find('R={'))]))
L = ['# Catálogo de menús y cabeceras (resumen)', '',
     'Cada comportamiento se pide por su nombre. Demo en vivo: `catalogo-menus.html` (también en jhacc24-max.github.io/catalogo-menus).', '']
n = 0
for m in re.finditer(r"\{s:'(\w+)',n:" + Q + r"(?:,j:" + Q + r")?,w:" + Q + r",p:" + Q + r",h:" + Q + r",t:" + Q + r",r:\[([^\]]*)\]", js):
    n += 1
    rub = ', '.join(R.get(x.strip("'"), x.strip("'")) for x in m.group(8).split(',') if x)
    L.append(f'{n}. **{m.group(2)}** ({rub}). Cuándo: {cortar(m.group(4), 120)} Pedirlo así: {cortar(m.group(5), 220)} Cómo: {cortar(m.group(6), 160)}')
escribir(S('menus', 'comportamientos.md'), '\n'.join(L) + '\n')
print('listo:', len(datos), 'modelos;', n, 'menús;', len(grupos), 'grupos de movimiento')
