#!/usr/bin/env node
// Instalador del hook de calidad. Un solo comando, sin dependencias. Se puede repetir sin duplicar nada.
//   node instalar.mjs global [--repo <url>]                      → ~/.claude (laptop, todos los proyectos)
//   node instalar.mjs repo <ruta-del-proyecto>                   → .claude/ del repo (sirve en la nube)
//   node instalar.mjs herramientas [--ejecutar]                  → muestra (o corre) lo que falta instalar
//   node instalar.mjs quitar global | quitar repo <ruta>         → deja todo como estaba

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const YO = `node "${fileURLToPath(import.meta.url)}"`;
const SCRIPT = path.join(AQUI, 'calidad', 'revisar.mjs');
const PLANTILLA = path.join(AQUI, 'reglas-central');
const DIR_GLOBAL = path.join(os.homedir(), '.claude', 'calidad');
const REPO_GLOBAL = path.join(DIR_GLOBAL, 'repo'); // clon de reglas-calidad: script + reglas, se actualiza solo
const URL_REPO = 'https://github.com/jhacc24-max/reglas-calidad.git';
const mismo = (a, b) => { const n = (x) => path.resolve(x).toLowerCase().replace(/[\\/]+$/, ''); return process.platform === 'win32' ? n(a) === n(b) : path.resolve(a) === path.resolve(b); };
const MARCA = /calidad[\\/]revisar\.mjs/;
const [orden, ...resto] = process.argv.slice(2);
const sl = (p) => p.replace(/\\/g, '/');

function copiar(de, a) {
  fs.mkdirSync(a, { recursive: true });
  for (const f of fs.readdirSync(de)) {
    if (f === '.git') continue;
    const p = path.join(de, f), q = path.join(a, f);
    if (fs.statSync(p).isDirectory()) copiar(p, q); else fs.copyFileSync(p, q);
  }
}

function leerSettings(archivo) {
  if (!fs.existsSync(archivo)) return {};
  const t = fs.readFileSync(archivo, 'utf8');
  try { return t.trim() ? JSON.parse(t) : {}; } catch (e) {
    console.error(`No pude leer ${archivo} (${e.message}). No toqué nada: corrígelo y vuelve a correr.`);
    process.exit(1);
  }
}

function guardarSettings(archivo, s) {
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  if (fs.existsSync(archivo)) {
    const copia = `${archivo}.bak-calidad`;
    if (!fs.existsSync(copia)) fs.copyFileSync(archivo, copia);
  }
  fs.writeFileSync(archivo, JSON.stringify(s, null, 2) + '\n');
}

// Quita nuestras entradas (las que llaman a calidad/revisar.mjs) sin tocar las demás.
function limpiar(s) {
  if (!s.hooks) return s;
  for (const ev of Object.keys(s.hooks)) {
    s.hooks[ev] = (s.hooks[ev] || [])
      .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !MARCA.test(h.command || '')) }))
      .filter((g) => g.hooks.length);
    if (!s.hooks[ev].length) delete s.hooks[ev];
  }
  if (!Object.keys(s.hooks).length) delete s.hooks;
  return s;
}

function poner(s, cmdRevisar, cmdInicio) {
  limpiar(s);
  s.hooks ??= {};
  (s.hooks.PostToolUse ??= []).push({ matcher: 'Edit|Write|MultiEdit|NotebookEdit', hooks: [{ type: 'command', command: cmdRevisar, timeout: 90 }] });
  (s.hooks.SessionStart ??= []).push({ hooks: [{ type: 'command', command: cmdInicio, timeout: 20 }] });
  return s;
}

