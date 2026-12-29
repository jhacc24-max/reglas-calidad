#!/usr/bin/env node
// Hook de calidad de código para Claude Code. Corre fuera del modelo.
// - Revisa SOLO el archivo que Claude acaba de editar.
// - Si está limpio no imprime nada (0 tokens). Si falta una herramienta, la salta.
// - Arregla solo estilo/formato. En seguridad (claves) solo avisa y no toca nada.
// - Anota cada error en un historial; si uno se repite, pide a Claude proponer una regla.
// - Anota en bloqueos.jsonl por qué frenó a Claude (archivo, reglas, motivo; nunca la clave). Ver con --bloqueos.
// Modos: (sin args) PostToolUse | --global | --inicio | --doctor | --bloqueos | --sincronizar | --archivo <ruta>
// Sin dependencias: Node 18+. Funciona en Windows, Linux y macOS.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ES_WIN = process.platform === 'win32';
const HOME = os.homedir();
const DIR_GLOBAL = path.join(HOME, '.claude', 'calidad');
// Clon de jhacc24-max/reglas-calidad en la laptop: trae el script y las reglas, y se actualiza solo.
const REPO_GLOBAL = path.join(DIR_GLOBAL, 'repo');
const ESTE_ARCHIVO = fileURLToPath(import.meta.url);
const MAX_LINEAS = 12;
const T_HERRAMIENTA = 25000;
const T_TOTAL = 80000;
const T0 = Date.now();
const args = process.argv.slice(2);
const modo = (n) => args.includes(n);

// ---------- Herramientas (también las usa --doctor) ----------
const H = {
  oxfmt: { cmd: ['oxfmt'], inst: 'npm i -g oxfmt', para: 'formato JS/TS/JSON/CSS/HTML/YAML/Vue' },
  oxlint: { cmd: ['oxlint'], inst: 'npm i -g oxlint', para: 'errores JS/TS/Vue/Svelte' },
  biome: { cmd: ['biome'], inst: 'npm i -g @biomejs/biome', para: 'errores CSS (y JS si falta oxlint)' },
  htmlvalidate: { cmd: ['html-validate'], inst: 'npm i -g html-validate', para: 'errores HTML' },
  pls: { cmd: ['postgres-language-server', 'postgrestools'], inst: 'npm i -g @postgres-language-server/cli', para: 'SQL / Supabase' },
  tombi: { cmd: ['tombi'], inst: 'npm i -g tombi', para: 'TOML' },
  astgrep: { cmd: ['ast-grep'], inst: 'npm i -g @ast-grep/cli', para: 'reglas aprendidas' },
  ruff: { cmd: ['ruff'], inst: 'uv tool install ruff', para: 'Python' },
  rumdl: { cmd: ['rumdl'], inst: 'uv tool install rumdl', para: 'Markdown' },
  yamllint: { cmd: ['yamllint'], inst: 'uv tool install yamllint', para: 'YAML' },
  shellcheck: { cmd: ['shellcheck'], inst: 'uv tool install shellcheck-py', para: 'Bash (errores)' },
  betterleaks: { cmd: ['betterleaks'], inst: 'go install github.com/betterleaks/betterleaks/v2@latest', para: 'claves filtradas (solo avisa)' },
  shfmt: { cmd: ['shfmt'], inst: 'go install mvdan.cc/sh/v3/cmd/shfmt@latest', para: 'Bash (formato)' },
  actionlint: { cmd: ['actionlint'], inst: 'go install github.com/rhysd/actionlint/cmd/actionlint@latest', para: 'GitHub Actions' },
  hadolint: { cmd: ['hadolint'], inst: 'binario de github.com/hadolint/hadolint/releases', para: 'Dockerfile', extra: true },
  ktlint: { cmd: ['ktlint'], inst: 'binario de github.com/pinterest/ktlint/releases', para: 'Kotlin y .gradle.kts', extra: true },
  gjf: { cmd: ['google-java-format'], inst: 'github.com/google/google-java-format/releases', para: 'Java Android (formato)', extra: true },
  pmd: { cmd: ['pmd'], inst: 'github.com/pmd/pmd/releases (necesita Java)', para: 'Java (errores)', extra: true },
  xmllint: { cmd: ['xmllint'], inst: 'Linux: apt install libxml2-utils (si falta, hay revisión interna)', para: 'XML Android', extra: true },
  swiftformat: { cmd: ['swiftformat'], inst: 'brew install swiftformat (solo Mac)', para: 'Swift (formato)', extra: true },
  swiftlint: { cmd: ['swiftlint'], inst: 'brew install swiftlint (solo Mac)', para: 'Swift (errores)', extra: true },
  pwsh: { cmd: ['pwsh', 'powershell'], inst: 'Install-Module PSScriptAnalyzer -Scope CurrentUser', para: 'PowerShell', extra: true },
  csharpier: { cmd: ['csharpier'], inst: 'dotnet tool install -g csharpier', para: 'C# (formato)', extra: true },
  clangformat: { cmd: ['clang-format'], inst: 'winget/apt: LLVM', para: 'C/C++ (formato)', extra: true },
  gofmt: { cmd: ['gofmt'], inst: 'viene con Go', para: 'Go (formato)', extra: true },
  rustfmt: { cmd: ['rustfmt'], inst: 'viene con Rust', para: 'Rust (formato)', extra: true },
};

