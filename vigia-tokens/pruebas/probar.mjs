#!/usr/bin/env node
// Pruebas del vigía de tokens. Usa una carpeta HOME temporal: no toca tu ~/.claude real.
//   node pruebas/probar.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vigia-prueba-'));
const HOME = path.join(TMP, 'home');
const PROY = path.join(TMP, 'proyecto');
fs.mkdirSync(path.join(HOME, '.claude'), { recursive: true });
fs.mkdirSync(PROY, { recursive: true });
const env = { ...process.env, HOME, USERPROFILE: HOME };
delete env.VIGIA_DATOS;
const SECRETO = 'SECRETO-XYZ-123';

let ok = 0, mal = 0;
const tiempos = [];
function check(nombre, cond, detalle = '') {
  if (cond) { ok++; console.log('  ✓ ' + nombre); } else { mal++; console.log('  ✗ ' + nombre + (detalle ? ' -> ' + detalle : '')); }
}
function instalar(...a) {
  return execFileSync(process.execPath, [path.join(RAIZ, 'instalar-vigia.mjs'), ...a], { env, encoding: 'utf8' });
}
const VIGIA = path.join(HOME, '.claude', 'vigia-tokens', 'vigia.mjs');
function hook(modo, entrada, script = VIGIA) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [script, modo], { input: JSON.stringify(entrada), env, encoding: 'utf8' });
  tiempos.push([modo, Date.now() - t0]);
  if (r.status !== 0) throw new Error(`${modo} salió con ${r.status}: ${r.stderr}`);
  return r.stdout ? JSON.parse(r.stdout.trim().startsWith('{') ? r.stdout : JSON.stringify({ texto: r.stdout })) : null;
}
const base = (sid, extra) => ({ session_id: sid, cwd: PROY, transcript_path: path.join(TMP, 't.jsonl'), ...extra });

