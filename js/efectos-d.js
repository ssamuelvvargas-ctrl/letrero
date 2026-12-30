'use strict';
/* Letrero: efectos que enganchan. Público, parlantes, pista de baile, la letra gigante detrás, emojis que suben…
   Los de música siguen el compás de la canción; si no se conoce, llevan uno parejo. */
(() => {
  const LT = Letrero;
  const { U, lim, azar, mezcla, sale, suave, elige, caja, estrella, pieza, pon, degradado, tipo, hoja } = LT;
  const TAU = Math.PI * 2, ef = LT.efectos;
  const FIESTA = ['#FF3B5C', '#FFC93C', '#21D19F', '#3D8BFF', '#B45CFF', '#FF8A3D'];

  /* Cuántos golpes van y cuánto falta para el siguiente. */
  const pulso = e => (e.compas ? { n: e.compas.n, va: e.compas.va, s: e.compas.s, f: e.compas.f } : { n: Math.floor(e.t * 1.8), va: (e.t * 1.8) % 1, s: ((e.t * 1.8) % 1) / 1.8, f: 0.8 });
  const golpe = (e, cae = 6) => { const q = pulso(e); return Math.exp(-q.s * cae) * q.f; };
  /* Cuánto suena la banda k de n: la de verdad con tu archivo, una parecida si no. */
  const banda = (e, k, n) => (e.espectro ? e.espectro[Math.floor(k / n * e.espectro.length)] : lim(0.18 + 0.5 * Math.abs(Math.sin(e.t * (1.5 + azar(k, 1201) * 2.2) + azar(k, 1202) * 9) * Math.sin(e.t * (0.8 + azar(k, 1203)) + k)) + 0.45 * golpe(e, 4.5) * azar(k, 1204)));
  /* Un resplandor suave, dibujado una vez por color. */
  const halo = (S, color) => pieza('halo2' + color, Math.min(S, 0.3), 60 * U, 60 * U, (g, a) => { const m = g.createRadialGradient(a / 2, a / 2, 0, a / 2, a / 2, a / 2); m.addColorStop(0, color); m.addColorStop(0.35, color + '88'); m.addColorStop(1, color + '00'); g.fillStyle = m; g.fillRect(0, 0, a, a); });
  const brilla = (c, S, color, x, y, r, a) => { if (a <= 0.01) return; const p = halo(S, color); c.globalAlpha = Math.min(1, a); c.drawImage(p.cv, x - r, y - r, 2 * r, 2 * r); };
  const copia = (cv, nombre) => { const k = Math.min(1, Math.sqrt(1.2e6 / (cv.width * cv.height))), q = hoja(nombre, cv.width * k, cv.height * k); q.g.drawImage(cv, 0, 0, q.w, q.h); return q; };
  const corre = (e, k, semilla, rapido, margen, sube, vaiven = 5) => { const p = azar(k, semilla), alto = e.H + 2 * margen, d = (azar(k, semilla, 1) * alto + e.t * rapido * (0.7 + p * 0.7) * 1920) % alto; return { p, y: sube ? e.H + margen - d : d - margen, x: azar(k, semilla, 2) * e.W + Math.sin(e.t * (0.6 + p) + k * 1.7) * vaiven * U }; };

  /* ================= Con la música ================= */
  ef.parlantes = {
    nombre: 'Parlantes', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, S } = e, a = Math.min(30 * U, W * 0.3), b = a * 1.72, g = golpe(e, 8) * Math.min(1.4, z);
      const mueble = pieza('mueble' + Math.round(a), S, a, b, (q, w, h) => { q.fillStyle = degradado(q, 0, 0, w, 0, '#2C2C34', '#15151A', '#0C0C10'); caja(q, 0, 0, w, h, w * 0.06); q.fill(); q.strokeStyle = 'rgba(255,255,255,.12)'; q.lineWidth = 0.3 * U; q.stroke(); q.fillStyle = '#4A4A55'; for (const [x, y] of [[0.08, 0.05], [0.92, 0.05], [0.08, 0.95], [0.92, 0.95]]) { q.beginPath(); q.arc(w * x, h * y, w * 0.022, 0, TAU); q.fill(); } }, 1 * U);
      const cono = (r, x, y, k) => {
        const p = pieza('cono' + Math.round(r), S, 2 * r, 2 * r, (q, w) => { const m = q.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); m.addColorStop(0, '#5E5E6C'); m.addColorStop(0.28, '#3A3A45'); m.addColorStop(0.3, '#17171C'); m.addColorStop(0.78, '#33333D'); m.addColorStop(0.8, '#0A0A0D'); m.addColorStop(1, '#22222A'); q.fillStyle = m; q.beginPath(); q.arc(w / 2, w / 2, w / 2, 0, TAU); q.fill(); });
        c.strokeStyle = '#6B6B78'; c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.stroke();
        pon(c, p, x, y, 0, 1 + k); c.fillStyle = `rgba(255,255,255,${(0.1 + k).toFixed(3)})`; c.beginPath(); c.arc(x, y, r * 0.27 * (1 + k * 2.2), 0, TAU); c.fill();
      };
      for (const d of [0, 1]) {
        const x = d ? W - a - 1 * U : 1 * U, y = H - b * 0.97 - g * 0.7 * U;
        c.drawImage(mueble.cv, x - U, y - U, a + 2 * U, b + 2 * U);
        cono(a * 0.37, x + a / 2, y + b * 0.66, g * 0.12);
        cono(a * 0.2, x + a / 2, y + b * 0.22, g * 0.07);
        c.lineWidth = 0.7 * U; for (let k = 0; k < 3; k++) { const u = lim(pulso(e).s * 2.4 - k * 0.16); if (u <= 0 || u >= 1) continue; c.globalAlpha = (1 - u) * 0.7; c.strokeStyle = FIESTA[(pulso(e).n + k) % 6]; c.beginPath(); c.arc(x + a / 2, y + b * 0.66, a * (0.4 + u * 0.75), Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
        c.globalAlpha = 1;
      }
    }
  };
  ef.vumetro = {
    nombre: 'Luces de volumen', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H } = e, N = 20, a = 4.2 * U, h = H * 0.7 / N;
      for (const d of [0, 1]) for (let j = 0; j < 2; j++) {
        const v = lim(banda(e, d * 9 + j * 4 + 1, 26) * (0.8 + 0.4 * z)), n = Math.round(v * N), x = d ? W - 1.6 * U - a * (j + 1) - j * 0.8 * U : 1.6 * U + j * (a + 0.8 * U);
        for (let k = 0; k < N; k++) { const y = H * 0.86 - (k + 1) * h, si = k < n; c.globalAlpha = si ? 0.95 : 0.16; c.fillStyle = k > N * 0.82 ? '#FF3B4E' : k > N * 0.6 ? '#FFD23F' : '#2FE38A'; c.fillRect(x, y, a, h * 0.72); }
      }
      c.globalAlpha = 1;
    }
  };
  ef.piso = {
    nombre: 'Pista de baile', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H } = e, q = pulso(e), y0 = H * 0.7, al = H - y0, R = 6, C = 8, yy = r => y0 + al * Math.pow(r / R, 1.75), xx = (k, y) => W / 2 + (k - C / 2) * (W / C) * (0.62 + 1.25 * (y - y0) / al);
      c.fillStyle = 'rgba(6,4,18,.6)'; c.fillRect(0, y0, W, al);
      for (let r = 0; r < R; r++) for (let k = -2; k < C + 2; k++) {
        const v = azar(k + 9, r, q.n), a = yy(r), b = yy(r + 1); if (v < 0.34) continue;
        c.globalAlpha = Math.min(1, (0.3 + 0.6 * Math.exp(-q.va * 1.7) * q.f) * (0.7 + 0.3 * z) * (0.4 + 0.6 * (r + 1) / R)); c.fillStyle = FIESTA[Math.floor(v * 97) % 6];
        c.beginPath(); c.moveTo(xx(k + 0.04, a), a + 0.25 * U); c.lineTo(xx(k + 0.96, a), a + 0.25 * U); c.lineTo(xx(k + 0.96, b), b - 0.25 * U); c.lineTo(xx(k + 0.04, b), b - 0.25 * U); c.fill();
      }
      c.globalAlpha = 1; c.fillStyle = degradado(c, 0, y0 - 6 * U, 0, y0 + 5 * U, 'rgba(255,255,255,0)', 'rgba(255,255,255,.22)', 'rgba(255,255,255,0)'); c.fillRect(0, y0 - 6 * U, W, 11 * U);
    }
  };
  ef.focos = {
    nombre: 'Focos al compás', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, q = pulso(e), N = 4;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < N; k++) {
        const turno = ((q.n - k) % N + N) % N, a = (turno === 0 ? 0.35 + 0.65 * Math.exp(-q.va * 1.1) : turno === 1 ? 0.2 + 0.35 * (1 - q.va) : 0.2) * 0.62 * Math.min(1.5, z), x = W * (k + 0.5) / N, g = Math.sin(t * 0.7 + k * 1.9) * 0.28, L = H * 1.05, col = FIESTA[(k * 2 + Math.floor(q.n / 8)) % 6];
        c.save(); c.translate(x, -3 * U); c.rotate(g); const m = c.createLinearGradient(0, 0, 0, L); m.addColorStop(0, col); m.addColorStop(0.9, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = m;
        c.beginPath(); c.moveTo(-1.6 * U, 0); c.lineTo(1.6 * U, 0); c.lineTo(W * 0.21, L); c.lineTo(-W * 0.21, L); c.fill(); c.restore();
        brilla(c, e.S, '#ffffff', x, 0, 9 * U, a * 1.2);
      }
      c.restore();
    }
  };
  ef.aros = {
    nombre: 'Aros de neón', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H } = e, q = pulso(e), per = e.compas ? e.compas.per : 1 / 1.8, R = Math.hypot(W, H) * 0.56;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 6; k++) { const n = q.n - k, s = q.s + k * per, u = s / (per * 5.2); if (u >= 1) continue; const r = 6 * U + R * sale(u) * 0.95, a = (1 - u) * Math.min(1.3, z), col = FIESTA[((n % 6) + 6) % 6]; c.strokeStyle = col; for (const [w, o] of [[3.6, 0.16], [1.5, 0.45]]) { c.lineWidth = w * U; c.globalAlpha = Math.min(1, a * o); c.beginPath(); c.arc(W / 2, H * 0.46, r, 0, TAU); c.stroke(); } c.strokeStyle = '#fff'; c.lineWidth = 0.45 * U; c.globalAlpha = Math.min(1, a * 0.9); c.beginPath(); c.arc(W / 2, H * 0.46, r, 0, TAU); c.stroke(); }
      c.restore();
    }
  };
  ef.eco = {
    nombre: 'Eco', clase: 'final',
    dibuja(c, e, z, cv) {
      const q = pulso(e), k = q.s / 0.42; if (k >= 1 || q.f < 0.1) return;
      const { W, H } = e, p = copia(cv, 'eco');
      c.save(); for (let j = 3; j > 0; j--) { const f = 1 + 0.055 * j * (0.3 + 0.7 * sale(k)) * Math.min(1.4, z); c.globalAlpha = (1 - k) * 0.24 * q.f; c.drawImage(p.cv, 0, 0, p.w, p.h, W / 2 * (1 - f), H / 2 * (1 - f), W * f, H * f); } c.restore();
    }
  };
  ef.golpezoom = { nombre: 'Zoom al compás', clase: 'camara', mueve(e, z) { const q = pulso(e), uno = e.compas ? e.compas.uno === 0 : q.n % 4 === 0; return { x: 0, y: 0, g: 0, z: 1 + (uno ? 0.11 : 0.035) * z * q.f * Math.exp(-q.s * 6) }; } };
  ef.rebota = { nombre: 'Rebote', clase: 'camara', mueve(e, z) { const q = pulso(e), k = Math.abs(Math.sin(q.va * Math.PI)) * q.f; return { x: 0, y: (0.4 - k) * 2.6 * U * z, g: (q.n % 2 ? 1 : -1) * k * 0.008 * z, z: 1 + 0.035 * z }; } };

  /* ================= La letra de fondo ================= */
  const grita = s => String(s || 'letra').toLocaleUpperCase('es').replace(/^[^\p{L}\p{N}¿¡]+|[^\p{L}\p{N}?!]+$/gu, '');
  /* La palabra que manda en la línea, tan grande que se sale: contorno y un relleno muy suave. */
  ef.palabrota = {
    nombre: 'Palabra gigante', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, ps = String(e.texto || 'la la la').split(/\s+/).filter(Boolean), k = LT.palabraClave ? LT.palabraClave(ps) : 0, x = grita(ps[Math.max(0, k)]) || 'LA', de = H > W * 1.2, largo = (de ? H : W) * 1.08, tope = (de ? W : H) * 0.92, S = Math.min(e.S, 0.5), g0 = e.golpes[0], s = g0 ? g0.s : 9;
      const p = pieza('palabrota' + x + Math.round(largo), S, largo, tope, (g, a, b) => { g.font = tipo(100, 'anton'); const m = g.measureText(x), al = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, f = Math.min(a / m.width, b / al * 1.02) * 100; g.font = tipo(f, 'anton'); const n = g.measureText(x); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.13)'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.5 * U; g.lineJoin = 'round'; const y = b / 2 + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2; g.fillText(x, a / 2, y); g.strokeText(x, a / 2, y); });
      const q = sale(lim(s / 0.4));
      c.save(); c.translate(W / 2 + (de ? 0 : Math.sin(t * 0.35) * 5 * U), H / 2 + (de ? Math.sin(t * 0.35) * 7 * U : 0)); if (de) c.rotate(-Math.PI / 2); const f = mezcla(1.22, 1, q) * (1 + 0.035 * golpe(e)); c.scale(f, f); c.globalAlpha = Math.min(1, (0.62 + 0.38 * golpe(e, 4)) * q * Math.min(1.3, 0.4 + 0.6 * z)); pon(c, p, 0, 0); c.restore();
    }
  };
  /* Un tramo de texto que se repite para llenar una cinta. */
  const tramo = (e, texto, alto, fondo, tinta, borde) => { const S = Math.min(e.S, 0.7); const g0 = LT.lienzoRegla || (LT.lienzoRegla = LT.lienzo(1, 1).getContext('2d')); g0.font = tipo(alto * 0.66, 'anton'); const s = grita(texto) + '   ★   ', w = g0.measureText(s).width; return pieza(`tramo|${s}|${Math.round(alto)}|${fondo}|${tinta}|${borde}`, S, w, alto, (g, a, b) => { if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, a + 2, b); } g.font = tipo(alto * 0.66, 'anton'); g.textBaseline = 'middle'; if (borde) { g.strokeStyle = borde; g.lineWidth = 0.35 * U; g.strokeText(s, 0, b * 0.54); } if (tinta) { g.fillStyle = tinta; g.fillText(s, 0, b * 0.54); } }); };
  ef.listones = {
    nombre: 'Cintas con la letra', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, L = Math.hypot(W, H) * 1.08, al = 11 * U, n = Math.floor(Math.max(0, e.golpes[0] ? e.golpes[0].n : 0) / 4);
      [[0.2, -0.2, 1], [0.52, 0.15, -1], [0.83, -0.11, 1]].forEach(([y, g, d], k) => {
        const col = FIESTA[(k * 2 + n) % 6], p = tramo(e, e.texto, al, col, k === 1 ? '#fff' : '#0B0B12', ''), x0 = -(((t * 13 * U * d) % p.w) + p.w) % p.w;
        c.save(); c.translate(W / 2, H * y + Math.sin(t * 0.8 + k) * 0.8 * U); c.rotate(g); c.globalAlpha = Math.min(1, 0.62 + 0.3 * z); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-L / 2, -al / 2 + 1.1 * U, L, al);
        for (let x = x0 - L / 2; x < L / 2; x += p.w) c.drawImage(p.cv, x, -al / 2, p.w + 0.6, al);
        c.restore();
      });
    }
  };
  ef.muro = {
    nombre: 'Muro de letra', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, al = 15 * U, N = Math.ceil(H / al) + 1, q = pulso(e), a = tramo(e, e.texto, al, '', '', 'rgba(255,255,255,.5)'), b = tramo(e, e.texto, al, '', '#fff', '');
      for (let k = 0; k < N; k++) { const d = k % 2 ? 1 : -1, x0 = -(((t * (5 + (k % 3) * 2) * U * d) % a.w) + a.w) % a.w, luz = k === Math.floor(azar(q.n, 1211) * N) ? Math.exp(-q.va * 1.6) * q.f : 0; for (let x = x0; x < W; x += a.w) { c.globalAlpha = Math.min(1, 0.5 * z); c.drawImage(a.cv, x, k * al - al * 0.3, a.w, al); if (luz > 0.03) { c.globalAlpha = luz * 0.5; c.drawImage(b.cv, x, k * al - al * 0.3, a.w, al); } } }
      c.globalAlpha = 1;
    }
  };

  /* ================= Cae y flota ================= */
  const SUBEN = ['❤️', '🔥', '😍', '👏', '💜', '🎶'];
  ef.emojis = {
    nombre: 'Lluvia de emojis', clase: 'encima',
    dibuja(c, e, z) {
      const L = e.emojis && e.emojis.length ? e.emojis : ['❤️', '🎵', '✨', '🔥'], N = Math.round(15 * z * Math.sqrt(e.W * e.H / (1080 * 1920)));
      for (let k = 0; k < N; k++) { const q = corre(e, k, 1221, 0.13, 14 * U, false, 6), p = LT.emoji(e.S, L[k % L.length], (6 + Math.round(q.p * 3) * 2) * U, false); if (p) pon(c, p, q.x, q.y, Math.sin(e.t * (0.8 + q.p) + k) * 0.6, 1 + 0.1 * golpe(e), 0.96); }
    }
  };
  ef.reacciones = {
    nombre: 'Reacciones que suben', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, L = e.suben && e.suben.length ? e.suben : SUBEN, por = 3.2 * z * (1 + 0.9 * (e.coro || 0)), vida = 3.1;
      for (let k = Math.max(0, Math.floor((t - vida) * por)); k <= t * por; k++) {
        const s = t - k / por, u = s / vida; if (s < 0 || u > 1) continue;
        const r = azar(k, 1231), d = (8 + Math.round(azar(k, 1232) * 2) * 2) * U, p = LT.emoji(e.S, L[Math.floor(azar(k, 1233) * L.length)], d, false); if (!p) continue;
        const y = H - 12 * U - (1 - (1 - u) ** 1.5) * Math.min(H * 0.62, 105 * U), x = W - 12 * U - r * 9 * U + Math.sin(s * (2 + r * 2) + k) * (2 + u * 5) * U;
        pon(c, p, x, y, Math.sin(s * 3 + k) * 0.22, Math.min(1, s / 0.22) * (0.75 + 0.35 * u), lim((1 - u) / 0.35));
      }
    }
  };
  ef.dorada = {
    nombre: 'Lluvia dorada', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(120 * z * Math.sqrt(W * H / (1080 * 1920)));
      for (let k = 0; k < N; k++) {
        const p = azar(k, 1241), al = H + 10 * U, y = (azar(k, 1242) * al + t * (0.12 + p * 0.2) * 1920) % al - 5 * U, x = azar(k, 1243) * W + Math.sin(t * (0.7 + p) + k) * 3 * U, b = Math.abs(Math.sin(t * (3 + p * 5) + k * 1.9));
        c.globalAlpha = 0.35 + 0.65 * b; c.fillStyle = b > 0.86 ? '#FFFBE0' : ['#FFD86B', '#F2B01E', '#FFE9A6', '#D98E0B'][k % 4];
        if (k % 9 === 0) { estrella(c, x, y, (1 + 2.4 * b) * U, 4, 0.16, 0); c.fill(); } else { const a = (0.35 + p * 0.55) * U; c.save(); c.translate(x, y); c.rotate(t * (1 + p * 2) + k); c.fillRect(-a, -a * 0.6, 2 * a, 1.2 * a * Math.max(0.2, b)); c.restore(); }
      }
      c.globalAlpha = 1;
    }
  };
  ef.faroles = {
    nombre: 'Faroles de papel', clase: 'detras',
    dibuja(c, e, z) {
      const N = Math.round(11 * z), p = pieza('farol', e.S, 13 * U, 18 * U, (g, w, h) => {
        g.fillStyle = degradado(g, 0, 0, 0, h, '#FF9A3D', '#FFC65C', '#FFF0B0'); g.beginPath(); g.moveTo(w * 0.2, h * 0.12); g.quadraticCurveTo(w * 0.5, -h * 0.05, w * 0.8, h * 0.12); g.quadraticCurveTo(w * 1.02, h * 0.45, w * 0.78, h * 0.92); g.lineTo(w * 0.22, h * 0.92); g.quadraticCurveTo(-w * 0.02, h * 0.45, w * 0.2, h * 0.12); g.fill();
        g.strokeStyle = 'rgba(180,70,0,.28)'; g.lineWidth = 0.3 * U; for (const x of [0.36, 0.5, 0.64]) { g.beginPath(); g.moveTo(w * x, h * 0.04); g.quadraticCurveTo(w * (0.5 + (x - 0.5) * 2.1), h * 0.5, w * x, h * 0.92); g.stroke(); }
        g.fillStyle = '#8A3B00'; g.fillRect(w * 0.22, h * 0.92, w * 0.56, h * 0.045); const m = g.createRadialGradient(w / 2, h * 0.88, 0, w / 2, h * 0.88, w * 0.42); m.addColorStop(0, 'rgba(255,255,240,.95)'); m.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = m; g.fillRect(0, h * 0.4, w, h * 0.55);
      }, U);
      for (let k = 0; k < N; k++) { const q = corre(e, k, 1251, 0.022, 24 * U, true, 9), f = 0.4 + q.p * 0.8, v = 0.85 + 0.15 * Math.sin(e.t * 7 + k * 2); c.save(); c.globalCompositeOperation = 'lighter'; brilla(c, e.S, '#ff9a3d', q.x, q.y, 20 * U * f, 0.42 * v); c.restore(); pon(c, p, q.x, q.y, Math.sin(e.t * 0.7 + k) * 0.09, f, 0.94); }
    }
  };

  /* ================= Luces ================= */
  ef.bengalas = {
    nombre: 'Bengalas', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, sube = (0.75 + 0.5 * (e.coro || 0) + 0.35 * golpe(e, 4)) * Math.min(1.3, z), vida = 0.85, por = 62 * z;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const d of [0, 1]) {
        const x0 = d ? W * 0.9 : W * 0.1, y0 = H - 1 * U;
        brilla(c, e.S, '#ffb347', x0, y0 - 6 * U, 22 * U, 0.55); brilla(c, e.S, '#ffffff', x0, y0 - 2 * U, 9 * U, 0.9);
        for (let k = Math.max(0, Math.floor((t - vida) * por)); k <= t * por; k++) {
          const s = t - k / por; if (s < 0 || s > vida) continue;
          const a = -Math.PI / 2 + (azar(k, d, 1261) - 0.5) * 0.72, v = (72 + azar(k, d, 1262) * 66) * U * sube, x = x0 + Math.cos(a) * v * s, y = y0 + Math.sin(a) * v * s + 62 * U * s * s, u = s / vida;
          c.globalAlpha = 1 - u; c.strokeStyle = u < 0.25 ? '#fff' : u < 0.6 ? '#FFD66B' : '#FF8A2B'; c.lineWidth = (0.75 - 0.45 * u) * U; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * 2.6 * U * (1 - u), y - (Math.sin(a) * v + 124 * U * s) / v * 2.6 * U * (1 - u)); c.stroke();
        }
      }
      c.restore();
    }
  };
  ef.guirnalda = {
    nombre: 'Guirnalda de luces', clase: 'encima',
    dibuja(c, e, z) {
      const { W, S } = e, q = pulso(e);
      [[0, 15, 7, 0], [1, 11, 8, 3]].forEach(([f, cae, N, y0]) => {
        const paso = W / (N - (f ? 1 : 0)), y = x => { const u = ((x / W + f * 0.25) % 0.5) / 0.5; return y0 * U + cae * U * (1 - (2 * u - 1) ** 2); };
        c.strokeStyle = 'rgba(10,20,12,.85)'; c.lineWidth = 0.4 * U; c.beginPath(); for (let x = 0; x <= W; x += 2 * U) x ? c.lineTo(x, y(x)) : c.moveTo(x, y(x)); c.stroke();
        for (let k = 0; k < N * 2; k++) {
          const x = (k + 0.5) * paso / 2; if (x > W) break;
          const col = FIESTA[(k + f * 2) % 6], luz = (k + q.n) % 2 ? 0.45 : 0.62 + 0.38 * Math.exp(-q.va * 1.4), yy = y(x);
          c.save(); c.globalCompositeOperation = 'lighter'; brilla(c, S, col.toLowerCase(), x, yy + 2.6 * U, 8.5 * U, luz * 0.75 * Math.min(1.3, z)); c.restore();
          c.globalAlpha = 1; c.fillStyle = '#1C241E'; c.fillRect(x - 0.6 * U, yy, 1.2 * U, 1.3 * U); c.fillStyle = col; c.globalAlpha = 0.55 + 0.45 * luz; c.beginPath(); c.ellipse(x, yy + 2.9 * U, 1.25 * U, 1.8 * U, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - 0.4 * U, yy + 2.4 * U, 0.3 * U, 0.6 * U, 0.2, 0, TAU); c.fill(); c.globalAlpha = 1;
        }
      });
    }
  };
  ef.lente = {
    nombre: 'Reflejo de sol', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t, S } = e, x = W * (0.2 + 0.16 * Math.sin(t * 0.23)), y = H * (0.12 + 0.05 * Math.cos(t * 0.31)), dx = W / 2 - x, dy = H * 0.5 - y, a = Math.min(1.3, z) * (0.85 + 0.15 * Math.sin(t * 1.7));
      c.save(); c.globalCompositeOperation = 'lighter';
      brilla(c, S, '#ffd9a0', x, y, 62 * U, 0.5 * a); brilla(c, S, '#ffffff', x, y, 20 * U, 0.85 * a);
      c.translate(x, y); c.rotate(t * 0.06); c.fillStyle = 'rgba(255,244,214,.5)'; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.globalAlpha = 0.5 * a; c.beginPath(); c.moveTo(0, -0.7 * U); c.lineTo((k % 2 ? 24 : 36) * U, 0); c.lineTo(0, 0.7 * U); c.fill(); } c.setTransform(S, 0, 0, S, 0, 0);
      [[0.45, 5, '#ff8a5c'], [0.75, 9, '#6be8ff'], [1.15, 4, '#ffd23f'], [1.5, 13, '#b45cff'], [1.85, 7, '#39ff88']].forEach(([f, r, col]) => { const px = x + dx * f, py = y + dy * f; brilla(c, S, col, px, py, r * 1.5 * U, 0.3 * a); c.globalAlpha = 0.2 * a; c.strokeStyle = col; c.lineWidth = 0.35 * U; c.beginPath(); c.arc(px, py, r * U, 0, TAU); c.stroke(); });
      c.restore();
    }
  };
  ef.caleido = {
    nombre: 'Caleidoscopio', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, R = Math.hypot(W, H) * 0.55, N = 12, g = golpe(e, 4);
      c.save(); c.translate(W / 2, H / 2); c.rotate(t * 0.12);
      for (let k = 0; k < N; k++) {
        c.save(); c.rotate(k * TAU / N); if (k % 2) c.scale(1, -1);
        for (let j = 0; j < 11; j++) { const r = R * (0.05 + j * 0.095), a = 0.13 + 0.13 * Math.sin(t * (0.5 + j * 0.09) + j * 1.3), l = (12 + 6 * Math.sin(t * 0.7 + j * 2) + g * 6) * U * (0.55 + j * 0.11); c.globalAlpha = Math.min(1, (0.34 + 0.2 * Math.sin(t + j) + 0.16 * g) * z); c.fillStyle = FIESTA[(j + Math.floor(t / 6)) % 6]; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + 0.17) * (r + l), Math.sin(a + 0.17) * (r + l)); c.lineTo(Math.cos(a - 0.13) * (r + l * 0.8), Math.sin(a - 0.13) * (r + l * 0.8)); c.fill(); }
        c.restore();
      }
      c.restore();
    }
  };

  /* ================= Cámara y pantalla ================= */
  ef.partida = {
    nombre: 'Pantalla partida', clase: 'final',
    dibuja(c, e, z, cv) {
      const g = e.golpes[0], k = g ? g.s / 0.5 : 1; if (k >= 1) return;
      const { W, H } = e, p = copia(cv, 'partida'), N = 5, f = (1 - sale(k)) * W * 0.34 * Math.min(1.3, z);
      c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      for (let j = 0; j < N; j++) { const d = (j % 2 ? 1 : -1) * (g.n % 2 ? 1 : -1) * f * (0.6 + azar(g.n, j, 1271) * 0.6), y = j / N; for (const m of [0, d > 0 ? -W : W]) c.drawImage(p.cv, 0, y * p.h, p.w, p.h / N, d + m, y * H, W, H / N + 0.7); }
      c.restore();
    }
  };
  ef.multiple = {
    nombre: 'Pantalla múltiple', clase: 'final',
    dibuja(c, e, z, cv) {
      const g = e.golpes[0]; if (!g || g.n % 2 || g.s > 0.62) return;
      const { W, H } = e, p = copia(cv, 'multiple'), n = g.s < 0.2 ? 3 : g.s < 0.42 ? 2 : 1, k = sale(((g.s < 0.2 ? g.s : g.s < 0.42 ? g.s - 0.2 : g.s - 0.42)) / 0.2); if (n === 1) { const f = mezcla(1.25, 1, k); c.save(); c.drawImage(p.cv, 0, 0, p.w, p.h, W / 2 * (1 - f), H / 2 * (1 - f), W * f, H * f); c.restore(); return; }
      c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const m = 0.5 * U; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) c.drawImage(p.cv, 0, 0, p.w, p.h, x * W / n + m, y * H / n + m, W / n - 2 * m, H / n - 2 * m); c.restore();
    }
  };

  /* ================= Paisajes ================= */
  ef.concierto = {
    nombre: 'Público con luces', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t, S } = e, q = pulso(e), N = Math.max(7, Math.round(W / (11 * U)));
      for (let capa = 0; capa < 3; capa++) {
        const y0 = H - (13 - capa * 5.4) * U, tono = ['#1A1530', '#0F0C1E', '#050409'][capa], a = W / N;
        c.fillStyle = tono; c.strokeStyle = tono; c.lineCap = 'round';
        for (let k = -1; k <= N; k++) {
          const s = k * 7 + capa * 53, r = azar(s, 1281), brinca = Math.abs(Math.sin((q.n + q.va + r * 0.25) * Math.PI)) * 1.7 * U * (0.5 + 0.5 * q.f), x = (k + 0.5 + (capa % 2) * 0.5 + (r - 0.5) * 0.3) * a, y = y0 + (azar(s, 1282) * 3) * U - brinca, R = (3 + azar(s, 1283) * 0.8) * U;
          c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y + R * 2.9, R * 2, R * 2.2, 0, 0, TAU); c.fill(); c.fillRect(x - R * 2, y + R * 3, R * 4, H);
          if (azar(s, 1284) < 0.62) {
            // un brazo arriba; algunos llevan la luz del celular
            const d = azar(s, 1285) < 0.5 ? -1 : 1, me = Math.sin(t * 1.6 + r * 5) * 0.26, hx = x + d * R * 1.5 + Math.sin(me) * 11 * U, hy = y - R * 0.2 - Math.cos(me) * (8.5 + azar(s, 1286) * 4) * U;
            c.lineWidth = 1.7 * U; c.beginPath(); c.moveTo(x + d * R * 1.4, y + R * 1.9); c.lineTo(hx, hy); c.stroke(); c.beginPath(); c.arc(hx, hy, 1.35 * U, 0, TAU); c.fill();
            if (azar(s, 1287) < 0.72) { c.save(); c.translate(hx, hy - 1.8 * U); c.rotate(me); c.fillStyle = '#0B0B12'; c.fillRect(-1.2 * U, -2.1 * U, 2.4 * U, 4.2 * U); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; const v = (0.75 + 0.25 * Math.sin(t * 5 + s)) * Math.min(1.3, z); brilla(c, S, '#dfe9ff', hx, hy - 2.4 * U, 8 * U, 0.6 * v); brilla(c, S, '#ffffff', hx, hy - 2.4 * U, 2.6 * U, v); c.restore(); c.fillStyle = tono; }
          }
        }
      }
      c.globalAlpha = 1;
    }
  };
  ef.carretera = {
    nombre: 'Carretera de noche', clase: 'detras',
    dibuja(c, e, z) {
      // cada cosa está a cierta distancia d: más lejos, más chica y más cerca del horizonte
      const { W, H, t, S } = e, y0 = H * 0.58, al = H - y0, va = t * 3.4 * Math.min(1.5, 0.5 + 0.5 * z), an = W * 0.66, y = d => y0 + al / d, ve = d => lim((15 - d) / 7);
      c.fillStyle = degradado(c, 0, y0 - 20 * U, 0, y0, 'rgba(255,120,90,0)', 'rgba(255,120,90,.2)', 'rgba(255,170,110,.5)'); c.fillRect(0, y0 - 20 * U, W, 20 * U);
      c.fillStyle = 'rgba(5,6,14,.86)'; c.fillRect(0, y0, W, al);
      c.fillStyle = degradado(c, 0, y0, 0, H, '#23222F', '#1A1B26', '#12131B'); c.beginPath(); c.moveTo(W / 2 - an / 40, y0); c.lineTo(W / 2 + an / 40, y0); c.lineTo(W / 2 + an, H); c.lineTo(W / 2 - an, H); c.fill();
      const raya = (x, a, b, w, col) => { c.fillStyle = col; const X = d => W / 2 + x * an / d, m = d => w * an / d; c.beginPath(); c.moveTo(X(b) - m(b), y(b)); c.lineTo(X(b) + m(b), y(b)); c.lineTo(X(a) + m(a), y(a)); c.lineTo(X(a) - m(a), y(a)); c.fill(); };
      c.globalAlpha = 0.85; for (const d of [-0.93, 0.93]) raya(d, 0.9, 40, 0.012, '#E9ECF5');
      for (let k = 0; k < 16; k++) { const a = 0.55 + ((k * 1.1 - va) % 17.6 + 17.6) % 17.6; c.globalAlpha = ve(a); raya(0, a, a + 0.52, 0.021, '#FFD23F'); }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 7; k++) { const a = 0.6 + ((k * 2.5 - va) % 17.5 + 17.5) % 17.5, h = 74 * U / a; for (const d of [-1, 1]) { const x = W / 2 + d * an * 1.2 / a, yy = y(a); c.globalAlpha = ve(a); c.strokeStyle = 'rgba(150,160,190,.55)'; c.lineWidth = 1.3 * U / a; c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy - h); c.lineTo(x - d * h * 0.2, yy - h * 1.03); c.stroke(); brilla(c, S, '#ffc46b', x - d * h * 0.2, yy - h * 1.02, (2 + 19 / a) * U, 0.8 * ve(a)); brilla(c, S, '#ffc46b', x - d * h * 0.35, yy, (2 + 22 / a) * U, 0.22 * ve(a)); } }
      c.restore(); c.globalAlpha = 1;
    }
  };
  ef.palmeras = {
    nombre: 'Palmeras', clase: 'detras',
    dibuja(c, e) {
      const { W, H, t } = e;
      c.fillStyle = degradado(c, 0, H * 0.45, 0, H, 'rgba(255,120,80,0)', 'rgba(255,110,90,.34)', 'rgba(90,10,70,.55)'); c.fillRect(0, H * 0.45, W, H * 0.55);
      c.fillStyle = c.strokeStyle = '#0B0716'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 7 * U); c.quadraticCurveTo(W * 0.3, H - 12 * U, W * 0.55, H - 5 * U); c.quadraticCurveTo(W * 0.8, H - 2 * U, W, H - 8 * U); c.lineTo(W, H); c.fill();
      for (const [x, alto, d, f] of [[0.1, 78, 1, 1], [0.9, 66, -1, 0.94], [0.76, 46, -1, 0.7], [0.27, 40, 1, 0.62]]) {
        const v = Math.sin(t * 0.8 + x * 7) * 1.7 * U, bx = W * x, by = H - 6 * U, cx = bx + d * 9 * U * f + v, cy = by - alto * U * f * Math.min(1, H / (150 * U));
        for (let k = 0; k <= 12; k++) { const u = k / 12, w = 1 - u, X = w * w * bx + 2 * w * u * (bx - d * 5 * U * f) + u * u * cx, Y = w * w * by + 2 * w * u * (by - (by - cy) * 0.55) + u * u * cy; c.beginPath(); c.arc(X, Y, (2.2 - 1.1 * u) * U * f, 0, TAU); c.fill(); }
        c.lineWidth = 3.4 * U * f; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - d * 5 * U * f, by - (by - cy) * 0.55, cx, cy); c.stroke();
        for (let k = 0; k < 9; k++) {
          const a = -Math.PI * (0.02 + k / 8 * 0.96) + Math.sin(t * 1.1 + k * 0.8 + x * 5) * 0.06, L = (25 + (k % 3) * 3) * U * f, ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.55 + L * 0.42, mx = cx + Math.cos(a) * L * 0.55, my = cy + Math.sin(a) * L * 0.72 - 2 * U * f;
          c.lineWidth = 0.7 * U * f; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
          c.beginPath(); for (let j = 1; j < 12; j++) { const u = j / 12, w = 1 - u, X = w * w * cx + 2 * w * u * mx + u * u * ex, Y = w * w * cy + 2 * w * u * my + u * u * ey, l = 7.4 * U * f * Math.sin(u * Math.PI * 0.86 + 0.24); for (const q of [-1, 1]) { c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l * 0.4 + q * l * 0.22, Y + l * 0.92); } } c.lineWidth = 0.85 * U * f; c.stroke();
        }
        c.beginPath(); c.arc(cx, cy + 1 * U * f, 2.4 * U * f, 0, TAU); c.fill();
      }
    }
  };
  ef.velas = {
    nombre: 'Velas', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t, S } = e, N = Math.max(6, Math.round(W / (14 * U)));
      c.fillStyle = degradado(c, 0, H * 0.55, 0, H, 'rgba(0,0,0,0)', 'rgba(20,6,0,.6)'); c.fillRect(0, H * 0.55, W, H * 0.45);
      for (let k = 0; k < N; k++) {
        const r = azar(k, 1291), w = (6.4 + r * 3.4) * U, h = (13 + azar(k, 1292) * 21) * U, x = (k + 0.5 + (azar(k, 1293) - 0.5) * 0.36) * W / N, y = H - h, f = 0.82 + 0.18 * Math.sin(t * (9 + r * 5) + k * 2.7) * Math.sin(t * 3.1 + k), me = Math.sin(t * (2.2 + r) + k) * 0.7 * U;
        c.save(); c.globalCompositeOperation = 'lighter'; brilla(c, S, '#ff8a2b', x, y - 3 * U, 27 * U, 0.46 * f * Math.min(1.3, z)); c.restore(); c.globalAlpha = 1;
        c.fillStyle = degradado(c, x - w / 2, 0, x + w / 2, 0, '#C9B48E', '#FFF6DF', '#A98F63'); caja(c, x - w / 2, y, w, h + 2 * U, 1 * U); c.fill();
        c.fillStyle = 'rgba(255,190,90,.55)'; c.beginPath(); c.ellipse(x, y + 0.6 * U, w * 0.46, 1.1 * U, 0, 0, TAU); c.fill();
        c.fillStyle = '#FFF6DF'; const g = w * 0.14; c.beginPath(); c.moveTo(x + w * 0.2, y + U); c.lineTo(x + w * 0.2, y + h * (0.24 + r * 0.2)); c.arc(x + w * 0.2 + g / 2, y + h * (0.24 + r * 0.2), g / 2, Math.PI, 0, true); c.lineTo(x + w * 0.2 + g, y + U); c.fill();
        c.strokeStyle = '#3A2410'; c.lineWidth = 0.45 * U; c.beginPath(); c.moveTo(x, y + 0.5 * U); c.lineTo(x, y - 1.6 * U); c.stroke();
        for (const [a, col] of [[1, '#FF9A2B'], [0.66, '#FFD86B'], [0.34, '#FFFDEB']]) { const al = 8.4 * U * f * a, an = 2 * U * a; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 1 * U); c.bezierCurveTo(x - an, y - 2.6 * U, x - an * 0.5 + me * 0.5, y - al * 0.6 - U, x + me, y - al - U); c.bezierCurveTo(x + an * 0.6 + me * 0.5, y - al * 0.6 - U, x + an, y - 2.6 * U, x, y - 1 * U); c.fill(); }
      }
    }
  };

  /* ================= Cambio de pantalla ================= */
  ef.ccorazon = {
    nombre: 'Corazón que abre', clase: 'final',
    dibuja(c, e) {
      const q = LT.pasoCorte(e, 0.34, 0.46, 0.17); if (!q) return;
      const { W, H } = e, R = Math.hypot(W, H) * 0.86 * (1 - suave(q.u));
      c.fillStyle = q.n % 2 ? '#FF2E63' : '#7B1FE0'; c.beginPath(); c.rect(0, 0, W, H);
      const x = W / 2, y = H / 2 + R * 0.12, r = Math.max(0.1, R);
      c.moveTo(x, y + r * 0.95); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.95, y - r * 1.2, x, y - r * 0.42); c.bezierCurveTo(x + r * 0.95, y - r * 1.2, x + r * 1.7, y - r * 0.1, x, y + r * 0.95); c.closePath();
      c.fill('evenodd');
      if (r > U) { c.strokeStyle = '#fff'; c.lineWidth = 0.9 * U; LT.corazon(c, x, y, r); c.stroke(); }
    }
  };

  /* ---------- Grupos ---------- */
  const G = Object.fromEntries(LT.gruposEfecto), mas = (grupo, ...ids) => G[grupo].push(...ids);
  mas('Cambio de pantalla', 'ccorazon');
  G['Con la música'].unshift('parlantes', 'piso', 'focos', 'aros', 'eco', 'golpezoom', 'rebota', 'vumetro');
  mas('Cae y flota', 'emojis', 'reacciones', 'dorada', 'faroles');
  mas('Luces', 'bengalas', 'guirnalda', 'lente', 'caleido');
  mas('Cámara y pantalla', 'partida', 'multiple');
  G.Paisajes.unshift('concierto', 'palmeras', 'carretera', 'velas');
  LT.gruposEfecto.splice(LT.gruposEfecto.findIndex(x => x[0] === 'Con la música') + 1, 0, ['La letra de fondo', ['palabrota', 'listones', 'muro']]);
  LT.ordenEfectos = LT.gruposEfecto.flatMap(x => x[1]);
  void elige;
})();
