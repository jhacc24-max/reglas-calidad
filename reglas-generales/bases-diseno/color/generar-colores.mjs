// Generado por extraer.py desde el artefacto "Sistema de color" de F. No editar a mano.
// Uso: node generar-colores.mjs <#color-base o nombre> [analoga|complementaria|dividida|triada] > colores.css
var K = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  function rgb(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  function toLin(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function toOk(h) {
    var c = rgb(h), r = toLin(c[0]), g = toLin(c[1]), b = toLin(c[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return [L, Math.sqrt(A * A + B * B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
  }
  function lin(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    var m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    var s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  function hex(L, C, h) {
    var c = C, r = lin(L, c, h);
    for (var i = 0; i < 60; i++) {
      if (r.every(function (v) { return v >= -0.001 && v <= 1.001; })) break;
      c *= 0.93; r = lin(L, c, h);
    }
    return '#' + r.map(function (v) {
      v = Math.min(1, Math.max(0, v));
      v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
      var s = Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('').toUpperCase();
  }
  function lum(h) { var c = rgb(h); return 0.2126 * toLin(c[0]) + 0.7152 * toLin(c[1]) + 0.0722 * toLin(c[2]); }
  function cr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function on(bg, dark) { return cr('#FFFFFF', bg) >= cr(dark, bg) ? '#FFFFFF' : dark; }
  function scale(C, h, flat) {
    var Ls = [0.975, 0.945, 0.89, 0.82, 0.73, 0.64, 0.55, 0.47, 0.39, 0.31, 0.23];
    var F = [0.12, 0.25, 0.45, 0.7, 0.9, 1, 1, 0.92, 0.8, 0.66, 0.5], out = {};
    K.forEach(function (k, i) { out[k] = hex(Ls[i], C * (flat ? 1 : F[i]), (h + 360) % 360); });
    return out;
  }

  var baseDefs = [['Rojo', '#DC2626'], ['Coral', '#F4623A'], ['Naranja', '#EA580C'], ['Ámbar', '#D97706'], ['Amarillo', '#EAB308'], ['Lima', '#65A30D'], ['Verde', '#16A34A'], ['Esmeralda', '#059669'], ['Turquesa', '#0D9488'], ['Cian', '#0891B2'], ['Celeste', '#0EA5E9'], ['Azul', '#2563EB'], ['Índigo', '#4F46E5'], ['Violeta', '#7C3AED'], ['Púrpura', '#9333EA'], ['Fucsia', '#C026D3'], ['Magenta', '#DB2777'], ['Rosa', '#E11D48'], ['Vino', '#9F1239'], ['Terracota', '#B4532A'], ['Café', '#7C4A2D'], ['Oliva', '#6B7A2A'], ['Bosque', '#1F6B45'], ['Petróleo', '#155E75'], ['Marino', '#1E3A8A'], ['Pizarra', '#475569'], ['Grafito', '#3F3F46']];
  var comboDefs = [
    { n: 'Análoga', d: 'Vecinos en el círculo cromático: armonía serena.', s: 35, a: -35 },
    { n: 'Complementaria', d: 'Un vecino y el opuesto: máximo contraste.', s: 25, a: 180 },
    { n: 'Dividida', d: 'Dos tonos a los lados del opuesto: contraste equilibrado.', s: 150, a: 210 },
    { n: 'Tríada', d: 'Tres tonos equidistantes: energía y variedad.', s: 120, a: 240 }
  ];
  var tokDefs = [['bg', 'Fondo', '--color-bg'], ['surface', 'Superficie', '--color-surface'], ['surface2', 'Superficie alterna', '--color-surface-2'], ['border', 'Borde', '--color-border'], ['text', 'Texto', '--color-text'], ['muted', 'Texto secundario', '--color-text-muted'], ['primary', 'Primario', '--color-primary'], ['onPrimary', 'Sobre primario', '--color-on-primary'], ['primarySoft', 'Primario suave', '--color-primary-soft'], ['onPrimarySoft', 'Sobre primario suave', '--color-on-primary-soft'], ['secondary', 'Secundario', '--color-secondary'], ['onSecondary', 'Sobre secundario', '--color-on-secondary'], ['secondarySoft', 'Secundario suave', '--color-secondary-soft'], ['onSecondarySoft', 'Sobre secundario suave', '--color-on-secondary-soft'], ['accent', 'Acento', '--color-accent'], ['onAccent', 'Sobre acento', '--color-on-accent'], ['accentSoft', 'Acento suave', '--color-accent-soft'], ['onAccentSoft', 'Sobre acento suave', '--color-on-accent-soft'], ['success', 'Éxito', '--color-success'], ['warning', 'Aviso', '--color-warning'], ['error', 'Error', '--color-error'], ['info', 'Información', '--color-info']];

var arg = (process.argv[2] || '#2563EB').toLowerCase(), cmb = (process.argv[3] || 'analoga').toLowerCase();
var porNombre = baseDefs.find(function (b) { return b[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === arg.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); });
var st = { base: porNombre ? porNombre[1] : arg.toUpperCase(), combo: ['analoga', 'complementaria', 'dividida', 'triada'].indexOf(cmb) };
if (!/^#[0-9A-F]{6}$/.test(st.base)) { console.error('Color no válido. Usa #RRGGBB o un nombre: ' + baseDefs.map(function (b) { return b[0]; }).join(', ')); process.exit(1); }
if (st.combo < 0) st.combo = 0;
    var ok = toOk(st.base), C = ok[1], H = ok[2];
    var ci = comboDefs[st.combo] ? st.combo : 0, cb = comboDefs[ci];
    var sC = C * 0.75, aC = Math.max(C, 0.15), nC = Math.min(0.014, C + 0.004);
    var P = scale(C, H), S = scale(sC, H + cb.s), A = scale(aC, H + cb.a), N = scale(nC, H, true);
    var G = scale(0.15, 150), W = scale(0.15, 75), E = scale(0.18, 25), I = scale(0.15, 245);

    function theme(dark) {
      var t = dark ? {
        bg: N[950], surface: N[900], surface2: N[800], border: N[700], text: N[50], muted: N[300],
        primary: P[400], primarySoft: P[900], onPrimarySoft: P[100], secondary: S[400], secondarySoft: S[900], onSecondarySoft: S[100],
        accent: A[400], accentSoft: A[900], onAccentSoft: A[100], success: G[400], warning: W[400], error: E[400], info: I[400]
      } : {
        bg: N[50], surface: '#FFFFFF', surface2: N[100], border: N[200], text: N[900], muted: N[700],
        primary: P[600], primarySoft: P[100], onPrimarySoft: P[800], secondary: S[600], secondarySoft: S[100], onSecondarySoft: S[800],
        accent: A[500], accentSoft: A[100], onAccentSoft: A[800], success: G[600], warning: W[600], error: E[600], info: I[600]
      };
      t.onPrimary = on(t.primary, N[950]); t.onSecondary = on(t.secondary, N[950]); t.onAccent = on(t.accent, N[950]);
      var c = rgb(t.bg);
      t.bg0 = 'rgba(' + c.map(function (v) { return Math.round(v * 255); }).join(',') + ',0)';
      return t;
    }
var TL = theme(false), TD = theme(true), L = ['/* Sistema de color de F · base ' + st.base + ' · ' + cb.n + ' · modo oscuro con data-theme="dark" en <html> */'];
function block(sel, T) { L.push(sel + ' {'); tokDefs.forEach(function (d) { L.push('  ' + d[2] + ': ' + T[d[0]] + ';'); }); }
block(':root', TL); L.push('');
[['primary', P], ['secondary', S], ['accent', A], ['neutral', N]].forEach(function (x) { K.forEach(function (k) { L.push('  --' + x[0] + '-' + k + ': ' + x[1][k] + ';'); }); });
L.push('}'); L.push(''); block('[data-theme="dark"]', TD); L.push('}');
console.log(L.join('\n'));
