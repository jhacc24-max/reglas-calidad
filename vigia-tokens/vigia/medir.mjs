// Vigía de tokens: mide lo que Claude Code carga siempre al empezar una sesión.
// Uso por consola: node medir.mjs [carpeta-del-proyecto] [--json]
// Solo lee CLAUDE.md, reglas, skills y agentes (nunca .env ni otros archivos).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { aTokens, cargarConfig, normal } from './comun.mjs';

function leer(p) {
  try { return fs.readFileSync(p, 'utf8'); } catch { return null; }
}

function frontmatter(txt) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(txt || '');
  if (!m) return { datos: {}, cuerpo: txt || '' };
  const datos = {};
  let clave = null;
  for (const linea of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_-]+):\s*(.*)$/.exec(linea);
    if (kv) { clave = kv[1]; datos[clave] = kv[2].replace(/^["']|["']$/g, ''); }
    else if (clave && /^\s+\S/.test(linea)) datos[clave] += ' ' + linea.trim();
  }
  return { datos, cuerpo: txt.slice(m[0].length) };
}

function archivosMd(dir, max = 200) {
  const out = [];
  const pila = [dir];
  while (pila.length && out.length < max) {
    const d = pila.pop();
    let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) pila.push(p);
      else if (e.name.toLowerCase().endsWith('.md')) out.push(p);
    }
  }
  return out;
}

// Archivos importados con @ruta dentro de un CLAUDE.md (se cargan junto con él).
function importados(txt, base) {
  const out = [];
  for (const m of (txt || '').matchAll(/(^|\s)@([~.\w/\\-][^\s]*)/gm)) {
    let r = m[2];
    if (r.startsWith('~')) r = path.join(os.homedir(), r.slice(1));
    const p = path.resolve(base, r);
    if (/\.env/i.test(path.basename(p))) continue;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) out.push(p);
  }
  return out;
}

