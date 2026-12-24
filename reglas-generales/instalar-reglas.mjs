#!/usr/bin/env node
// Instala las reglas generales de F para Claude Code. Solo Node 18+, sin dependencias.
// Uso:
//   node instalar-reglas.mjs global            -> laptop: ~/.claude/CLAUDE.md (bloque propio) + ~/.claude/rules/generales/
//   node instalar-reglas.mjs repo <carpeta>    -> nube: <carpeta>/.claude/rules/generales/ (hacer commit)
//   node instalar-reglas.mjs quitar global | quitar repo <carpeta>
//   Agrega --seco para ver qué haría sin escribir nada.
//   Bases de diseño (bases-diseno/): la laptop recibe todo en ~/.claude/bases-diseno/; cada repo recibe .claude/bases-diseno/
//   sin las vistas HTML (para no pesar), salvo que agregues --con-vistas.
//   Subagentes (agents/): revisor-seguridad y probador, en ~/.claude/agents/ o <repo>/.claude/agents/.
//   Pruebas sin preguntar: agrega a permissions.allow de settings.json los comandos de permisos-pruebas.json.
//   Modern Web Guidance (web-moderna.json): activa el plugin de Google en settings.json, deja correr sus consultas
//   sin preguntar, pone la regla rules/web-moderna.md y apaga su telemetría con .mwgrc (laptop: ~/.mwgrc).
// Respeta lo que ya tengas: en ~/.claude/CLAUDE.md solo toca el bloque entre sus marcas; en settings.json solo
// agrega/quita su patrón en claudeMdExcludes y sus reglas de pruebas; en agents/ solo toca los archivos con su marca.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const INI = '<!-- inicio reglas-generales (no editar a mano; se reemplaza al reinstalar) -->';
const FIN = '<!-- fin reglas-generales -->';
const EXCLUIR = '**/.claude/rules/generales/**'; // en la laptop, evita cargar dos veces las copias de los repos
const args = process.argv.slice(2);
const seco = args.includes('--seco');
const conVistas = args.includes('--con-vistas');
const pos = args.filter((a) => !a.startsWith('--'));
const home = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');