// ---------- Utilidades ----------
const quitarAnsi = (s) => s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
const hoy = () => new Date().toISOString().slice(0, 10);
const leerJson = (p, def) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return def; } };
const existe = (p) => { try { fs.accessSync(p); return true; } catch { return false; } };

const cacheBin = new Map();
function buscar(id, raiz) {
  const key = id + '|' + raiz;
  if (cacheBin.has(key)) return cacheBin.get(key);
  const dirs = [];
  if (raiz) dirs.push(path.join(raiz, 'node_modules', '.bin'));
  dirs.push(path.join(DIR_GLOBAL, 'bin'));
  dirs.push(...(process.env.PATH || '').split(path.delimiter).filter(Boolean));
  const exts = ES_WIN ? (process.env.PATHEXT || '.COM;.EXE;.BAT;.CMD').toLowerCase().split(';').filter(Boolean) : [''];
  let hallado = null;
  fuera: for (const nombre of H[id].cmd) {
    for (const d of dirs) for (const x of exts) {
      const p = path.join(d, nombre + x);
      try { if (fs.statSync(p).isFile()) { hallado = p; break fuera; } } catch {}
    }
  }
  cacheBin.set(key, hallado);
  return hallado;
}

function correr(bin, a, cwd) {
  const resta = T_TOTAL - (Date.now() - T0);
  if (resta < 3000) return null;
  const o = { cwd, encoding: 'utf8', timeout: Math.min(T_HERRAMIENTA, resta), maxBuffer: 8e6, windowsHide: true,
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } };
  let r;
  if (ES_WIN && /\.(cmd|bat)$/i.test(bin)) {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    r = spawnSync(`${q(bin)} ${a.map(q).join(' ')}`, { ...o, shell: true });
  } else r = spawnSync(bin, a, o);
  if (r.error) return null;
  return { rc: r.status, out: quitarAnsi((r.stdout || '') + '\n' + (r.stderr || '')) };
}

function buscarRaiz(desde, cwd) {
  let d = desde;
  for (let i = 0; i < 40; i++) {
    if (existe(path.join(d, '.git')) || existe(path.join(d, '.claude', 'settings.json'))) return d;
    const p = path.dirname(d);
    if (p === d || d === HOME) break;
    d = p;
  }
  return process.env.CLAUDE_PROJECT_DIR || cwd || desde;
}

function config(raiz) {
  const base = { formatear: true, formatearSql: false, revisarSecretos: true, repetir: 3, ignorar: [], noProponer: [] };
  const g = leerJson(path.join(DIR_GLOBAL, 'config.json'), {});
  const p = raiz ? leerJson(path.join(raiz, '.claude', 'calidad', 'config.json'), {}) : {};
  const c = { ...base, ...g, ...p };
  c.ignorar = [...(g.ignorar || []), ...(p.ignorar || [])];
  c.noProponer = [...(g.noProponer || []), ...(p.noProponer || [])];
  return c;
}

// Carpeta de reglas centrales: primero la copia del repo (sirve en la nube), luego la global.
function dirReglas(raiz) {
  for (const d of [raiz && path.join(raiz, '.claude', 'calidad', 'reglas-central'), path.join(REPO_GLOBAL, 'reglas-central'), path.join(DIR_GLOBAL, 'reglas-central')]) {
    if (d && existe(path.join(d, 'sgconfig.yml'))) return d;
  }
  return null;
}

// Historial: en la nube de este canal se guarda en /mnt/project-files (persiste); si no, en ~/.claude/calidad.
function dirDatos() {
  if (process.env.CALIDAD_DATOS) return process.env.CALIDAD_DATOS;
  const p = '/mnt/project-files';
  if (!ES_WIN && existe(p)) { try { fs.accessSync(p, fs.constants.W_OK); return path.join(p, '.calidad'); } catch {} }
  return DIR_GLOBAL;
}

