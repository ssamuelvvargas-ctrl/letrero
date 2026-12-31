'use strict';
/* Letrero: más estilos. Papel y objetos, calle y luces.
   Cada uno es una tarjeta (`objetos`) y trae su propio fondo para cuando sale solo. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, rebote, suave, azar, elige, caja, estrella, degradado, pieza, pon, tipo, sombra, sinSombra } = LT;
  const { simple, varia } = LT.piezas, { objetos, estilos } = LT, TAU = Math.PI * 2;

  /* ---------- Ayudas ---------- */
  const de = (lista, l) => lista[((l.n % lista.length) + lista.length) % lista.length];
  /* Acomoda un texto en una caja medida en unidades. */
  const mide = (c, e, texto, f, ancho, alto, max, alt = 1.16, mas) => LT.cuadrar(c, texto, { ...f, ancho: ancho * U, alto: alto * U, max: max * U * e.k, min: 2.4 * U, alt, ...mas });
  const renglones = (g, q, f, x, y, alt, que = 'fillText') => { g.font = tipo(q.tam, f.fam, f.peso); g.textBaseline = 'middle'; q.filas.forEach((r, k) => g[que](r, x, y + q.tam * (q.alt || alt) * (k + 0.5))); };
  /* Muestra un texto ya dibujado renglón por renglón, como si se fuera escribiendo. */
  const revela = (c, p, N, x, y, w, alto, k) => {
    if (k >= 1) return pon(c, p, 0, 0);
    if (k <= 0) return;
    c.save();
    c.beginPath();
    for (let j = 0; j < N; j++) { const a = lim(k * N - j); if (a > 0) c.rect(-p.w / 2 + x, -p.h / 2 + y + (j - 0.14) * alto, w * a, alto * 1.28); }
    c.clip();
    pon(c, p, 0, 0);
    c.restore();
  };
  /* Un pedazo de la imagen o del video de fondo, distinto en cada línea. */
  const recuadro = (c, im, x, y, w, h, l, cerca = 0.8) => {
    const a = im.videoWidth || im.width, b = im.videoHeight || im.height, r = Math.max(w / a, h / b) * (1 + azar(l.n + 2, 71) * cerca), sw = w / r, sh = h / r;
    c.drawImage(im, (a - sw) * azar(l.n + 2, 72), (b - sh) * (0.1 + azar(l.n + 2, 73) * 0.5), sw, sh, x, y, w, h);
  };
  const cinta = (g, x, y, w, giro, color = 'rgba(255,246,196,.72)') => { g.save(); g.translate(x, y); g.rotate(giro); g.fillStyle = color; g.fillRect(-w / 2, -1.7 * U, w, 3.4 * U); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-w / 2, -1.7 * U, w, 0.8 * U); g.restore(); };
  const fresco = (c, v, o, giro = 0, desde = 0.72) => pon(c, v.p, 0, 0, giro, mezcla(desde, 1, rebote(o.s / 0.32)), lim(o.s / 0.1));

  /* ---------- Fondos ---------- */
  const liso = (g, W, H, a, b) => { g.fillStyle = degradado(g, 0, 0, W * 0.35, H, a, b); g.fillRect(0, 0, W, H); };
  const manchas = (g, W, H, base, colores) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    const R = Math.max(W, H);
    colores.forEach((x, k) => { const cx = W * azar(k, 5, 1), cy = H * azar(k, 5, 2), m = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55); m.addColorStop(0, x); m.addColorStop(0.5, x + '80'); m.addColorStop(1, x + '00'); g.fillStyle = m; g.fillRect(0, 0, W, H); });
  };
  const madera = (g, W, H, [clara, oscura, raya]) => {
    const n = Math.ceil(H / (24 * U));
    for (let k = 0; k <= n; k++) {
      const y = k * 24 * U;
      g.fillStyle = LT.azar(k, 6) > 0.5 ? clara : oscura;
      g.fillRect(0, y, W, 24 * U);
      g.strokeStyle = raya;
      for (let j = 0; j < 15; j++) { const yy = y + azar(k, j, 7) * 24 * U, d = (azar(k, j, 8) - 0.5) * 3 * U; g.globalAlpha = 0.1 + azar(k, j, 9) * 0.22; g.lineWidth = (0.1 + azar(k, j, 10) * 0.32) * U; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(W * 0.3, yy + d, W * 0.6, yy - d, W, yy + d * 0.4); g.stroke(); }
      g.globalAlpha = 0.5;
      g.fillStyle = raya;
      g.fillRect(0, y, W, 0.35 * U);
      g.globalAlpha = 1;
    }
  };
  const ladrillo = (g, W, H, [base, tonos, junta]) => {
    g.fillStyle = junta;
    g.fillRect(0, 0, W, H);
    const a = 21 * U, b = 8.4 * U;
    for (let f = 0; f * b < H; f++) for (let k = -1; k * a < W; k++) {
      g.fillStyle = base; const x = k * a + (f % 2 ? a / 2 : 0), y = f * b;
      g.fillRect(x + 0.35 * U, y + 0.35 * U, a - 0.7 * U, b - 0.7 * U);
      g.fillStyle = tonos[Math.floor(azar(f, k, 11) * tonos.length)];
      g.globalAlpha = 0.2 + azar(f, k, 12) * 0.45;
      g.fillRect(x + 0.35 * U, y + 0.35 * U, a - 0.7 * U, b - 0.7 * U);
      g.globalAlpha = 1;
    }
    LT.grano(g, 0, 0, W, H, 900, ['rgba(0,0,0,.16)', 'rgba(255,255,255,.08)'], 0.5 * U, 13);
  };
  const rayosSol = (g, W, H, a, b, cy = 0.5, n = 22) => {
    g.fillStyle = a;
    g.fillRect(0, 0, W, H);
    g.fillStyle = b;
    const R = Math.hypot(W, H);
    g.beginPath();
    for (let k = 0; k < n; k++) { const x = k / n * TAU, y = x + TAU / n / 2; g.moveTo(W / 2, H * cy); g.lineTo(W / 2 + Math.cos(x) * R, H * cy + Math.sin(x) * R); g.lineTo(W / 2 + Math.cos(y) * R, H * cy + Math.sin(y) * R); }
    g.fill();
  };
  const trama = (g, x, y, w, h, color, paso = 2 * U, hacia = 1) => {
    g.fillStyle = color;
    g.beginPath();
    for (let f = 0; f * paso < h; f++) for (let k = 0; k * paso < w; k++) { const r = paso * 0.46 * (hacia > 0 ? f * paso / h : 1 - f * paso / h), px = x + (k + (f % 2) * 0.5) * paso, py = y + f * paso; if (r > 0.1) { g.moveTo(px + r, py); g.arc(px, py, r, 0, TAU); } }
    g.fill();
  };
  const luces = (g, W, H, base, colores, n = 34) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) { const r = (3 + azar(k, 14) * 11) * U, x = azar(k, 15) * W, y = azar(k, 16) * H, m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, colores[k % colores.length]); m.addColorStop(0.82, colores[k % colores.length]); m.addColorStop(1, colores[k % colores.length] + '00'); g.globalAlpha = 0.05 + azar(k, 17) * 0.13; g.fillStyle = m; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.restore();
  };
  const carton = (g, W, H, base) => { g.fillStyle = base; g.fillRect(0, 0, W, H); LT.grano(g, 0, 0, W, H, 3600, ['rgba(80,50,20,.13)', 'rgba(255,255,255,.12)', 'rgba(60,35,10,.1)'], 0.45 * U, 19); };
  Object.assign(LT.piezas, { de, mide, renglones, revela, recuadro, fresco, liso, manchas, madera, ladrillo, rayosSol, trama, luces, carton });

  /* ================= Cuaderno ================= */
  const hacerCuaderno = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 11, [['cuaderno', 400], ['apuntes', 400], ['gochi', 400], ['lapiz', 400]]), q = mide(c, e, l.texto, f, 50, 34, 6.6, 1.3), paso = q.tam * q.alt;
    const w = Math.max(48 * U, q.ancho + 17 * U), h = 9.5 * U + q.alto + paso * 0.9, clave = `${P.nombre}|${l.n}|${l.texto}|${e.marca}`;
    const p = pieza('cuaderno|' + clave, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.34)', 2.6 * U, 0, 1.2 * U);
      g.fillStyle = P.papel;
      caja(g, 0, 0, w, h, 0.8 * U); g.fill();
      sinSombra(g);
      g.fillStyle = P.raya;
      for (let y = 9.5 * U + paso * 0.98; y < h - U; y += paso) g.fillRect(0, y, w, 0.2 * U);
      g.fillStyle = P.margen;
      g.fillRect(8.6 * U, 0, 0.24 * U, h);
      // argollas
      const n = Math.floor((w - 4 * U) / (4.4 * U)), x0 = (w - (n - 1) * 4.4 * U) / 2;
      for (let k = 0; k < n; k++) {
        const x = x0 + k * 4.4 * U;
        g.fillStyle = 'rgba(0,0,0,.72)';
        g.beginPath(); g.arc(x, 3.1 * U, 0.78 * U, 0, TAU); g.fill();
        g.strokeStyle = '#D9DCE3'; g.lineWidth = 0.62 * U; g.lineCap = 'round';
        g.beginPath(); g.arc(x - 0.5 * U, 1 * U, 2.1 * U, -Math.PI * 1.05, Math.PI * 0.42); g.stroke();
      }
    }, 5 * U);
    const t = pieza('cuaderno-t|' + clave, e.S, w, h, g => { g.fillStyle = P.tinta; renglones(g, q, f, 11.4 * U, 9.5 * U, 1.3); }, 3 * U);
    return { p, t, w, h, q, paso };
  };
  objetos.cuaderno = {
    mide: hacerCuaderno,
    pinta(c, e, l, o) { const v = hacerCuaderno(c, e, l); pon(c, v.p, 0, 0, 0, mezcla(0.9, 1, sale(o.s / 0.16)), lim(o.s / 0.08)); revela(c, v.t, v.q.filas.length, 9.6 * U, 9.5 * U, v.w - 8 * U, v.paso, (o.s - 0.05) / (o.voz * 0.75)); }
  };
  estilos.cuaderno = {
    nombre: 'Cuaderno', suelto: true, fuentes: ['cuaderno', 'apuntes', 'lapiz'],
    paletas: [
      { nombre: 'Blanco', papel: '#FDFDF8', raya: '#A9C8EE', margen: '#F0707B', tinta: '#1C3FA8', mesa: ['#C68B59', '#B97D4B', '#6E4423'] }, { nombre: 'Amarillo', papel: '#FFF2A6', raya: '#9CC0D9', margen: '#E4625E', tinta: '#26262B', mesa: ['#5F6B74', '#566169', '#2C343A'] },
      { nombre: 'Rosado', papel: '#FFE3EE', raya: '#F2A9C6', margen: '#B65BD6', tinta: '#8B1E6B', mesa: ['#F4C6D8', '#EDB6CB', '#C97F9E'] }, { nombre: 'Negro', papel: '#23242B', raya: '#454854', margen: '#F0707B', tinta: '#F6F3E4', mesa: ['#3A2A20', '#33241B', '#160E09'] }
    ],
    fondo: (g, P, W, H) => madera(g, W, H, P.mesa)
  };
  LT.gira.cuaderno = 0.12;

  /* ================= Foto instantánea ================= */
  const ICONO = [(g, x, y, r) => { LT.corazon(g, x, y, r); g.fill(); }, (g, x, y, r) => LT.nota(g, x, y, r), (g, x, y, r) => { estrella(g, x, y, r); g.fill(); }, (g, x, y, r) => { g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill(); }];
  const hacerInstante = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 23, [['caveat', 700], ['marcador', 400], ['apuntes', 400]]), w = 52 * U, fh = (l.texto.length > 26 ? 24 : 37) * U, q = mide(c, e, l.texto, f, 46, 27, 6.6, 1.06), h = fh + 4 * U + Math.max(13 * U, q.alto + 4 * U);
    const p = pieza(`instante|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 3 * U, 0, 1.3 * U);
      g.fillStyle = P.marco;
      caja(g, 0, 0, w, h, 0.7 * U); g.fill();
      sinSombra(g);
      g.fillStyle = degradado(g, 3 * U, 3 * U, w - 3 * U, fh + 3 * U, ...de(P.cielos, l));
      g.fillRect(3 * U, 3 * U, w - 6 * U, fh);
      g.fillStyle = 'rgba(255,255,255,.88)';
      de(ICONO, l)(g, w / 2, 3 * U + fh / 2, fh * 0.232);
      g.fillStyle = P.tinta;
      g.textAlign = 'center';
      renglones(g, q, f, w / 2, fh + 3.6 * U + (h - fh - 4.4 * U - q.alto) / 2, 1.06);
    }, 5 * U);
    return { p, w, h, fh, tam: q.tam };
  };
  objetos.instante = {
    simple: true, mide: hacerInstante,
    pinta(c, e, l, o) {
      const v = hacerInstante(c, e, l), k = sale(o.s / 0.28), x = -v.w / 2 + 3 * U, y = -v.h / 2 + 3 * U, a = v.w - 6 * U, b = v.fh;
      c.rotate((1 - k) * -0.3);
      c.scale(mezcla(1.5, 1, k), mezcla(1.5, 1, k));
      c.globalAlpha *= lim(o.s / 0.09);
      pon(c, v.p, 0, 0);
      if (e.imagen) recuadro(c, e.imagen, x, y, a, b, l, e.album ? 0.05 : 0.8);
      // la foto se va revelando
      const m = 1 - suave((o.s - 0.15) / 1.3);
      if (m > 0.01) { c.globalAlpha *= m; c.fillStyle = '#2A211C'; c.fillRect(x, y, a, b); }
    }
  };
  estilos.instante = {
    nombre: 'Foto instantánea', suelto: true, fuentes: ['marcador', 'apuntes'],
    paletas: [
      { nombre: 'Blanca', marco: '#FBFAF5', tinta: '#23222A', cielos: [['#FF9A5A', '#D6336C'], ['#4FC3F7', '#3F51B5'], ['#FFD25E', '#FF6F61'], ['#7BE0AD', '#1B998B']], mesa: ['#B98A5E', '#AD7D51', '#6A4323'] },
      { nombre: 'Negra', marco: '#1C1C20', tinta: '#fff', cielos: [['#8A2BE2', '#FF2E88'], ['#00C6FF', '#0047FF'], ['#FFB347', '#E0245E']], mesa: ['#D9CDBB', '#CFC1AC', '#9C8A70'] },
      { nombre: 'Rosada', marco: '#FFD3E2', tinta: '#7A1244', cielos: [['#FFF1A8', '#FF7EB6'], ['#C5A3FF', '#FF7EB6'], ['#A8E6FF', '#7AA2FF']], mesa: ['#F7F0E8', '#EFE5DA', '#C9B8A6'] },
      { nombre: 'Celeste', marco: '#CBEAF7', tinta: '#0D3B66', cielos: [['#FFE29A', '#FF8C61'], ['#6FE3E1', '#2A6FDB'], ['#FFC3A0', '#FF5F9E']], mesa: ['#8D6E57', '#81634D', '#4B3727'] }
    ],
    fondo: (g, P, W, H) => madera(g, W, H, P.mesa)
  };
  LT.gira.instante = 0.2;

  /* ================= Casete ================= */
  const hacerCasete = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 31, [['marcador', 400], ['apuntes', 400], ['gochi', 400]]), w = 68 * U, h = 43 * U, q = mide(c, e, l.texto, f, 55, 13, 6.4, 1.06);
    const p = pieza(`casete|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 3 * U, 0, 1.4 * U);
      g.fillStyle = P.cuerpo;
      caja(g, 0, 0, w, h, 2.4 * U); g.fill();
      sinSombra(g);
      g.strokeStyle = 'rgba(255,255,255,.24)';
      g.lineWidth = 0.3 * U;
      caja(g, 0.7 * U, 0.7 * U, w - 1.4 * U, h - 1.4 * U, 1.9 * U); g.stroke();
      g.fillStyle = P.etiqueta;
      caja(g, 4.4 * U, 3 * U, w - 8.8 * U, 29 * U, 1.3 * U); g.fill();
      P.franjas.forEach((x, k) => { g.fillStyle = x; g.fillRect(4.4 * U, (18.9 + k * 2.4) * U, w - 8.8 * U, 2.4 * U); });
      g.fillStyle = P.cuerpo;
      caja(g, w / 2 - 18 * U, 17.6 * U, 36 * U, 10.4 * U, 5.2 * U); g.fill();
      // la cinta enrollada que se ve por la ventana
      g.save();
      g.fillStyle = '#17161B';
      caja(g, w / 2 - 6 * U, 19.4 * U, 12 * U, 6.8 * U, 0.8 * U); g.fill(); g.clip();
      g.fillStyle = '#6B432A';
      g.beginPath(); g.arc(w / 2 - 11.6 * U, 22.8 * U, 8.6 * U, 0, TAU); g.arc(w / 2 + 11.6 * U, 22.8 * U, 6.6 * U, 0, TAU); g.fill();
      g.restore();
      g.fillStyle = P.tinta;
      g.textAlign = 'center';
      renglones(g, q, f, w / 2, 3.6 * U + (14 * U - q.alto) / 2, 1.06);
      g.textAlign = 'left';
      g.font = tipo(3 * U, 'figtree', 700);
      g.fillText('A', 6.6 * U, 29.6 * U);
      g.textAlign = 'right';
      g.fillText(LT.reloj(l.t), w - 6.6 * U, 29.6 * U);
      g.fillStyle = 'rgba(0,0,0,.2)';
      g.beginPath(); g.moveTo(w * 0.17, h); g.lineTo(w * 0.215, h - 8.6 * U); g.lineTo(w * 0.785, h - 8.6 * U); g.lineTo(w * 0.83, h); g.fill();
      g.fillStyle = 'rgba(0,0,0,.55)';
      for (const x of [0.3, 0.4, 0.6, 0.7]) { g.beginPath(); g.arc(w * x, h - (x === 0.3 || x === 0.7 ? 3.4 : 4.6) * U, 1.1 * U, 0, TAU); g.fill(); }
      for (const [x, y] of [[2.3, 2.3], [w / U - 2.3, 2.3], [2.3, h / U - 2.3], [w / U - 2.3, h / U - 2.3]]) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x * U, y * U, 0.95 * U, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect((x - 0.6) * U, (y - 0.12) * U, 1.2 * U, 0.24 * U); }
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.casete = {
    simple: true, mide: hacerCasete,
    pinta(c, e, l, o) {
      const v = hacerCasete(c, e, l), z = mezcla(0.7, 1, rebote(o.s / 0.32));
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.1);
      pon(c, v.p, 0, 0);
      for (const d of [-1, 1]) {
        c.save();
        c.translate(d * 11.6 * U, 1.3 * U);
        c.rotate(e.t * 2.3);
        c.fillStyle = '#F4F1E8';
        c.beginPath(); c.arc(0, 0, 3.7 * U, 0, TAU); c.fill();
        c.fillStyle = e.pal.cuerpo;
        c.beginPath(); c.arc(0, 0, 2.6 * U, 0, TAU); c.fill();
        c.fillStyle = '#F4F1E8';
        for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.fillRect(-0.42 * U, -2.7 * U, 0.84 * U, 1.3 * U); }
        c.restore();
      }
    }
  };
  estilos.casete = {
    nombre: 'Casete', suelto: true, fuentes: ['marcador', 'apuntes'],
    paletas: [
      { nombre: 'Negro', cuerpo: '#29282F', etiqueta: '#F4ECDA', franjas: ['#E4572E', '#F3A712', '#2E86AB'], tinta: '#1B1B1F', campo: '#F1E4C6' }, { nombre: 'Crema', cuerpo: '#D9C9A3', etiqueta: '#FFFFFF', franjas: ['#D7263D', '#F46036', '#2E294E'], tinta: '#2E294E', campo: '#7A2E1D' },
      { nombre: 'Rosado', cuerpo: '#EE5E9F', etiqueta: '#FFF3B8', franjas: ['#3DDAD7', '#7A5CFF', '#FF3B7F'], tinta: '#3A0F3F', campo: '#5B2A86' }, { nombre: 'Azul', cuerpo: '#1E4FD0', etiqueta: '#F2F6FF', franjas: ['#FFD23F', '#FF7A3D', '#0FC2A0'], tinta: '#0B1B4A', campo: '#0E2A6B' }
    ],
    fondo(g, P, W, H) {
      g.fillStyle = P.campo; g.fillRect(0, 0, W, H);
      const R = Math.max(W, H);
      P.franjas.forEach((x, k) => { g.strokeStyle = x; g.lineWidth = 9 * U; g.beginPath(); g.arc(W * 1.02, H * 1.02, R * 0.62 - k * 9 * U, 0, TAU); g.stroke(); g.beginPath(); g.arc(-W * 0.02, -H * 0.02, R * 0.34 - k * 9 * U, 0, TAU); g.stroke(); });
    }
  };
  LT.gira.casete = 0.12;

  /* ================= Boleta de concierto ================= */
  const hacerBoleta = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 37, [['cartel', 400], ['urbana', 900], ['alegre', 400]]), texto = LT.may(l.texto, f), q = mide(c, e, texto, f, 56, 19, 9.4, 1.04), w = 86 * U, h = Math.max(33 * U, q.alto + 17 * U), corte = 67 * U;
    const p = pieza(`boleta|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      g.fillStyle = degradado(g, 0, 0, w, h, ...P.fondo);
      caja(g, 0, 0, w, h, 1.6 * U); g.fill();
      g.fillStyle = 'rgba(255,255,255,.1)';
      for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(k * 12 * U - 10 * U, h); g.lineTo(k * 12 * U + 4 * U, 0); g.lineTo(k * 12 * U + 9 * U, 0); g.lineTo(k * 12 * U - 5 * U, h); g.fill(); }
      g.fillStyle = P.tinta;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = tipo(2.7 * U, 'moderna', 800);
      g.fillText(LT.recorta(g, (e.artista ? LT.primerArtista(e.artista) : 'En vivo').toLocaleUpperCase('es'), 40 * U), 4.4 * U, 4.8 * U);
      g.textAlign = 'right';
      g.fillText('ADMITE UNO', corte - 4 * U, 4.8 * U);
      g.textAlign = 'left';
      renglones(g, q, f, 4.4 * U, 8 * U + (h - 17 * U - q.alto) / 2, 1.04);
      [['PUERTA', String(1 + (Math.max(0, l.n) % 9))], ['FILA', 'ABCDEFGHJK'[(Math.max(0, l.n) * 3) % 10]], ['SILLA', String(10 + (Math.max(0, l.n) * 7) % 89)], ['HORA', LT.reloj(l.t)]].forEach(([a, b], k) => { const x = (4.4 + k * 14.6) * U; g.font = tipo(1.9 * U, 'figtree', 700); g.globalAlpha = 0.75; g.fillText(a, x, h - 6.6 * U); g.globalAlpha = 1; g.font = tipo(3.6 * U, 'cartel'); g.fillText(b, x, h - 3.7 * U); });
      // código de barras en el talón
      let y = 4 * U, k = 0;
      while (y < h - 4 * U) { const a = (0.24 + azar(l.n + 3, k, 21) * 0.8) * U; if (k % 2 === 0) g.fillRect(corte + 5 * U, y, 9.4 * U, Math.min(a, h - 4 * U - y)); y += a; k++; }
      // perforación y mordidas
      g.globalCompositeOperation = 'destination-out';
      for (let y2 = 3.6 * U; y2 < h - 3 * U; y2 += 2.2 * U) { g.beginPath(); g.arc(corte, y2, 0.5 * U, 0, TAU); g.fill(); }
      for (const [x, y2] of [[corte, 0], [corte, h], [0, h / 2], [w, h / 2]]) { g.beginPath(); g.arc(x, y2, 2.2 * U, 0, TAU); g.fill(); }
    }, 1 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.boleta = simple(hacerBoleta, (c, v, o) => { const k = sale(o.s / 0.3); pon(c, v.p, (1 - k) * 40 * U, 0, (1 - k) * 0.25, 1, lim(o.s / 0.08)); });
  estilos.boleta = {
    nombre: 'Boleta de concierto', suelto: true, fuentes: ['cartel', 'urbana', 'alegre', 'moderna'],
    paletas: [{ nombre: 'Atardecer', fondo: ['#FFB03A', '#FF4D6D', '#A4133C'], tinta: '#fff', noche: ['#1A0512', '#FF4D6D', '#FFB03A'] }, { nombre: 'Holograma', fondo: ['#B8F3FF', '#D9C2FF', '#FFC2E8', '#C9FFD8'], tinta: '#1D1238', noche: ['#0B0820', '#8E7BFF', '#5DE2FF'] }, { nombre: 'Dorada', fondo: ['#F8E08E', '#C9971C', '#F3D778'], tinta: '#2A1B00', noche: ['#120C02', '#F3C14B', '#FFE9A8'] }, { nombre: 'Azul', fondo: ['#2B59FF', '#1229A8'], tinta: '#fff', noche: ['#040816', '#3D6BFF', '#2FE0FF'] }],
    fondo: (g, P, W, H) => luces(g, W, H, P.noche[0], P.noche.slice(1), 40)
  };
  LT.gira.boleta = 0.14;

  /* ================= Sello ================= */
  const hacerSello = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 43, [['alfa', 400], ['elite', 400], ['pesada', 400]]), texto = LT.may(l.texto, f), q = mide(c, e, texto, f, 56, 30, 8.6, 1.12), w = q.ancho + 11 * U, h = q.alto + 9 * U;
    const p = pieza(`sello|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      const t = LT.lienzo(w * e.S, h * e.S), s = t.getContext('2d');
      s.scale(e.S, e.S);
      s.fillStyle = s.strokeStyle = P.tinta;
      s.lineWidth = 1 * U;
      caja(s, 1.6 * U, 1.6 * U, w - 3.2 * U, h - 3.2 * U, 1.6 * U); s.stroke();
      s.lineWidth = 0.35 * U;
      caja(s, 2.9 * U, 2.9 * U, w - 5.8 * U, h - 5.8 * U, 0.9 * U); s.stroke();
      s.textAlign = 'center';
      renglones(s, q, f, w / 2, (h - q.alto) / 2, 1.12);
      // la tinta no agarra igual en todas partes
      s.globalCompositeOperation = 'destination-out';
      LT.grano(s, 0, 0, w, h, Math.round(w * h / (U * U) * 0.62), ['rgba(0,0,0,.85)', 'rgba(0,0,0,.4)'], 0.46 * U, l.n + 77);
      for (let k = 0; k < 5; k++) { const x = azar(l.n + 3, k, 22) * w, y = azar(l.n + 3, k, 23) * h, r = (5 + azar(l.n + 3, k, 24) * 9) * U, m = s.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, 'rgba(0,0,0,.5)'); m.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = m; s.fillRect(x - r, y - r, 2 * r, 2 * r); }
      sombra(g, e.S, 'rgba(0,0,0,.3)', 2.4 * U, 0, 1 * U);
      g.fillStyle = P.papel;
      g.fillRect(0, 0, w, h);
      sinSombra(g);
      LT.grano(g, 0, 0, w, h, 260, ['rgba(80,50,20,.1)', 'rgba(255,255,255,.2)'], 0.5 * U, l.n + 5);
      g.drawImage(t, 0, 0, w, h);
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.sello = simple(hacerSello, (c, v, o) => { const k = sale(o.s / 0.13), g = o.s > 0.13 ? Math.exp(-(o.s - 0.13) * 16) : 0; pon(c, v.p, Math.sin(o.s * 90) * g * 0.8 * U, 0, 0, mezcla(2.1, 1, k), lim(o.s / 0.06)); });
  estilos.sello = {
    nombre: 'Sello', suelto: true, fuentes: ['pesada'],
    paletas: [{ nombre: 'Rojo', papel: '#F3E7CF', tinta: '#C1121F', carton: '#C9A26B' }, { nombre: 'Azul', papel: '#F7F4EA', tinta: '#1D3FA6', carton: '#B7925F' }, { nombre: 'Negro', papel: '#E3C99A', tinta: '#201A14', carton: '#8E6B40' }, { nombre: 'Verde', papel: '#F0EBD6', tinta: '#0B6B3A', carton: '#BD9864' }],
    fondo: (g, P, W, H) => carton(g, W, H, P.carton)
  };
  LT.gira.sello = 0.2;

  /* ================= Tablero de tiza ================= */
  const garabato = (g, cual, x, y, r) => {
    g.beginPath();
    if (cual === 0) estrella(g, x, y, r, 5, 0.42);
    else if (cual === 1) LT.corazon(g, x, y, r * 0.8);
    else if (cual === 2) { g.moveTo(x - r, y); g.quadraticCurveTo(x, y - r, x + r, y); g.moveTo(x + r * 0.4, y - r * 0.6); g.lineTo(x + r, y); g.lineTo(x + r * 0.35, y + r * 0.45); } else { for (let k = 0; k < 3; k++) { g.moveTo(x + r * (0.35 + k * 0.33), y); g.arc(x, y, r * (0.35 + k * 0.33), 0, TAU); } }
    g.stroke();
  };
  const hacerTiza = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 47, [['apuntes', 400], ['gochi', 400], ['marcador', 400], ['historieta', 400]]), q = mide(c, e, l.texto, f, 58, 34, 8.2, 1.14), w = Math.max(46 * U, q.ancho + 15 * U), h = q.alto + 15 * U, clave = `${P.nombre}|${l.n}|${l.texto}|${e.marca}`;
    const p = pieza('tiza|' + clave, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.4)', 2.8 * U, 0, 1.2 * U);
      g.fillStyle = degradado(g, 0, 0, w, h, ...P.marco);
      caja(g, 0, 0, w, h, 1.1 * U); g.fill();
      sinSombra(g);
      g.save();
      g.beginPath(); g.rect(2 * U, 2 * U, w - 4 * U, h - 4 * U); g.clip();
      g.fillStyle = P.tablero;
      g.fillRect(0, 0, w, h);
      // borrones de tiza vieja
      for (let k = 0; k < 7; k++) { const x = azar(l.n + 4, k, 25) * w, y = azar(l.n + 4, k, 26) * h, r = (8 + azar(l.n + 4, k, 27) * 13) * U, m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, 'rgba(255,255,255,.1)'); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      g.strokeStyle = de(P.tizas, l);
      g.globalAlpha = 0.85;
      g.lineWidth = 0.5 * U;
      g.lineCap = g.lineJoin = 'round';
      garabato(g, ((l.n % 4) + 4) % 4, w - 7.4 * U, h - 6.4 * U, 2.6 * U);
      garabato(g, (((l.n + 2) % 4) + 4) % 4, 6.6 * U, 6 * U, 2 * U);
      g.restore();
      g.fillStyle = '#F2EFE6'; g.fillRect(w * 0.2, h - 1.7 * U, 6 * U, 1.1 * U);
      g.fillStyle = '#FF9DB8'; g.fillRect(w * 0.2 + 8 * U, h - 1.6 * U, 4 * U, 1 * U);
    }, 4 * U);
    const t = pieza('tiza-t|' + clave, e.S, w, h, g => {
      g.fillStyle = '#F7F5EC';
      g.textAlign = 'center';
      renglones(g, q, f, w / 2, (h - q.alto) / 2 + 0.6 * U, 1.14);
      g.globalCompositeOperation = 'destination-out';
      LT.grano(g, 0, 0, w, h, Math.round(w * h / (U * U) * 1.5), ['rgba(0,0,0,.6)', 'rgba(0,0,0,.35)'], 0.3 * U, l.n + 31);
    });
    return { p, t, w, h, q };
  };
  objetos.tiza = {
    mide: hacerTiza,
    pinta(c, e, l, o) { const v = hacerTiza(c, e, l); pon(c, v.p, 0, 0, 0, mezcla(0.92, 1, sale(o.s / 0.16)), lim(o.s / 0.08)); revela(c, v.t, v.q.filas.length, 2 * U, (v.h - v.q.alto) / 2 + 0.6 * U, v.w - 4 * U, v.q.tam * v.q.alt, (o.s - 0.05) / (o.voz * 0.75)); }
  };
  estilos.tiza = {
    nombre: 'Tablero de tiza', suelto: true, fuentes: ['apuntes', 'marcador', 'historieta'],
    paletas: [{ nombre: 'Verde', tablero: '#1F5A43', marco: ['#B5834F', '#7C5228'], tizas: ['#FFD86B', '#FF9DB8', '#9FE8FF'], pared: ['#E9DFC8', '#D8CBAE'] }, { nombre: 'Negro', tablero: '#23262A', marco: ['#8A5A33', '#573517'], tizas: ['#FFD86B', '#FF9DB8', '#9FE8FF'], pared: ['#C94F3D', '#9E3628'] }, { nombre: 'Azul', tablero: '#1C3E6E', marco: ['#E7E3DA', '#B9B3A6'], tizas: ['#FFE27A', '#FFB08A', '#B6F5C9'], pared: ['#F4C95D', '#E0A93B'] }, { nombre: 'Vino', tablero: '#5A1F33', marco: ['#D8B27A', '#9C7440'], tizas: ['#FFE27A', '#FFC2D6', '#BDEBFF'], pared: ['#2F4858', '#22343F'] }],
    fondo: (g, P, W, H) => { liso(g, W, H, ...P.pared); LT.grano(g, 0, 0, W, H, 700, ['rgba(0,0,0,.05)', 'rgba(255,255,255,.07)'], 0.6 * U, 41); }
  };
  LT.gira.tiza = 0.06;

  /* ================= Grafiti ================= */
  const hacerGrafiti = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 53, [['pintura', 400], ['comic', 400], ['marcador', 400], ['caricatura', 400]]), q = mide(c, e, l.texto, f, 66, 40, 11, 1.12), w = q.ancho + 7 * U, h = q.alto + 6 * U, [a, b, borde] = de(P.latas, l), y0 = 3 * U;
    const p = pieza(`grafiti|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      // nube de pintura por detrás
      for (let k = 0; k < 16; k++) { const x = w * (0.08 + azar(l.n + 6, k, 28) * 0.84), y = h * (0.15 + azar(l.n + 6, k, 29) * 0.7), r = (7 + azar(l.n + 6, k, 30) * 10) * U, m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, borde); m.addColorStop(1, borde + '00'); g.globalAlpha = 0.34; g.fillStyle = m; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      g.globalAlpha = 0.8;
      g.fillStyle = borde;
      for (let k = 0; k < 46; k++) { const r = (0.12 + azar(l.n + 6, k, 31) ** 3 * 0.8) * U; g.beginPath(); g.arc(w * azar(l.n + 6, k, 32), h * azar(l.n + 6, k, 33), r, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
      g.textAlign = 'center';
      g.lineJoin = 'round';
      g.strokeStyle = '#0E0E12'; g.lineWidth = q.tam * 0.27; renglones(g, q, f, w / 2 + 0.5 * U, y0 + 0.6 * U, 1.12, 'strokeText');
      g.strokeStyle = '#fff'; g.lineWidth = q.tam * 0.2; renglones(g, q, f, w / 2, y0, 1.12, 'strokeText');
      g.strokeStyle = '#0E0E12'; g.lineWidth = q.tam * 0.085; renglones(g, q, f, w / 2, y0, 1.12, 'strokeText');
      q.filas.forEach((r, k) => { const y = y0 + q.tam * q.alt * (k + 0.5); g.fillStyle = degradado(g, 0, y - q.tam * 0.56, 0, y + q.tam * 0.56, a, b); g.font = tipo(q.tam, f.fam, f.peso); g.textBaseline = 'middle'; g.fillText(r, w / 2, y); });
    }, 5 * U);
    return { p, w, h, q, color: b };
  };
  objetos.grafiti = {
    simple: true, mide: hacerGrafiti,
    pinta(c, e, l, o) {
      const v = hacerGrafiti(c, e, l), k = lim(o.s / 0.24);
      c.save();
      // sale de izquierda a derecha, como quien pasa la lata
      if (k < 1) { c.beginPath(); c.rect(-v.w / 2 - 8 * U, -v.h, (v.w + 16 * U) * k, v.h * 2); c.clip(); }
      // goteras
      c.fillStyle = v.color;
      const n = 6, y = v.h / 2 - 3 * U - v.q.tam * 0.3;
      for (let j = 0; j < n; j++) { const x = (azar(l.n + 6, j, 34) - 0.5) * v.w * 0.8, largo = (4 + azar(l.n + 6, j, 35) * 9) * U * suave((o.s - 0.2 - j * 0.08) / 1.6), a = (0.32 + azar(l.n + 6, j, 36) * 0.4) * U; if (largo > 0.2) { c.fillRect(x - a, y, 2 * a, largo); c.beginPath(); c.arc(x, y + largo, a * 1.35, 0, TAU); c.fill(); } }
      pon(c, v.p, 0, 0);
      c.restore();
    }
  };
  estilos.grafiti = {
    nombre: 'Grafiti', suelto: true, fuentes: ['pintura', 'comic', 'marcador', 'caricatura'],
    paletas: [
      { nombre: 'Variados', latas: [['#FFE14D', '#FF5A1F', '#FF2E88'], ['#7CFFCB', '#00A6FF', '#7A3BFF'], ['#FF9DE2', '#D6006E', '#FFD23F'], ['#D8FF5A', '#19B35A', '#00C2FF']], muro: ['#8C3B2E', ['#A84B3A', '#6E2C22', '#B65C48'], '#C9BBAA'] }, { nombre: 'Fuego', latas: [['#FFE14D', '#FF3B1F', '#FF9A00']], muro: ['#4A4A50', ['#5A5A62', '#3A3A40', '#64646E'], '#7C7C86'] },
      { nombre: 'Hielo', latas: [['#E8FBFF', '#1E9BFF', '#00E0FF']], muro: ['#D9D4CA', ['#E8E3D8', '#C7C0B3', '#F0EBE1'], '#A79F91'] }, { nombre: 'Chicle', latas: [['#FFD1EC', '#FF2E9A', '#8A3BFF']], muro: ['#2F5D62', ['#3B7076', '#254B4F', '#46828A'], '#A9C0BD'] }
    ],
    fondo: (g, P, W, H) => ladrillo(g, W, H, P.muro)
  };
  LT.gira.grafiti = 0.12;

  /* ================= Cartelera ================= */
  const hacerCartelera = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 59, [['cartel', 400], ['anton', 400]]), texto = LT.may(l.texto, f), q = mide(c, e, texto, f, 60, 36, 9.6, 1.24, { parejo: true }), w = 74 * U, h = q.alto + 17 * U, alt = q.tam * q.alt, y0 = 12.4 * U;
    const p = pieza(`cartelera|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, P.halo, 5 * U);
      g.fillStyle = P.marco;
      caja(g, 0, 0, w, h, 1.6 * U); g.fill();
      sinSombra(g);
      g.fillStyle = P.tope;
      caja(g, 3 * U, 2.6 * U, w - 6 * U, 7.2 * U, 0.7 * U); g.fill();
      g.fillStyle = P.tintaTope;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = tipo(4 * U, 'cartel');
      g.fillText(LT.recorta(g, (e.artista ? LT.primerArtista(e.artista) : 'Hoy en vivo').toLocaleUpperCase('es'), w - 22 * U), w / 2, 6.4 * U);
      for (const x of [7.4 * U, w - 7.4 * U]) { estrella(g, x, 6.2 * U, 1.9 * U); g.fill(); }
      g.fillStyle = P.luz;
      g.fillRect(3 * U, 11 * U, w - 6 * U, h - 14 * U);
      const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6);
      m.addColorStop(0, 'rgba(255,255,255,.55)'); m.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = m;
      g.fillRect(3 * U, 11 * U, w - 6 * U, h - 14 * U);
      g.fillStyle = 'rgba(0,0,0,.2)';
      for (let k = 0; k <= q.filas.length; k++) g.fillRect(3 * U, y0 + k * alt - 0.15 * U, w - 6 * U, 0.3 * U);
      // las letras se montan una por una y nunca quedan perfectas
      g.font = tipo(q.tam, f.fam, f.peso);
      g.textAlign = 'left';
      q.filas.forEach((r, k) => {
        let x = (w - g.measureText(r).width) / 2;
        [...r].forEach((s, j) => { const a = g.measureText(s).width; g.save(); g.translate(x + a / 2, y0 + alt * (k + 0.52) + (azar(l.n + 8, k * 40 + j, 37) - 0.5) * 0.7 * U); g.rotate((azar(l.n + 8, k * 40 + j, 38) - 0.5) * 0.05); g.fillStyle = azar(l.n + 8, k * 40 + j, 39) > 0.9 ? P.otra : P.tinta; g.fillText(s, -a / 2, 0); g.restore(); x += a; });
      });
    }, 7 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.cartelera = {
    simple: true, mide: hacerCartelera,
    pinta(c, e, l, o) {
      const v = hacerCartelera(c, e, l), z = mezcla(0.85, 1, sale(o.s / 0.16)), P = e.pal, prende = o.s < 0.5 && Math.floor(o.s / 0.1) % 2 === 1 ? 0.55 : 1;
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.06) * prende;
      pon(c, v.p, 0, 0);
      // bombillos que corren por el borde
      const w = v.w - 2.6 * U, h = v.h - 2.6 * U, total = 2 * (w + h), n = Math.round(total / (5.2 * U)), fase = Math.floor(e.t * 5);
      for (const prendido of [false, true]) {
        c.fillStyle = prendido ? P.bombillo : P.apagado;
        c.beginPath();
        for (let k = 0; k < n; k++) {
          if ((((k - fase) % 3) + 3) % 3 === 0 !== prendido) continue;
          let d = k / n * total, x, y;
          if (d < w) { x = d; y = 0; } else if ((d -= w) < h) { x = w; y = d; } else if ((d -= h) < w) { x = w - d; y = h; } else { x = 0; y = h - (d - w); }
          c.moveTo(x - w / 2 + 0.95 * U, y - h / 2); c.arc(x - w / 2, y - h / 2, (prendido ? 0.95 : 0.7) * U, 0, TAU);
        }
        c.fill();
      }
    }
  };
  estilos.cartelera = {
    nombre: 'Cartelera de teatro', suelto: true, fuentes: ['cartel'],
    paletas: [
      { nombre: 'Roja', marco: '#7A0F1C', tope: '#E11D2E', tintaTope: '#fff', luz: '#FFF1C9', tinta: '#17130C', otra: '#C1121F', bombillo: '#FFF6C9', apagado: '#A6702A', halo: 'rgba(255,190,90,.6)', noche: ['#12060A', '#FF4D4D', '#FFC857'] }, { nombre: 'Azul', marco: '#0E2A5E', tope: '#1C5BD8', tintaTope: '#fff', luz: '#EAF6FF', tinta: '#0A1530', otra: '#1C5BD8', bombillo: '#E8FBFF', apagado: '#3C5F8F', halo: 'rgba(110,190,255,.6)', noche: ['#040A18', '#3D8BFF', '#7CF0FF'] },
      { nombre: 'Rosa', marco: '#5B0F45', tope: '#FF2E9A', tintaTope: '#fff', luz: '#FFE8F4', tinta: '#34052A', otra: '#FF2E9A', bombillo: '#FFF0FA', apagado: '#A2487E', halo: 'rgba(255,90,190,.6)', noche: ['#14030F', '#FF2E9A', '#B45CFF'] }, { nombre: 'Negra', marco: '#17171B', tope: '#F6C445', tintaTope: '#17171B', luz: '#FFFDF4', tinta: '#111', otra: '#D92B2B', bombillo: '#FFE9A8', apagado: '#7A6330', halo: 'rgba(255,220,140,.5)', noche: ['#08080A', '#F6C445', '#FFF3CF'] }
    ],
    fondo: (g, P, W, H) => luces(g, W, H, P.noche[0], P.noche.slice(1), 46)
  };

  /* ================= Tablero de salidas ================= */
  const LETRAS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789';
  const acomodaSalidas = (c, e, l) => {
    const palabras = l.texto.toLocaleUpperCase('es').split(/\s+/).filter(Boolean);
    for (let cols = 12; ; cols += 2) {
      const filas = [];
      let fila = '';
      for (let p of palabras) {
        if (fila && fila.length + 1 + p.length <= cols) { fila += ' ' + p; continue; }
        if (fila) filas.push(fila);
        while (p.length > cols) { filas.push(p.slice(0, cols - 1) + '-'); p = p.slice(cols - 1); }
        fila = p;
      }
      if (fila) filas.push(fila);
      if (filas.length <= 4 || cols >= 22) return { filas, cols: Math.max(cols > 12 ? cols : 10, ...filas.map(x => x.length)) };
    }
  };
  const hacerSalidas = (c, e, l) => {
    const q = acomodaSalidas(c, e, l), a = Math.min(6.2 * e.k, 78 / q.cols) * U, b = a * 1.5, paso = a * 1.1, alto = b * 1.13, w = q.cols * paso + 5 * U, h = q.filas.length * alto + 11 * U, P = e.pal, f = e.fam ? e.letra('', 0, l.n) : { fam: 'cartel', peso: 400 };
    const pintaFondo = g => {
      sombra(g, e.S, 'rgba(0,0,0,.45)', 3 * U, 0, 1.4 * U);
      g.fillStyle = P.marco;
      caja(g, 0, 0, w, h, 1.2 * U); g.fill();
      sinSombra(g);
      g.fillStyle = P.rotulo;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.font = tipo(3.1 * U, 'figtree', 700);
      g.fillText('Salidas', 6.6 * U, 4.4 * U);
      g.beginPath(); g.moveTo(2.8 * U, 5.6 * U); g.lineTo(5.4 * U, 3 * U); g.lineTo(5.4 * U, 5.6 * U); g.fill();
      g.textAlign = 'right';
      g.fillText(LT.reloj(l.t), w - 3 * U, 4.4 * U);
      g.fillStyle = P.ficha;
      for (let y = 0; y < q.filas.length; y++) for (let x = 0; x < q.cols; x++) { caja(g, 2.5 * U + x * paso, 8 * U + y * alto, a, b, 0.4 * U); g.fill(); }
    };
    const corte = g => { g.fillStyle = 'rgba(0,0,0,.55)'; for (let y = 0; y < q.filas.length; y++) g.fillRect(2.5 * U, 8 * U + y * alto + b / 2 - 0.12 * U, q.cols * paso, 0.24 * U); };
    const pon1 = (g, s, x, y) => g.fillText(s, 2.5 * U + x * paso + a / 2, 8 * U + y * alto + b * 0.54);
    const clave = `${P.nombre}|${l.n}|${l.texto}|${e.marca}`, prepara = g => { g.fillStyle = P.letra; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(a * 1.22, f.fam, f.peso); };
    const vacio = pieza('salidas0|' + clave, e.S, w, h, pintaFondo, 5 * U);
    const p = pieza('salidas|' + clave, e.S, w, h, g => { pintaFondo(g); prepara(g); q.filas.forEach((r, y) => [...r].forEach((s, x) => s !== ' ' && pon1(g, s, x, y))); corte(g); }, 5 * U);
    return { p, vacio, w, h, tam: a * 1.15, q, prepara, pon1, corte };
  };
  objetos.salidas = {
    mide: hacerSalidas,
    pinta(c, e, l, o) {
      const v = hacerSalidas(c, e, l), dura = Math.min(1.5, (o.dice || o.voz) * 0.7 + 0.25);
      c.globalAlpha *= lim(o.s / 0.06);
      if (o.s >= dura + 0.1) return pon(c, v.p, 0, 0);
      pon(c, v.vacio, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      v.prepara(c);
      const total = v.q.filas.join('').length, k = Math.floor(o.s / 0.05);
      let n = 0;
      v.q.filas.forEach((r, y) => { for (let x = 0; x < v.q.cols; x++) { const s = r[x] || ' ', listo = o.s > 0.12 + n / total * (dura - 0.12) + azar(l.n, n, 40) * 0.12; if (r[x]) n++; if (listo ? s !== ' ' : r[x]) v.pon1(c, listo ? s : LETRAS[Math.floor(azar(l.n * 31 + n, k, 41) * LETRAS.length)], x, y); } });
      v.corte(c);
    }
  };
  estilos.salidas = {
    nombre: 'Tablero de salidas', suelto: true, fuentes: ['cartel'],
    paletas: [{ nombre: 'Amarillo', marco: '#141519', ficha: '#26282E', letra: '#FFD23F', rotulo: '#fff', pared: ['#5B6770', '#2C343A'] }, { nombre: 'Blanco', marco: '#0F1012', ficha: '#22242A', letra: '#F5F5F0', rotulo: '#FFD23F', pared: ['#2E5E8C', '#12304E'] }, { nombre: 'Verde', marco: '#07130D', ficha: '#12251B', letra: '#7CFF9E', rotulo: '#D6FFE2', pared: ['#26463A', '#0F211A'] }, { nombre: 'Claro', marco: '#E8E4DA', ficha: '#FBFAF6', letra: '#1A1A1F', rotulo: '#B3261E', pared: ['#C44536', '#7D2318'] }],
    fondo(g, P, W, H) { liso(g, W, H, ...P.pared); g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < W + H; x += 26 * U) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 9 * U, 0); g.lineTo(x + 9 * U - H * 0.4, H); g.lineTo(x - H * 0.4, H); g.fill(); } }
  };

  /* ================= Oferta ================= */
  const GRITOS = ['¡OFERTA!', '¡SOLO HOY!', '¡LLÉVELO YA!', '¡PRECIO LOCO!', '¡ÚLTIMAS!'];
  const hacerOferta = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 61, [['pesada', 400], ['caricatura', 400], ['urbana', 900]]), texto = LT.may(l.texto, f), q = mide(c, e, texto, f, 58, 32, 9.4, 1.08), w = Math.max(54 * U, q.ancho + 10 * U), h = q.alto + 22 * U;
    const p = pieza(`oferta|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.34)', 2.4 * U, 0, 1.2 * U);
      g.fillStyle = P.papel;
      caja(g, 0, 0, w, h, 1.4 * U); g.fill();
      sinSombra(g);
      g.save(); g.clip();
      g.fillStyle = P.cinta;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 9.4 * U); g.lineTo(0, 11.6 * U); g.fill();
      g.restore();
      g.fillStyle = P.tintaCinta;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.save(); g.translate(w / 2 - 3 * U, 5.6 * U); g.rotate(-0.03); g.font = tipo(6 * U, 'caricatura'); g.fillText(de(GRITOS, l), 0, 0); g.restore();
      g.lineJoin = 'round';
      g.strokeStyle = '#fff'; g.lineWidth = q.tam * 0.16;
      renglones(g, q, f, w / 2, 13.4 * U, 1.08, 'strokeText');
      g.fillStyle = P.tinta;
      renglones(g, q, f, w / 2, 13.4 * U, 1.08);
      // el precio es el minuto
      g.save();
      g.translate(w - 4.6 * U, h - 1.6 * U);
      g.rotate(0.16);
      g.fillStyle = P.cinta;
      estrella(g, 0, 0, 7.8 * U, 14, 0.8); g.fill();
      g.fillStyle = P.tintaCinta;
      g.font = tipo(4.2 * U, 'moderna', 800);
      g.fillText('$' + LT.reloj(l.t), 0, 0.3 * U);
      g.restore();
    }, 7 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.oferta = simple(hacerOferta, (c, v, o) => { const k = lim(o.s / 0.5); pon(c, v.p, 0, 0, Math.sin(o.s * 34) * 0.09 * (1 - k), mezcla(0.6, 1, rebote(o.s / 0.3)), lim(o.s / 0.07)); });
  estilos.oferta = {
    nombre: 'Oferta', suelto: true, fuentes: ['pesada', 'caricatura', 'urbana', 'moderna'],
    paletas: [{ nombre: 'Amarilla', papel: '#FFDE1A', cinta: '#E1121F', tintaCinta: '#fff', tinta: '#E1121F', rayos: ['#FF3B30', '#E01B22'] }, { nombre: 'Roja', papel: '#E1121F', cinta: '#FFDE1A', tintaCinta: '#B3000C', tinta: '#7A0008', rayos: ['#FFD60A', '#FFC300'] }, { nombre: 'Verde', papel: '#F6FFE6', cinta: '#149A3C', tintaCinta: '#fff', tinta: '#0E7A2E', rayos: ['#7BD23C', '#61BA25'] }, { nombre: 'Azul', papel: '#fff', cinta: '#0A4BD6', tintaCinta: '#FFE81A', tinta: '#0A4BD6', rayos: ['#28B4FF', '#0D9BEF'] }],
    fondo: (g, P, W, H) => rayosSol(g, W, H, ...P.rayos)
  };
  LT.gira.oferta = 0.14;

  /* ================= Señal de carretera ================= */
  const hacerSenal = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 67, [['figtree', 700], ['moderna', 800]]), q = mide(c, e, l.texto, f, 52, 32, 7.8, 1.16), w = q.ancho + 25 * U, h = Math.max(24 * U, q.alto + 9 * U), lado = (((l.n % 3) + 3) % 3) - 1;
    const p = pieza(`senal|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h + 7 * U, g => {
      g.fillStyle = degradado(g, 0, 0, 0, h + 7 * U, '#D7DBE0', '#8C939B');
      for (const x of [w * 0.24, w * 0.76]) g.fillRect(x - 0.9 * U, h * 0.4, 1.8 * U, h * 0.6 + 7 * U);
      sombra(g, e.S, 'rgba(0,0,0,.36)', 2.4 * U, 0, 1 * U);
      g.fillStyle = P.placa;
      caja(g, 0, 0, w, h, 2.4 * U); g.fill();
      sinSombra(g);
      g.strokeStyle = P.tinta;
      g.lineWidth = 0.7 * U;
      caja(g, 1.1 * U, 1.1 * U, w - 2.2 * U, h - 2.2 * U, 1.6 * U); g.stroke();
      g.fillStyle = P.tinta;
      g.textAlign = 'left';
      renglones(g, q, f, 5 * U, (h - q.alto) / 2, 1.16);
      // la flecha cambia de rumbo en cada línea
      g.save();
      g.translate(w - 10.4 * U, h / 2 - 1.6 * U);
      g.rotate(lado * Math.PI / 4);
      g.beginPath(); g.moveTo(0, -5.8 * U); g.lineTo(4.6 * U, -0.8 * U); g.lineTo(1.5 * U, -0.8 * U); g.lineTo(1.5 * U, 5 * U); g.lineTo(-1.5 * U, 5 * U); g.lineTo(-1.5 * U, -0.8 * U); g.lineTo(-4.6 * U, -0.8 * U); g.closePath(); g.fill();
      g.restore();
      g.textAlign = 'center';
      g.font = tipo(2.9 * U, 'figtree', 700);
      g.fillText(Math.max(1, Math.round(l.t)) + ' km', w - 10.4 * U, h - 4.2 * U);
    }, 4 * U);
    return { p, w, h: h + 7 * U, tam: q.tam };
  };
  objetos.senal = simple(hacerSenal, (c, v, o) => { const k = sale(o.s / 0.34); pon(c, v.p, 0, (1 - k) * 22 * U, 0, mezcla(0.4, 1, k), lim(o.s / 0.1)); });
  estilos.senal = {
    nombre: 'Señal de carretera', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'Verde', placa: '#00713D', tinta: '#fff', cielo: ['#4AA8E8', '#CDEBFA'], campo: '#5FA04E' }, { nombre: 'Azul', placa: '#0B4EA2', tinta: '#fff', cielo: ['#FF8E5E', '#FFD9A0'], campo: '#7A5C3E' }, { nombre: 'Amarilla', placa: '#FFC72C', tinta: '#121212', cielo: ['#2B3A67', '#F2A65A'], campo: '#3B4A3F' }, { nombre: 'Café', placa: '#6B3E1D', tinta: '#fff', cielo: ['#89C2B5', '#F2EBD0'], campo: '#8BA36B' }],
    fondo(g, P, W, H) {
      const y = H * 0.66;
      g.fillStyle = degradado(g, 0, 0, 0, y, ...P.cielo); g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(0, y); g.lineTo(0, y - 16 * U); g.quadraticCurveTo(W * 0.2, y - 34 * U, W * 0.42, y - 10 * U); g.quadraticCurveTo(W * 0.7, y - 30 * U, W, y - 12 * U); g.lineTo(W, y); g.fill();
      g.fillStyle = P.campo; g.fillRect(0, y, W, H - y);
      g.fillStyle = '#3C4046'; g.beginPath(); g.moveTo(W * 0.47, y); g.lineTo(W * 0.53, y); g.lineTo(W * 1.02, H); g.lineTo(-W * 0.02, H); g.fill();
      g.fillStyle = '#F5D547';
      for (let k = 0; k < 6; k++) { const a = (k / 6) ** 1.7, b = ((k + 0.5) / 6) ** 1.7, ya = y + (H - y) * a, yb = y + (H - y) * b; g.beginPath(); g.moveTo(W / 2 - W * 0.012 * a - 1, ya); g.lineTo(W / 2 + W * 0.012 * a + 1, ya); g.lineTo(W / 2 + W * 0.012 * b + 1, yb); g.lineTo(W / 2 - W * 0.012 * b - 1, yb); g.fill(); }
    }
  };
  void elige; void cinta; void trama; void manchas;
})();
