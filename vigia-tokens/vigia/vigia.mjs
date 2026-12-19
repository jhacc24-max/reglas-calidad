#!/usr/bin/env node
// Vigía de tokens para Claude Code. Un solo script para todos los hooks:
//   node vigia.mjs inicio | lectura | post | prompt | precompact | fin
// Regla de oro: si todo está bien, no imprime nada (0 tokens).
// Los avisos para ti van en "systemMessage" (los ves tú, Claude no los lee).
// Solo cuando algo ya está gastando de más, se le dice a Claude en una línea.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  DIR_SCRIPT, aTokens, anotar, cargarConfig, dirDatos, esEnv, eventos, eventosVigentes,
  leerEntrada, limpiarViejos, normal, responder, rutaCorta, yaAvisado, idSeguro,
} from './comun.mjs';
import { medirProyecto } from './medir.mjs';

const modo = process.argv[2] || '';
const cfg = cargarConfig();

// Si hay instalación global y esta es la copia del repo, la global manda (evita avisos dobles).
const dirGlobal = path.join(os.homedir(), '.claude', 'vigia-tokens');
if (normal(DIR_SCRIPT).toLowerCase() !== normal(dirGlobal).toLowerCase()
    && fs.existsSync(path.join(dirGlobal, 'vigia.mjs'))
    && !process.env.VIGIA_FORZAR_LOCAL) process.exit(0);

const e = leerEntrada();
const sid = e.session_id || 'sin-sesion';
const cwd = e.cwd || process.cwd();

try {
  ({ inicio, lectura, post, prompt, precompact, fin }[modo] || (() => {}))();
} catch {
  // Nunca romper la sesión por un error del vigía.
}
process.exit(0);

// ---------- SessionStart ----------
function inicio() {
  const fuente = e.source || 'startup';
  if (e.model) anotar(sid, { t: 'modelo', v: String(e.model) });
  if (fuente === 'clear' || fuente === 'compact') { anotar(sid, { t: 'reinicio', por: fuente }); return; }

  const mensajes = [];

  // Retomar una sesión vieja sin caché cuesta todo el historial otra vez.
  if (fuente === 'resume' && e.prompt_cache_likely_expired && (e.context_tokens || 0) > 50000) {
    const usd = e.estimated_cache_write_usd ? ` (≈ US$ ${Number(e.estimated_cache_write_usd).toFixed(2)} si pagas por uso)` : '';
    mensajes.push(`Retomar esta sesión vuelve a enviar ~${Math.round(e.context_tokens / 1000)}k tokens sin caché${usd}. Si no necesitas todo el historial, /clear con un resumen corto cuesta mucho menos.`);
  }

  // Medición de lo que se carga siempre, como máximo una vez al día por proyecto.
  if (fuente === 'startup') {
    const marca = path.join(dirDatos(), 'proyectos.json');
    let vistos = {};
    try { vistos = JSON.parse(fs.readFileSync(marca, 'utf8')); } catch { /* nuevo */ }
    const clave = normal(cwd).toLowerCase();
    const horas = (cfg.inicio && cfg.inicio.avisarCadaHoras) || 24;
    if (!vistos[clave] || Date.now() - vistos[clave] > horas * 3600000) {
      const r = medirProyecto(cwd);
      if (r.avisos.length) {
        mensajes.push(`Vigía de tokens · al empezar se cargan ~${r.total} tokens.\n- ${r.avisos.slice(0, 4).join('\n- ')}${r.avisos.length > 4 ? `\n(y ${r.avisos.length - 4} más: pide /auditoria-tokens)` : ''}`);
      }
      vistos[clave] = Date.now();
      try { fs.writeFileSync(marca, JSON.stringify(vistos)); } catch { /* nada */ }
    }
  }
  if (mensajes.length) responder({ systemMessage: mensajes.join('\n\n') });
}

