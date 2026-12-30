'use strict';
/* Letrero: cambios de pantalla y más efectos.
   Los cambios de pantalla cierran justo antes de una línea y abren al empezarla. No pasan en todas:
   LT.preparar los separa al menos tres segundos y medio para que no cansen ni parpadeen. */
(() => {
  const LT = Letrero;
  const { U, lim, azar, entra, suave, mezcla, caja, pieza, pon, degradado, hoja } = LT;
  const TAU = Math.PI * 2, ef = LT.efectos;
  const FIESTA = ['#FF3B5C', '#FFC93C', '#21D19F', '#3D8BFF', '#B45CFF', '#FF8A3D'];

  /* Cuánto está tapada la pantalla, de 0 a 1: sube en `antes` segundos y baja en `despues`.
     Lo más tapado queda `adelanto` segundos antes de la línea, para que su letra se vea desde que empieza. */
  const paso = (e, antes, despues, adelanto = 0.08) => {
    const q = e.corte;
    if (!q) return null;
    const viene = q.falta < antes + adelanto;
    if (!viene && q.s > despues - adelanto) return null;
    const x = viene ? adelanto - q.falta : q.s + adelanto;
    return { u: x < 0 ? 1 + x / antes : Math.max(0, 1 - x / despues), v: (antes + x) / (antes + despues), cierra: x < 0, n: viene ? q.n + 1 : q.n };
  };
  LT.pasoCorte = paso;
  /* Una copia de lo que ya está pintado, para volver a ponerlo deformado. */
  const copia = cv => { const k = Math.min(1, Math.sqrt(1.3e6 / (cv.width * cv.height))), q = hoja('pantalla', cv.width * k, cv.height * k); q.g.drawImage(cv, 0, 0, q.w, q.h); return q; };

  /* ================= Cambio de pantalla ================= */
  ef.cdifumina = { nombre: 'Difuminado', clase: 'final', dibuja(c, e, z) { const q = paso(e, 0.26, 0.55); if (q) LT.difuminaTodo(c, suave(q.u) * 4.6 * U * e.S * z); } };
  ef.czoom = { nombre: 'Zoom difuminado', clase: 'final', dibuja(c, e, z) { const q = paso(e, 0.22, 0.45); if (q) LT.zoomTodo(c, suave(q.u) * z); } };
  ef.clatigo = { nombre: 'Barrido de cámara', clase: 'final', dibuja(c, e, z) { const q = paso(e, 0.2, 0.36); if (q) LT.difuminaTodo(c, suave(q.u) * 30 * U * e.S * z, 0); } };
  ef.cnegro = { nombre: 'Fundido a negro', clase: 'final', dibuja(c, e) { const q = paso(e, 0.32, 0.46, 0.17); if (!q) return; c.fillStyle = `rgba(0,0,0,${suave(q.u).toFixed(3)})`; c.fillRect(0, 0, e.W, e.H); } };
  ef.cblanco = { nombre: 'Fundido a color', clase: 'final', dibuja(c, e) { const q = paso(e, 0.32, 0.46, 0.17); if (!q) return; c.globalAlpha = suave(q.u); c.fillStyle = FIESTA[q.n % 6]; c.fillRect(0, 0, e.W, e.H); } };
  ef.cfranja = {
    nombre: 'Franja de color', clase: 'final',
    dibuja(c, e) {
      const q = paso(e, 0.32, 0.4, 0.16); if (!q) return;
      const { W, H } = e, d = q.n % 2 ? 1 : -1, s = H * 0.22, ancho = W * 1.25;
      c.save();
      if (d < 0) { c.translate(W, 0); c.scale(-1, 1); }
      [[0, FIESTA[q.n % 6], 1], [0.07, '#fff', 0.2], [0.13, FIESTA[(q.n + 2) % 6], 0.34]].forEach(([atraso, color, grueso]) => {
        const k = suave(lim((q.v - atraso * 0.6) / 0.88)), x = mezcla(-ancho - s, W + s, k) - (grueso < 1 ? W * 0.08 : 0), a = ancho * grueso;
        c.fillStyle = color; c.beginPath(); c.moveTo(x + s, -2); c.lineTo(x + s + a, -2); c.lineTo(x + a - s, H + 2); c.lineTo(x - s, H + 2); c.fill();
      });
      c.restore();
    }
  };
  ef.cpersiana = { nombre: 'Persianas', clase: 'final', dibuja(c, e) { const q = paso(e, 0.3, 0.42, 0.18); if (!q) return; const N = 11, h = e.H / N; c.fillStyle = '#0B0B12'; for (let j = 0; j < N; j++) { const k = suave(lim(q.u * 1.35 - (q.cierra ? j : N - j) / N * 0.35)), a = h * k; if (a > 0.5) c.fillRect(0, j * h + (q.cierra ? 0 : h - a), e.W, a + 0.6); } } };
  ef.ciris = { nombre: 'Círculo que cierra', clase: 'final', dibuja(c, e) { const q = paso(e, 0.32, 0.46, 0.17); if (!q) return; const R = Math.hypot(e.W, e.H) * 0.54 * (1 - suave(q.u)); c.fillStyle = '#000'; c.beginPath(); c.rect(0, 0, e.W, e.H); c.arc(e.W / 2, e.H / 2, Math.max(0.1, R), 0, TAU, true); c.fill(); if (R > U) { c.strokeStyle = FIESTA[q.n % 6]; c.lineWidth = 1.2 * U; c.beginPath(); c.arc(e.W / 2, e.H / 2, R, 0, TAU); c.stroke(); } } };
  ef.ctinta = {
    nombre: 'Mancha de color', clase: 'final',
    dibuja(c, e) {
      const q = paso(e, 0.36, 0.42, 0.22); if (!q) return;
      const { W, H } = e, k = suave(q.u), R = Math.max(W, H) * 0.27;
      c.fillStyle = FIESTA[(q.n * 5 + 3) % 6];
      c.beginPath();
      for (let j = 0; j < 22; j++) { const x = (((j * 0.7548776 + 0.13 * q.n) % 1) * 1.1 - 0.05) * W, y = (((j * 0.5698403 + 0.29 * q.n) % 1) * 1.1 - 0.05) * H, r = R * lim(k * 1.4 - azar(j, q.n, 801) * 0.4) * (0.72 + azar(j, q.n, 802) * 0.45); if (r > 0.5) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }
      c.fill();
      if (k > 0.86) { c.globalAlpha = (k - 0.86) / 0.14; c.fillRect(0, 0, W, H); }
    }
  };
  ef.cojos = {
    nombre: 'Abrir los ojos', clase: 'final',
    dibuja(c, e, z) {
      const q = paso(e, 0.3, 0.62, 0.18); if (!q) return;
      const { W, H } = e, k = suave(q.u), y = H * 0.5 * k, panza = H * 0.34 * (1 - k * k);
      LT.difuminaTodo(c, k * 3 * U * e.S * z);
      c.fillStyle = '#05050A';
      for (const d of [0, 1]) { c.save(); if (d) { c.translate(0, H); c.scale(1, -1); } c.beginPath(); c.moveTo(-U, -U); c.lineTo(W + U, -U); c.lineTo(W + U, y + panza * 0.35 * k); c.quadraticCurveTo(W / 2, y - panza, -U, y + panza * 0.35 * k); c.closePath(); c.fill(); c.restore(); }
    }
  };
  ef.ccuadros = {
    nombre: 'Tablero', clase: 'final',
    dibuja(c, e) {
      const q = paso(e, 0.36, 0.44, 0.2); if (!q) return;
      const { W, H } = e, cols = W > H ? 12 : 7, a = W / cols, fils = Math.ceil(H / a);
      for (const tono of [0, 1]) { c.fillStyle = tono ? '#14141C' : FIESTA[(q.n + 1) % 6]; c.beginPath(); for (let y = 0; y < fils; y++) for (let x = 0; x < cols; x++) { if ((x + y) % 2 !== tono) continue; const d = (x / cols + y / fils) / 2, k = suave(lim(q.u * 1.6 - (q.cierra ? d : 1 - d) * 0.6)), l = (a + 1) * k; if (l > 0.5) c.rect((x + 0.5) * a - l / 2, (y + 0.5) * a - l / 2, l, l); } c.fill(); }
    }
  };
  ef.ctelon = {
    nombre: 'Telón', clase: 'final',
    dibuja(c, e) {
      const q = paso(e, 0.45, 0.52, 0.2); if (!q) return;
      const { W, H } = e, k = suave(q.u), N = 7, an = W / 2 * k + 2 * U;
      for (const d of [0, 1]) {
        c.save(); if (d) { c.translate(W, 0); c.scale(-1, 1); }
        for (let j = 0; j < N; j++) { const a = an / N; c.fillStyle = degradado(c, j * a, 0, (j + 1) * a, 0, [0, '#5A0713'], [0.45, '#D21F38'], [1, '#4A0510']); c.fillRect(j * a - 0.5, 0, a + 1, H); }
        c.fillStyle = '#F2C14E'; c.fillRect(0, H - 3.4 * U, an, 1.1 * U);
        c.restore();
      }
    }
  };
  ef.cluz = {
    nombre: 'Luz que pasa', clase: 'final',
    dibuja(c, e, z) {
      const q = paso(e, 0.25, 0.75); if (!q) return;
      const { W, H } = e, x = mezcla(-W * 0.8, W * 1.8, suave(q.v)), g = c.createLinearGradient(x - W * 0.42, 0, x + W * 0.42, H * 0.3), a = Math.min(0.85, 0.6 * z);
      g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(0.42, `rgba(255,214,140,${(a * 0.55).toFixed(3)})`); g.addColorStop(0.5, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(0.58, `rgba(255,170,200,${(a * 0.55).toFixed(3)})`); g.addColorStop(1, 'rgba(255,160,190,0)');
      c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
  };
  ef.cgiro = { nombre: 'Giro de cámara', clase: 'camara', mueve(e, z) { const q = paso(e, 0.22, 0.5); if (!q) return { x: 0, y: 0, g: 0, z: 1 }; const k = entra(q.u) * z; return { x: 0, y: 0, g: (q.n % 2 ? 1 : -1) * (q.cierra ? 1 : -1) * k * 0.7, z: 1 + k * 0.7 }; } };

  /* ================= Más cosas que caen y flotan ================= */
  /* Algo que baja o sube sin parar. */
  const corre = (e, k, semilla, rapido, margen, sube, vaiven = 5) => {
    const p = azar(k, semilla), alto = e.H + 2 * margen, d = (azar(k, semilla, 1) * alto + e.t * rapido * (0.7 + p * 0.7) * 1920) % alto;
    return { p, y: sube ? e.H + margen - d : d - margen, x: azar(k, semilla, 2) * e.W + Math.sin(e.t * (0.6 + p) + k * 1.7) * vaiven * U };
  };
  ef.serpentina = {
    nombre: 'Serpentinas', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(15 * z);
      c.lineCap = 'round';
      for (let k = 0; k < N; k++) {
        const q = corre(e, k, 811, 0.1, 30 * U, false, 7), n = 26, largo = (18 + q.p * 14) * U, vueltas = 4 + q.p * 3;
        c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(e.t * 0.8 + k) * 0.35 + (azar(k, 812) - 0.5) * 1.2);
        for (const [ancho, color] of [[1.5, 'rgba(0,0,0,.22)'], [1.25, FIESTA[k % 6]], [0.35, 'rgba(255,255,255,.45)']]) {
          c.strokeStyle = color; c.lineWidth = ancho * U; c.beginPath();
          for (let j = 0; j <= n; j++) { const u = j / n, a = u * vueltas * TAU + e.t * 2.6 + k, x = Math.sin(a) * (1.2 + u * 1.6) * U + (ancho === 1.5 ? 0.4 * U : 0), y = (u - 0.5) * largo + Math.cos(a) * 1.5 * U + (ancho === 1.5 ? 0.5 * U : 0); j ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        c.restore();
      }
    }
  };
  ef.plumas = {
    nombre: 'Plumas', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(13 * z), p = pieza('pluma', e.S, 7 * U, 22 * U, (g, w, h) => {
        g.fillStyle = degradado(g, 0, 0, w, h, '#FFFFFF', '#E6E9F5'); g.beginPath(); g.moveTo(w / 2, 0); g.bezierCurveTo(w * 1.15, h * 0.12, w * 1.05, h * 0.62, w * 0.55, h * 0.84); g.lineTo(w * 0.45, h * 0.84); g.bezierCurveTo(-w * 0.05, h * 0.62, -w * 0.15, h * 0.12, w / 2, 0); g.fill();
        g.strokeStyle = 'rgba(120,130,170,.42)'; g.lineWidth = 0.14 * U; g.beginPath(); for (let k = 0; k < 13; k++) { const y = h * (0.1 + k * 0.055); g.moveTo(w / 2, y + h * 0.05); g.lineTo(w * 0.06, y - h * 0.005); g.moveTo(w / 2, y + h * 0.05); g.lineTo(w * 0.94, y - h * 0.005); } g.stroke();
        g.strokeStyle = 'rgba(110,115,150,.8)'; g.lineWidth = 0.32 * U; g.beginPath(); g.moveTo(w / 2, h * 0.03); g.quadraticCurveTo(w * 0.46, h * 0.6, w * 0.52, h); g.stroke();
      }, U);
      for (let k = 0; k < N; k++) { const q = corre(e, k, 821, 0.038, 16 * U, false, 16), a = Math.sin(e.t * (0.6 + q.p) + k * 1.7); pon(c, p, q.x, q.y, a * 0.9 + Math.PI / 2 * (k % 2 ? 1 : -1) * 0.7, 0.55 + q.p * 0.6, 0.95); }
    }
  };
  ef.monedas = {
    nombre: 'Monedas', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(24 * z), p = pieza('moneda', e.S, 9 * U, 9 * U, (g, w) => { const r = w / 2; g.fillStyle = degradado(g, 0, 0, w, w, '#FFE98A', '#E09A12'); g.beginPath(); g.arc(r, r, r * 0.98, 0, TAU); g.fill(); g.strokeStyle = '#B87309'; g.lineWidth = 0.4 * U; g.beginPath(); g.arc(r, r, r * 0.76, 0, TAU); g.stroke(); g.fillStyle = '#B87309'; LT.nota(g, r, r, r * 0.46); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.45 * U; g.beginPath(); g.arc(r, r, r * 0.88, Math.PI * 1.05, Math.PI * 1.45); g.stroke(); });
      for (let k = 0; k < N; k++) { const q = corre(e, k, 831, 0.24, 9 * U, false, 2), s = 0.55 + q.p * 0.6; c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(k) * 0.4); c.scale(s * Math.max(0.08, Math.abs(Math.cos(e.t * (3 + q.p * 3) + k))), s); pon(c, p, 0, 0); c.restore(); }
    }
  };
  ef.estrellitas = {
    nombre: 'Estrellitas', clase: 'encima',
    dibuja(c, e, z) {
      const N = Math.round(30 * z), tonos = ['#FFE66D', '#FF9CEE', '#9CF6FF', '#FFFFFF', '#C5A3FF'];
      for (let k = 0; k < N; k++) { const q = corre(e, k, 841, 0.055, 6 * U, true, 5), r = (1 + q.p * 2.6) * U * (0.75 + 0.25 * Math.sin(e.t * (3 + q.p * 3) + k * 2)); c.globalAlpha = 0.92; c.fillStyle = tonos[k % 5]; c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 0.25 * U; c.lineJoin = 'round'; LT.estrella(c, q.x, q.y, r, 5, 0.52, e.t * (0.5 + q.p) * (k % 2 ? 1 : -1) + k); c.stroke(); c.fill(); }
    }
  };
  ef.chispas = {
    nombre: 'Chispas', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(90 * z);
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const lado of [0, 1]) for (let k = 0; k < N; k++) {
        const vida = 0.7 + azar(k, lado, 851) * 0.7, f = t / vida + azar(k, lado, 852), n = Math.floor(f), s = (f - n) * vida, v = (0.55 + azar(k, n, 853) * 0.75) * Math.min(1150, H * 0.62), a = (azar(k, n, 854) - 0.5) * 0.62, x0 = lado ? W * 0.88 : W * 0.12, px = q => x0 + Math.sin(a) * v * q, py = q => H - Math.cos(a) * v * q + 620 * q * q, q2 = Math.max(0, s - 0.035);
        c.strokeStyle = k % 4 ? '#FFC24A' : '#FFF6D8'; c.globalAlpha = lim((vida - s) / 0.4); c.lineWidth = (0.2 + azar(k, n, 855) * 0.35) * U;
        c.beginPath(); c.moveTo(px(q2), py(q2)); c.lineTo(px(s), py(s)); c.stroke();
      }
      c.globalAlpha = 0.5; for (const x of [W * 0.12, W * 0.88]) { const g = c.createRadialGradient(x, H, 0, x, H, 26 * U); g.addColorStop(0, 'rgba(255,190,80,.9)'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.fillRect(x - 26 * U, H - 26 * U, 52 * U, 26 * U); }
      c.restore();
    }
  };
  ef.formas = {
    nombre: 'Formas de colores', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(22 * z);
      c.lineCap = c.lineJoin = 'round';
      for (let k = 0; k < N; k++) {
        const x = (((k + 0.5) * 0.7548776) % 1) * W + Math.sin(t * 0.5 + k) * 3 * U, y = (((k + 0.5) * 0.5698403) % 1) * H + Math.cos(t * 0.4 + k * 2) * 3 * U, r = (2.6 + azar(k, 861) * 4) * U, d = k % 6;
        c.save(); c.translate(x, y); c.rotate(t * (0.2 + azar(k, 862) * 0.5) * (k % 2 ? 1 : -1) + k);
        c.fillStyle = c.strokeStyle = FIESTA[(k * 5) % 6]; c.lineWidth = 0.95 * U; c.globalAlpha = 0.9; c.beginPath();
        if (d === 0) { c.arc(0, 0, r, 0, TAU); c.stroke(); } else if (d === 1) { for (let j = 0; j < 3; j++) c.lineTo(Math.cos(j / 3 * TAU) * r, Math.sin(j / 3 * TAU) * r); c.closePath(); c.fill(); } else if (d === 2) { for (let j = 0; j <= 20; j++) c.lineTo((j / 10 - 1) * r * 1.5, Math.sin(j * 0.95) * r * 0.38); c.stroke(); } else if (d === 3) { c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); } else if (d === 4) { caja(c, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.3); c.stroke(); } else { c.arc(0, 0, r, 0, Math.PI); c.closePath(); c.fill(); }
        c.restore();
      }
    }
  };
  ef.banderines = {
    nombre: 'Banderines', clase: 'encima',
    dibuja(c, e, z) {
      const { W, t } = e;
      for (const [y0, cuelga, n, fase] of [[2 * U, 10 * U, Math.round(W / (9 * U)), 0], [1 * U, 20 * U, Math.round(W / (10.5 * U)), 1.4]]) {
        const y = u => y0 + Math.sin(u * Math.PI) * cuelga * (1 + 0.05 * Math.sin(t * 1.2 + fase));
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.28 * U; c.beginPath(); for (let j = 0; j <= 40; j++) c.lineTo(j / 40 * W, y(j / 40)); c.stroke();
        for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, a = W / n * 0.84, h = a * 1.12 * Math.min(1.15, 0.7 + z * 0.3), g = Math.sin(t * 2.2 + k * 0.7 + fase) * 0.13 + Math.cos(u * Math.PI) * cuelga * Math.PI / W; c.save(); c.translate(u * W, y(u)); c.rotate(g); c.fillStyle = FIESTA[(k + (fase ? 3 : 0)) % 6]; c.beginPath(); c.moveTo(-a / 2, 0); c.lineTo(a / 2, 0); c.lineTo(0, h); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; if (k % 2) LT.estrella(c, 0, h * 0.34, a * 0.15); else { c.beginPath(); c.arc(0, h * 0.34, a * 0.12, 0, TAU); } c.fill(); c.restore(); }
      }
    }
  };

  /* ================= Más luces ================= */
  ef.tunel = {
    nombre: 'Túnel de luz', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = 13, R = Math.hypot(W, H) * 0.62;
      c.save(); c.translate(W / 2, H / 2); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < N; k++) { const f = k + t * 0.9, u = (f % N) / N, r = R * u * u; c.save(); c.rotate(u * 1.1 + t * 0.12); c.strokeStyle = FIESTA[(k + Math.floor(f / N)) % 6]; c.globalAlpha = Math.sin(u * Math.PI) * 0.85 * Math.min(1.2, z); c.lineWidth = (0.3 + u * 1.7) * U; caja(c, -r, -r, 2 * r, 2 * r, r * 0.28); c.stroke(); c.restore(); }
      c.restore();
    }
  };
  ef.rayosol = { nombre: 'Rayos que giran', clase: 'detras', dibuja(c, e, z) { const { W, H, t } = e, N = 14, R = Math.hypot(W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(t * 0.16); const g = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.62); g.addColorStop(0, `rgba(255,255,255,${(0.42 * Math.min(1.4, z)).toFixed(3)})`); g.addColorStop(1, `rgba(255,255,255,${(0.1 * z).toFixed(3)})`); c.fillStyle = g; c.beginPath(); for (let k = 0; k < N; k++) { const a = k / N * TAU, b = a + TAU / N / 2; c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(b) * R, Math.sin(b) * R); } c.fill(); c.restore(); } };
  ef.malla = {
    nombre: 'Malla futurista', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, y0 = H * 0.58, g = degradado(c, 0, y0, 0, H, 'rgba(255,60,220,0)', 'rgba(255,60,220,.95)');
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = g; c.lineWidth = 0.42 * U * Math.min(1.4, z);
      c.beginPath();
      for (let k = -16; k <= 16; k++) { c.moveTo(W / 2 + k * W * 0.022, y0); c.lineTo(W / 2 + k * W * 0.2, H); }
      for (let k = 0; k < 16; k++) { const u = ((k + t * 1.6) % 16) / 16, y = y0 + (H - y0) * u ** 2.4; c.moveTo(0, y); c.lineTo(W, y); }
      c.stroke();
      c.translate(W / 2, y0); c.scale(1, 0.17); const h = c.createRadialGradient(0, 0, 0, 0, 0, W * 0.62); h.addColorStop(0, 'rgba(90,220,255,.6)'); h.addColorStop(1, 'rgba(90,220,255,0)'); c.fillStyle = h; c.beginPath(); c.arc(0, 0, W * 0.62, 0, TAU); c.fill();
      c.restore();
    }
  };
  ef.marconeon = {
    nombre: 'Marco de neón', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, m = 2.6 * U, w = W - 2 * m, h = H - 2 * m, total = 2 * (w + h), g = e.golpes[0], b = 0.75 + 0.25 * Math.sin(t * 2.4) + (e.compas ? Math.exp(-e.compas.s * 5) * 0.55 * e.compas.f : g ? Math.exp(-g.s * 4) * 0.4 : 0);
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
      const d = c.createLinearGradient(0, 0, W, H), f = (t * 0.11) % 1; for (let k = 0; k <= 6; k++) d.addColorStop(k / 6, `hsl(${Math.round(((k / 6 + f) % 1) * 360)},100%,60%)`);
      c.strokeStyle = d;
      for (const [an, a] of [[3.4, 0.16], [1.8, 0.3], [0.7, 0.95]]) { c.lineWidth = an * U * Math.min(1.35, z); c.globalAlpha = Math.min(1, a * b); caja(c, m, m, w, h, 4 * U); c.stroke(); }
      // dos chispas que recorren el marco
      c.strokeStyle = '#fff'; c.globalAlpha = 1; c.lineWidth = 0.55 * U; c.setLineDash([11 * U, total / 2 - 11 * U]); c.lineDashOffset = -t * 62 * U; caja(c, m, m, w, h, 4 * U); c.stroke(); c.setLineDash([]);
      c.restore();
    }
  };
  ef.ensueno = { nombre: 'Brillo de ensueño', clase: 'final', dibuja(c, e, z, cv) { const b = LT.borroso(cv, cv.width, cv.height, 2.6 * U * e.S); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(0.85, 0.5 * z); c.imageSmoothingQuality = 'high'; c.drawImage(b.cv, 0, 0, b.w, b.h, 0, 0, e.W, e.H); c.restore(); } };

  /* ================= Más pantalla ================= */
  ef.agua = { nombre: 'Bajo el agua', clase: 'final', dibuja(c, e, z, cv) { const { W, H, t } = e, q = copia(cv), N = Math.min(190, Math.ceil(q.h / 7)), a = q.h / N, h = H / N; for (let j = 0; j < N; j++) { const y = j / N, d = (Math.sin(y * 15 + t * 2.1) * 0.62 + Math.sin(y * 37 - t * 3.3) * 0.26) * U * z; c.drawImage(q.cv, 0, j * a, q.w, a, d - 0.9 * U * z, j * h, W + 1.8 * U * z, h + 0.7); } c.fillStyle = 'rgba(0,120,190,.13)'; c.fillRect(0, 0, W, H); } };
  ef.tono = { nombre: 'Colores que cambian', clase: 'final', dibuja(c, e, z) { c.globalCompositeOperation = 'hue'; c.globalAlpha = Math.min(1, 0.8 * z); c.fillStyle = `hsl(${Math.round(e.t * 38 % 360)},90%,52%)`; c.fillRect(0, 0, e.W, e.H); } };
  ef.vineta = { nombre: 'Bordes oscuros', clase: 'final', dibuja(c, e, z) { const { W, H } = e; c.translate(W / 2, H / 2); c.scale(W / 2, H / 2); const g = c.createRadialGradient(0, 0, 0.55, 0, 0, 1.42); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(0,0,0,${(0.42 * Math.min(1.4, z)).toFixed(3)})`); g.addColorStop(1, `rgba(0,0,0,${Math.min(0.97, 0.86 * z).toFixed(3)})`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); } };
  ef.grano = {
    nombre: 'Grano de película', clase: 'final',
    dibuja(c, e, z) {
      if (!ef.grano.papel) { const N = 180, r = LT.lienzo(N, N), q = r.getContext('2d'), d = q.createImageData(N, N); for (let k = 0; k < N * N; k++) { const v = azar(k, 871); d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = v > 0.5 ? 255 : 0; d.data[k * 4 + 3] = Math.abs(v - 0.5) * 190; } q.putImageData(d, 0, 0); ef.grano.papel = r; }
      const k = Math.floor(e.t * 16), l = 34 * U, dx = azar(k, 872) * l, dy = azar(k, 873) * l;
      c.globalAlpha = Math.min(0.6, 0.34 * z);
      for (let y = -dy; y < e.H; y += l) for (let x = -dx; x < e.W; x += l) c.drawImage(ef.grano.papel, x, y, l + 1, l + 1);
      c.globalAlpha = 1;
    }
  };

  /* ---------- Grupos y orden ---------- */
  const G = Object.fromEntries(LT.gruposEfecto), mas = (grupo, ...ids) => G[grupo].push(...ids);
  mas('Cae y flota', 'serpentina', 'plumas', 'monedas', 'estrellitas', 'chispas', 'formas', 'banderines');
  mas('Luces', 'tunel', 'rayosol', 'malla', 'marconeon', 'ensueno');
  mas('Cámara y pantalla', 'agua', 'tono', 'vineta', 'grano');
  LT.gruposEfecto.unshift(['Cambio de pantalla', ['cdifumina', 'czoom', 'clatigo', 'cnegro', 'cblanco', 'cfranja', 'cpersiana', 'ciris', 'ctinta', 'cojos', 'ccuadros', 'ctelon', 'cluz', 'cgiro']]);
  LT.ordenEfectos = LT.gruposEfecto.flatMap(x => x[1]);
})();