function global() {
  fs.mkdirSync(DIR_GLOBAL, { recursive: true });
  const iRepo = resto.indexOf('--repo');
  const url = iRepo >= 0 ? resto[iRepo + 1] : URL_REPO;
  let script = path.join(REPO_GLOBAL, 'calidad', 'revisar.mjs');
  if (mismo(AQUI, REPO_GLOBAL)) {
    // Ya corre desde el clon en ~/.claude/calidad/repo.
  } else if (fs.existsSync(path.join(REPO_GLOBAL, '.git'))) {
    spawnSync('git', ['-C', REPO_GLOBAL, 'pull', '--ff-only', '-q'], { stdio: 'inherit' });
  } else {
    const r = spawnSync('git', ['clone', '-q', url, REPO_GLOBAL], { stdio: 'inherit' });
    if (r.status !== 0) {
      console.error('No pude clonar ' + url + '. Copio desde esta carpeta (sin actualización diaria).');
      script = path.join(DIR_GLOBAL, 'revisar.mjs');
      fs.copyFileSync(SCRIPT, script);
      if (!fs.existsSync(path.join(DIR_GLOBAL, 'reglas-central'))) copiar(PLANTILLA, path.join(DIR_GLOBAL, 'reglas-central'));
    }
  }
  const cfg = path.join(DIR_GLOBAL, 'config.json');
  if (!fs.existsSync(cfg)) fs.writeFileSync(cfg, JSON.stringify({ formatear: true, formatearSql: false, revisarSecretos: true, repetir: 3, ignorar: [], noProponer: [] }, null, 2) + '\n');
  const sPath = path.join(os.homedir(), '.claude', 'settings.json');
  const destino = sl(script);
  guardarSettings(sPath, poner(leerSettings(sPath), `node "${destino}" --global`, `node "${destino}" --inicio --global`));
  console.log(`Listo (global). Script: ${destino}\nAjustes: ${sl(sPath)} (copia de respaldo: settings.json.bak-calidad)\nReinicia Claude Code y corre: node "${destino}" --doctor`);
}

function repo(ruta) {
  if (!ruta || !fs.existsSync(ruta)) { console.error(`Indica la carpeta del proyecto: ${YO} repo <ruta>`); process.exit(1); }
  const dest = path.join(ruta, '.claude', 'calidad');
  fs.mkdirSync(dest, { recursive: true });
  const deClon = fs.existsSync(path.join(REPO_GLOBAL, 'calidad', 'revisar.mjs'));
  fs.copyFileSync(deClon ? path.join(REPO_GLOBAL, 'calidad', 'revisar.mjs') : SCRIPT, path.join(dest, 'revisar.mjs'));
  const g = [path.join(REPO_GLOBAL, 'reglas-central'), path.join(DIR_GLOBAL, 'reglas-central')].find((d) => fs.existsSync(path.join(d, 'sgconfig.yml')));
  fs.rmSync(path.join(dest, 'reglas-central'), { recursive: true, force: true });
  copiar(g || PLANTILLA, path.join(dest, 'reglas-central'));
  const sPath = path.join(ruta, '.claude', 'settings.json');
  const c = 'node "$CLAUDE_PROJECT_DIR/.claude/calidad/revisar.mjs"';
  guardarSettings(sPath, poner(leerSettings(sPath), c, `${c} --inicio`));
  console.log(`Listo (repo). Archivos en ${sl(dest)} y hooks en ${sl(sPath)}. Haz commit de .claude/ para que funcione en la nube.`);
}

function quitar(donde, ruta) {
  const sPath = donde === 'repo' ? path.join(ruta || '.', '.claude', 'settings.json') : path.join(os.homedir(), '.claude', 'settings.json');
  if (fs.existsSync(sPath)) guardarSettings(sPath, limpiar(leerSettings(sPath)));
  if (donde === 'repo' && ruta) fs.rmSync(path.join(ruta, '.claude', 'calidad'), { recursive: true, force: true });
  console.log(`Hook quitado de ${sl(sPath)}.` + (donde === 'global' ? ` La carpeta ${sl(DIR_GLOBAL)} (historial y reglas) queda; bórrala a mano si quieres.` : ''));
}

function herramientas() {
  const r = spawnSync(process.execPath, [SCRIPT, '--doctor'], { encoding: 'utf8' });
  const faltan = (r.stdout || '').split('\n').filter((l) => l.includes('✗'));
  if (!faltan.length) { console.log('No falta ninguna herramienta.'); return; }
  console.log(faltan.join('\n'));
  if (!resto.includes('--ejecutar')) { console.log(`\nPara instalar las de npm, uv y go de una vez: ${YO} herramientas --ejecutar`); return; }
  for (const l of faltan) {
    const m = l.match(/→ ((npm|uv|go) .+)$/);
    if (!m) continue;
    console.log('> ' + m[1]);
    const [bin, ...a] = m[1].split(' ');
    spawnSync(bin, a, { stdio: 'inherit', shell: process.platform === 'win32' });
  }
}

if (orden === 'global') global();
else if (orden === 'repo') repo(resto[0]);
else if (orden === 'quitar') quitar(resto[0], resto[1]);
else if (orden === 'herramientas') herramientas();
else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 7).join('\n').replace(/^\/\/ ?/gm, ''));