// ---------- PreToolUse: Read, Grep, Glob ----------
function lectura() {
  const ti = e.tool_input || {};
  const herramienta = e.tool_name || '';
  const L = cfg.lecturas || {};
  const ruta = ti.file_path || ti.path || ti.notebook_path || '';
  const n = normal(ruta);
  const partes = n.split('/');

  const negar = (motivo) => {
    anotar(sid, { t: 'bloqueo', h: herramienta, f: rutaCorta(ruta, cwd), r: motivo.slice(0, 60) });
    responder({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: motivo } });
  };

  if (ruta && !esEnv(ruta)) {
    const carpeta = (L.carpetasPesadas || []).find((c) => partes.includes(c));
    const conLimite = herramienta === 'Read' && (ti.limit || ti.offset);
    if (carpeta && !conLimite && herramienta !== 'Glob') {
      return negar(`Vigía de tokens: ${carpeta}/ es código generado o de terceros y gasta muchos tokens. Busca en el código fuente; si de verdad hace falta, usa Grep con un patrón puntual o Read con offset/limit.`);
    }
    if (herramienta === 'Read' && !conLimite) {
      const base = path.basename(n);
      if ((L.archivosPesados || []).includes(base) || (L.extensionesPesadas || []).some((x) => base.endsWith(x))) {
        return negar(`Vigía de tokens: ${base} es un archivo generado muy largo. Usa Grep con el nombre que buscas, o Read con offset/limit.`);
      }
      try {
        const st = fs.statSync(ruta);
        const kb = st.size / 1024;
        const esTexto = !/\.(png|jpe?g|gif|webp|pdf|ipynb)$/i.test(base);
        if (esTexto && kb > (L.maxKBsinLimite || 120)) {
          return negar(`Vigía de tokens: ${base} pesa ${Math.round(kb)} KB (~${aTokens(st.size)} tokens). Ubica lo que necesitas con Grep y lee solo ese tramo con Read offset/limit.`);
        }
      } catch { /* no existe: que lo diga la herramienta */ }
    }
  }

  // Grafo de Graphify: una vez por sesión, ante búsquedas amplias.
  if ((herramienta === 'Grep' || herramienta === 'Glob')) {
    const amplia = !ruta || normal(path.resolve(cwd, ruta)).toLowerCase() === normal(cwd).toLowerCase();
    const reporte = path.join(cwd, 'graphify-out', 'GRAPH_REPORT.md');
    const evs = eventos(sid);
    if (amplia && fs.existsSync(reporte) && !yaAvisado(evs, 'graphify')) {
      anotar(sid, { t: 'aviso', a: 'graphify' });
      responder({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: 'Este repo tiene un grafo de Graphify en graphify-out/ (GRAPH_REPORT.md y graph.json). Para preguntas de estructura o relaciones entre archivos, consultarlo suele costar menos que buscar archivo por archivo.' } });
    }
  }
}

