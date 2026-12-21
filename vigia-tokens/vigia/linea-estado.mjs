#!/usr/bin/env node
// Línea de estado del vigía: modelo · contexto con barra · límites de 5 h y 7 días.
// También deja el % de contexto en un archivo pequeño para que el hook de avisos lo use.
import fs from 'node:fs';
import path from 'node:path';
import { dirDatos, idSeguro, leerEntrada, cargarConfig } from './comun.mjs';

const e = leerEntrada();
const cfg = cargarConfig().contexto || {};
const cw = e.context_window || {};
let pct = cw.used_percentage;
const tokens = cw.total_input_tokens || 0;
if (pct == null && tokens && cw.context_window_size) pct = (tokens * 100) / cw.context_window_size;

try {
  if (pct != null && e.session_id) {
    const d = path.join(dirDatos(), 'contexto');
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, idSeguro(e.session_id) + '.json'), JSON.stringify({ pct, tokens, ts: Date.now() }));
  }
} catch { /* nada */ }

const sinColor = process.env.NO_COLOR;
const color = (c, t) => (sinColor ? t : `\x1b[${c}m${t}\x1b[0m`);
const tono = (p) => (p >= (cfg.compactarPorcentaje || 60) ? 31 : p >= (cfg.avisoPorcentaje || 40) ? 33 : 32);

const partes = [];
const modelo = (e.model && (e.model.display_name || e.model.id)) || '';
if (modelo) partes.push(modelo);
if (pct != null) {
  const p = Math.round(pct);
  const llenos = Math.min(10, Math.round(p / 10));
  const barra = '▓'.repeat(llenos) + '░'.repeat(10 - llenos);
  let extra = '';
  if (p >= (cfg.compactarPorcentaje || 60)) extra = ' /compact';
  else if (p >= (cfg.avisoPorcentaje || 40)) extra = ' ojo';
  partes.push(color(tono(p), `ctx ${barra} ${p}%${extra}`) + (tokens ? ` (${Math.round(tokens / 1000)}k)` : ''));
} else {
  partes.push('ctx —');
}
const rl = e.rate_limits || {};
for (const [k, n] of [['five_hour', '5h'], ['seven_day', '7d']]) {
  const u = rl[k] && rl[k].used_percentage;
  if (u != null) partes.push(color(u >= 80 ? 31 : u >= 60 ? 33 : 90, `${n} ${Math.round(u)}%`));
}
process.stdout.write(partes.join(' · '));
