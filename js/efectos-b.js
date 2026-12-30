'use strict';
/* Letrero: más efectos. Las clases (camara, detras, encima, final) están explicadas en efectos.js.
   Todos se calculan con el segundo de la canción: el mismo momento se ve igual al reproducir y al grabar. */
(() => {
  const LT = Letrero;
  const { U, lim, azar, sale, suave, elige, tipo, pieza, pon, degradado } = LT;
  const TAU = Math.PI * 2, ef = LT.efectos;
  const FIESTA = ['#FF3B5C', '#FFC93C', '#21D19F', '#3D8BFF', '#B45CFF', '#FF8A3D'];

  /* Un punto de luz suave. */
  const luz = (S, color, r = 6) => pieza('luz' + color + r, S, 2 * r * U, 2 * r * U, (g, a) => { const m = g.createRadialGradient(a / 2, a / 2, 0, a / 2, a / 2, a / 2); m.addColorStop(0, color); m.addColorStop(0.35, color + '88'); m.addColorStop(1, color + '00'); g.fillStyle = m; g.fillRect(0, 0, a, a); });
  /* Algo que baja o sube sin parar. Devuelve dónde va la pieza k. */
  const corre = (e, k, semilla, rapido, margen, sube, vaiven = 5) => {
    const { W, H, t } = e, p = azar(k, semilla), alto = H + 2 * margen, d = (azar(k, semilla, 1) * alto + t * rapido * (0.7 + p * 0.7) * 1920) % alto, y = sube ? H + margen - d : d - margen;
    return { p, y, x: azar(k, semilla, 2) * W + Math.sin(t * (0.6 + p) + k * 1.7) * vaiven * U };
  };
  /* Cuánto suena la banda k de n: la de verdad con tu archivo, una parecida si no. */
  const banda = (e, k, n) => {
    if (e.espectro) return e.espectro[Math.floor(k / n * e.espectro.length)];
    const g = e.compas || e.golpes[0], golpe = g ? Math.exp(-g.s * (e.compas ? 4.5 : 3)) * (e.compas ? e.compas.f * 1.5 : 1) : 0, t = e.t;
    return lim(0.14 + 0.6 * Math.abs(Math.sin(t * (1.6 + azar(k, 201) * 2.4) + azar(k, 202) * 9) * Math.sin(t * (0.8 + azar(k, 203)) + k)) + 0.32 * golpe * azar(k, 204));
  };

  /* ---------- Cae y flota ---------- */
  ef.petalos = {
    nombre: 'Pétalos', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(26 * z), tonos = ['#FFC2D9', '#FF9FC4', '#FFE0EC', '#FF7FB0'];
      for (let k = 0; k < N; k++) {
        const q = corre(e, k, 211, 0.085, 6 * U, false, 9), r = (1.6 + q.p * 1.8) * U;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(e.t * (0.5 + q.p) * (k % 2 ? 1 : -1) + k);
        c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(e.t * (1.4 + q.p) + k)));
        c.fillStyle = tonos[k % 4];
        c.beginPath(); c.moveTo(0, r * 1.3); c.bezierCurveTo(-r * 1.5, r * 0.2, -r * 0.9, -r * 1.4, 0, -r * 0.85); c.bezierCurveTo(r * 0.9, -r * 1.4, r * 1.5, r * 0.2, 0, r * 1.3); c.fill();
        c.strokeStyle = 'rgba(190,40,100,.35)'; c.lineWidth = 0.12 * U; c.beginPath(); c.moveTo(0, r * 1.1); c.lineTo(0, -r * 0.3); c.stroke();
        c.restore();
      }
    }
  };
  ef.burbujas = {
    nombre: 'Burbujas', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(24 * z), p = pieza('burbuja', e.S, 12 * U, 12 * U, (g, a) => {
        const r = a / 2, m = g.createRadialGradient(r, r, r * 0.55, r, r, r * 0.97);
        m.addColorStop(0, 'rgba(255,255,255,0)'); m.addColorStop(0.75, 'rgba(190,235,255,.16)'); m.addColorStop(0.93, 'rgba(255,190,245,.5)'); m.addColorStop(1, 'rgba(255,255,255,.75)');
        g.fillStyle = m; g.beginPath(); g.arc(r, r, r * 0.97, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(r * 0.62, r * 0.55, r * 0.2, r * 0.11, -0.7, 0, TAU); g.fill();
      });
      for (let k = 0; k < N; k++) { const q = corre(e, k, 221, 0.075, 8 * U, true, 7), r = (0.22 + q.p * q.p * 0.95) * (1 + 0.04 * Math.sin(e.t * 4 + k)); pon(c, p, q.x, q.y, 0, r, 0.92); }
    }
  };
  ef.globitos = {
    nombre: 'Globos', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(10 * z);
      for (let k = 0; k < N; k++) {
        const q = corre(e, k, 231, 0.07, 26 * U, true, 6), color = FIESTA[k % 6], g0 = Math.sin(e.t * 0.9 + k * 2) * 0.12, s = 0.7 + q.p * 0.7;
        const p = pieza('globito' + color, e.S, 13 * U, 34 * U, (g, a) => {
          g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.18 * U; g.beginPath(); g.moveTo(a / 2, 16 * U); g.bezierCurveTo(a * 0.2, 22 * U, a * 0.8, 27 * U, a / 2, 33 * U); g.stroke();
          const m = g.createRadialGradient(a * 0.36, 5 * U, 0, a / 2, 8 * U, 9 * U); m.addColorStop(0, '#fff'); m.addColorStop(0.18, color); m.addColorStop(1, color);
          g.fillStyle = m; g.beginPath(); g.ellipse(a / 2, 7.6 * U, 6 * U, 7.4 * U, 0, 0, TAU); g.fill();
          g.beginPath(); g.moveTo(a / 2, 14.6 * U); g.lineTo(a / 2 - 1 * U, 16.4 * U); g.lineTo(a / 2 + 1 * U, 16.4 * U); g.fill();
          g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.ellipse(a * 0.62, 9.4 * U, 3.6 * U, 5 * U, 0.4, 0, TAU); g.fill();
        });
        pon(c, p, q.x, q.y, g0, s);
      }
    }
  };
  ef.billetes = {
    nombre: 'Lluvia de billetes', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(20 * z), p = pieza('billete', e.S, 17 * U, 8 * U, (g, w, h) => {
        g.fillStyle = '#5DBB74'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#DDF3DB'; g.fillRect(0.6 * U, 0.6 * U, w - 1.2 * U, h - 1.2 * U);
        g.strokeStyle = '#3C9455'; g.lineWidth = 0.22 * U; g.strokeRect(1.1 * U, 1.1 * U, w - 2.2 * U, h - 2.2 * U);
        g.fillStyle = '#8FD19C'; g.beginPath(); g.ellipse(w / 2, h / 2, 2.9 * U, 2.6 * U, 0, 0, TAU); g.fill();
        g.fillStyle = '#2B7A43'; LT.nota(g, w / 2, h / 2, 1.7 * U);
        g.font = tipo(2.2 * U, 'moderna', 800); g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const [x, y] of [[2.9, 2.3], [14.1, 5.8]]) g.fillText('100', x * U, y * U);
      });
      for (let k = 0; k < N; k++) {
        const q = corre(e, k, 241, 0.13, 12 * U, false, 11), a = e.t * (1.6 + q.p * 1.6) + k * 2;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(Math.sin(a * 0.7) * 0.9 + k);
        c.scale(0.55 + q.p * 0.5, (0.55 + q.p * 0.5) * Math.cos(a));
        pon(c, p, 0, 0);
        c.restore();
      }
    }
  };
  ef.mariposas = {
    nombre: 'Mariposas', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(8 * z), tonos = [['#FF9A3D', '#7A2E00'], ['#5AB8FF', '#0A2F6B'], ['#FF6FB5', '#6B0B3E'], ['#FFE14D', '#7A5200'], ['#B98CFF', '#3A1273']];
      for (let k = 0; k < N; k++) {
        const a = azar(k, 251), v = 0.05 + a * 0.05, x = ((azar(k, 252) + t * v * (k % 2 ? 1 : -1)) % 1.3 + 1.3) % 1.3 * W - W * 0.15, y = H * (0.12 + azar(k, 253) * 0.76) + Math.sin(t * (1 + a) + k) * 9 * U + Math.sin(t * 2.7 + k * 3) * 2 * U, s = (2.4 + azar(k, 254) * 2.6) * U, ala = 0.25 + 0.75 * Math.abs(Math.sin(t * (7 + a * 3) + k)), [claro, oscuro] = tonos[k % 5];
        c.save();
        c.translate(x, y);
        c.rotate((k % 2 ? 0.5 : -0.5) + Math.sin(t * 1.3 + k) * 0.3);
        for (const lado of [-1, 1]) {
          c.save(); c.scale(lado * ala, 1);
          c.fillStyle = oscuro; c.beginPath(); c.ellipse(s * 0.72, -s * 0.5, s * 0.86, s * 0.7, -0.55, 0, TAU); c.ellipse(s * 0.56, s * 0.55, s * 0.6, s * 0.55, 0.5, 0, TAU); c.fill();
          c.fillStyle = claro; c.beginPath(); c.ellipse(s * 0.68, -s * 0.48, s * 0.64, s * 0.5, -0.55, 0, TAU); c.fill(); c.beginPath(); c.ellipse(s * 0.53, s * 0.53, s * 0.4, s * 0.36, 0.5, 0, TAU); c.fill();
          c.restore();
        }
        c.fillStyle = '#1B120C'; c.beginPath(); c.ellipse(0, 0, s * 0.11, s * 0.72, 0, 0, TAU); c.fill();
        c.restore();
      }
    }
  };
  ef.musica = {
    nombre: 'Notas musicales', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(17 * z);
      for (let k = 0; k < N; k++) {
        const q = corre(e, k, 261, 0.1, 8 * U, true, 8), r = (2.2 + q.p * 3) * U * (1 + 0.12 * Math.sin(e.t * 5 + k));
        c.save();
        c.translate(q.x, q.y);
        c.rotate(Math.sin(e.t * 1.7 + k * 2) * 0.35);
        c.globalAlpha = lim(q.y / (e.H * 0.2)) * 0.95;
        c.fillStyle = 'rgba(0,0,0,.35)'; LT.nota(c, 0.3 * U, 0.4 * U, r);
        c.fillStyle = k % 3 ? FIESTA[k % 6] : '#fff'; LT.nota(c, 0, 0, r);
        c.restore();
      }
    }
  };
  ef.letras = {
    nombre: 'Lluvia de letras', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, letras = [...(e.texto || 'letrero').toLocaleUpperCase('es').replace(/[^\p{L}\p{N}]/gu, '')], cols = Math.round(W / (5.4 * U)), a = W / cols, paso = 5.6 * U, n = Math.round(7 * Math.min(1.5, z) + 3);
      if (!letras.length) return;
      c.font = tipo(4.6 * U, 'mono', 700); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 0; k < cols; k++) {
        const v = (0.16 + azar(k, 271) * 0.2) * 1920, alto = H + n * paso, d = azar(k, 272) * alto + t * v, vuelta = Math.floor(d / alto), y = d % alto, fila = Math.floor(y / paso);
        for (let j = 0; j < n; j++) {
          const f = fila - j; if (f < 0 || f * paso > H + paso) continue;
          c.globalAlpha = j ? 0.62 * (1 - j / n) : 1;
          c.fillStyle = j ? '#5CFFA0' : '#F1FFF6';
          c.fillText(letras[Math.floor(azar(k, f, vuelta) * letras.length)], (k + 0.5) * a, (f + 0.5) * paso);
        }
      }
      c.globalAlpha = 1;
    }
  };
  ef.brasas = {
    nombre: 'Brasas', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(58 * z);
      c.save();
      c.globalCompositeOperation = 'lighter';
      const m = c.createLinearGradient(0, H, 0, H - 46 * U), f = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 3.1);
      m.addColorStop(0, `rgba(255,90,10,${(0.5 * f * Math.min(1.3, z)).toFixed(3)})`); m.addColorStop(1, 'rgba(255,60,0,0)');
      c.fillStyle = m; c.fillRect(0, H - 46 * U, W, 46 * U);
      for (let k = 0; k < N; k++) { const q = corre(e, k, 281, 0.13, 5 * U, true, 6 + azar(k, 282) * 8), arde = lim(q.y / H), r = 0.09 + q.p * 0.24; pon(c, luz(e.S, k % 3 ? '#FF7A1A' : '#FFD25E'), q.x, q.y, 0, r * (0.7 + 0.5 * Math.sin(t * 9 + k)), arde); }
      c.restore();
    }
  };
  ef.luciernagas = {
    nombre: 'Luciérnagas', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(26 * z);
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < N; k++) {
        const a = azar(k, 291), x = W * (azar(k, 292) + 0.09 * Math.sin(t * (0.25 + a * 0.4) + k)), y = H * (azar(k, 293) + 0.06 * Math.cos(t * (0.3 + a * 0.3) + k * 2)), b = Math.max(0, Math.sin(t * (0.9 + a) + k * 1.9)) ** 1.5;
        if (b < 0.02) continue;
        pon(c, luz(e.S, '#D9FF5E'), x, y, 0, 0.7 + a * 0.5, b * 0.85);
        c.globalAlpha = b; c.fillStyle = '#FFFFE0'; c.beginPath(); c.arc(x, y, 0.42 * U, 0, TAU); c.fill(); c.globalAlpha = 1;
      }
      c.restore();
    }
  };
  ef.humo = {
    nombre: 'Niebla', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, p = pieza('humo', Math.min(e.S, 0.25), 90 * U, 60 * U, (g, a, b) => { for (let k = 0; k < 16; k++) { const x = a * (0.25 + azar(k, 301) * 0.5), y = b * (0.3 + azar(k, 302) * 0.4), r = (12 + azar(k, 303) * 11) * U, m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, 'rgba(255,255,255,.2)'); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
      for (let k = 0; k < 9; k++) { const a = azar(k, 304), v = (0.018 + a * 0.03) * (k % 2 ? 1 : -1), x = (((azar(k, 305) + t * v) % 1.6) + 1.6) % 1.6 * W - W * 0.3; pon(c, p, x, H * (0.74 + azar(k, 306) * 0.28), Math.sin(t * 0.2 + k) * 0.2, (1 + a * 0.8) * Math.max(1, W / 1300), Math.min(1, 0.62 * z)); }
    }
  };
  ef.salpica = {
    nombre: 'Manchas de pintura', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H } = e, ultimo = e.golpes[0];
      if (!ultimo) return;
      const cuantas = Math.round(6 * Math.min(1.5, z)) + 1;
      for (let j = cuantas; j >= 0; j--) {
        const n = ultimo.n - j; if (n < 0) continue;
        const s = j ? 9 : ultimo.s, color = FIESTA[n % 6], p = pieza('mancha' + color + (n % 5), e.S, 60 * U, 60 * U, (g, a) => {
          const q = n % 5, m = a / 2; g.fillStyle = color; g.beginPath();
          const P = 26; for (let k = 0; k <= P; k++) { const w = k / P * TAU, r = a * (0.2 + azar(q, k % P, 311) * 0.12); const x = m + Math.cos(w) * r, y = m + Math.sin(w) * r; k ? g.quadraticCurveTo(m + Math.cos(w - TAU / P / 2) * r * 0.86, m + Math.sin(w - TAU / P / 2) * r * 0.86, x, y) : g.moveTo(x, y); }
          g.fill();
          for (let k = 0; k < 26; k++) { const w = azar(q, k, 312) * TAU, d = a * (0.27 + azar(q, k, 313) * 0.2), r = (0.4 + azar(q, k, 314) ** 2 * 2.6) * U; g.beginPath(); g.ellipse(m + Math.cos(w) * d, m + Math.sin(w) * d, r * 1.7, r, w, 0, TAU); g.fill(); }
          g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(m - a * 0.07, m - a * 0.1, a * 0.06, a * 0.03, -0.6, 0, TAU); g.fill();
        });
        const k = sale(s / 0.18), viejo = j === cuantas ? 1 - lim(ultimo.s / 0.4) : 1;
        pon(c, p, W * (0.08 + azar(n, 315) * 0.84), H * (0.08 + azar(n, 316) * 0.84), azar(n, 317) * TAU, (0.75 + azar(n, 318) * 0.7) * (0.3 + 0.7 * k), 0.92 * lim(s / 0.05) * viejo);
      }
    }
  };

  /* ---------- Con la música ---------- */
  ef.onda = {
    nombre: 'Onda de sonido', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, y0 = H * 0.5, n = 64;
      for (const [fase, ancho, alfa] of [[0, 0.9, 0.75], [1.3, 0.45, 0.45], [2.6, 0.3, 0.3]]) {
        c.strokeStyle = `rgba(255,255,255,${alfa})`; c.lineWidth = ancho * U; c.lineJoin = 'round';
        c.beginPath();
        for (let k = 0; k <= n; k++) { const u = k / n, borde = Math.sin(u * Math.PI) ** 0.8, a = (banda(e, Math.round(Math.abs(u - 0.5) * 2 * 30), 32) * 0.8 + 0.12) * borde * 17 * U * z, y = y0 + Math.sin(u * 21 + t * 6 + fase) * a * Math.cos(u * 7 - t * 2.1 + fase); k ? c.lineTo(u * W, y) : c.moveTo(0, y); }
        c.stroke();
      }
    }
  };
  ef.anillo = {
    nombre: 'Anillo de sonido', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, R = Math.min(W, H) * 0.3, n = 84, cx = W / 2, cy = H / 2;
      c.save();
      c.translate(cx, cy);
      c.rotate(t * 0.12);
      c.lineCap = 'round'; c.lineWidth = Math.max(0.5 * U, R * TAU / n * 0.5); c.strokeStyle = 'rgba(255,255,255,.55)';
      c.beginPath();
      for (let k = 0; k < n; k++) { const a = k / n * TAU, v = banda(e, Math.abs(((k / n * 2 + 1) % 2) - 1) * 38, 40), r = R + 1.2 * U + v * 19 * U * z; c.moveTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.stroke();
      c.lineWidth = 0.35 * U; c.beginPath(); c.arc(0, 0, R - 1.6 * U, 0, TAU); c.stroke();
      c.restore();
    }
  };
  ef.ondas = {
    nombre: 'Ondas de choque', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H } = e, R = Math.hypot(W, H) * 0.56;
      for (const g of e.pulsos || e.golpes) for (let j = 0; j < 3; j++) {
        const s = g.s - j * 0.16; if (s < 0 || s > 1.5) continue;
        const k = sale(s / 1.5);
        c.strokeStyle = j ? 'rgba(255,255,255,.6)' : '#fff'; c.globalAlpha = (1 - s / 1.5) * 0.8 * Math.min(1.2, z); c.lineWidth = (2.6 - j * 0.7) * U * (1 - k * 0.6);
        c.beginPath(); c.arc(W / 2, H / 2, R * k, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
    }
  };
  ef.velocidad = {
    nombre: 'Líneas de velocidad', clase: 'encima',
    dibuja(c, e, z) {
      const g = e.golpes[0], { W, H } = e; if (!g || g.s > 0.6) return;
      const f = 1 - g.s / 0.6, R = Math.hypot(W, H) / 2, paso = Math.floor(g.s * 26);
      c.fillStyle = '#fff'; c.globalAlpha = f * 0.85 * Math.min(1.1, z);
      c.beginPath();
      for (let k = 0; k < 74; k++) { const a = (k + azar(k, paso, 321)) / 74 * TAU, d = R * (0.56 + azar(k, paso, 322) * 0.3 + (1 - f) * 0.2), b = 0.006 + azar(k, paso, 323) * 0.016; c.moveTo(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d); c.lineTo(W / 2 + Math.cos(a - b) * R * 1.05, H / 2 + Math.sin(a - b) * R * 1.05); c.lineTo(W / 2 + Math.cos(a + b) * R * 1.05, H / 2 + Math.sin(a + b) * R * 1.05); }
      c.fill();
      c.globalAlpha = 1;
    }
  };

  /* ---------- Luces ---------- */
  ef.fugaces = {
    nombre: 'Estrellas fugaces', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, cada = 0.7 / z, vida = 0.9;
      c.fillStyle = '#fff';
      for (let k = 0; k < 70; k++) { c.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * (0.6 + azar(k, 331)) + k)); const r = (0.12 + azar(k, 332) ** 3 * 0.34) * U; c.beginPath(); c.arc(azar(k, 333) * W, azar(k, 334) * H, r, 0, TAU); c.fill(); }
      c.lineCap = 'round';
      for (let k = Math.max(0, Math.floor((t - vida) / cada)); k <= Math.floor(t / cada); k++) {
        const s = (t - k * cada - azar(k, 335) * 0.3) / vida; if (s < 0 || s > 1) continue;
        const a = 0.55 + azar(k, 336) * 0.35, x0 = (azar(k, 337) * 1.2 - 0.1) * W, y0 = azar(k, 338) * H * 0.55, d = sale(s) * 75 * U, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d, cola = 24 * U * Math.sin(s * Math.PI);
        const m = c.createLinearGradient(x, y, x - Math.cos(a) * cola - 1, y - Math.sin(a) * cola - 1); m.addColorStop(0, '#fff'); m.addColorStop(1, 'rgba(170,210,255,0)');
        c.globalAlpha = 1 - s * s; c.strokeStyle = m; c.lineWidth = 0.7 * U; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * cola, y - Math.sin(a) * cola); c.stroke();
        pon(c, luz(e.S, '#CFE6FF'), x, y, 0, 0.45);
      }
      c.globalAlpha = 1;
    }
  };
  ef.disco = {
    nombre: 'Bola de disco', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, R = Math.hypot(W, H) * 0.62, cx = W / 2, cy = 9 * U;
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 74; k++) {
        const a = azar(k, 341) * TAU + t * 0.45, d = R * (0.16 + azar(k, 342) * 1.1), x = cx + Math.cos(a) * d, y = cy + Math.abs(Math.sin(a)) * d * 1.15; if (x < -4 * U || x > W + 4 * U || y > H + 4 * U) continue;
        c.globalAlpha = (0.14 + 0.3 * Math.abs(Math.sin(t * 2 + k * 1.7))) * Math.min(1.4, z); c.fillStyle = k % 3 ? '#FFFFFF' : FIESTA[k % 6];
        c.beginPath(); c.ellipse(x, y, (0.9 + d / R * 2.2) * U, (0.7 + d / R * 1.2) * U, a, 0, TAU); c.fill();
      }
      c.restore();
      // la bola, colgada arriba
      const r = 7 * U;
      c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(cx - 0.12 * U, 0, 0.24 * U, cy - r);
      c.fillStyle = degradado(c, cx - r, cy - r, cx + r, cy + r, '#F4F7FF', '#8E97AD', '#2E3447'); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
      for (let f = 0; f < 9; f++) { const la = (f / 9 - 0.5) * Math.PI, la2 = ((f + 1) / 9 - 0.5) * Math.PI, y1 = cy + Math.sin(la) * r, y2 = cy + Math.sin(la2) * r, m = Math.max(3, Math.round(12 * Math.cos((la + la2) / 2))); for (let j = 0; j < m; j++) { const lo = (((j / m) * Math.PI + t * 0.6) % Math.PI) - Math.PI / 2, x = cx + Math.sin(lo) * r * Math.cos((la + la2) / 2), b = Math.cos(lo) * r * 0.24; const v = azar(f, j, Math.floor(t * 5)); c.fillStyle = v > 0.86 ? '#fff' : `rgba(${v > 0.5 ? '255,255,255' : '20,26,45'},${(0.12 + v * 0.3).toFixed(2)})`; c.fillRect(x - b / 2, y1 + 0.12 * U, b, y2 - y1 - 0.24 * U); } }
      c.restore();
    }
  };
  ef.laser = {
    nombre: 'Láser', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, L = Math.hypot(W, H) * 1.1, tonos = ['#39FF6A', '#FF2FD0', '#2FE0FF'], tono = tonos[Math.floor(t / 3.2) % 3];
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = tono;
      for (const [ancho, alfa] of [[1.5, 0.16], [0.6, 0.35], [0.18, 1]]) {
        c.lineWidth = ancho * U; c.globalAlpha = alfa * Math.min(1.2, z) * (0.75 + 0.25 * Math.sin(t * 7)); if (ancho < 0.2) c.strokeStyle = '#fff';
        c.beginPath();
        for (const lado of [0, 1]) for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (lado ? -1 : 1) * (0.12 + (k / 6) * 0.95 + Math.sin(t * 1.1 + lado * 1.4) * 0.35 * (0.4 + k / 6)); c.moveTo(lado ? W + U : -U, H + U); c.lineTo((lado ? W : 0) + Math.cos(a) * L, H + Math.sin(a) * L); }
        c.stroke();
      }
      c.restore();
    }
  };
  ef.rayos = {
    nombre: 'Relámpagos', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, g = e.golpes[0], ciclo = Math.floor(t / 3.4), solo = t - ciclo * 3.4 - azar(ciclo, 351) * 2.4, [s, n] = g && g.s < 0.5 ? [g.s, g.n * 7 + 3] : [solo, ciclo * 11 + 5];
      c.fillStyle = `rgba(8,12,40,${(0.3 * Math.min(1.3, z)).toFixed(3)})`; c.fillRect(0, 0, W, H);
      if (s < 0 || s > 0.5) return;
      const f = Math.exp(-s * 7);
      c.fillStyle = `rgba(200,215,255,${(0.42 * f * Math.min(1.2, z)).toFixed(3)})`; c.fillRect(0, 0, W, H);
      const rama = (x, y, a, largo, ancho, sem) => { const p = [[x, y]]; let q = 0; while (q < largo) { const d = (3 + azar(sem, q | 0, 352) * 6) * U; a += (azar(sem, q | 0, 353) - 0.5) * 1.1; a = Math.PI / 2 + lim(a - Math.PI / 2, -0.9, 0.9); x += Math.cos(a) * d; y += Math.sin(a) * d; p.push([x, y]); if (ancho > 0.5 && azar(sem, q | 0, 354) > 0.72) rama(x, y, a + (azar(sem, q | 0, 355) > 0.5 ? 0.8 : -0.8), largo * 0.3, ancho * 0.45, sem + 31); q += d; } for (const [b, color] of [[ancho * 3.2, `rgba(120,150,255,${(0.35 * f).toFixed(3)})`], [ancho, `rgba(255,255,255,${Math.min(1, f * 1.4).toFixed(3)})`]]) { c.strokeStyle = color; c.lineWidth = b * U; c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach(([a1, b1], k) => (k ? c.lineTo(a1, b1) : c.moveTo(a1, b1))); c.stroke(); } };
      rama(W * (0.15 + azar(n, 356) * 0.7), -2 * U, Math.PI / 2, H * (0.6 + azar(n, 357) * 0.4), 0.9, n);
    }
  };
  ef.foco = {
    nombre: 'Reflector', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, x = W * (0.5 + 0.3 * Math.sin(t * 0.7)), y = H * (0.5 + 0.28 * Math.sin(t * 0.93 + 1)), R = Math.hypot(W, H), r = Math.min(W, H) * 0.42, m = c.createRadialGradient(x, y, 0, x, y, R), a = Math.min(0.82, 0.62 * z);
      m.addColorStop(0, 'rgba(255,248,220,.12)'); m.addColorStop(r * 0.8 / R, 'rgba(255,248,220,.07)'); m.addColorStop(r * 1.12 / R, `rgba(0,0,0,${(a * 0.8).toFixed(3)})`); m.addColorStop(1, `rgba(0,0,0,${a.toFixed(3)})`);
      c.fillStyle = m; c.fillRect(0, 0, W, H);
    }
  };
  ef.fuga = {
    nombre: 'Fugas de luz', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, R = Math.max(W, H) * 0.6;
      c.save();
      c.globalCompositeOperation = 'screen';
      [['255,120,40', 0, 0.3], ['255,60,120', 1, 0.75], ['255,205,90', 0.15, 1]].forEach(([color, x, y], k) => { const cx = W * (x + 0.16 * Math.sin(t * 0.5 + k * 2)), cy = H * (y + 0.14 * Math.cos(t * 0.37 + k)), a = (0.55 + 0.3 * Math.sin(t * 0.9 + k * 1.7)) * Math.min(1.2, z), m = c.createRadialGradient(cx, cy, 0, cx, cy, R); m.addColorStop(0, `rgba(${color},${a.toFixed(3)})`); m.addColorStop(0.5, `rgba(${color},${(a * 0.3).toFixed(3)})`); m.addColorStop(1, `rgba(${color},0)`); c.fillStyle = m; c.fillRect(0, 0, W, H); });
      c.restore();
    }
  };
  ef.aurora = {
    nombre: 'Aurora', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, alto = Math.min(H * 0.55, 95 * U), n = 46;
      c.save();
      c.globalCompositeOperation = 'screen';
      ['#3BFFB0', '#4FA8FF', '#C25CFF'].forEach((color, j) => {
        const p = pieza('aurora' + color, Math.min(e.S, 0.4), 12 * U, 100 * U, (g, a, b) => { const m = g.createLinearGradient(0, 0, 0, b); m.addColorStop(0, color + '00'); m.addColorStop(0.7, color + 'aa'); m.addColorStop(0.92, color); m.addColorStop(1, color + '00'); g.fillStyle = m; g.fillRect(0, 0, a, b); });
        for (let k = 0; k <= n; k++) { const u = k / n, y = H * (0.2 + j * 0.05) + Math.sin(u * 7 + t * 0.55 + j * 2) * 9 * U + Math.sin(u * 17 - t * 0.8 + j) * 3 * U, a = (0.1 + 0.16 * Math.abs(Math.sin(u * 11 + t * 0.7 + j * 1.3))) * Math.min(1.5, z), h = alto * (0.6 + 0.4 * Math.sin(u * 5 + j + t * 0.3)); c.globalAlpha = a; c.drawImage(p.cv, u * W - W / n * 1.3, y - h * 0.6, W / n * 2.6, h); }
      });
      c.restore();
    }
  };

  /* ---------- Cámara y pantalla ---------- */
  ef.vaiven = { nombre: 'Vaivén', clase: 'camara', mueve: (e, z) => ({ x: Math.sin(e.t * 0.85) * 2.4 * U * z, y: Math.sin(e.t * 0.62 + 1) * 1.8 * U * z, g: Math.sin(e.t * 0.47) * 0.026 * z, z: 1 + 0.055 * z }) };
  ef.acerca = { nombre: 'Zoom lento', clase: 'camara', mueve(e, z) { const g = e.golpes[0], s = g ? g.s : 3; return { x: 0, y: 0, g: 0, z: 1 + 0.085 * z * (s < 0.22 ? 1 - sale(s / 0.22) : suave((s - 0.22) / 4)) }; } };
  ef.torcido = { nombre: 'Cuadro torcido', clase: 'camara', mueve(e, z) { const g = e.golpes[0], n = g ? g.n : 0, k = g ? sale(g.s / 0.3) : 1, a = i => (i % 2 ? 1 : -1) * 0.052 * z; return { x: 0, y: 0, g: a(n - 1) + (a(n) - a(n - 1)) * k, z: 1 + 0.07 * z }; } };
  ef.franjas = {
    nombre: 'Franjas de cine', clase: 'detras',
    dibuja(c, e, z) { const a = e.H * (e.H > e.W ? 0.11 : 0.12) * Math.min(1.35, z); c.fillStyle = '#000'; c.fillRect(-5 * U, -5 * U, e.W + 10 * U, a + 5 * U); c.fillRect(-5 * U, e.H - a, e.W + 10 * U, a + 5 * U); }
  };
  ef.visor = {
    nombre: 'Cámara grabando', clase: 'final',
    dibuja(c, e) {
      const { W, H, t } = e, m = 5 * U, l = 9 * U;
      c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 0.55 * U; c.beginPath();
      for (const [x, y, a, b] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { c.moveTo(x + a * l, y); c.lineTo(x, y); c.lineTo(x, y + b * l); }
      c.moveTo(W / 2 - 2.4 * U, H / 2); c.lineTo(W / 2 + 2.4 * U, H / 2); c.moveTo(W / 2, H / 2 - 2.4 * U); c.lineTo(W / 2, H / 2 + 2.4 * U); c.stroke();
      c.font = tipo(4.2 * U, 'caja'); c.textBaseline = 'middle';
      const x = m + 3 * U, y = m + 13 * U;
      c.fillStyle = '#FF2D3D'; if (Math.floor(t * 1.4) % 2 === 0) { c.beginPath(); c.arc(x + 1.5 * U, y, 1.5 * U, 0, TAU); c.fill(); }
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('REC', x + 4.6 * U, y);
      c.textAlign = 'right'; c.fillText('00:' + LT.reloj(t).padStart(5, '0') + ':' + String(Math.floor((t % 1) * 30)).padStart(2, '0'), W - m - 3 * U, H - m - 13 * U);
      c.strokeRect(W - m - 11 * U, y - 1.9 * U, 7.4 * U, 3.8 * U); c.fillRect(W - m - 3.4 * U, y - 0.8 * U, 0.7 * U, 1.6 * U);
      for (let k = 0; k < 3; k++) c.fillRect(W - m - (10.3 - k * 2.2) * U, y - 1.2 * U, 1.7 * U, 2.4 * U);
    }
  };
  ef.pelicula = {
    nombre: 'Película vieja', clase: 'final',
    dibuja(c, e, z) {
      const { W, H, t } = e, k = Math.floor(t * 14);
      c.save();
      c.globalCompositeOperation = 'color'; c.globalAlpha = Math.min(1, 0.85 * z); c.fillStyle = '#8A6238'; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.fillStyle = `rgba(255,240,205,${(0.05 + azar(k, 361) * 0.07).toFixed(3)})`; c.fillRect(0, 0, W, H);
      const m = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.36, W / 2, H / 2, Math.hypot(W, H) * 0.54); m.addColorStop(0, 'rgba(20,10,0,0)'); m.addColorStop(1, 'rgba(20,10,0,.72)'); c.fillStyle = m; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,245,220,.4)'; c.lineWidth = 0.14 * U;
      for (let j = 0; j < 4; j++) if (azar(k >> 2, j, 362) > 0.45) { const x = azar(k >> 3, j, 363) * W + (azar(k, j, 364) - 0.5) * U; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (azar(k, j, 365) - 0.5) * 2 * U, H); c.stroke(); }
      for (let j = 0; j < 26 * z; j++) { c.fillStyle = j % 3 ? 'rgba(20,12,4,.65)' : 'rgba(255,248,225,.75)'; const r = (0.12 + azar(k, j, 366) ** 4 * 1.1) * U; c.beginPath(); c.ellipse(azar(k, j, 367) * W, azar(k, j, 368) * H, r * 1.6, r, azar(k, j, 369) * 3, 0, TAU); c.fill(); }
      c.restore();
    }
  };
  ef.estatica = {
    nombre: 'Estática', clase: 'final',
    dibuja(c, e, z) {
      const g = e.golpes[0], { W, H, t } = e, a = Math.min(1, ((g ? Math.exp(-g.s * 9) * 0.85 : 0) + 0.055) * z);
      if (!ef.estatica.ruido) { const r = LT.lienzo(150, 150), q = r.getContext('2d'), d = q.createImageData(150, 150); for (let k = 0; k < 22500; k++) { const v = azar(k, 371) * 255; d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = v; d.data[k * 4 + 3] = 255; } q.putImageData(d, 0, 0); ef.estatica.ruido = r; }
      const k = Math.floor(t * 24), lado = 78 * U, dx = azar(k, 372) * lado, dy = azar(k, 373) * lado;
      c.save();
      c.globalAlpha = a; c.imageSmoothingEnabled = false;
      for (let y = -dy; y < H; y += lado) for (let x = -dx; x < W; x += lado) c.drawImage(ef.estatica.ruido, x, y, lado + 1, lado + 1);
      c.restore();
    }
  };
  let chico;
  ef.pixeles = {
    nombre: 'Pixelado', clase: 'final',
    dibuja(c, e, z, cv) {
      const g = e.golpes[0], { W, H } = e, f = g ? lim(1 - g.s / 0.42) : 0; if (f <= 0.02) return;
      const lado = (0.6 + 4.6 * f * f * z) * U, w = Math.max(6, Math.round(W / lado)), h = Math.max(6, Math.round(H / lado));
      chico = chico || LT.lienzo(1, 1); chico.width = w; chico.height = h;
      const q = chico.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(cv, 0, 0, w, h);
      c.save(); c.imageSmoothingEnabled = false; c.drawImage(chico, 0, 0, W, H); c.restore();
    }
  };
  let ojoA, ojoB;
  ef.lente3d = {
    nombre: 'Lentes 3D', clase: 'final',
    dibuja(c, e, z, cv) {
      const { W, H } = e, g = e.golpes[0], d = (0.42 + (g ? Math.exp(-g.s * 5) * 1.1 : 0)) * U * z;
      ojoA = ojoA || LT.lienzo(1, 1); ojoB = ojoB || LT.lienzo(1, 1);
      for (const [k, color] of [[ojoA, '#ff0000'], [ojoB, '#00ffff']]) { if (k.width !== cv.width || k.height !== cv.height) { k.width = cv.width; k.height = cv.height; } const q = k.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = color; q.fillRect(0, 0, k.width, k.height); }
      c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; c.drawImage(ojoA, -d, 0, W, H); c.drawImage(ojoB, d, 0, W, H); c.restore();
    }
  };
  ef.bn = {
    nombre: 'Blanco y negro', clase: 'final',
    dibuja(c, e, z) { c.globalCompositeOperation = 'saturation'; c.globalAlpha = Math.min(1, z); c.fillStyle = '#808080'; c.fillRect(0, 0, e.W, e.H); }
  };
  const TINTAS = [['#2B0A6B', '#FF5FA2'], ['#00303F', '#FFC857'], ['#5A0016', '#FFD9A0'], ['#04244F', '#5CFFC9'], ['#3A0A3E', '#FFE24D']];
  ef.duotono = {
    nombre: 'Dos tintas', clase: 'final',
    dibuja(c, e, z) {
      const g = e.golpes[0], [oscura, clara] = TINTAS[Math.floor(Math.max(0, g ? g.n : 0) / 4) % TINTAS.length];
      c.save(); c.globalAlpha = Math.min(1, 0.95 * z);
      c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(0, 0, e.W, e.H);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = clara; c.fillRect(0, 0, e.W, e.H);
      c.globalCompositeOperation = 'lighten'; c.fillStyle = oscura; c.fillRect(0, 0, e.W, e.H);
      c.restore();
    }
  };
  ef.trama = {
    nombre: 'Puntos de cómic', clase: 'final',
    dibuja(c, e, z) {
      const cv = LT.capa('trama', 'x', e, g => { const a = 2.3 * U, n = Math.ceil(e.W / a) + 1; g.fillStyle = '#000'; for (const abajo of [0, 1]) { const alto = e.H * 0.42; g.beginPath(); for (let f = 0; f * a * 0.86 < alto; f++) for (let k = 0; k < n; k++) { const r = a * 0.5 * (1 - f * a * 0.86 / alto), x = (k + (f % 2) * 0.5) * a, y = abajo ? e.H - f * a * 0.86 : f * a * 0.86; if (r > 0.4) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } } g.fill(); } });
      c.globalAlpha = Math.min(0.6, 0.3 * z); c.drawImage(cv, 0, 0, e.W, e.H); c.globalAlpha = 1;
    }
  };

  /* ---------- Grupos y orden ---------- */
  LT.gruposEfecto = [
    ['Con la música', ['barras', 'onda', 'anillo', 'ondas', 'latido', 'velocidad', 'destello']],
    ['Cae y flota', ['polvo', 'confeti', 'corazones', 'musica', 'billetes', 'petalos', 'mariposas', 'globitos', 'burbujas', 'nieve', 'lluvia', 'letras', 'salpica', 'brasas', 'luciernagas', 'humo']],
    ['Luces', ['brillos', 'luces', 'disco', 'laser', 'fuegos', 'fugaces', 'aurora', 'fuga', 'foco', 'rayos']],
    ['Cámara y pantalla', ['temblor', 'vaiven', 'acerca', 'torcido', 'franjas', 'visor', 'vhs', 'pelicula', 'glitch', 'estatica', 'pixeles', 'lente3d', 'bn', 'duotono', 'trama']]
  ];
  LT.ordenEfectos = LT.gruposEfecto.flatMap(x => x[1]);
  void elige;
})();