// ---------- PostToolUse: mide salidas y lecturas repetidas ----------
function post() {
  const herramienta = e.tool_name || '';
  const ti = e.tool_input || {};
  let largo = 0;
  try { largo = typeof e.tool_response === 'string' ? e.tool_response.length : JSON.stringify(e.tool_response || '').length; } catch { /* nada */ }
  const tokens = aTokens(largo);
  const ruta = ti.file_path || ti.notebook_path || '';
  const corta = rutaCorta(ruta, cwd);

  // Qué se registra: herramienta, ruta corta y tamaño. Nunca el contenido ni el comando completo.
  const ev = { t: 'salida', h: herramienta, k: tokens };
  if (corta) ev.f = corta;
  if (herramienta === 'Bash') ev.c = tipoComando(ti.command);
  anotar(sid, ev);

  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(herramienta) && corta) {
    anotar(sid, { t: 'edicion', f: corta });
    return;
  }

  const evs = eventosVigentes(sid);
  const avisos = [];

  if (herramienta === 'Read' && corta && !ti.offset && !ti.limit) {
    let mtime = 0;
    try { mtime = fs.statSync(ruta).mtimeMs; } catch { /* nada */ }
    anotar(sid, { t: 'lectura', f: corta, m: mtime });
    let veces = 0;
    for (let i = evs.length - 1; i >= 0; i--) {
      const x = evs[i];
      if (x.f !== corta) continue;
      if (x.t === 'edicion') break;
      if (x.t === 'lectura' && x.m === mtime) veces++;
    }
    veces += 1; // la de ahora
    const umbral = (cfg.lecturas && cfg.lecturas.repetidasParaAviso) || 3;
    if (veces >= umbral && !yaAvisado(evs, 'repetida:' + corta)) {
      anotar(sid, { t: 'aviso', a: 'repetida:' + corta });
      avisos.push(`Vigía de tokens: ${corta} se leyó completo ${veces} veces en esta sesión sin cambios; su contenido ya está más arriba en la conversación.`);
    }
  }

  const umbralSalida = (cfg.salidas && cfg.salidas.tokensParaAviso) || 4000;
  if (tokens >= umbralSalida) {
    const clave = 'salida:' + herramienta + ':' + (ev.c || '');
    if (!yaAvisado(evs, clave)) {
      anotar(sid, { t: 'aviso', a: clave });
      avisos.push(`Vigía de tokens: esa salida de ${herramienta} ocupó ~${tokens} tokens. ${consejoSalida(herramienta, ev.c)}`);
    }
  }
  if (avisos.length) responder({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: avisos.join(' ') } });
}

function tipoComando(c) {
  const s = String(c || '');
  const reglas = [
    ['pruebas', /\b(jest|vitest|pytest|mocha|playwright test|phpunit|go test|cargo test|gradlew?\b.*\btest|(npm|pnpm|yarn|bun)\s+(run\s+)?test)\b/],
    ['compilacion', /\b((npm|pnpm|yarn|bun)\s+run\s+build|vite build|next build|tsc\b|cargo build|gradlew?\b.*\b(build|assemble)|dotnet build|msbuild)/],
    ['instalacion', /\b((npm|pnpm|yarn|bun)\s+(install|i|ci|add)|pip3?\s+install|poetry install|composer install)\b/],
    ['git-log', /\bgit\s+(log|show|diff)\b/],
    ['listado', /\b(ls\s+-\w*R|find\s|tree\b|dir\s+\/s)/],
    ['lectura', /\b(cat|type|Get-Content|head|tail|less|more)\b/],
    ['busqueda', /\b(grep|rg|findstr|Select-String)\b/],
  ];
  for (const [k, r] of reglas) if (r.test(s)) return k;
  return 'otro';
}

function consejoSalida(herramienta, tipo) {
  const c = {
    pruebas: 'Para la próxima, el modo corto basta: pytest -q --tb=short, vitest --reporter=dot, jest --silent, gradlew test -q; o filtra solo los fallos.',
    compilacion: 'Para la próxima, usa el modo silencioso (--quiet / -q) o muestra solo los errores (| tail -n 40).',
    instalacion: 'Para la próxima, usa --silent / -q; el detalle de cada paquete no aporta.',
    'git-log': 'Para la próxima, git log --oneline -n 20 o git diff --stat primero, y el detalle solo del archivo que interesa.',
    listado: 'Para la próxima, limita la profundidad y excluye node_modules, dist y .git.',
    lectura: 'Para la próxima, usa Read con offset/limit o Grep sobre el archivo.',
    busqueda: 'Para la próxima, acota la búsqueda a una carpeta o tipo de archivo, o usa -l para ver solo nombres.',
  };
  if (herramienta === 'Bash') return c[tipo] || 'Para la próxima, filtra la salida (| tail, | grep, --quiet).';
  if (herramienta === 'Read') return 'Si solo hacía falta una parte, Grep + Read con offset/limit cuesta menos.';
  if (herramienta === 'Grep') return 'Acotar con path, glob o output_mode "files_with_matches" cuesta menos.';
  if (/^mcp__/.test(herramienta) || herramienta === 'WebFetch') return 'Si se repite, pide a la herramienta un resultado más acotado o delega en un subagente que devuelva solo el resumen.';
  return 'Si hay que repetirlo, delegarlo en un subagente (explorador) deja aquí solo el resumen.';
}