export function medirProyecto(dirProyecto, opciones = {}) {
  const cfg = { ...(cargarConfig().inicio || {}), ...opciones };
  const home = opciones.home || os.homedir();
  const items = [];
  const avisos = [];
  const vistos = new Set();

  const agregarMemoria = (p, tipo) => {
    const clave = normal(p).toLowerCase();
    if (vistos.has(clave)) return;
    const txt = leer(p);
    if (txt === null) return;
    vistos.add(clave);
    const lineas = txt.split(/\r?\n/).length;
    items.push({ tipo, ruta: p, lineas, tokens: aTokens(txt.length), siempre: true });
    if (tipo === 'CLAUDE.md') {
      if (lineas > cfg.claudeMdLineasTope) avisos.push(`${path.basename(path.dirname(p))}/${path.basename(p)} tiene ${lineas} líneas (tope ${cfg.claudeMdLineasTope}): pasa lo que no se usa siempre a .claude/rules/ con "paths:" o a una skill.`);
      else if (lineas > cfg.claudeMdLineasAviso) avisos.push(`${path.basename(path.dirname(p))}/${path.basename(p)} tiene ${lineas} líneas (meta ≤ ${cfg.claudeMdLineasAviso}).`);
    }
    for (const imp of importados(txt, path.dirname(p))) agregarMemoria(imp, 'importado con @');
  };

  // CLAUDE.md del usuario, del proyecto y de carpetas superiores.
  agregarMemoria(path.join(home, '.claude', 'CLAUDE.md'), 'CLAUDE.md');
  let d = path.resolve(dirProyecto);
  for (let i = 0; i < 6; i++) {
    for (const n of ['CLAUDE.md', path.join('.claude', 'CLAUDE.md'), 'CLAUDE.local.md']) agregarMemoria(path.join(d, n), 'CLAUDE.md');
    const padre = path.dirname(d);
    if (padre === d || normal(d).toLowerCase() === normal(home).toLowerCase()) break;
    d = padre;
  }

  // Reglas: sin "paths:" se cargan siempre.
  for (const base of [path.join(home, '.claude', 'rules'), path.join(dirProyecto, '.claude', 'rules')]) {
    for (const p of archivosMd(base)) {
      const txt = leer(p) || '';
      const { datos } = frontmatter(txt);
      const siempre = !datos.paths;
      items.push({ tipo: siempre ? 'regla (siempre)' : 'regla (con paths)', ruta: p, lineas: txt.split(/\r?\n/).length, tokens: siempre ? aTokens(txt.length) : 0, siempre });
    }
  }
  const reglasSiempre = items.filter((x) => x.tipo === 'regla (siempre)');
  if (reglasSiempre.length) {
    const t = reglasSiempre.reduce((a, x) => a + x.tokens, 0);
    if (t > 1500) avisos.push(`${reglasSiempre.length} reglas sin "paths:" cargan ~${t} tokens en cada sesión: agrega "paths:" a las que solo aplican a ciertos archivos.`);
  }

  // Skills: su descripción va en cada turno; el cuerpo solo al usarlas.
  const skills = [];
  for (const base of [path.join(home, '.claude', 'skills'), path.join(dirProyecto, '.claude', 'skills')]) {
    let ents = [];
    try { ents = fs.readdirSync(base, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      if (!e.isDirectory()) continue;
      const p = path.join(base, e.name, 'SKILL.md');
      const txt = leer(p);
      if (txt === null) continue;
      const { datos, cuerpo } = frontmatter(txt);
      const desc = `${datos.description || ''} ${datos.when_to_use || ''}`.trim();
      const listado = datos['disable-model-invocation'] === 'true' ? 0 : Math.min(desc.length, 1536);
      const lineasCuerpo = cuerpo.split(/\r?\n/).length;
      skills.push({ nombre: e.name, desc: listado, lineasCuerpo, fork: datos.context === 'fork' });
      items.push({ tipo: 'skill (descripción)', ruta: p, lineas: 0, tokens: aTokens(listado + e.name.length + 4), siempre: true });
      if (listado > cfg.skillDescripcionCaracteresAviso) avisos.push(`La skill "${e.name}" tiene ${listado} caracteres de descripción (se leen en cada turno): pon primero el uso principal y recorta.`);
      if (lineasCuerpo > cfg.skillCuerpoLineasSinFork && datos.context !== 'fork') avisos.push(`La skill "${e.name}" tiene ${lineasCuerpo} líneas y corre en el hilo principal: considera "context: fork" si es una tarea que solo devuelve un resultado.`);
    }
  }

  // Agentes: su descripción va en la herramienta de agentes.
  for (const base of [path.join(home, '.claude', 'agents'), path.join(dirProyecto, '.claude', 'agents')]) {
    for (const p of archivosMd(base)) {
      const { datos } = frontmatter(leer(p) || '');
      const n = (datos.description || '').length;
      items.push({ tipo: 'agente (descripción)', ruta: p, lineas: 0, tokens: aTokens(n), siempre: true });
    }
  }

  const total = items.filter((x) => x.siempre).reduce((a, x) => a + x.tokens, 0);
  if (total > cfg.siempreCargadoTokensTope) avisos.unshift(`Al empezar se cargan ~${total} tokens de CLAUDE.md, reglas, skills y agentes (tope sugerido ${cfg.siempreCargadoTokensTope}).`);
  return { total, items, avisos, skills };
}

// Uso por consola
if (process.argv[1] && normal(process.argv[1]).endsWith('/medir.mjs')) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--')) || process.cwd();
  const r = medirProyecto(dir);
  if (args.includes('--json')) {
    console.log(JSON.stringify(r, null, 2));
  } else {
    console.log(`Vigía de tokens · lo que se carga siempre en ${dir}`);
    console.log(`Total aproximado: ${r.total} tokens\n`);
    const filas = r.items.filter((x) => x.tokens > 0).sort((a, b) => b.tokens - a.tokens).slice(0, 25);
    for (const x of filas) console.log(`${String(x.tokens).padStart(6)}  ${x.tipo.padEnd(22)} ${x.ruta}${x.lineas ? ` (${x.lineas} líneas)` : ''}`);
    console.log(r.avisos.length ? '\nPara mejorar:\n- ' + r.avisos.join('\n- ') : '\nTodo dentro de los topes.');
  }
}