console.log('1. Instalador (convive con el hook de calidad)');
// Si estamos dentro del repo reglas-calidad, se usa su instalador real (instalar.mjs global);
// si no, una entrada con la misma forma que la que escribe ese instalador.
const INSTALAR_CALIDAD = path.join(RAIZ, '..', 'instalar.mjs');
const hayCalidad = fs.existsSync(INSTALAR_CALIDAD);
function instalarCalidad(...a) {
  return execFileSync(process.execPath, [INSTALAR_CALIDAD, ...a, '--repo', path.join(RAIZ, '..')], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
fs.writeFileSync(path.join(HOME, '.claude', 'settings.json'), JSON.stringify({ model: 'opus' }));
if (hayCalidad) instalarCalidad('global');
else fs.writeFileSync(path.join(HOME, '.claude', 'settings.json'), JSON.stringify({ model: 'opus', hooks: { PostToolUse: [{ matcher: 'Edit|Write|MultiEdit|NotebookEdit', hooks: [{ type: 'command', command: 'node "/x/calidad/revisar.mjs" --global', timeout: 90 }] }], SessionStart: [{ hooks: [{ type: 'command', command: 'node "/x/calidad/revisar.mjs" --inicio --global', timeout: 20 }] }] } }));
console.log('  (hook de calidad: ' + (hayCalidad ? 'instalador real de reglas-calidad' : 'entrada simulada') + ')');
const leerS = () => JSON.parse(fs.readFileSync(path.join(HOME, '.claude', 'settings.json'), 'utf8'));
const calidadEn = (ev) => (leerS().hooks?.[ev] || []).flatMap((g) => g.hooks).filter((h) => /calidad[\\/]revisar\.mjs/.test(h.command || '')).length;
instalar('global');
instalar('global'); // dos veces: no debe duplicar
let s = leerS();
const cuenta = (ev) => (s.hooks[ev] || []).flatMap((g) => g.hooks).filter((h) => (h.args || []).join(' ').includes('vigia-tokens')).length;
check('hook de calidad intacto', calidadEn('PostToolUse') === 1 && calidadEn('SessionStart') === 1);
if (hayCalidad) {
  instalarCalidad('global'); // reinstalar calidad después del vigía: no debe borrar al vigía
  s = leerS();
  check('reinstalar calidad no quita ni duplica el vigía', ['SessionStart', 'PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'PreCompact', 'SessionEnd'].every((ev) => cuenta(ev) === 1) && calidadEn('PostToolUse') === 1);
}
check('otros ajustes intactos (model)', s.model === 'opus');
check('sin duplicados al instalar 2 veces', ['SessionStart', 'PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'PreCompact', 'SessionEnd'].every((ev) => cuenta(ev) === 1));
check('línea de estado puesta', s.statusLine && s.statusLine.command.includes('linea-estado.mjs'));
check('respaldo de settings.json creado', fs.readdirSync(path.join(HOME, '.claude')).some((f) => f.startsWith('settings.json.respaldo-vigia-')));
check('agentes y skill copiados', ['agents/explorador.md', 'agents/auditor-tokens.md', 'skills/auditoria-tokens/SKILL.md'].every((f) => fs.existsSync(path.join(HOME, '.claude', f))));

console.log('2. SessionStart');
fs.writeFileSync(path.join(PROY, 'CLAUDE.md'), Array.from({ length: 230 }, (_, i) => `- regla número ${i}: hacer algo bastante específico`).join('\n'));
let r = hook('inicio', base('s1', { source: 'startup', model: 'claude-opus-5-5' }));
check('avisa CLAUDE.md largo (systemMessage, 0 tokens para Claude)', r && r.systemMessage && r.systemMessage.includes('230 líneas') && !r.hookSpecificOutput, JSON.stringify(r));
r = hook('inicio', base('s1b', { source: 'startup' }));
check('no repite el aviso el mismo día', !r);
fs.writeFileSync(path.join(PROY, 'CLAUDE.md'), '# Proyecto\n- usa pnpm\n');
fs.rmSync(path.join(HOME, '.claude', 'vigia-tokens-datos', 'proyectos.json'));
r = hook('inicio', base('s2', { source: 'startup' }));
check('proyecto limpio: no imprime nada', !r, JSON.stringify(r));
r = hook('inicio', base('s3', { source: 'resume', prompt_cache_likely_expired: true, context_tokens: 180000, estimated_cache_write_usd: 1.13 }));
check('avisa retomar sin caché', r && r.systemMessage.includes('180k'));

console.log('3. PreToolUse en lecturas');
fs.mkdirSync(path.join(PROY, 'node_modules', 'lib'), { recursive: true });
fs.writeFileSync(path.join(PROY, 'node_modules', 'lib', 'a.js'), 'x');
fs.writeFileSync(path.join(PROY, 'package-lock.json'), '{}');
fs.writeFileSync(path.join(PROY, 'grande.ts'), 'a'.repeat(200 * 1024));
fs.writeFileSync(path.join(PROY, 'chico.ts'), 'export const a = 1;\n');
fs.writeFileSync(path.join(PROY, '.env'), `CLAVE=${SECRETO}\n`);
const deny = (x) => x && x.hookSpecificOutput && x.hookSpecificOutput.permissionDecision === 'deny';
check('frena node_modules', deny(hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, 'node_modules', 'lib', 'a.js') } }))));
check('ruta estilo Windows también', deny(hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: 'C:\\repo\\node_modules\\x\\y.js' } }))));
check('frena lockfile', deny(hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, 'package-lock.json') } }))));
check('deja lockfile con limit', !hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, 'package-lock.json'), limit: 50 } })));
check('frena archivo de 200 KB sin limit', deny(hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, 'grande.ts') } }))));
check('archivo chico: nada', !hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, 'chico.ts') } })));
check('.env: el vigía no interviene', !hook('lectura', base('s4', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, '.env') } })));
check('Grep dentro de node_modules: frena', deny(hook('lectura', base('s4', { tool_name: 'Grep', tool_input: { pattern: 'x', path: path.join(PROY, 'node_modules') } }))));
fs.mkdirSync(path.join(PROY, 'graphify-out'));
fs.writeFileSync(path.join(PROY, 'graphify-out', 'GRAPH_REPORT.md'), '# grafo');
r = hook('lectura', base('s4', { tool_name: 'Grep', tool_input: { pattern: 'login' } }));
check('sugiere Graphify en búsqueda amplia', r && r.hookSpecificOutput.additionalContext.includes('graphify-out'));
check('Graphify solo una vez por sesión', !hook('lectura', base('s4', { tool_name: 'Grep', tool_input: { pattern: 'otro' } })));