// ---------- UserPromptSubmit: % de contexto ----------
function prompt() {
  const C = cfg.contexto || {};
  const uso = usoContexto();
  if (!uso) return;
  anotar(sid, { t: 'ctx', p: uso.pct, k: uso.tokens });
  const evs = eventosVigentes(sid);
  const k = Math.round(uso.tokens / 1000);
  if ((uso.pct >= (C.compactarPorcentaje || 60) || uso.tokens >= (C.compactarTokens || 350000)) && !yaAvisado(evs, 'ctx2')) {
    anotar(sid, { t: 'aviso', a: 'ctx2' }); anotar(sid, { t: 'aviso', a: 'ctx1' });
    return responder({ systemMessage: `Vigía de tokens · contexto al ${uso.pct}% (~${k}k tokens). Conviene compactar a mano ahora, diciendo qué conservar: /compact conserva <tema actual, decisiones y pendientes>. Si cambias de tema, /clear es mejor.` });
  }
  if ((uso.pct >= (C.avisoPorcentaje || 40) || uso.tokens >= (C.avisoTokens || 250000)) && !yaAvisado(evs, 'ctx1')) {
    anotar(sid, { t: 'aviso', a: 'ctx1' });
    return responder({ systemMessage: `Vigía de tokens · contexto al ${uso.pct}% (~${k}k tokens). Si vas a pasar a otro tema, /clear ahorra; si sigues en lo mismo, todo bien.` });
  }
}

function usoContexto() {
  // 1) Lo que dejó la línea de estado (dato exacto de Claude Code).
  try {
    const p = path.join(dirDatos(), 'contexto', idSeguro(sid) + '.json');
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (Date.now() - d.ts < 15 * 60000 && d.pct != null) return { pct: Math.round(d.pct), tokens: d.tokens || 0 };
  } catch { /* sin línea de estado */ }
  // 2) Respaldo: solo los números de "usage" del final del transcript (no se guarda texto).
  if (cfg.leerUsoDelTranscript === false || !e.transcript_path) return null;
  try {
    const fd = fs.openSync(e.transcript_path, 'r');
    const tam = fs.fstatSync(fd).size;
    const n = Math.min(tam, 262144);
    const buf = Buffer.alloc(n);
    fs.readSync(fd, buf, 0, n, tam - n);
    fs.closeSync(fd);
    const lineas = buf.toString('utf8').split('\n');
    for (let i = lineas.length - 1; i >= 0; i--) {
      if (!lineas[i].includes('"usage"')) continue;
      let o; try { o = JSON.parse(lineas[i]); } catch { continue; }
      const u = (o.message && o.message.usage) || o.usage;
      if (!u || o.isSidechain) continue;
      const tokens = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      const modelo = [...eventos(sid)].reverse().find((x) => x.t === 'modelo');
      const ventana = modelo && /\[1m\]|1m/i.test(modelo.v) ? 1000000 : ((cfg.contexto && cfg.contexto.ventanaPorDefecto) || 200000);
      return { pct: Math.round((tokens * 100) / ventana), tokens };
    }
  } catch { /* nada */ }
  return null;
}

// ---------- PreCompact: qué conservar al compactar ----------
function precompact() {
  const evs = eventosVigentes(sid);
  const editados = [...new Set(evs.filter((x) => x.t === 'edicion').map((x) => x.f))].slice(-20);
  const lineas = [
    'Al resumir, conserva: el objetivo actual, las decisiones tomadas y su motivo, los archivos cambiados, los pendientes exactos, los comandos de prueba que funcionaron y los errores ya resueltos con su causa.',
    'Descarta: salidas largas de herramientas, contenido de archivos leídos (basta la ruta), intentos fallidos ya corregidos y búsquedas que no llevaron a nada.',
  ];
  if (editados.length) lineas.push('Archivos cambiados en esta sesión: ' + editados.join(', ') + '.');
  if (e.custom_instructions) lineas.push('Instrucción del usuario para este resumen: ' + String(e.custom_instructions).slice(0, 500));
  process.stdout.write(lineas.join('\n'));
  // Copia local de lo mismo (sin contenido), por si hace falta retomar.
  try {
    const d = path.join(dirDatos(), 'compactaciones');
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, `${idSeguro(sid)}-${Date.now()}.md`), `# Compactación ${new Date().toISOString()}\nProyecto: ${cwd}\nDisparo: ${e.trigger || ''}\n\n${editados.length ? 'Archivos cambiados:\n- ' + editados.join('\n- ') : 'Sin archivos cambiados.'}\n`);
  } catch { /* nada */ }
}

