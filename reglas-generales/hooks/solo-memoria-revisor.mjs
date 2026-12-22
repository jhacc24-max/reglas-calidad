#!/usr/bin/env node
// reglas-generales: archivo instalado por instalar-reglas.mjs
// Hook del subagente revisor-seguridad: solo le deja escribir en su carpeta de memoria.
// Lee el JSON del evento PreToolUse por stdin. Salida 2 = bloquea y explica el motivo.
import path from 'node:path';
import os from 'node:os';

let datos = '';
process.stdin.on('data', (c) => (datos += c));
process.stdin.on('end', () => {
  let e = {};
  try { e = JSON.parse(datos || '{}'); } catch { /* sin datos */ }
  const ruta = (e.tool_input && (e.tool_input.file_path || e.tool_input.path)) || '';
  const base = e.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const win = process.platform === 'win32';
  const norm = (p) => { const r = path.resolve(p); return win ? r.toLowerCase() : r; };
  const destino = ruta ? norm(path.resolve(base, ruta)) : '';
  const permitidas = [
    path.join(process.env.CLAUDE_PROJECT_DIR || base, '.claude', 'agent-memory', 'revisor-seguridad'),
    path.join(os.homedir(), '.claude', 'agent-memory', 'revisor-seguridad'),
  ].map(norm);
  if (destino && permitidas.some((d) => destino.startsWith(d + path.sep))) process.exit(0);
  process.stderr.write('revisor-seguridad solo puede escribir en su memoria (.claude/agent-memory/revisor-seguridad/). No cambies otros archivos: pon la corrección en tu informe.\n');
  process.exit(2);
});