console.log('4. PostToolUse');
const leer = (sid) => hook('post', base(sid, { tool_name: 'Read', tool_input: { file_path: path.join(PROY, 'chico.ts') }, tool_response: { file: { content: 'export const a = 1;' } } }));
check('1ra lectura: nada', !leer('s5'));
check('2da lectura: nada', !leer('s5'));
r = leer('s5');
check('3ra lectura igual: avisa en una línea', r && r.hookSpecificOutput.additionalContext.includes('3 veces'));
hook('post', base('s5', { tool_name: 'Edit', tool_input: { file_path: path.join(PROY, 'chico.ts') }, tool_response: {} }));
check('tras editar, se reinicia la cuenta', !leer('s5'));
r = hook('post', base('s5', { tool_name: 'Bash', tool_input: { command: `pytest tests/ API_KEY=${SECRETO}` }, tool_response: { stdout: 'x'.repeat(40000) } }));
check('salida grande de pruebas: consejo de modo corto', r && r.hookSpecificOutput.additionalContext.includes('pytest -q'));
check('mismo tipo de salida: no repite', !hook('post', base('s5', { tool_name: 'Bash', tool_input: { command: 'pytest' }, tool_response: { stdout: 'x'.repeat(40000) } })));
check('salida chica: nada', !hook('post', base('s5', { tool_name: 'Bash', tool_input: { command: 'ls' }, tool_response: { stdout: 'a b c' } })));
hook('post', base('s5', { tool_name: 'Read', tool_input: { file_path: path.join(PROY, '.env') }, tool_response: { file: { content: `CLAVE=${SECRETO}` } } }));

console.log('5. UserPromptSubmit (% de contexto)');
const ctxDir = path.join(HOME, '.claude', 'vigia-tokens-datos', 'contexto');
fs.mkdirSync(ctxDir, { recursive: true });
const ponerCtx = (sid, pct) => fs.writeFileSync(path.join(ctxDir, sid + '.json'), JSON.stringify({ pct, tokens: pct * 2000, ts: Date.now() }));
ponerCtx('s6', 20); check('20%: nada', !hook('prompt', base('s6', { prompt: 'hola' })));
ponerCtx('s6', 43); r = hook('prompt', base('s6', { prompt: 'sigue' }));
check('43%: aviso al usuario', r && r.systemMessage && r.systemMessage.includes('43%') && !r.hookSpecificOutput);
ponerCtx('s6', 45); check('45%: no repite', !hook('prompt', base('s6', { prompt: 'sigue' })));
ponerCtx('s6', 62); r = hook('prompt', base('s6', { prompt: 'sigue' }));
check('62%: sugiere /compact', r && r.systemMessage.includes('/compact'));
hook('inicio', base('s6', { source: 'compact' }));
ponerCtx('s6', 15); check('tras compactar, se reinicia', !hook('prompt', base('s6', { prompt: 'x' })));
// Respaldo por transcript (sin línea de estado)
fs.writeFileSync(path.join(TMP, 't.jsonl'), JSON.stringify({ type: 'user', message: { content: SECRETO } }) + '\n' + JSON.stringify({ type: 'assistant', message: { usage: { input_tokens: 2000, cache_read_input_tokens: 90000, cache_creation_input_tokens: 1000, output_tokens: 500 } } }) + '\n');
r = hook('prompt', base('s7', { prompt: 'x' }));
check('respaldo por transcript (93k de 200k = 47%)', r && r.systemMessage && r.systemMessage.includes('47%'), JSON.stringify(r));

console.log('6. PreCompact y SessionEnd');
r = spawnSync(process.execPath, [VIGIA, 'precompact'], { input: JSON.stringify(base('s5', { trigger: 'manual', custom_instructions: 'enfócate en el login' })), env, encoding: 'utf8' });
check('PreCompact da instrucciones de resumen', r.stdout.includes('conserva') && r.stdout.includes('chico.ts') && r.stdout.includes('login'));
hook('fin', base('s5', { reason: 'other' }));
const informes = path.join(HOME, '.claude', 'vigia-tokens-datos', 'informes');
const inf = fs.existsSync(informes) ? fs.readdirSync(informes).map((f) => fs.readFileSync(path.join(informes, f), 'utf8')).join('\n') : '';
check('informe local escrito', inf.includes('Salidas de herramientas'), inf.slice(0, 200));