// ---------- SessionEnd: informe local (0 tokens) ----------
function fin() {
  const evs = eventos(sid);
  const salidas = evs.filter((x) => x.t === 'salida');
  if (!salidas.length) { limpiarViejos(cfg.limpiezaDias); return; }
  const total = salidas.reduce((a, x) => a + (x.k || 0), 0);
  const porHerr = {};
  for (const s of salidas) porHerr[s.h] = (porHerr[s.h] || 0) + s.k;
  const grandes = [...salidas].sort((a, b) => b.k - a.k).slice(0, 5);
  const lecturas = {};
  for (const x of evs.filter((x) => x.t === 'lectura')) lecturas[x.f] = (lecturas[x.f] || 0) + 1;
  const repetidas = Object.entries(lecturas).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const bloqueos = evs.filter((x) => x.t === 'bloqueo');
  const maxCtx = Math.max(0, ...evs.filter((x) => x.t === 'ctx').map((x) => x.p));
  const compactaciones = evs.filter((x) => x.t === 'reinicio' && x.por === 'compact').length;

  const sug = [];
  if (repetidas.length) sug.push('Hubo archivos leídos varias veces: en tareas largas, pide al agente "explorador" que busque y devuelva solo rutas y líneas.');
  if ((porHerr.Bash || 0) > total * 0.4 && total > 20000) sug.push('Más del 40% salió de comandos: usa modos cortos (-q, --silent, --reporter=dot) en pruebas y builds.');
  if (maxCtx >= 60) sug.push('El contexto pasó del 60%: compacta a mano antes, con /compact y lo que hay que conservar.');
  if (compactaciones >= 2) sug.push('Hubo 2 o más compactaciones: para la próxima, divide la tarea en sesiones o usa subagentes.');

  const hora = new Date();
  const txt = [
    `## ${hora.toLocaleString('es-PE')} · ${path.basename(cwd)} · ${e.reason || ''}`,
    `- Salidas de herramientas: ~${total} tokens (${Object.entries(porHerr).sort((a, b) => b[1] - a[1]).map(([h, k]) => `${h} ${k}`).join(', ')})`,
    `- Contexto máximo: ${maxCtx || 'sin dato'}%${compactaciones ? ` · compactaciones: ${compactaciones}` : ''}`,
    `- Más grandes: ${grandes.map((g) => `${g.h}${g.f ? ' ' + g.f : ''}${g.c ? ' (' + g.c + ')' : ''} ~${g.k}`).join('; ')}`,
    repetidas.length ? `- Lecturas repetidas: ${repetidas.map(([f, n]) => `${f} ×${n}`).join(', ')}` : '',
    bloqueos.length ? `- Lecturas frenadas: ${bloqueos.length} (${[...new Set(bloqueos.map((b) => b.f))].slice(0, 5).join(', ')})` : '',
    sug.length ? `- Sugerencias:\n  - ${sug.join('\n  - ')}` : '',
    '',
  ].filter((l) => l !== '').join('\n') + '\n\n';
  try {
    const d = path.join(dirDatos(), 'informes');
    fs.mkdirSync(d, { recursive: true });
    const dia = hora.toISOString().slice(0, 10);
    fs.appendFileSync(path.join(d, `${dia}.md`), txt);
  } catch { /* nada */ }
  limpiarViejos(cfg.limpiezaDias);
}
