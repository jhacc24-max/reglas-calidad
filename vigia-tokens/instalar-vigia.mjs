#!/usr/bin/env node
// Instalador del vigía de tokens para Claude Code (Windows, macOS y Linux; solo Node).
//
//   node instalar-vigia.mjs global                 -> tu computadora (~/.claude), vale para todos tus repos
//   node instalar-vigia.mjs repo <ruta-del-repo>   -> dentro del repo (.claude/), para sesiones en la nube
//   node instalar-vigia.mjs desinstalar global
//   node instalar-vigia.mjs desinstalar repo <ruta>
// Opciones: --seco (muestra lo que haría sin cambiar nada)
//           --sin-linea-estado   --linea-estado-forzar (reemplaza una línea de estado que ya tengas)
//
// Convive con el hook de calidad (reglas-calidad): solo agrega o quita sus propias
// entradas en settings.json, nunca toca las demás, y guarda un respaldo antes de escribir.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const seco = args.includes('--seco');
const pos = args.filter((a) => !a.startsWith('--'));
const MARCA = 'vigia-tokens/vigia.mjs';

let accion = pos[0];
let alcance = pos[0];
let rutaRepo = pos[1];
if (accion === 'desinstalar') { alcance = pos[1]; rutaRepo = pos[2]; }
if (!['global', 'repo'].includes(alcance)) {
  console.log('Uso:\n  node instalar-vigia.mjs global\n  node instalar-vigia.mjs repo <ruta-del-repo>\n  node instalar-vigia.mjs desinstalar global|repo <ruta>\nOpciones: --seco --sin-linea-estado --linea-estado-forzar');
  process.exit(1);
}
if (alcance === 'repo' && !rutaRepo) { console.error('Falta la ruta del repo.'); process.exit(1); }

const raizClaude = alcance === 'global' ? path.join(os.homedir(), '.claude') : path.join(path.resolve(rutaRepo), '.claude');
const destino = path.join(raizClaude, 'vigia-tokens');
const archivoSettings = path.join(raizClaude, 'settings.json');

function hook(modo, extra = {}) {
  const script = alcance === 'global' ? path.join(destino, 'vigia.mjs') : '${CLAUDE_PROJECT_DIR}/.claude/vigia-tokens/vigia.mjs';
  return { type: 'command', command: 'node', args: [script, modo], timeout: 10, onFailure: 'continue', ...extra };
}

const NUESTROS = {
  SessionStart: [{ hooks: [hook('inicio')] }],
  PreToolUse: [{ matcher: 'Read|Grep|Glob', hooks: [hook('lectura', { timeout: 5 })] }],
  PostToolUse: [{ hooks: [hook('post', { timeout: 5 })] }],
  UserPromptSubmit: [{ hooks: [hook('prompt', { timeout: 5 })] }],
  PreCompact: [{ hooks: [hook('precompact')] }],
  SessionEnd: [{ hooks: [hook('fin', { timeout: 5 })] }],
};

const esNuestro = (h) => [h.command, ...(h.args || [])].some((x) => typeof x === 'string' && x.replace(/\\/g, '/').includes(MARCA));

function leerSettings() {
  if (!fs.existsSync(archivoSettings)) return {};
  const txt = fs.readFileSync(archivoSettings, 'utf8');
  try { return JSON.parse(txt); } catch {
    console.error(`No pude leer ${archivoSettings} (JSON inválido). No cambié nada.`);
    process.exit(1);
  }
}

function quitarNuestros(s) {
  if (!s.hooks) return;
  for (const ev of Object.keys(s.hooks)) {
    s.hooks[ev] = (s.hooks[ev] || []).map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !esNuestro(h)) })).filter((g) => g.hooks.length);
    if (!s.hooks[ev].length) delete s.hooks[ev];
  }
  if (!Object.keys(s.hooks).length) delete s.hooks;
  if (s.statusLine && typeof s.statusLine.command === 'string' && s.statusLine.command.replace(/\\/g, '/').includes('vigia-tokens/linea-estado.mjs')) delete s.statusLine;
}

function escribirSettings(s) {
  const nuevo = JSON.stringify(s, null, 2) + '\n';
  if (seco) { console.log(`\n--- ${archivoSettings} quedaría así ---\n${nuevo}`); return; }
  fs.mkdirSync(raizClaude, { recursive: true });
  if (fs.existsSync(archivoSettings)) {
    const sello = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const respaldo = `${archivoSettings}.respaldo-vigia-${sello}`;
    fs.copyFileSync(archivoSettings, respaldo);
    console.log(`Respaldo: ${respaldo}`);
  }
  fs.writeFileSync(archivoSettings, nuevo);
  console.log(`Actualizado: ${archivoSettings}`);
}

function copiar(origen, dest) {
  if (seco) { console.log(`Copiaría ${origen} -> ${dest}`); return; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(origen, dest);
}

function borrar(p) {
  if (!fs.existsSync(p)) return;
  if (seco) { console.log(`Borraría ${p}`); return; }
  fs.rmSync(p, { recursive: true, force: true });
}

const s = leerSettings();
quitarNuestros(s);

if (accion === 'desinstalar') {
  escribirSettings(s);
  borrar(destino);
  borrar(path.join(raizClaude, 'agents', 'explorador.md'));
  borrar(path.join(raizClaude, 'agents', 'auditor-tokens.md'));
  borrar(path.join(raizClaude, 'skills', 'auditoria-tokens'));
  console.log('Vigía de tokens desinstalado. Tus datos locales quedan en ~/.claude/vigia-tokens-datos (bórralos si quieres).');
  process.exit(0);
}

// Copiar archivos
for (const f of ['vigia.mjs', 'comun.mjs', 'medir.mjs', 'linea-estado.mjs']) copiar(path.join(AQUI, 'vigia', f), path.join(destino, f));
const cfgDestino = path.join(destino, 'vigia.config.json');
if (fs.existsSync(cfgDestino)) console.log('Se conserva tu vigia.config.json (umbrales).');
else copiar(path.join(AQUI, 'vigia', 'vigia.config.json'), cfgDestino);
for (const a of ['explorador.md', 'auditor-tokens.md']) copiar(path.join(AQUI, 'agentes', a), path.join(raizClaude, 'agents', a));
copiar(path.join(AQUI, 'skills', 'auditoria-tokens', 'SKILL.md'), path.join(raizClaude, 'skills', 'auditoria-tokens', 'SKILL.md'));

// Agregar nuestros hooks al final de cada evento (los de calidad quedan como están)
s.hooks = s.hooks || {};
for (const [ev, grupos] of Object.entries(NUESTROS)) s.hooks[ev] = [...(s.hooks[ev] || []), ...grupos];

// Línea de estado (solo en global: en la nube no se ve)
if (alcance === 'global' && !args.includes('--sin-linea-estado')) {
  const cmd = `node "${path.join(destino, 'linea-estado.mjs')}"`;
  if (!s.statusLine || args.includes('--linea-estado-forzar')) s.statusLine = { type: 'command', command: cmd, padding: 0 };
  else console.log('Ya tienes una línea de estado; no la cambié (usa --linea-estado-forzar para reemplazarla).');
}

escribirSettings(s);
console.log(`\nVigía de tokens instalado (${alcance}). Abre una sesión nueva de Claude Code para que cargue los hooks.`);
console.log('Para medir un repo a mano: node "' + path.join(destino, 'medir.mjs') + '" <ruta-del-repo>');