// ---------- Lectores de salida ----------
function lineasDelArchivo(out, abs, rel) {
  const base = path.basename(abs);
  const variantes = [abs, abs.replace(/\\/g, '/'), rel, rel.replace(/\//g, '\\')];
  const res = []; let previa = '';
  for (let l of out.split(/\r?\n/)) {
    l = l.trim();
    const at = l.match(/^at\s+(\S+:\d+)/); // tombi: "Error: ..." y en la línea siguiente "at archivo:l:c"
    if (at && previa && l.includes(base)) { l = `${at[1]}: ${previa.replace(/^Error:\s*/i, '')}`; }
    else if (l) previa = l;
    if (!l || !(l.includes(base)) || !/:\d+/.test(l) || /\[fixed\]\s*$/i.test(l)) continue;
    for (const v of variantes) if (v) l = l.split(v).join(rel);
    res.push(l);
  }
  return res;
}

function lineasGithub(out, rel) {
  const res = [];
  for (const l of out.split(/\r?\n/)) {
    const m = l.match(/^::(error|warning)\s+([^:]*)::(.*)$/);
    if (!m) continue;
    const p = Object.fromEntries(m[2].split(',').map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
    res.push(`${rel}:${p.line || '?'}: ${m[3].trim()} [${p.title || m[1]}]`);
  }
  return res;
}

function reglaDe(linea, herr) {
  for (const m of linea.matchAll(/\[([^\[\]\s]+)\]/g)) {
    const r = m[1].replace(/^(warning|error|info|note)\//i, '');
    if (!/^(\*|fixed|warning|error|info|note|herramienta)$/i.test(r)) return `${herr}:${r}`;
  }
  let m = linea.match(/\(([\w.-]+(?::[\w.-]+)?)\)\s*$/);
  if (m) return `${herr}:${m[1]}`;
  m = linea.match(/\b(DL\d{4}|SC\d{4}|MD\d{3}|[A-Z]{1,4}\d{2,4})\b/);
  return `${herr}:${m ? m[1] : 'otro'}`;
}

// ---------- Revisiones internas (no necesitan instalar nada) ----------
function revisarJson(texto, rel) {
  try { JSON.parse(texto); return []; } catch (e) {
    let linea = '?';
    const mLinea = String(e.message).match(/line (\d+)/);
    const mPos = String(e.message).match(/position (\d+)/);
    if (mLinea) linea = mLinea[1];
    else if (mPos) linea = texto.slice(0, Number(mPos[1])).split('\n').length;
    return [`${rel}:${linea}: JSON inválido: ${String(e.message).split('\n')[0].slice(0, 120)} [json-invalido]`];
  }
}

function revisarXml(texto, rel) {
  const limpio = texto.replace(/<!--[\s\S]*?-->/g, (x) => x.replace(/[^\n]/g, ' '))
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, (x) => x.replace(/[^\n]/g, ' '))
    .replace(/<\?[\s\S]*?\?>/g, (x) => x.replace(/[^\n]/g, ' '))
    .replace(/<!DOCTYPE[^>]*>/gi, (x) => x.replace(/[^\n]/g, ' '));
  const re = /<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[^\s=\/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g;
  const pila = []; let m;
  const lin = (i) => limpio.slice(0, i).split('\n').length;
  while ((m = re.exec(limpio))) {
    if (m[4]) continue;
    if (!m[1]) { pila.push([m[2], lin(m.index)]); continue; }
    const top = pila.pop();
    if (!top || top[0] !== m[2]) return [`${rel}:${lin(m.index)}: XML mal cerrado: </${m[2]}> no corresponde${top ? ` a <${top[0]}> (línea ${top[1]})` : ''} [xml-mal-cerrado]`];
  }
  if (pila.length) { const t = pila.pop(); return [`${rel}:${t[1]}: XML: <${t[0]}> nunca se cierra [xml-mal-cerrado]`]; }
  return [];
}

function revisarVba(texto, rel) {
  const res = []; const ls = texto.split(/\r?\n/);
  const codigo = ls.filter((l) => l.trim() && !/^\s*(Attribute|VERSION|BEGIN|END|MultiUse|')/i.test(l));
  if (codigo.length && !/^\s*Option\s+Explicit\b/im.test(texto)) res.push(`${rel}:1: falta Option Explicit al inicio del módulo [vba-option-explicit]`);
  let resume = -1, sel = 0;
  ls.forEach((l, i) => {
    const s = l.replace(/'.*$/, '');
    if (/On\s+Error\s+Resume\s+Next/i.test(s)) resume = i;
    if (/On\s+Error\s+GoTo\s+0/i.test(s)) resume = -1;
    if (sel < 3 && /\.(Select|Activate)\b|\bSelection\./i.test(s)) { sel++; res.push(`${rel}:${i + 1}: evita Select/Activate/Selection; usa la hoja o rango directo [vba-select-activate]`); }
  });
  if (resume >= 0) res.push(`${rel}:${resume + 1}: On Error Resume Next sin On Error GoTo 0 después: oculta errores [vba-on-error-resume-next]`);
  return res;
}

function revisarBat(texto, rel) {
  const res = [];
  texto.split(/\r?\n/).forEach((l, i) => {
    if (/^\s*(del|rd|rmdir)\b.*\/s/i.test(l) && /%[\w~]+%?[^"]*$/.test(l) && !/"[^"]*%[^"]*"/.test(l)) res.push(`${rel}:${i + 1}: borrado con /s y variable sin comillas: si la variable viene vacía borra de más [bat-borrado-sin-comillas]`);
  });
  return res;
}

const SECRETOS = [
  [/sb_secret_[A-Za-z0-9_-]{20,}/, 'clave secreta de Supabase (sb_secret_)'],
  [/sk_live_[0-9A-Za-z]{20,}/, 'clave secreta de Stripe'],
  [/gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,}/, 'token de GitHub'],
  [/-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY/, 'llave privada'],
  [/AKIA[0-9A-Z]{16}/, 'llave de AWS'],
  [/AIza[0-9A-Za-z_-]{35}/, 'clave de Google/Firebase (revisa que tenga restricciones)'],
  [/sk-(?:ant-|proj-)[A-Za-z0-9_-]{20,}/, 'clave de API de IA (Anthropic/OpenAI)'],
  [/xox[baprs]-[A-Za-z0-9-]{10,}/, 'token de Slack'],
];
function secretosInternos(texto, rel) {
  const res = [];
  texto.split(/\r?\n/).forEach((l, i) => {
    if (/(gitleaks|betterleaks):allow|calidad:permitir/.test(l)) return;
    for (const [re, tipo] of SECRETOS) if (re.test(l)) { res.push({ linea: i + 1, msg: `${rel}:${i + 1}: posible ${tipo} [secreto]` }); return; }
    for (const jwt of l.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) || []) {
      try {
        const cuerpo = Buffer.from(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
        if (/"role"\s*:\s*"service_role"/.test(cuerpo)) { res.push({ linea: i + 1, msg: `${rel}:${i + 1}: posible clave service_role de Supabase [secreto]` }); return; }
      } catch {}
    }
  });
  return res;
}

function secretos(abs, rel, texto, raiz) {
  const res = secretosInternos(texto, rel);
  const vistas = new Set(res.map((x) => x.linea));
  const bin = buscar('betterleaks', raiz);
  if (bin) {
    const a = [abs, '--redact', '-s', '-o', '-', '--jsonl', '--exit-code', '0', '-l', 'error'];
    for (const c of ['.betterleaks.toml', '.gitleaks.toml']) if (existe(path.join(raiz, c))) { a.push('-c', path.join(raiz, c)); break; }
    const r = correr(bin, a, raiz);
    for (const l of (r?.out || '').split(/\r?\n/)) {
      if (!l.startsWith('{')) continue;
      try {
        const f = JSON.parse(l).finding; if (!f) continue;
        const n = f.location?.start_line;
        if (vistas.has(n)) continue; vistas.add(n);
        res.push({ linea: n, msg: `${rel}:${n}: posible secreto (${f.rule_id}) [secreto]` });
      } catch {}
    }
  }
  return res.map((x) => x.msg);
}

// ---------- Qué correr según el archivo ----------
const JS = ['js', 'jsx', 'mjs', 'cjs', 'ts', 'tsx', 'mts', 'cts'];
const AST_GREP = [...JS, 'html', 'htm', 'css', 'py', 'java', 'kt', 'kts', 'swift', 'sh', 'bash', 'json', 'yml', 'yaml', 'cs', 'go', 'rs', 'c', 'h', 'cpp', 'hpp', 'cc', 'lua', 'php', 'rb', 'scala', 'dart'];

function pasos(ext, nombre, rel, primera, cfg, raiz) {
  const P = []; // { tipo: 'fmt'|'lint', h, a, leer: 'lineas'|'github' }
  const fmt = (h, a) => cfg.formatear && P.push({ tipo: 'fmt', h, a });
  const lint = (h, a, leer = 'lineas') => P.push({ tipo: 'lint', h, a, leer });
  const esShell = ['sh', 'bash'].includes(ext) || (!ext && /^#!.*\b(ba)?sh\b/.test(primera));
  if ([...JS, 'vue'].includes(ext)) fmt('oxfmt', [rel]);
  if ([...JS, 'vue', 'svelte', 'astro'].includes(ext)) {
    if (buscar('oxlint', raiz)) lint('oxlint', ['--fix', '--format', 'unix', rel]);
    else lint('biome', ['lint', '--write', '--reporter=github', rel], 'github');
  }
  if (['json', 'jsonc', 'json5'].includes(ext)) fmt('oxfmt', [rel]);
  if (['css', 'scss', 'less'].includes(ext)) fmt('oxfmt', [rel]);
  if (ext === 'css') lint('biome', ['lint', '--write', '--reporter=github', rel], 'github');
  if (['html', 'htm'].includes(ext)) { fmt('oxfmt', [rel]); lint('htmlvalidate', ['--formatter', 'text', rel]); }
  if (['md', 'markdown'].includes(ext)) lint('rumdl', ['check', '--fix', rel]);
  if (['yml', 'yaml'].includes(ext)) {
    fmt('oxfmt', [rel]);
    const propio = ['.yamllint', '.yamllint.yml', '.yamllint.yaml'].some((f) => existe(path.join(raiz, f)));
    lint('yamllint', ['-f', 'parsable', ...(propio ? [] : ['-d', 'relaxed']), rel]);
    if (/(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(rel)) lint('actionlint', ['-no-color', '-oneline', rel]);
  }
  if (ext === 'toml') { fmt('tombi', ['format', '--offline', rel]); lint('tombi', ['lint', '--offline', rel]); }
  if (['py', 'pyi', 'ipynb'].includes(ext)) {
    lint('ruff', ['check', '--fix', '--output-format', 'concise', '--quiet', rel]);
    fmt('ruff', ['format', '--quiet', rel]);
  }
  if (['sql', 'pgsql', 'psql'].includes(ext)) {
    if (cfg.formatearSql) fmt('pls', ['format', '--write', rel]);
    lint('pls', ['check', '--disable-db', '--reporter=github', rel], 'github');
  }
  if (['kt', 'kts'].includes(ext)) lint('ktlint', ['-F', rel]);
  if (ext === 'java') { fmt('gjf', ['--aosp', '--replace', rel]); lint('pmd', ['check', '-d', rel, '-R', 'rulesets/java/quickstart.xml', '-f', 'text', '--no-progress', '--no-cache']); }
  if (ext === 'swift') { fmt('swiftformat', ['--quiet', rel]); lint('swiftlint', ['lint', '--quiet', rel]); }
  if (esShell) { fmt('shfmt', ['-w', rel]); lint('shellcheck', ['-f', 'gcc', rel]); }
  if (/^(dockerfile|containerfile)(\..+)?$/i.test(nombre) || ext === 'dockerfile') lint('hadolint', ['--no-color', rel]);
  if (['xml', 'svg'].includes(ext) && buscar('xmllint', raiz)) lint('xmllint', ['--noout', rel]);
  if (['ps1', 'psm1', 'psd1'].includes(ext)) {
    const q = (s) => s.replace(/'/g, "''");
    lint('pwsh', ['-NoProfile', '-NonInteractive', '-Command',
      `if (Get-Module -ListAvailable PSScriptAnalyzer) { Invoke-ScriptAnalyzer -Path '${q(rel)}' | ForEach-Object { '{0}:{1}: {2} [{3}]' -f '${q(rel)}',$_.Line,$_.Message,$_.RuleName } }`]);
  }
  if (ext === 'cs') fmt('csharpier', ['format', rel]);
  if (['c', 'h', 'cpp', 'hpp', 'cc'].includes(ext)) fmt('clangformat', ['-i', rel]);
  if (ext === 'go') fmt('gofmt', ['-w', rel]);
  if (ext === 'rs') fmt('rustfmt', [rel]);
  const reglas = dirReglas(raiz);
  if (reglas && AST_GREP.includes(ext) && fs.readdirSync(path.join(reglas, 'reglas')).some((f) => /\.ya?ml$/.test(f))) {
    lint('astgrep', ['scan', '-c', path.join(reglas, 'sgconfig.yml'), '--format', 'github', rel], 'github');
  }
  return P;
}

const SALTAR = /(^|[\\/])(node_modules|dist|build|out|\.next|\.nuxt|\.git|vendor|coverage|\.gradle|Pods|target|__pycache__|\.venv|venv|DerivedData)([\\/]|$)|[\\/]assets[\\/]public[\\/]|[\\/]App[\\/]App[\\/]public[\\/]|\.min\.|\.map$|(^|[\\/])(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|Cargo\.lock|poetry\.lock|uv\.lock|composer\.lock|Podfile\.lock)$|(^|[\\/])\.env($|\.(?!example))/i;

// ---------- Aprendizaje ----------
function aprender(problemas, proyecto, cfg) {
  const dir = dirDatos();
  try { fs.mkdirSync(dir, { recursive: true }); } catch { return []; }
  const hist = path.join(dir, 'historial.jsonl');
  const reglas = [...new Set(problemas.map((p) => p.regla))];
  const nuevas = reglas.map((r) => JSON.stringify({ d: hoy(), p: proyecto, r })).join('\n') + '\n';
  try { fs.appendFileSync(hist, nuevas); } catch { return []; }
  let filas = [];
  try { filas = fs.readFileSync(hist, 'utf8').split('\n').filter(Boolean); } catch {}
  if (filas.length > 4000) { filas = filas.slice(-3000); try { fs.writeFileSync(hist, filas.join('\n') + '\n'); } catch {} }
  const datos = filas.map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const propFile = path.join(dir, 'propuestas.json');
  const prop = leerJson(propFile, {});
  const avisos = [];
  for (const r of reglas) {
    if (cfg.noProponer.includes(r) || r.endsWith(':otro')) continue;
    const de = datos.filter((x) => x.r === r);
    const dias = new Set(de.map((x) => x.d)).size, proys = new Set(de.map((x) => x.p)).size;
    const ultima = prop[r] ? (Date.now() - Date.parse(prop[r])) / 864e5 : Infinity;
    if (de.length >= cfg.repetir && (dias >= 2 || proys >= 2) && ultima > 30) {
      avisos.push(`REPETIDO: "${r}" salió ${de.length} veces (${dias} días, ${proys} proyectos). Propón al usuario en una línea una regla ast-grep o una lección para no repetirlo (ver README de reglas-central). No la agregues sin su sí; si dice que no, agrega "${r}" a noProponer en ~/.claude/calidad/config.json.`);
      prop[r] = hoy();
    }
  }
  if (avisos.length) try { fs.writeFileSync(propFile, JSON.stringify(prop, null, 1)); } catch {}
  return avisos.slice(0, 2);
}

// Registro de bloqueos: una línea por cada vez que el hook frenó a Claude, con el motivo.
// Nunca guarda contenido del archivo: las líneas de seguridad solo dicen dónde está la clave, no cuál es.
function registrarBloqueo(res, ps, proyecto) {
  const dir = dirDatos();
  const f = path.join(dir, 'bloqueos.jsonl');
  const fila = {
    fecha: new Date().toISOString(), proyecto, archivo: res.rel, seguridad: res.seg.length > 0,
    reglas: [...new Set([...ps.map((p) => p.regla), ...(res.seg.length ? ['seguridad:secreto'] : [])])].slice(0, 10),
    motivo: [...res.seg, ...ps.map((p) => p.txt)].slice(0, 3).map((t) => t.replace(/https?:\/\/\S+/g, '').slice(0, 160)),
  };
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(f, JSON.stringify(fila) + '\n');
    const filas = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean);
    if (filas.length > 600) fs.writeFileSync(f, filas.slice(-500).join('\n') + '\n');
  } catch {}
}

function modoBloqueos() {
  const f = path.join(dirDatos(), 'bloqueos.jsonl');
  let filas = [];
  try { filas = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); } catch {}
  if (!filas.length) { console.log(`Sin bloqueos registrados (${f}).`); return; }
  const out = [`Últimos bloqueos del hook de calidad (${f}):`];
  for (const l of filas.slice(-20).reverse()) {
    let x; try { x = JSON.parse(l); } catch { continue; }
    const cuando = new Date(x.fecha).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
    out.push(`- ${cuando} · ${x.proyecto} · ${x.archivo}${x.seguridad ? ' · SEGURIDAD' : ''}`);
    for (const m of x.motivo || []) out.push(`    ${m}`);
  }
  console.log(out.join('\n'));
}

// ---------- Modos ----------
function hashDir(d) {
  const h = crypto.createHash('sha1');
  const rec = (x) => { for (const f of fs.readdirSync(x).sort()) { const p = path.join(x, f); if (f === '.git') continue; const s = fs.statSync(p); if (s.isDirectory()) rec(p); else h.update(f + fs.readFileSync(p)); } };
  try { rec(d); } catch {}
  return h.digest('hex');
}

function centralGlobal() {
  for (const d of [path.join(REPO_GLOBAL, 'reglas-central'), path.join(DIR_GLOBAL, 'reglas-central')]) if (existe(path.join(d, 'sgconfig.yml'))) return d;
  return null;
}

// Si las reglas generales ya están en la laptop y el repo central cambió, las reinstala sola. Nunca las instala por primera vez.
function reaplicarReglasGenerales(clon) {
  const casa = process.env.CLAUDE_CONFIG_DIR || path.join(HOME, '.claude');
  const instalador = path.join(clon, 'reglas-generales', 'instalar-reglas.mjs');
  let puestas = false; try { puestas = fs.readFileSync(path.join(casa, 'CLAUDE.md'), 'utf8').includes('<!-- inicio reglas-generales'); } catch {}
  if (!puestas || !existe(instalador)) return;
  const rev = spawnSync('git', ['-C', clon, 'rev-parse', 'HEAD:reglas-generales'], { encoding: 'utf8', timeout: 4000, windowsHide: true });
  const version = rev.status === 0 ? rev.stdout.trim() : '';
  const marca = path.join(DIR_GLOBAL, '.reglas-generales-version');
  let previa = ''; try { previa = fs.readFileSync(marca, 'utf8'); } catch {}
  if (!version || version === previa) return;
  const r = spawnSync(process.execPath, [instalador, 'global'], { stdio: 'ignore', timeout: 6000, windowsHide: true });
  if (r.status === 0) try { fs.writeFileSync(marca, version); } catch {}
}

function modoInicio(raiz) {
  const g = centralGlobal() || path.join(REPO_GLOBAL, 'reglas-central');
  // Actualiza el clon de reglas-calidad una vez al día (laptop). Silencioso si falla.
  const clon = existe(path.join(REPO_GLOBAL, '.git')) ? REPO_GLOBAL : existe(path.join(g, '.git')) ? g : null;
  if (clon) {
    const marca = path.join(DIR_GLOBAL, '.ultima-actualizacion');
    let ult = ''; try { ult = fs.readFileSync(marca, 'utf8'); } catch {}
    if (ult !== hoy()) {
      const git = spawnSync('git', ['-C', clon, 'pull', '--ff-only', '-q'], { timeout: 8000, windowsHide: true });
      if (!git.error && git.status === 0) try { fs.writeFileSync(marca, hoy()); } catch {}
    }
    reaplicarReglasGenerales(clon);
  }
  const d = dirReglas(raiz);
  const out = [];
  if (d) {
    let lec = []; try { lec = fs.readFileSync(path.join(d, 'lecciones.md'), 'utf8').split(/\r?\n/).filter((l) => /^\s*- /.test(l)); } catch {}
    if (lec.length) out.push('Lecciones de calidad (no repetir estos errores):', ...lec.slice(0, 30));
    const local = raiz && path.join(raiz, '.claude', 'calidad', 'reglas-central');
    if (local && d === local && existe(path.join(g, 'sgconfig.yml')) && hashDir(path.join(g, 'reglas')) + hashDir(path.join(g, 'lecciones.md')) !== hashDir(path.join(local, 'reglas')) + hashDir(path.join(local, 'lecciones.md'))) {
      out.push('Las reglas de calidad de este repo están desactualizadas: corre node .claude/calidad/revisar.mjs --sincronizar y avisa al usuario antes del commit.');
    }
  }
  if (out.length) process.stdout.write(out.join('\n') + '\n');
}

function modoDoctor(raiz) {
  const out = [`Hook de calidad · ${ESTE_ARCHIVO}`, `Proyecto: ${raiz}`];
  for (const extra of [false, true]) {
    out.push(extra ? '\nSegún el proyecto (Android, iOS, Windows, Docker):' : '\nBásicas:');
    for (const [id, h] of Object.entries(H)) {
      if (!!h.extra !== extra) continue;
      const b = buscar(id, raiz);
      out.push(b ? `  ✓ ${h.cmd[0]} — ${h.para}` : `  ✗ ${h.cmd[0]} — ${h.para} → ${h.inst}`);
    }
  }
  const d = dirReglas(raiz);
  let n = 0; try { n = fs.readdirSync(path.join(d, 'reglas')).filter((f) => /\.ya?ml$/.test(f)).length; } catch {}
  out.push(`\nReglas aprendidas: ${d ? `${n} en ${d}` : 'no hay carpeta reglas-central'}`);
  out.push(`Historial de errores: ${path.join(dirDatos(), 'historial.jsonl')}`);
  out.push(`Por qué se bloqueó algo: ${path.join(dirDatos(), 'bloqueos.jsonl')} (ver con --bloqueos)`);
  out.push('Revisiones internas sin instalar nada: JSON, XML Android, VBA/Excel, .bat y claves básicas.');
  console.log(out.join('\n'));
}

function copiar(de, a) {
  fs.mkdirSync(a, { recursive: true });
  for (const f of fs.readdirSync(de)) {
    if (f === '.git') continue;
    const p = path.join(de, f), q = path.join(a, f);
    if (fs.statSync(p).isDirectory()) copiar(p, q); else fs.copyFileSync(p, q);
  }
}

function modoSincronizar(raiz) {
  const g = centralGlobal();
  if (!g) { console.log('No hay reglas centrales en ' + REPO_GLOBAL + '. Instala con: node "' + path.join(REPO_GLOBAL, 'instalar.mjs') + '" global'); return; }
  const dest = path.join(raiz, '.claude', 'calidad');
  fs.rmSync(path.join(dest, 'reglas-central'), { recursive: true, force: true }); // espejo exacto del repo central
  copiar(g, path.join(dest, 'reglas-central'));
  const script = [path.join(REPO_GLOBAL, 'calidad', 'revisar.mjs'), path.join(DIR_GLOBAL, 'revisar.mjs')].find(existe);
  if (script && path.resolve(script) !== path.resolve(path.join(dest, 'revisar.mjs'))) fs.copyFileSync(script, path.join(dest, 'revisar.mjs'));
  console.log('Reglas y script copiados a ' + dest + '. Revisa el cambio y haz commit.');
}

function revisar(abs, raiz, cfg) {
  if (SALTAR.test(abs)) return null;
  for (const x of cfg.ignorar) if (abs.replace(/\\/g, '/').includes(x)) return null;
  let st; try { st = fs.statSync(abs); } catch { return null; }
  if (!st.isFile() || st.size > 1.5e6) return null;
  const buf = fs.readFileSync(abs);
  if (buf.subarray(0, 8000).includes(0)) return null; // binario
  let rel = path.relative(raiz, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) rel = abs;
  rel = rel.replace(/\\/g, '/');
  const nombre = path.basename(abs);
  const ext = nombre.includes('.') ? nombre.split('.').pop().toLowerCase() : '';
  const primera = buf.subarray(0, 200).toString('utf8').split('\n')[0];

  const problemas = []; const usadas = new Set();
  let formateado = false;
  for (const p of pasos(ext, nombre, rel, primera, cfg, raiz)) {
    const bin = buscar(p.h, raiz);
    if (!bin) continue;
    const r = correr(bin, p.a, raiz);
    if (r && p.tipo === 'fmt') formateado = true;
    if (!r || p.tipo === 'fmt') continue;
    usadas.add(H[p.h].cmd[0]);
    let ls = p.leer === 'github' ? lineasGithub(r.out, rel) : lineasDelArchivo(r.out, abs, rel);
    if (!ls.length && r.rc && r.rc !== 0 && !['oxlint', 'biome'].includes(p.h)) {
      ls = r.out.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^(Found|Finished|Checked|✓|━)/.test(l)).slice(0, 2).map((l) => `${rel}: ${l.slice(0, 160)} [herramienta]`);
    }
    for (const l of ls) problemas.push({ txt: l, regla: reglaDe(l, H[p.h].cmd[0]) });
  }
  const texto = fs.readFileSync(abs, 'utf8'); // ya formateado
  const internos = [];
  if (['json'].includes(ext) && !/^(tsconfig|jsconfig).*\.json$|devcontainer\.json$/i.test(nombre) && !/(^|\/)\.vscode\//.test(rel)) internos.push(...revisarJson(texto, rel));
  if (['xml', 'svg'].includes(ext) && !buscar('xmllint', raiz)) internos.push(...revisarXml(texto, rel));
  if (['bas', 'cls', 'frm', 'vba', 'vbs'].includes(ext)) internos.push(...revisarVba(texto, rel));
  if (['bat', 'cmd'].includes(ext)) internos.push(...revisarBat(texto, rel));
  for (const l of internos) problemas.push({ txt: l, regla: reglaDe(l, 'interno') });
  const seg = cfg.revisarSecretos ? secretos(abs, rel, texto, raiz) : [];
  return { rel, problemas, seg, usadas: [...usadas], formateado };
}

function salida(res, proyecto, cfg) {
  if (!res || (!res.problemas.length && !res.seg.length)) return 0;
  const out = [];
  const vistos = new Set(); const ps = res.problemas.filter((p) => !vistos.has(p.txt) && vistos.add(p.txt));
  if (ps.length) {
    out.push(`calidad · ${res.rel}${res.usadas.length ? ` (${res.usadas.join(', ')})` : ''}: corrige esto${res.formateado ? ' (el formato ya se ajustó solo)' : ''}.`);
    out.push(...ps.slice(0, MAX_LINEAS).map((p) => p.txt.replace(/[.,]?\s*(see|ver|more info:?)?\s*https?:\/\/\S+/gi, '').slice(0, 200)));
    if (ps.length > MAX_LINEAS) out.push(`(+${ps.length - MAX_LINEAS} más)`);
  }
  if (res.seg.length) {
    out.push('AVISO DE SEGURIDAD: no lo cambies por tu cuenta; avisa al usuario (sin mostrar la clave) y pregúntale qué hacer.');
    out.push(...res.seg.slice(0, 5));
  }
  out.push(...aprender([...ps, ...res.seg.map((s) => ({ regla: 'seguridad:secreto', txt: s }))], proyecto, cfg));
  registrarBloqueo(res, ps, proyecto);
  process.stderr.write(out.join('\n') + '\n');
  return 2;
}

// ---------- Inicio ----------
function principal() {
  let entrada = {};
  const iArch = args.indexOf('--archivo');
  if (iArch < 0 && !modo('--doctor') && !modo('--sincronizar') && !modo('--bloqueos')) {
    try { const t = fs.readFileSync(0, 'utf8'); if (t.trim()) entrada = JSON.parse(t); } catch {}
  }
  const cwd = entrada.cwd || process.cwd();
  let abs = iArch >= 0 ? args[iArch + 1] : (entrada.tool_input?.file_path || entrada.tool_input?.notebook_path || '');
  if (abs) abs = path.resolve(cwd, abs);
  const raiz = buscarRaiz(abs ? path.dirname(abs) : cwd, cwd);

  // Si el repo trae su propia copia del hook, la global no corre (evita revisar dos veces).
  if (modo('--global')) {
    const propia = path.join(raiz, '.claude', 'calidad', 'revisar.mjs');
    if (existe(propia) && path.resolve(propia) !== path.resolve(ESTE_ARCHIVO)) return 0;
  }
  if (modo('--doctor')) { modoDoctor(raiz); return 0; }
  if (modo('--bloqueos')) { modoBloqueos(); return 0; }
  if (modo('--sincronizar')) { modoSincronizar(raiz); return 0; }
  if (modo('--inicio')) { modoInicio(raiz); return 0; }
  if (!abs) return 0;
  const cfg = config(raiz);
  return salida(revisar(abs, raiz, cfg), path.basename(raiz), cfg);
}

let codigo = 0;
try { codigo = principal(); } catch (e) {
  // Un fallo del hook nunca debe frenar a Claude: se ignora en silencio salvo con CALIDAD_DEBUG.
  if (process.env.CALIDAD_DEBUG) process.stderr.write('calidad: ' + e.stack + '\n');
  codigo = 0;
}
process.exit(codigo);