console.log('7. Seguridad');
const todo = [];
(function rec(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) rec(p); else todo.push(fs.readFileSync(p, 'utf8')); } })(path.join(HOME, '.claude', 'vigia-tokens-datos'));
check('ningún archivo del vigía guarda el secreto', !todo.some((t) => t.includes(SECRETO)));
check('el .env no aparece con su nombre en registros', !todo.some((t) => /"f":"\.env"/.test(t)));

console.log('8. Línea de estado');
r = spawnSync(process.execPath, [path.join(HOME, '.claude', 'vigia-tokens', 'linea-estado.mjs')], { input: JSON.stringify({ session_id: 's8', model: { display_name: 'Opus 5.5' }, context_window: { used_percentage: 47, total_input_tokens: 94000, context_window_size: 200000 }, rate_limits: { five_hour: { used_percentage: 23 } } }), env: { ...env, NO_COLOR: '1' }, encoding: 'utf8' });
check('muestra modelo, barra y %', r.stdout.includes('Opus 5.5') && r.stdout.includes('47%') && r.stdout.includes('5h 23%'), r.stdout);
check('deja el % para los avisos', fs.existsSync(path.join(ctxDir, 's8.json')));

console.log('9. Copia del repo cede a la global');
fs.mkdirSync(path.join(PROY, '.git'));
instalar('repo', PROY);
const sRepo = JSON.parse(fs.readFileSync(path.join(PROY, '.claude', 'settings.json'), 'utf8'));
check('repo usa ${CLAUDE_PROJECT_DIR}', JSON.stringify(sRepo).includes('${CLAUDE_PROJECT_DIR}/.claude/vigia-tokens/vigia.mjs'));
check('repo sin línea de estado', !sRepo.statusLine);
fs.writeFileSync(path.join(PROY, 'CLAUDE.md'), Array.from({ length: 230 }, () => 'x').join('\n'));
r = spawnSync(process.execPath, [path.join(PROY, '.claude', 'vigia-tokens', 'vigia.mjs'), 'inicio'], { input: JSON.stringify(base('s9', { source: 'startup' })), env, encoding: 'utf8' });
check('con global instalada, la del repo no imprime (sin avisos dobles)', r.stdout === '');

console.log('10. Medición por consola');
r = spawnSync(process.execPath, [path.join(HOME, '.claude', 'vigia-tokens', 'medir.mjs'), PROY], { env, encoding: 'utf8' });
check('medir.mjs funciona', r.stdout.includes('Total aproximado'), r.stderr);

console.log('11. Desinstalar');
instalar('desinstalar', 'global');
s = JSON.parse(fs.readFileSync(path.join(HOME, '.claude', 'settings.json'), 'utf8'));
check('quita solo lo del vigía', calidadEn('PostToolUse') === 1 && calidadEn('SessionStart') === 1 && !JSON.stringify(s).includes('vigia-tokens') && s.model === 'opus');
check('quita la línea de estado del vigía', !s.statusLine);
if (hayCalidad) {
  instalar('global');
  execFileSync(process.execPath, [INSTALAR_CALIDAD, 'quitar', 'global'], { env, encoding: 'utf8' });
  s = leerS();
  check('quitar calidad deja al vigía', cuenta('PostToolUse') === 1 && cuenta('SessionStart') === 1 && calidadEn('PostToolUse') === 0 && s.statusLine);
}

const prom = {};
for (const [m, t] of tiempos) (prom[m] = prom[m] || []).push(t);
console.log('\nTiempo por hook (ms, promedio): ' + Object.entries(prom).map(([m, a]) => `${m} ${Math.round(a.reduce((x, y) => x + y, 0) / a.length)}`).join(', '));
console.log(`\nResultado: ${ok} bien, ${mal} mal`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(mal ? 1 : 0);
