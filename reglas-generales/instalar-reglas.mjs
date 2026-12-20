#!/usr/bin/env node
// Instala las reglas generales de F para Claude Code. Solo Node 18+, sin dependencias.
// Uso:
//   node instalar-reglas.mjs global            -> laptop: ~/.claude/CLAUDE.md (bloque propio) + ~/.claude/rules/generales/
//   node instalar-reglas.mjs repo <carpeta>    -> nube: <carpeta>/.claude/rules/generales/ (hacer commit)
//   node instalar-reglas.mjs quitar global | quitar repo <carpeta>
//   Agrega --seco para ver qué haría sin escribir nada.
//   Bases de diseño (bases-diseno/): la laptop recibe todo en ~/.claude/bases-diseno/; cada repo recibe .claude/bases-diseno/
//   sin las vistas HTML (para no pesar), salvo que agregues --con-vistas.
// Respeta lo que ya tengas: en ~/.claude/CLAUDE.md solo toca el bloque entre sus marcas,
// y en settings.json solo agrega/quita su patrón en claudeMdExcludes.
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
function excluir(quitar) {
  const f = path.join(home, 'settings.json');
  let s = {};
  if (fs.existsSync(f)) {
    try { s = JSON.parse(leer(f)); } catch { console.error(`No pude leer ${f} (JSON inválido). No lo toco.`); return; }
  }
  const lista = new Set(s.claudeMdExcludes || []);
  quitar ? lista.delete(EXCLUIR) : lista.add(EXCLUIR);
  if (lista.size) s.claudeMdExcludes = [...lista]; else delete s.claudeMdExcludes;
  if (quitar && !Object.keys(s).length) { if (!seco && fs.existsSync(f)) fs.unlinkSync(f); return; }
  escribir(f, JSON.stringify(s, null, 2) + '\n');
}

const [accion, a2, a3] = pos;
if (accion === 'global') {
  bloqueClaudeMd(false); copiarReglas(path.join(home, 'rules', 'generales'), false); excluir(false);
  copiarBases(path.join(home, 'bases-diseno'), true);
  console.log(`Listo: reglas generales y bases de diseño en ${home} (CLAUDE.md, rules/generales/, bases-diseno/).`);
} else if (accion === 'repo' && a2) {
  copiarReglas(path.join(path.resolve(a2), '.claude', 'rules', 'generales'), true);
  copiarBases(path.join(path.resolve(a2), '.claude', 'bases-diseno'), conVistas);
  console.log(`Listo: reglas y bases de diseño en ${path.resolve(a2)}/.claude/. Haz commit para que la nube las lea.`);
} else if (accion === 'quitar' && a2 === 'global') {
  bloqueClaudeMd(true); borrarCarpeta(path.join(home, 'rules', 'generales')); borrarCarpeta(path.join(home, 'bases-diseno')); excluir(true);
  console.log('Quitadas las reglas generales de la laptop.');
} else if (accion === 'quitar' && a2 === 'repo' && a3) {
  borrarCarpeta(path.join(path.resolve(a3), '.claude', 'rules', 'generales'));
  borrarCarpeta(path.join(path.resolve(a3), '.claude', 'bases-diseno'));
  console.log('Quitadas las reglas generales del repo.');
} else {
  console.log('Uso: node instalar-reglas.mjs global | repo <carpeta> [--con-vistas] | quitar global | quitar repo <carpeta> [--seco]');
  process.exit(1);
}