const reglas = () => fs.readdirSync(path.join(AQUI, 'rules')).filter((f) => f.endsWith('.md'));
const leer = (f) => fs.readFileSync(f, 'utf8');
function escribir(f, txt) {
  if (seco) return console.log(`(seco) escribiría ${f}`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (fs.existsSync(f) && !fs.existsSync(f + '.respaldo-reglas')) fs.copyFileSync(f, f + '.respaldo-reglas');
  fs.writeFileSync(f, txt);
}
function borrarCarpeta(d) {
  if (!fs.existsSync(d)) return;
  if (seco) return console.log(`(seco) borraría ${d}`);
  fs.rmSync(d, { recursive: true, force: true });
}
function copiarReglas(destino, conGenerales) {
  borrarCarpeta(destino); // la carpeta es solo de este instalador
  for (const f of reglas()) escribir(path.join(destino, f), leer(path.join(AQUI, 'rules', f)));
  if (conGenerales) escribir(path.join(destino, '00-generales.md'), leer(path.join(AQUI, 'CLAUDE.md')));
}
function copiarBases(destino, todo) {
  borrarCarpeta(destino); // la carpeta es solo de este instalador
  const origen = path.join(AQUI, 'bases-diseno');
  const pasar = (rel) => {
    for (const e of fs.readdirSync(path.join(origen, rel), { withFileTypes: true })) {
      const r = path.join(rel, e.name);
      if (e.isDirectory()) { if (todo || e.name !== 'herramientas') pasar(r); continue; }
      if (!todo && e.name.endsWith('.html')) continue;
      if (seco) { console.log(`(seco) copiaría ${path.join(destino, r)}`); continue; }
      fs.mkdirSync(path.dirname(path.join(destino, r)), { recursive: true });
      fs.copyFileSync(path.join(origen, r), path.join(destino, r));
    }
  };
  pasar('');
}
function bloqueClaudeMd(quitar) {
  const f = path.join(home, 'CLAUDE.md');
  let txt = fs.existsSync(f) ? leer(f) : '';
  const re = new RegExp(`\\n?${INI.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${FIN}\\n?`);
  txt = txt.replace(re, '\n').replace(/\n{3,}/g, '\n\n');
  if (!quitar) txt = `${txt.trimEnd()}\n\n${INI}\n${leer(path.join(AQUI, 'CLAUDE.md')).trim()}\n${FIN}\n`.replace(/^\n+/, '');
  if (quitar && !txt.trim()) { if (!seco && fs.existsSync(f)) fs.unlinkSync(f); return; }
  escribir(f, txt);
}
const MARCA = 'reglas-generales: archivo instalado';
const PRUEBAS = JSON.parse(leer(path.join(AQUI, 'permisos-pruebas.json'))).allow;
const WEB = JSON.parse(leer(path.join(AQUI, 'web-moderna.json')));
function ajustarSettings(f, quitar, conExcluir) {
  let s = {};
  if (fs.existsSync(f)) {
    try { s = JSON.parse(leer(f)); } catch { console.error(`No pude leer ${f} (JSON inválido). No lo toco.`); return; }
  }
  if (conExcluir) {
    const lista = new Set(s.claudeMdExcludes || []);
    quitar ? lista.delete(EXCLUIR) : lista.add(EXCLUIR);
    if (lista.size) s.claudeMdExcludes = [...lista]; else delete s.claudeMdExcludes;
  }
  const permisos = s.permissions || {};
  const permitir = new Set(permisos.allow || []);
  for (const r of [...PRUEBAS, ...WEB.allow]) quitar ? permitir.delete(r) : permitir.add(r);
  if (permitir.size) permisos.allow = [...permitir]; else delete permisos.allow;
  if (Object.keys(permisos).length) s.permissions = permisos; else delete s.permissions;
  // Modern Web Guidance: conoce el marketplace de Google y activa el plugin. Si lo apagaste a mano (false), no lo prende.
  const mercados = s.extraKnownMarketplaces || {};
  const plugins = s.enabledPlugins || {};
  if (quitar) { delete mercados[WEB.marketplace.nombre]; delete plugins[WEB.plugin]; }
  else {
    mercados[WEB.marketplace.nombre] ??= { source: WEB.marketplace.source };
    if (plugins[WEB.plugin] !== false) plugins[WEB.plugin] = true;
  }
  if (Object.keys(mercados).length) s.extraKnownMarketplaces = mercados; else delete s.extraKnownMarketplaces;
  if (Object.keys(plugins).length) s.enabledPlugins = plugins; else delete s.enabledPlugins;
  if (quitar && !Object.keys(s).length) { if (!seco && fs.existsSync(f)) fs.unlinkSync(f); return; }
  escribir(f, JSON.stringify(s, null, 2) + '\n');
}
// Apaga la telemetría de Modern Web Guidance en <carpeta>/.mwgrc. Solo agrega la clave si falta; respeta lo demás.
// Al quitar no se toca: dejar la telemetría apagada no hace daño.
function mwgrc(carpeta) {
  const f = path.join(carpeta, '.mwgrc');
  let c = {};
  if (fs.existsSync(f)) {
    try { c = JSON.parse(leer(f) || '{}'); } catch { console.error(`No pude leer ${f} (JSON inválido). No lo toco.`); return; }
  }
  if ('telemetry' in c) return;
  c.telemetry = false;
  if (seco) return console.log(`(seco) escribiría ${f}`);
  fs.writeFileSync(f, JSON.stringify(c, null, 2) + '\n');
}

// Scripts de hooks que usan los subagentes (van en .claude/hooks/ junto a .claude/agents/).
function hooksDeAgentes(destinoAgentes, quitar) {
  const dir = path.join(AQUI, 'hooks');
  if (!fs.existsSync(dir)) return;
  const destino = path.join(path.dirname(destinoAgentes), 'hooks');
  for (const h of fs.readdirSync(dir).filter((x) => x.endsWith('.mjs'))) {
    const f = path.join(destino, h);
    if (!quitar) { escribir(f, leer(path.join(dir, h))); continue; }
    if (!fs.existsSync(f) || !leer(f).includes(MARCA)) continue;
    if (seco) { console.log(`(seco) borraría ${f}`); continue; }
    fs.unlinkSync(f);
  }
}

function agentes(destino, quitar) {
  hooksDeAgentes(destino, quitar);
  for (const a of fs.readdirSync(path.join(AQUI, 'agents')).filter((x) => x.endsWith('.md'))) {
    const f = path.join(destino, a);
    const existe = fs.existsSync(f);
    // La copia corta que dejaba la skill iniciar-proyecto se reemplaza (con respaldo) por la versión completa.
    const copiaCorta = existe && a === 'revisor-seguridad.md' && leer(f).includes('Eres un revisor de seguridad. Solo lees; no modificas archivos.');
    if (existe && !copiaCorta && !leer(f).includes(MARCA)) { console.log(`No toco ${f}: no lo instaló este instalador.`); continue; }
    if (copiaCorta && quitar) continue;
    if (!quitar) { escribir(f, leer(path.join(AQUI, 'agents', a))); continue; }
    if (!existe) continue;
    if (seco) { console.log(`(seco) borraría ${f}`); continue; }
    fs.unlinkSync(f);
    if (fs.existsSync(f + '.respaldo-reglas')) fs.unlinkSync(f + '.respaldo-reglas');
  }
}

const [accion, a2, a3] = pos;
if (accion === 'global') {
  bloqueClaudeMd(false); copiarReglas(path.join(home, 'rules', 'generales'), false);
  ajustarSettings(path.join(home, 'settings.json'), false, true);
  copiarBases(path.join(home, 'bases-diseno'), true); agentes(path.join(home, 'agents'), false);
  mwgrc(os.homedir());
  console.log(`Listo: reglas, bases de diseño, subagentes, pruebas sin preguntar y Modern Web Guidance en ${home}.`);
} else if (accion === 'repo' && a2) {
  copiarReglas(path.join(path.resolve(a2), '.claude', 'rules', 'generales'), true);
  copiarBases(path.join(path.resolve(a2), '.claude', 'bases-diseno'), conVistas);
  agentes(path.join(path.resolve(a2), '.claude', 'agents'), false);
  ajustarSettings(path.join(path.resolve(a2), '.claude', 'settings.json'), false, false);
  mwgrc(path.resolve(a2));
  console.log(`Listo: reglas, bases de diseño, subagentes, pruebas sin preguntar y Modern Web Guidance en ${path.resolve(a2)}/.claude/ (y .mwgrc). Haz commit para que la nube las lea.`);
} else if (accion === 'quitar' && a2 === 'global') {
  bloqueClaudeMd(true); borrarCarpeta(path.join(home, 'rules', 'generales')); borrarCarpeta(path.join(home, 'bases-diseno'));
  agentes(path.join(home, 'agents'), true); ajustarSettings(path.join(home, 'settings.json'), true, true);
  console.log('Quitadas las reglas generales de la laptop.');
} else if (accion === 'quitar' && a2 === 'repo' && a3) {
  borrarCarpeta(path.join(path.resolve(a3), '.claude', 'rules', 'generales'));
  borrarCarpeta(path.join(path.resolve(a3), '.claude', 'bases-diseno'));
  agentes(path.join(path.resolve(a3), '.claude', 'agents'), true);
  ajustarSettings(path.join(path.resolve(a3), '.claude', 'settings.json'), true, false);
  for (const d of ['agents', 'rules', '']) { // carpetas que quedaron vacías
    const c = path.join(path.resolve(a3), '.claude', d);
    if (!seco && fs.existsSync(c) && !fs.readdirSync(c).length) fs.rmdirSync(c);
  }
  console.log('Quitadas las reglas generales del repo.');
} else {
  console.log('Uso: node instalar-reglas.mjs global | repo <carpeta> [--con-vistas] | quitar global | quitar repo <carpeta> [--seco]');
  process.exit(1);
}
