// Vigía de tokens: funciones comunes (Node, sin dependencias, Windows y Linux).
// Seguridad: aquí nunca se lee el contenido de archivos .env ni se guarda
// contenido de archivos, comandos completos o respuestas de herramientas.
// Solo se guardan rutas, tamaños y cantidades.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR_SCRIPT = path.dirname(fileURLToPath(import.meta.url));

export function cargarConfig() {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIR_SCRIPT, 'vigia.config.json'), 'utf8'));
  } catch {
    return {};
  }
}

// Carpeta de datos locales (estado por sesión, informes). Nunca dentro del repo.
export function dirDatos() {
  const base = process.env.VIGIA_DATOS || path.join(os.homedir(), '.claude', 'vigia-tokens-datos');
  fs.mkdirSync(base, { recursive: true });
  return base;
}

export function leerEntrada() {
  try {
    const txt = fs.readFileSync(0, 'utf8');
    return txt.trim() ? JSON.parse(txt) : {};
  } catch {
    return {};
  }
}

export function idSeguro(s) {
  return String(s || 'sin-sesion').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80) || 'sin-sesion';
}

// Aproximación de tokens: ~3.5 caracteres por token (texto mixto español/código).
export const aTokens = (caracteres) => Math.round((caracteres || 0) / 3.5);

export const normal = (p) => String(p || '').replace(/\\/g, '/');

export function esEnv(p) {
  const b = path.basename(normal(p)).toLowerCase();
  return b === '.env' || (b.startsWith('.env.') && !/\.(example|sample|template)$/.test(b));
}

// Ruta corta para informes: relativa al proyecto si cae dentro; .env nunca con nombre real.
export function rutaCorta(p, cwd) {
  if (!p) return '';
  if (esEnv(p)) return '(.env)';
  const n = normal(p);
  const c = normal(cwd);
  if (c && n.toLowerCase().startsWith(c.toLowerCase() + '/')) return n.slice(c.length + 1);
  return n;
}

// Registro de eventos por sesión: una línea JSON por evento (append, seguro con hooks en paralelo).
function archivoEventos(sid) {
  const d = path.join(dirDatos(), 'eventos');
  fs.mkdirSync(d, { recursive: true });
  return path.join(d, idSeguro(sid) + '.jsonl');
}

export function anotar(sid, evento) {
  try {
    fs.appendFileSync(archivoEventos(sid), JSON.stringify({ ts: Date.now(), ...evento }) + '\n');
  } catch { /* el vigía nunca debe romper la sesión */ }
}

export function eventos(sid) {
  try {
    return fs.readFileSync(archivoEventos(sid), 'utf8').split('\n').filter(Boolean).map((l) => {
      try { return JSON.parse(l); } catch { return null; }
    }).filter(Boolean);
  } catch {
    return [];
  }
}

// Eventos desde el último reinicio (/clear o compactación).
export function eventosVigentes(sid) {
  const ev = eventos(sid);
  let i = ev.length - 1;
  while (i >= 0 && ev[i].t !== 'reinicio') i--;
  return ev.slice(i + 1);
}

export function yaAvisado(evs, clave) {
  return evs.some((e) => e.t === 'aviso' && e.a === clave);
}

export function responder(obj) {
  if (obj && Object.keys(obj).length) process.stdout.write(JSON.stringify(obj));
}

export function limpiarViejos(dias) {
  try {
    const d = path.join(dirDatos(), 'eventos');
    const limite = Date.now() - (dias || 14) * 86400000;
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).mtimeMs < limite) fs.unlinkSync(p);
    }
    const c = path.join(dirDatos(), 'contexto');
    if (fs.existsSync(c)) for (const f of fs.readdirSync(c)) {
      const p = path.join(c, f);
      if (fs.statSync(p).mtimeMs < limite) fs.unlinkSync(p);
    }
  } catch { /* nada */ }
}
