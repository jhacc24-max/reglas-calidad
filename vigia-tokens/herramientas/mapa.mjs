// Genera mapa.html (simple-mind-map, MIT) a partir de mapa.md, con relaciones y colores por estado.
// Uso: node herramientas/mapa.mjs <mapa.md> <simple-mind-map-bundle.js> <salida.html>
import fs from 'node:fs';

const [, , fuente, bundle, salida] = process.argv;
const md = fs.readFileSync(fuente, 'utf8').replace(/^---[\s\S]*?---\s*/, '');
const color = (t) => (t.startsWith('✅') ? '#2e7d32' : t.startsWith('🔄') ? '#b26a00' : t.startsWith('❓') ? '#c62828' : t.startsWith('⏳') ? '#546e7a' : null);
const limpio = (t) => t.replace(/^[✅🔄⏳❓]\s*/u, '').trim();

let uid = 0;
const raiz = { data: { text: '', uid: 'n0' }, children: [] };
const porTexto = new Map();
let rama = null;
let seccion = null;
const relaciones = [];
const resumenes = [];
for (const linea of md.split(/\r?\n/)) {
  let m;
  if ((m = /^# (.+)/.exec(linea))) { raiz.data.text = m[1]; continue; }
  if ((m = /^## (.+)/.exec(linea))) {
    seccion = m[1];
    if (seccion === 'Relaciones' || seccion === 'Resúmenes') { rama = null; continue; }
    rama = { data: { text: seccion, uid: 'n' + ++uid }, children: [] };
    raiz.children.push(rama);
    porTexto.set(seccion, rama);
    continue;
  }
  if ((m = /^- (.+)/.exec(linea))) {
    if (seccion === 'Relaciones') { const r = /^(.+?) -> (.+?) : (.+)$/.exec(m[1]); if (r) relaciones.push(r.slice(1)); continue; }
    if (seccion === 'Resúmenes') { const r = /^(.+) : (.+)$/.exec(m[1]); if (r) resumenes.push([r[1].split(' + '), r[2]]); continue; }
    if (!rama) continue;
    const t = m[1];
    const nodo = { data: { text: t, uid: 'n' + ++uid }, children: [] };
    const c = color(t);
    if (c) { nodo.data.fillColor = c; nodo.data.color = '#ffffff'; nodo.data.borderColor = c; }
    rama.children.push(nodo);
    porTexto.set(limpio(t), nodo);
  }
}
const faltan = [];
for (const [a, b, etiqueta] of relaciones) {
  const x = porTexto.get(a.trim()), y = porTexto.get(b.trim());
  if (!x || !y) { faltan.push(`${a} -> ${b}`); continue; }
  (x.data.associativeLineTargets ||= []).push(y.data.uid);
  (x.data.associativeLineText ||= {})[y.data.uid] = etiqueta;
}
// Resumen: se dibuja como llave sobre la rama que contiene las hojas agrupadas.
for (const [hojas, texto] of resumenes) {
  const r = raiz.children.find((b) => b.children.some((h) => hojas.includes(limpio(h.data.text))));
  if (r) r.data.generalization = [{ text: texto }];
}
if (faltan.length) console.error('Relaciones sin nodo:', faltan.join('; '));

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${raiz.data.text} · mapa mental</title>
<meta name="claude:search" content="Mapa mental del proyecto ${raiz.data.text}. Muestra sus ramas, el estado de cada tarea por color (listo, en curso, pendiente, duda) y líneas de relación entre ramas. Fondo oscuro, solo lectura.">
<style>html,body{margin:0;height:100%;background:#0f1724;color:#e6edf3;font-family:system-ui,sans-serif}
#mapa{position:fixed;inset:0}#ley{position:fixed;left:12px;bottom:12px;font-size:12px;background:#1b2433cc;padding:8px 10px;border-radius:8px}
#ley span{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 4px 0 10px;vertical-align:middle}</style></head>
<body><div id="mapa"></div>
<div id="ley">Estado:<span style="background:#2e7d32"></span>listo<span style="background:#b26a00"></span>en curso<span style="background:#546e7a"></span>pendiente<span style="background:#c62828"></span>duda · Generado ${new Date().toISOString().slice(0, 10)}</div>
<script>${fs.readFileSync(bundle, 'utf8')}</script>
<script>
const datos = ${JSON.stringify(raiz)};
new window.MindMap({
  el: document.getElementById('mapa'), data: datos, layout: 'logicalStructure', readonly: true,
  themeConfig: { backgroundColor: '#0f1724', lineColor: '#5b6b82', associativeLineColor: '#f2b84b', associativeLineActiveColor: '#ffd27a', associativeLineTextColor: '#f2b84b', associativeLineTextFontSize: 12,
    root: { fillColor: '#3949ab', color: '#fff', borderColor: '#3949ab' }, second: { fillColor: '#1e2a3d', color: '#e6edf3', borderColor: '#5b6b82' }, node: { color: '#e6edf3' },
    generalization: { fillColor: '#2a2140', color: '#e6d5ff', borderColor: '#8e6bd8' }, generalizationLineColor: '#8e6bd8' }
});
</script></body></html>`;
fs.writeFileSync(salida, html);
console.log(`Listo: ${salida} (${relaciones.length - faltan.length} relaciones, ${resumenes.length} resúmenes)`);
