'use strict';
/* Letrero: todavía más estilos. Los grupos y el orden final de todos se arman al terminar este archivo. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, entra, rebote, suave, azar, caja, estrella, degradado, pieza, pon, tipo, sombra, sinSombra } = LT;
  const { simple, varia, de, mide, renglones, fresco, liso, manchas, madera, luces, quien, cara, tecleado } = LT.piezas, { objetos, estilos } = LT, TAU = Math.PI * 2;
  const clave = (e, l) => `${e.pal.nombre}|${l.n}|${l.texto}|${e.marca}`;
  const cual = (l, n) => ((l.n % n) + n) % n;

  /* ================= Llamada ================= */
  const auricular = (g, x, y, r, giro) => { g.save(); g.translate(x, y); g.rotate(giro); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'butt'; g.lineWidth = r * 0.42; g.beginPath(); g.arc(0, r * 0.62, r * 0.92, Math.PI * 1.16, Math.PI * 1.84); g.stroke(); for (const d of [-1, 1]) { g.save(); g.translate(d * r * 0.86, r * 0.2); g.rotate(d * 0.42); caja(g, -r * 0.27, -r * 0.3, r * 0.54, r * 0.66, r * 0.16); g.fill(); g.restore(); } g.restore(); };
  const hacerLlamada = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), w = 86 * U, q = mide(c, e, l.texto, f, 76, 30, 7.2, 1.16, { parejo: false }), h = 19.6 * U + q.alto + 4.6 * U;
    const p = pieza('llamada|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.4)', 3 * U, 0, 1.3 * U);
      g.fillStyle = degradado(g, 0, 0, w, h, ...P.fondo); caja(g, 0, 0, w, h, 5 * U); g.fill(); sinSombra(g);
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 0.25 * U; caja(g, 0.3 * U, 0.3 * U, w - 0.6 * U, h - 0.6 * U, 4.8 * U); g.stroke();
      g.textBaseline = 'middle'; g.fillStyle = P.tenue; g.font = tipo(3.1 * U, 'figtree', 500); g.fillText('Llamada entrante', 19.4 * U, 6.8 * U);
      g.fillStyle = P.tinta; g.font = tipo(4.5 * U, 'figtree', 700); g.fillText(LT.recorta(g, quien(e), 36 * U), 19.4 * U, 12 * U);
      renglones(g, q, f, 5 * U, 18.8 * U, 1.16);
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.llamada = {
    simple: true, mide: hacerLlamada,
    pinta(c, e, l, o) {
      const v = hacerLlamada(c, e, l), P = e.pal, z = mezcla(0.86, 1, rebote(o.s / 0.3)), vib = o.s < 0.75 ? Math.sin(o.s * 80) * 0.5 * U * (1 - o.s / 0.75) : 0;
      c.scale(z, z); c.translate(vib, 0); c.globalAlpha *= lim(o.s / 0.07);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      const a = c.globalAlpha;
      for (let k = 0; k < 2; k++) { const u = (e.t * 0.9 + k * 0.5) % 1; c.globalAlpha = a * (1 - u) * 0.55; c.strokeStyle = P.anillo; c.lineWidth = 0.6 * U; c.beginPath(); c.arc(11 * U, 9.8 * U, (5.6 + u * 3.6) * U, 0, TAU); c.stroke(); }
      c.globalAlpha = a;
      cara(c, e, l, 11 * U, 9.8 * U, 5.6 * U, P.anillo, P.fondo[0]);
      const y = 9.6 * U, x2 = v.w - 8.6 * U, x1 = x2 - 13 * U, s = 1 + 0.07 * Math.max(0, Math.sin(e.t * 6));
      c.fillStyle = '#FF3B3F'; c.beginPath(); c.arc(x1, y, 5 * U, 0, TAU); c.fill(); auricular(c, x1, y - 0.1 * U, 2.7 * U, 0);
      c.fillStyle = '#25C35A'; c.beginPath(); c.arc(x2, y, 5 * U * s, 0, TAU); c.fill(); auricular(c, x2, y, 2.7 * U, -2.35 + Math.sin(e.t * 26) * 0.12 * (Math.sin(e.t * 6) > 0 ? 1 : 0));
    }
  };
  estilos.llamada = {
    nombre: 'Llamada entrante', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'Noche', fondo: ['#2B2F45', '#11131F'], tinta: '#fff', tenue: '#A9B0CC', anillo: '#5DE2A0', base: '#0C0E18', aire: ['#28336B', '#4A1E5E', '#0F4A53'] }, { nombre: 'Clara', fondo: ['#FFFFFF', '#E9EDF6'], tinta: '#14161D', tenue: '#6D7488', anillo: '#3D7BFF', base: '#DCE6FA', aire: ['#9DBDFF', '#FFD3EC', '#BFF2E2'] }, { nombre: 'Uva', fondo: ['#7A3BE0', '#3A1287'], tinta: '#fff', tenue: '#D8C6FF', anillo: '#FFD24D', base: '#1B083F', aire: ['#7A2BE2', '#E0409A'] }, { nombre: 'Coral', fondo: ['#FF7A5C', '#C92C55'], tinta: '#fff', tenue: '#FFDCD2', anillo: '#FFE9A8', base: '#FFC7B0', aire: ['#FF8F70', '#FFE0B0', '#F0588A'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Mapa ================= */
  const RUTAS = [[[4, 19], [18, 19], [18, 9], [44, 9], [44, 15], [68, 15], [68, 6]], [[6, 4], [6, 13], [30, 13], [30, 5], [56, 5], [56, 17], [74, 17]], [[76, 18], [58, 18], [58, 8], [36, 8], [36, 16], [14, 16], [14, 5]]];
  const hacerMapa = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), w = 82 * U, q = mide(c, e, l.texto, f, 60, 30, 7, 1.14, { parejo: false }), b = Math.max(15 * U, q.alto + 9.4 * U), h = b + 22 * U, r = cual(l, 3);
    const p = pieza('mapa|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.34)', 2.8 * U, 0, 1.2 * U);
      g.fillStyle = P.tierra; caja(g, 0, 0, w, h, 4 * U); g.fill(); sinSombra(g);
      g.save(); g.clip(); g.translate(0, b);
      for (let k = 0; k < 9; k++) { g.fillStyle = P.casas; g.fillRect((azar(l.n + 4, k, 901) * 80) * U, (azar(l.n + 4, k, 902) * 18) * U, (4 + azar(l.n + 4, k, 903) * 6) * U, (3 + azar(l.n + 4, k, 904) * 3) * U); }
      g.fillStyle = P.parque; caja(g, (20 + r * 18) * U, 10.4 * U, 20 * U, 8 * U, 2 * U); g.fill();
      g.strokeStyle = P.rio; g.lineWidth = 4 * U; g.beginPath(); g.moveTo(-2 * U, 2 * U); g.bezierCurveTo(24 * U, 10 * U, 50 * U, -4 * U, 86 * U, 9 * U); g.stroke();
      g.lineCap = 'round';
      for (const [an, col] of [[3.4, P.borde], [2.6, P.calle]]) { g.strokeStyle = col; g.lineWidth = an * U; g.beginPath(); for (const y of [5, 9, 13, 17]) { g.moveTo(-2 * U, (y + (r - 1)) * U); g.lineTo(86 * U, (y + (r - 1)) * U); } for (const x of [6, 18, 30, 44, 56, 68]) { g.moveTo(x * U, -2 * U); g.lineTo(x * U, 26 * U); } g.stroke(); }
      g.restore();
      g.save(); caja(g, 0, 0, w, b, [4 * U, 4 * U, 0, 0]); g.fillStyle = P.banda; g.fill(); g.restore();
      // la flecha de la maniobra
      g.strokeStyle = g.fillStyle = P.tinta; g.lineWidth = 1.7 * U; g.lineJoin = g.lineCap = 'round';
      const x = 10 * U, y = b / 2, d = r === 0 ? 1 : r === 1 ? -1 : 0;
      g.beginPath(); if (d) { g.moveTo(x - d * 3 * U, y + 4.6 * U); g.lineTo(x - d * 3 * U, y - 1.2 * U); g.lineTo(x + d * 2.4 * U, y - 1.2 * U); } else { g.moveTo(x, y + 4.6 * U); g.lineTo(x, y - 1.6 * U); } g.stroke();
      g.save(); g.translate(d ? x + d * 2 * U : x, d ? y - 1.2 * U : y - 1.4 * U); g.rotate(d * Math.PI / 2); g.beginPath(); g.moveTo(0, -4 * U); g.lineTo(3.1 * U, 0.6 * U); g.lineTo(-3.1 * U, 0.6 * U); g.closePath(); g.fill(); g.restore();
      g.textBaseline = 'middle'; g.globalAlpha = 0.85; g.font = tipo(3.1 * U, 'figtree', 700); g.fillText('En ' + (50 + (Math.max(0, l.n) * 70) % 450) + ' m', 19 * U, 4.2 * U); g.globalAlpha = 1;
      renglones(g, q, f, 19 * U, 6.4 * U + (b - 8.2 * U - q.alto) / 2, 1.14);
    }, 5 * U);
    return { p, w, h, b, r, tam: q.tam };
  };
  objetos.mapa = {
    simple: true, mide: hacerMapa,
    pinta(c, e, l, o) {
      const v = hacerMapa(c, e, l), P = e.pal, k = sale(o.s / 0.28), R = RUTAS[v.r];
      c.translate(0, (1 - k) * -14 * U); c.globalAlpha *= k;
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2 + v.b);
      const largos = R.slice(1).map((q, j) => Math.hypot(q[0] - R[j][0], q[1] - R[j][1])), total = largos.reduce((a, b) => a + b, 0); let va = total * lim(0.1 + 0.9 * o.s / Math.max(1.2, (o.dice || o.voz) * 1.1)), x = R[0][0], y = R[0][1];
      const linea = hasta => { c.beginPath(); c.moveTo(R[0][0] * U, R[0][1] * U); let d = hasta; for (let j = 0; j < largos.length && d > 0; j++) { const u = lim(d / largos[j]); x = mezcla(R[j][0], R[j + 1][0], u); y = mezcla(R[j][1], R[j + 1][1], u); c.lineTo(x * U, y * U); d -= largos[j]; } };
      c.lineCap = c.lineJoin = 'round';
      linea(total); c.strokeStyle = P.ruta + '66'; c.lineWidth = 1.5 * U; c.stroke();
      const [fx, fy] = R[R.length - 1];
      linea(va); c.strokeStyle = P.ruta; c.lineWidth = 1.7 * U; c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x * U, y * U, 1.7 * U, 0, TAU); c.fill(); c.fillStyle = P.ruta; c.beginPath(); c.arc(x * U, y * U, 1.15 * U, 0, TAU); c.fill();
      const s = Math.abs(Math.sin(e.t * 3)) * 0.8 * U; c.fillStyle = P.pin; c.beginPath(); c.arc(fx * U, fy * U - 4.2 * U - s, 2.4 * U, Math.PI * 0.86, Math.PI * 2.14); c.lineTo(fx * U, fy * U - s * 0.3); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(fx * U, fy * U - 4.4 * U - s, 0.95 * U, 0, TAU); c.fill();
    }
  };
  estilos.mapa = {
    nombre: 'Mapa', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'De día', banda: '#0B8A4B', tinta: '#fff', tierra: '#EFEBE1', casas: '#E0DACB', parque: '#BFE3B0', rio: '#9FD3F2', calle: '#FFFFFF', borde: '#D8D2C4', ruta: '#2F6BFF', pin: '#E5322D', campo: ['#D9E8D0', '#F3EFE2'] }, { nombre: 'De noche', banda: '#1F2A44', tinta: '#fff', tierra: '#1A2233', casas: '#222C41', parque: '#1D3B36', rio: '#17415E', calle: '#3A4760', borde: '#121826', ruta: '#4FC3FF', pin: '#FF5A5F', campo: ['#0C111C', '#1B2540'] }, { nombre: 'Rosado', banda: '#E0245E', tinta: '#fff', tierra: '#FFF0F4', casas: '#FBDCE6', parque: '#D6F0C8', rio: '#C8E4FF', calle: '#FFFFFF', borde: '#F3CBD8', ruta: '#7A3BFF', pin: '#E0245E', campo: ['#FFD6E3', '#FFF4EA'] }, { nombre: 'Naranja', banda: '#F26A1B', tinta: '#fff', tierra: '#FFF6E4', casas: '#F5E5C8', parque: '#CBE6A8', rio: '#A9DDEB', calle: '#FFFFFF', borde: '#EBD9B6', ruta: '#0E7C86', pin: '#C1121F', campo: ['#FFE0B0', '#FFF6E4'] }],
    fondo(g, P, W, H) { liso(g, W, H, ...P.campo); g.strokeStyle = P.calle; g.globalAlpha = 0.55; g.lineWidth = 4 * U; g.beginPath(); for (let y = 8 * U; y < H; y += 26 * U) { g.moveTo(0, y); g.lineTo(W, y + 5 * U); } for (let x = 12 * U; x < W; x += 30 * U) { g.moveTo(x, 0); g.lineTo(x - 6 * U, H); } g.stroke(); g.globalAlpha = 1; }
  };

  /* ================= Encuesta ================= */
  const OPCIONES = [['Sí', 'Obvio que sí'], ['Tal cual', 'Mi caso'], ['Un poquito', 'Demasiado'], ['Hoy', 'Todos los días'], ['Me pasó', 'Me va a pasar']];
  const hacerEncuesta = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 91, [['moderna', 800], ['figtree', 700], ['alegre', 400]]), w = 78 * U, q = mide(c, e, l.texto, f, 66, 30, 7.4, 1.14), h = 7 * U + q.alto + 24.6 * U;
    const p = pieza('encuesta|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.3)', 2.8 * U, 0, 1.1 * U);
      g.fillStyle = degradado(g, 0, 0, w, h, ...P.fondo); caja(g, 0, 0, w, h, 4.4 * U); g.fill(); sinSombra(g);
      g.fillStyle = P.tinta; g.textAlign = 'center'; renglones(g, q, f, w / 2, 4 * U, 1.14);
    }, 5 * U);
    return { p, w, h, y: 7 * U + q.alto, tam: q.tam };
  };
  objetos.encuesta = {
    simple: true, mide: hacerEncuesta,
    pinta(c, e, l, o) {
      const v = hacerEncuesta(c, e, l), P = e.pal, op = de(OPCIONES, l), gana = cual(l, 2), pc = 58 + Math.floor(azar(l.n + 3, 911) * 38), k = suave((o.s - 0.35) / 0.9);
      fresco(c, v, o, 0, 0.8);
      const z = mezcla(0.8, 1, rebote(o.s / 0.32)); c.scale(z, z); c.globalAlpha *= lim(o.s / 0.1);
      c.translate(-v.w / 2 + 5 * U, -v.h / 2 + v.y);
      op.forEach((x, j) => {
        const w = v.w - 10 * U, y = j * 10.4 * U, val = (j === gana ? pc : 100 - pc) * k;
        c.save(); caja(c, 0, y, w, 8.8 * U, 2.6 * U); c.fillStyle = P.riel; c.fill(); c.clip(); c.fillStyle = j === gana ? P.gana : P.otra; c.fillRect(0, y, w * val / 100, 8.8 * U); c.restore();
        c.textBaseline = 'middle'; c.fillStyle = P.letra; c.textAlign = 'left'; c.font = tipo(4.1 * U, 'figtree', 700); c.fillText(x, 3 * U, y + 4.6 * U); c.textAlign = 'right'; c.fillText(Math.round(val) + ' %', w - 3 * U, y + 4.6 * U);
      });
      c.textAlign = 'center'; c.globalAlpha *= 0.75; c.fillStyle = P.tinta; c.font = tipo(2.7 * U, 'figtree', 500); c.fillText((900 + Math.floor(azar(l.n + 3, 912) * 8000) + Math.floor(o.s * 23)).toLocaleString('es-CO') + ' votos', v.w / 2 - 5 * U, 22.4 * U);
    }
  };
  estilos.encuesta = {
    nombre: 'Encuesta', suelto: true, fuentes: ['moderna', 'alegre'],
    paletas: [{ nombre: 'Atardecer', fondo: ['#FF7A45', '#E0338A'], tinta: '#fff', riel: 'rgba(255,255,255,.28)', gana: '#fff', otra: 'rgba(255,255,255,.55)', letra: '#5A0E3A', base: '#2B0A2E', aire: ['#FF6A3D', '#C2187A', '#5A1FA8'] }, { nombre: 'Blanca', fondo: ['#fff', '#F4F4F8'], tinta: '#15171D', riel: '#E6E8EF', gana: '#8FB4FF', otra: '#CBD9F7', letra: '#15171D', base: '#C8D8FF', aire: ['#8FB0FF', '#FFE0F0', '#C4F5E6'] }, { nombre: 'Noche', fondo: ['#23263A', '#10121D'], tinta: '#fff', riel: '#343A55', gana: '#2FD6A3', otra: '#4B5478', letra: '#fff', base: '#090B12', aire: ['#1B3A5E', '#3A1B5E'] }, { nombre: 'Limón', fondo: ['#F4FF7A', '#B8E986'], tinta: '#1B2A05', riel: 'rgba(0,0,0,.12)', gana: '#7ACB2C', otra: '#A8D86A', letra: '#1B2A05', base: '#DDF58A', aire: ['#B6E34B', '#FFF7A8', '#7BE0AD'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Correo ================= */
  const hacerCorreo = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 500, l.n), w = 84 * U, q = mide(c, e, l.texto, f, 74, 34, 6.6, 1.24, { parejo: false }), h = 19.4 * U + q.alto + 13 * U;
    const p = pieza('correo|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.34)', 3 * U, 0, 1.3 * U);
      g.fillStyle = P.hoja; caja(g, 0, 0, w, h, 2.4 * U); g.fill(); sinSombra(g);
      g.save(); g.clip(); g.fillStyle = P.barra; g.fillRect(0, 0, w, 6.6 * U); g.restore();
      g.textBaseline = 'middle'; g.fillStyle = P.tintaBarra; g.font = tipo(3 * U, 'figtree', 700); g.fillText('Mensaje nuevo', 4 * U, 3.5 * U);
      g.strokeStyle = P.tintaBarra; g.lineWidth = 0.42 * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(w - 5.4 * U, 2.4 * U); g.lineTo(w - 3.4 * U, 4.4 * U); g.moveTo(w - 3.4 * U, 2.4 * U); g.lineTo(w - 5.4 * U, 4.4 * U); g.moveTo(w - 11.4 * U, 4.2 * U); g.lineTo(w - 9.2 * U, 4.2 * U); g.stroke();
      [['Para', quien(e)], ['Asunto', e.titulo || 'Tu canción']].forEach(([a, b], k) => { const y = (9.6 + k * 5.8) * U; g.fillStyle = P.tenue; g.font = tipo(3.1 * U, 'figtree', 500); g.fillText(a, 4 * U, y); const x = 4 * U + g.measureText(a + '  ').width; g.fillStyle = P.tinta; g.font = tipo(3.1 * U, 'figtree', 700); g.fillText(LT.recorta(g, b, w - x - 5 * U), x, y); g.fillStyle = P.linea; g.fillRect(4 * U, y + 2.7 * U, w - 8 * U, 0.2 * U); });
      const y = h - 6.8 * U; g.fillStyle = P.acento; caja(g, 4 * U, y - 3.4 * U, 21 * U, 6.8 * U, 3.4 * U); g.fill(); g.fillStyle = P.tintaAcento; g.textAlign = 'center'; g.font = tipo(3.4 * U, 'figtree', 700); g.fillText('Enviar', 14.5 * U, y + 0.1 * U);
      g.strokeStyle = P.tenue; g.lineWidth = 0.5 * U; g.beginPath(); g.arc(33 * U, y - 0.6 * U, 1.5 * U, Math.PI, 0); g.lineTo(34.5 * U, y + 1.4 * U); g.arc(32.6 * U, y + 1.4 * U, 1.9 * U, 0, Math.PI); g.lineTo(30.7 * U, y - 1 * U); g.stroke();
      caja(g, 40 * U, y - 2 * U, 5 * U, 4 * U, 0.7 * U); g.stroke(); g.beginPath(); g.moveTo(40.6 * U, y + 1.4 * U); g.lineTo(42 * U, y - 0.4 * U); g.lineTo(43 * U, y + 0.7 * U); g.lineTo(43.8 * U, y); g.lineTo(44.6 * U, y + 1 * U); g.stroke();
    }, 5 * U);
    return { p, w, h, q, f, tam: q.tam };
  };
  objetos.correo = {
    mide: hacerCorreo,
    pinta(c, e, l, o) {
      const { p, w, h, q, f } = hacerCorreo(c, e, l), P = e.pal, k = (o.s - 0.05) / (o.voz * 0.75), z = mezcla(0.9, 1, sale(o.s / 0.14));
      c.scale(z, z); c.globalAlpha *= lim(o.s / 0.06);
      pon(c, p, 0, 0);
      c.translate(-w / 2, -h / 2);
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.tinta; c.font = tipo(q.tam, f.fam, f.peso);
      let ult = 0; const filas = tecleado(q.filas, k);
      filas.forEach((r, j) => { if (r) { ult = j; c.fillText(r, 4 * U, 19.8 * U + q.tam * q.alt * (j + 0.5)); } });
      if (k < 1.1 || Math.floor(e.t * 2) % 2) c.fillRect(4.3 * U + c.measureText(filas[ult]).width, 19.8 * U + q.tam * (q.alt * (ult + 0.5) - 0.5), 0.36 * U, q.tam);
    }
  };
  estilos.correo = {
    nombre: 'Correo', suelto: true,
    paletas: [{ nombre: 'Clara', hoja: '#fff', barra: '#2B303B', tintaBarra: '#fff', tinta: '#16181D', tenue: '#7C8390', linea: '#E7E9EE', acento: '#1C6BF2', tintaAcento: '#fff', base: '#CFE0FF', aire: ['#8FB4FF', '#FFE1C7', '#D3C2FF'] }, { nombre: 'Oscura', hoja: '#1D2027', barra: '#0F1116', tintaBarra: '#E9ECF3', tinta: '#fff', tenue: '#8C94A5', linea: '#30353F', acento: '#FFB020', tintaAcento: '#1D1300', base: '#0A0C10', aire: ['#22305A', '#4A2A12'] }, { nombre: 'Rosada', hoja: '#FFF7FA', barra: '#E0245E', tintaBarra: '#fff', tinta: '#3A0A1E', tenue: '#B07C90', linea: '#F6D7E1', acento: '#E0245E', tintaAcento: '#fff', base: '#FFC2D6', aire: ['#FF7FA8', '#FFE6D0', '#CDB4FF'] }, { nombre: 'Verde', hoja: '#F8FFF6', barra: '#14532D', tintaBarra: '#E7FBE6', tinta: '#0F2A18', tenue: '#6B8C74', linea: '#D8EBD6', acento: '#16A34A', tintaAcento: '#fff', base: '#BEE8B8', aire: ['#5CC77A', '#F3FFC9', '#7AD9D0'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Hoja de cálculo ================= */
  const acomodaHoja = (c, e, l) => {
    const f = e.letra('figtree', 700, l.n), palabras = l.texto.split(/\s+/).filter(Boolean), cols = palabras.length <= 4 ? 2 : palabras.length > 9 ? 4 : 3, filas = Math.ceil(palabras.length / cols);
    let tam = 6.6 * U * e.k, anchos;
    for (;; tam *= 0.95) { c.font = tipo(tam, f.fam, f.peso); anchos = Array.from({ length: cols }, (_, k) => Math.max(13 * U, ...palabras.filter((_, j) => j % cols === k).map(x => c.measureText(x).width + 4 * U))); if (anchos.reduce((a, b) => a + b, 0) <= 80 * U || tam < 3 * U) break; }
    const alto = tam * Math.max(1.6, LT.altoDe(f.fam, f.peso) * 1.05), w = 7 * U + anchos.reduce((a, b) => a + b, 0), h = 12.4 * U + filas * alto;
    return { f, palabras, cols, filas, tam, anchos, alto, w, h };
  };
  const hacerHoja = (c, e, l) => {
    const P = e.pal, q = acomodaHoja(c, e, l), { w, h } = q;
    const p = pieza('hoja|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.32)', 2.8 * U, 0, 1.2 * U);
      g.fillStyle = P.hoja; caja(g, 0, 0, w, h, 1.4 * U); g.fill(); sinSombra(g);
      g.save(); g.clip();
      g.fillStyle = P.acento; g.fillRect(0, 0, w, 1.2 * U);
      g.fillStyle = P.cab; g.fillRect(0, 7.6 * U, w, 4.8 * U); g.fillRect(0, 7.6 * U, 7 * U, h);
      g.fillStyle = P.tenue; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(3 * U, 'figtree', 700);
      let x = 7 * U; q.anchos.forEach((a, k) => { g.fillText('ABCD'[k], x + a / 2, 10.1 * U); x += a; });
      for (let k = 0; k < q.filas; k++) g.fillText(String(Math.max(0, l.n) * 3 + k + 1), 3.5 * U, 12.4 * U + q.alto * (k + 0.5));
      g.fillStyle = P.linea; x = 7 * U; g.fillRect(x, 7.6 * U, 0.2 * U, h); q.anchos.forEach(a => { x += a; g.fillRect(x, 7.6 * U, 0.2 * U, h); }); for (let k = 0; k <= q.filas; k++) g.fillRect(0, 12.4 * U + q.alto * k, w, 0.2 * U); g.fillRect(0, 7.6 * U, w, 0.2 * U);
      g.restore();
    }, 5 * U);
    return { p, w, h, q, tam: q.tam };
  };
  objetos.hoja = {
    mide: hacerHoja,
    pinta(c, e, l, o) {
      const v = hacerHoja(c, e, l), { q } = v, P = e.pal, z = mezcla(0.88, 1, sale(o.s / 0.16)), N = q.palabras.length, van = l.ws && l.ws.length === N ? l.ws.filter(w => o.s >= w.i - 0.04).length - 1 : Math.floor(o.s / Math.max(0.3, o.voz * 0.85) * N), k = lim(van, 0, N - 1);
      c.scale(z, z); c.globalAlpha *= lim(o.s / 0.07);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = P.tinta; c.font = tipo(3.2 * U, 'mono', 700); c.fillText(LT.recorta(c, `=CANTAR("${q.palabras[k]}")`, v.w - 14 * U), 9 * U, 4.7 * U);
      c.fillStyle = P.acento; c.font = tipo(3.6 * U, 'revista', 900); c.fillText('fx', 2.6 * U, 4.6 * U);
      c.font = tipo(q.tam, q.f.fam, q.f.peso);
      let sx = 0, sy = 0, sw = 0;
      q.palabras.forEach((x, j) => { if (j > k) return; const co = j % q.cols, fi = Math.floor(j / q.cols), px = 7 * U + q.anchos.slice(0, co).reduce((a, b) => a + b, 0), py = 12.4 * U + q.alto * fi; c.fillStyle = P.tinta; c.fillText(x, px + 2 * U, py + q.alto * 0.52); sx = px; sy = py; sw = q.anchos[co]; });
      c.strokeStyle = P.acento; c.lineWidth = 0.65 * U; c.strokeRect(sx + 0.1 * U, sy + 0.1 * U, sw, q.alto); c.fillStyle = P.acento; c.fillRect(sx + sw - 0.7 * U, sy + q.alto - 0.7 * U, 1.6 * U, 1.6 * U);
    }
  };
  estilos.hoja = {
    nombre: 'Hoja de cálculo', suelto: true, fuentes: ['revista'],
    paletas: [{ nombre: 'Verde', hoja: '#fff', cab: '#EEF1F0', linea: '#D3D9D6', tenue: '#66706B', tinta: '#15201A', acento: '#12804A', campo: ['#0F6B3E', '#0A4A2B'] }, { nombre: 'Azul', hoja: '#fff', cab: '#EDF1F9', linea: '#D2DBEA', tenue: '#5F6B82', tinta: '#131A28', acento: '#1D5FD0', campo: ['#1B4FAE', '#0E2D6B'] }, { nombre: 'Oscura', hoja: '#1C1F25', cab: '#272B33', linea: '#3A404B', tenue: '#9BA3B2', tinta: '#F2F4F8', acento: '#7BE07B', campo: ['#0C0E12', '#20252E'] }, { nombre: 'Rosada', hoja: '#FFF9FB', cab: '#FBE6EE', linea: '#F0CFDC', tenue: '#A86A83', tinta: '#3B0B20', acento: '#E0337A', campo: ['#F07AA6', '#C22A66'] }],
    fondo(g, P, W, H) { liso(g, W, H, ...P.campo); g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 0; x < W; x += 18 * U) g.fillRect(x, 0, 0.25 * U, H); for (let y = 0; y < H; y += 8 * U) g.fillRect(0, y, W, 0.25 * U); }
  };

  /* ================= Carta ================= */
  const hacerCarta = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 93, [['caveat', 700], ['cuaderno', 400], ['elite', 400], ['lapiz', 400]]), q = mide(c, e, l.texto, f, 58, 34, 7.8, 1.12), w = Math.max(60 * U, q.ancho + 17 * U), h = q.alto + 21 * U;
    const p = pieza('carta|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.36)', 2.8 * U, 0, 1.2 * U);
      g.fillStyle = P.papel; g.fillRect(0, 0, w, h); sinSombra(g);
      LT.grano(g, 0, 0, w, h, 240, ['rgba(120,90,50,.09)', 'rgba(255,255,255,.22)'], 0.5 * U, l.n + 9);
      // la orilla del correo aéreo
      g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(2.2 * U, 2.2 * U, w - 4.4 * U, h - 4.4 * U); g.clip('evenodd');
      for (let k = -Math.ceil(h / (3.4 * U)); k * 3.4 * U < w; k++) { if (((k % 4) + 4) % 4 > 2) continue; if (((k % 4) + 4) % 4 === 1) continue; g.fillStyle = ((k % 4) + 4) % 4 ? P.raya2 : P.raya1; g.beginPath(); const x = k * 3.4 * U; g.moveTo(x + h, 0); g.lineTo(x + h + 3.4 * U, 0); g.lineTo(x + 3.4 * U, h); g.lineTo(x, h); g.fill(); }
      g.restore();
      // la estampilla y el matasellos
      const ex = w - 16 * U, ey = 4.4 * U, ew = 10 * U, eh = 11.4 * U;
      g.fillStyle = '#fff'; g.fillRect(ex, ey, ew, eh); g.fillStyle = P.papel; for (let k = 0; k <= 7; k++) { for (const y of [ey, ey + eh]) { g.beginPath(); g.arc(ex + ew * k / 7, y, 0.46 * U, 0, TAU); g.fill(); } } for (let k = 0; k <= 8; k++) for (const x of [ex, ex + ew]) { g.beginPath(); g.arc(x, ey + eh * k / 8, 0.46 * U, 0, TAU); g.fill(); }
      g.fillStyle = degradado(g, ex, ey, ex + ew, ey + eh, ...de(P.sellos, l)); g.fillRect(ex + 1 * U, ey + 1 * U, ew - 2 * U, eh - 2 * U); g.fillStyle = 'rgba(255,255,255,.92)'; if (l.n % 2) LT.nota(g, ex + ew / 2, ey + eh / 2, 2.7 * U); else { LT.corazon(g, ex + ew / 2, ey + eh / 2, 2.4 * U); g.fill(); }
      g.strokeStyle = 'rgba(30,30,50,.5)'; g.lineWidth = 0.32 * U; g.beginPath(); g.arc(ex - 2.6 * U, ey + 6 * U, 5 * U, 0, TAU); g.moveTo(ex + 0.6 * U, ey + 6 * U); g.arc(ex - 2.6 * U, ey + 6 * U, 3.3 * U, 0, TAU); for (let k = 0; k < 4; k++) { const y = ey + (3.4 + k * 1.7) * U; g.moveTo(ex - 20 * U, y); for (let j = 0; j <= 10; j++) g.lineTo(ex - 20 * U + j * 1.24 * U, y + Math.sin(j * 1.25) * 0.5 * U); } g.stroke();
      g.fillStyle = 'rgba(30,30,50,.6)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(2 * U, 'elite'); g.fillText(LT.reloj(l.t), ex - 2.6 * U, ey + 6.1 * U);
      g.fillStyle = P.tinta; g.textAlign = 'left'; g.font = tipo(3.6 * U, 'caveat', 700); g.fillText('Para ti:', 6 * U, 8 * U);
      renglones(g, q, f, 7 * U, 15.4 * U, 1.12);
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.carta = simple(hacerCarta, (c, v, o) => { const k = sale(o.s / 0.42); pon(c, v.p, 0, (1 - k) * 34 * U, (1 - k) * -0.34, mezcla(0.7, 1, k), lim(o.s / 0.12)); });
  estilos.carta = {
    nombre: 'Carta', suelto: true, fuentes: ['cuaderno', 'lapiz'],
    paletas: [{ nombre: 'Correo aéreo', papel: '#FBF6EA', raya1: '#D7263D', raya2: '#1D4E9E', tinta: '#22314F', sellos: [['#FF8C61', '#CE6A85'], ['#5FA8D3', '#1B4965'], ['#90BE6D', '#43AA8B']], mesa: ['#A9764A', '#9B6A3F', '#5B3A1E'] }, { nombre: 'Kraft', papel: '#DDBB8C', raya1: '#7A3E1D', raya2: '#2F4A3A', tinta: '#2E1A0B', sellos: [['#E9C46A', '#E76F51'], ['#8AB17D', '#2A9D8F']], mesa: ['#3F4A4E', '#374145', '#20282B'] }, { nombre: 'Amor', papel: '#FFE9EF', raya1: '#E0245E', raya2: '#FF8FB1', tinta: '#7A0F38', sellos: [['#FF5C8A', '#B3003C'], ['#FFB3C6', '#FF4D6D']], mesa: ['#F2B8CB', '#EBA9BF', '#C27A95'] }, { nombre: 'Azul', papel: '#E4F0FB', raya1: '#0E6BA8', raya2: '#0A2472', tinta: '#0A2472', sellos: [['#FFD166', '#EF476F'], ['#A6E1FA', '#0E6BA8']], mesa: ['#D8C7AE', '#CDBA9F', '#A08A6C'] }],
    fondo: (g, P, W, H) => madera(g, W, H, P.mesa)
  };
  LT.gira.carta = 0.14;

  /* ================= Disco de vinilo ================= */
  const hacerVinilo = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 97, [['abril', 400], ['moderna', 800], ['disco', 400], ['lobster', 400], ['cartel', 400]]), a = 48 * U, q = mide(c, e, l.texto, f, 41, 32, 8.6, 1.08), w = 67 * U, col = de(P.tapas, l);
    const p = pieza('vinilo|' + clave(e, l), e.S, a, a, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 2.6 * U, 0.4 * U, 1 * U);
      g.fillStyle = degradado(g, 0, 0, a, a, col[0], col[1]); g.fillRect(0, 0, a, a); sinSombra(g);
      g.save(); g.beginPath(); g.rect(0, 0, a, a); g.clip(); g.fillStyle = col[2]; g.globalAlpha = 0.85; const t = cual(l, 3);
      if (t === 0) { g.beginPath(); g.arc(a * 0.8, a * 0.16, a * 0.3, 0, TAU); g.fill(); } else if (t === 1) for (let k = 0; k < 4; k++) g.fillRect(0, a * (0.8 + k * 0.05), a, a * 0.022); else { g.beginPath(); g.moveTo(a, 0); g.lineTo(a, a * 0.42); g.lineTo(a * 0.5, 0); g.fill(); }
      g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, 0.7 * U, a); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(a - 0.6 * U, 0, 0.6 * U, a); g.restore();
      g.fillStyle = P.tinta; g.textBaseline = 'middle'; g.font = tipo(2.7 * U, 'figtree', 700); g.fillText(LT.recorta(g, quien(e), a - 8 * U), 3.5 * U, 4.6 * U); g.textAlign = 'right'; g.globalAlpha = 0.8; g.fillText('33 rpm', a - 3 * U, a - 3.6 * U); g.globalAlpha = 1;
      g.textAlign = 'left'; renglones(g, q, f, 3.5 * U, 8 * U + (a - 15 * U - q.alto) / 2, 1.08);
    }, 4 * U);
    return { p, w, h: a, a, tam: q.tam };
  };
  objetos.vinilo = {
    simple: true, mide: hacerVinilo,
    pinta(c, e, l, o) {
      const v = hacerVinilo(c, e, l), P = e.pal, k = sale(o.s / 0.25), sal = suave((o.s - 0.12) / 0.5), r = 21.6 * U, col = de(P.tapas, l);
      c.scale(mezcla(0.8, 1, k), mezcla(0.8, 1, k)); c.globalAlpha *= lim(o.s / 0.09);
      const d = pieza(`acetato|${col[2]}`, e.S, 2 * r, 2 * r, (g, a) => { const m = a / 2; g.fillStyle = '#101014'; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill(); g.lineWidth = 0.12 * U; for (let j = 0; j < 15; j++) { g.strokeStyle = j % 4 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(m, m, m * (0.42 + j * 0.037), 0, TAU); g.stroke(); } for (const w of [0.5, 0.5 + Math.PI]) { g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(m, m); g.arc(m, m, m * 0.97, w, w + 0.42); g.fill(); } g.fillStyle = col[2]; g.beginPath(); g.arc(m, m, m * 0.36, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.6)'; LT.nota(g, m, m - m * 0.18, m * 0.1); g.fillStyle = '#F4F1E8'; g.beginPath(); g.arc(m, m, m * 0.04, 0, TAU); g.fill(); });
      c.save(); c.translate(-v.w / 2 + v.a / 2 + sal * (v.w - v.a / 2 - r), 0); c.rotate(e.t * 2.6); pon(c, d, 0, 0); c.restore();
      pon(c, v.p, -v.w / 2 + v.a / 2, 0);
    }
  };
  estilos.vinilo = {
    nombre: 'Disco de vinilo', suelto: true, fuentes: ['moderna', 'disco', 'cartel'],
    paletas: [{ nombre: 'Variados', tinta: '#fff', tapas: [['#E63946', '#8D0F22', '#FFB703'], ['#1D3557', '#0B1A2E', '#F1FA8C'], ['#2A9D8F', '#0F4C45', '#F4A261'], ['#7B2CBF', '#3C096C', '#FF9E00']], campo: ['#E9C46A', '#D9A441'] }, { nombre: 'Crema', tinta: '#2B1A10', tapas: [['#F4E3C1', '#E3C48F', '#C1440E'], ['#F7EDE2', '#E8D3B9', '#3D5A80']], campo: ['#7A4B2A', '#4E2E18'] }, { nombre: 'Negro', tinta: '#fff', tapas: [['#1A1A1F', '#050507', '#FF3366'], ['#23232B', '#0B0B0F', '#33E1ED']], campo: ['#D9D4CA', '#B9B2A4'] }, { nombre: 'Rosa', tinta: '#fff', tapas: [['#FF5DA2', '#B5179E', '#FEE440'], ['#F72585', '#7209B7', '#4CC9F0']], campo: ['#2B1050', '#7597DE'] }],
    fondo(g, P, W, H) { liso(g, W, H, ...P.campo); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 0.5 * U; for (let k = 1; k < 26; k++) { g.beginPath(); g.arc(W * 0.86, H * 0.9, k * 7 * U, 0, TAU); g.stroke(); } }
  };
  LT.gira.vinilo = 0.12;

  /* ================= Naipe ================= */
  const palo = (g, k, x, y, r) => {
    g.beginPath();
    if (k === 0) LT.corazon(g, x, y, r);
    else if (k === 1) { g.moveTo(x, y - r * 1.15); g.lineTo(x + r * 0.85, y); g.lineTo(x, y + r * 1.15); g.lineTo(x - r * 0.85, y); g.closePath(); } else if (k === 2) { for (const [a, b] of [[0, -0.52], [-0.55, 0.22], [0.55, 0.22]]) { g.moveTo(x + (a + 0.52) * r, y + b * r); g.arc(x + a * r, y + b * r, r * 0.52, 0, TAU); } g.moveTo(x, y); g.lineTo(x + r * 0.36, y + r * 1.05); g.lineTo(x - r * 0.36, y + r * 1.05); g.closePath(); } else { g.moveTo(x, y - r * 1.05); g.bezierCurveTo(x + r * 1.5, y + r * 0.05, x + r * 0.85, y + r * 0.95, x + r * 0.06, y + r * 0.4); g.lineTo(x + r * 0.36, y + r * 1.05); g.lineTo(x - r * 0.36, y + r * 1.05); g.lineTo(x - r * 0.06, y + r * 0.4); g.bezierCurveTo(x - r * 0.85, y + r * 0.95, x - r * 1.5, y + r * 0.05, x, y - r * 1.05); }
    g.fill();
  };
  const hacerNaipe = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 101, [['abril', 400], ['editorial', 400], ['vaquera', 400], ['alfa', 400]]), q = mide(c, e, l.texto, f, 46, 38, 8.4, 1.1), w = Math.max(44 * U, q.ancho + 15 * U), h = Math.max(42 * U, q.alto + 23 * U), k = cual(l, 4), col = k < 2 ? P.rojo : P.negro;
    const p = pieza('naipe|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.4)', 2.6 * U, 0, 1.1 * U);
      g.fillStyle = P.carta; caja(g, 0, 0, w, h, 3 * U); g.fill(); sinSombra(g);
      g.strokeStyle = col; g.globalAlpha = 0.35; g.lineWidth = 0.3 * U; caja(g, 6.6 * U, 2.6 * U, w - 13.2 * U, h - 5.2 * U, 1.6 * U); g.stroke();
      g.globalAlpha = 0.1; g.fillStyle = col; palo(g, k, w / 2, h / 2, Math.min(w, h) * 0.32); g.globalAlpha = 1;
      const rango = ['A', '7', 'K', 'Q', 'J', '10', '3', '9'][cual(l, 8)];
      for (const d of [0, 1]) { g.save(); if (d) { g.translate(w, h); g.rotate(Math.PI); } g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(5 * U, 'abril'); g.fillText(rango, 3.9 * U, 4.8 * U); palo(g, k, 3.9 * U, 9.8 * U, 1.7 * U); g.restore(); }
      g.fillStyle = col; g.textAlign = 'center'; renglones(g, q, f, w / 2, (h - q.alto) / 2, 1.1);
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.naipe = {
    simple: true, mide: hacerNaipe,
    pinta(c, e, l, o) {
      const v = hacerNaipe(c, e, l), P = e.pal, k = lim(o.s / 0.42), a = Math.cos((1 - sale(k)) * Math.PI);
      c.globalAlpha *= lim(o.s / 0.06); c.translate((1 - sale(k)) * 26 * U, 0); c.rotate((1 - sale(k)) * 0.5); c.scale(Math.max(0.02, Math.abs(a)), 1);
      if (a > 0) return pon(c, v.p, 0, 0);
      // de espaldas mientras se voltea
      c.fillStyle = P.dorso; caja(c, -v.w / 2, -v.h / 2, v.w, v.h, 3 * U); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.6 * U; caja(c, -v.w / 2 + 2 * U, -v.h / 2 + 2 * U, v.w - 4 * U, v.h - 4 * U, 2 * U); c.stroke();
    }
  };
  estilos.naipe = {
    nombre: 'Naipe', suelto: true, fuentes: ['editorial', 'vaquera'],
    paletas: [{ nombre: 'Clásico', carta: '#FFFEF9', rojo: '#C8102E', negro: '#15151B', dorso: '#C8102E', campo: ['#0F6B3E', '#07412A'] }, { nombre: 'Negro', carta: '#17171C', rojo: '#FF4D5E', negro: '#F4E9C9', dorso: '#2B2B33', campo: ['#5A0F1C', '#2A050B'] }, { nombre: 'Dorado', carta: '#FBF1D3', rojo: '#A4161A', negro: '#5C4306', dorso: '#8A6A12', campo: ['#1B263B', '#0D1321'] }, { nombre: 'Morado', carta: '#FFFFFF', rojo: '#D6246E', negro: '#4A1D96', dorso: '#4A1D96', campo: ['#6D28D9', '#2E1065'] }],
    fondo(g, P, W, H) { const m = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * 0.6); m.addColorStop(0, P.campo[0]); m.addColorStop(1, P.campo[1]); g.fillStyle = m; g.fillRect(0, 0, W, H); LT.grano(g, 0, 0, W, H, 2600, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.08)'], 0.42 * U, 27); }
  };
  LT.gira.naipe = 0.24;

  /* ================= Calendario ================= */
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const hacerCalendario = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 103, [['moderna', 800], ['marcador', 400], ['cartel', 400], ['alegre', 400]]), q = mide(c, e, l.texto, f, 56, 34, 8.6, 1.1), w = Math.max(54 * U, q.ancho + 11 * U), h = q.alto + 25 * U, n = Math.max(0, l.n);
    const p = pieza('calendario|' + clave(e, l), e.S, w, h, g => {
      for (const d of [1.6, 0.8]) { g.fillStyle = P.detras; g.fillRect(d * U, d * U, w - d * 0.4 * U, h); }
      sombra(g, e.S, 'rgba(0,0,0,.3)', 2.2 * U, 0, 0.9 * U);
      g.fillStyle = P.hoja; g.fillRect(0, 0, w, h); sinSombra(g);
      g.fillStyle = P.banda; g.fillRect(0, 0, w, 12 * U);
      g.fillStyle = P.tintaBanda; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(5.4 * U, 'moderna', 800); g.fillText(MESES[n % 12], w / 2, 7 * U);
      for (let k = 0; k < 6; k++) { const x = w * (k + 0.5) / 6; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x, 1.6 * U, 0.85 * U, 0, TAU); g.fill(); g.strokeStyle = '#D9DCE3'; g.lineWidth = 0.7 * U; g.beginPath(); g.moveTo(x, 1.4 * U); g.lineTo(x, -1.6 * U); g.stroke(); }
      g.fillStyle = P.tinta; renglones(g, q, f, w / 2, 15 * U, 1.1);
      g.fillStyle = P.banda; g.font = tipo(3.6 * U, 'figtree', 700); g.fillText(DIAS[(n * 3) % 7] + ' ' + (1 + (n * 5) % 28), w / 2, h - 4.4 * U);
      // esquina levantada
      const d = 6 * U; g.fillStyle = P.detras; g.beginPath(); g.moveTo(w, h - d); g.lineTo(w, h); g.lineTo(w - d, h); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(w, h - d); g.lineTo(w - d, h); g.lineTo(w - d * 0.95, h - d * 0.86); g.fill();
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.calendario = {
    simple: true, mide: hacerCalendario,
    pinta(c, e, l, o) {
      const v = hacerCalendario(c, e, l), P = e.pal, k = lim((o.s - 0.05) / 0.6), z = mezcla(0.9, 1, sale(o.s / 0.14));
      c.scale(z, z); c.globalAlpha *= lim(o.s / 0.07);
      pon(c, v.p, 0, 0);
      if (k >= 1) return;
      // la hoja de ayer se arranca y cae
      const q = entra(k); c.save(); c.translate(q * 20 * U, q * 46 * U); c.rotate(q * 0.9); c.globalAlpha *= 1 - q; c.fillStyle = P.hoja; c.fillRect(-v.w / 2, -v.h / 2 + 12 * U, v.w, v.h - 12 * U); c.fillStyle = P.detras; c.fillRect(-v.w / 2, -v.h / 2 + 12 * U, v.w, 0.6 * U); c.restore();
    }
  };
  estilos.calendario = {
    nombre: 'Calendario', suelto: true, fuentes: ['moderna', 'marcador', 'cartel', 'alegre'],
    paletas: [{ nombre: 'Rojo', hoja: '#fff', banda: '#E5322D', tintaBanda: '#fff', tinta: '#1B1B20', detras: '#DADDE3', pared: ['#8FC1E3', '#5A93BF'] }, { nombre: 'Azul', hoja: '#FCFDFF', banda: '#1F5FD6', tintaBanda: '#fff', tinta: '#0F1E40', detras: '#CFD9EC', pared: ['#FFD27F', '#F2A93B'] }, { nombre: 'Negro', hoja: '#1E1F25', banda: '#F6C445', tintaBanda: '#1B1400', tinta: '#fff', detras: '#3A3C46', pared: ['#5E6472', '#343843'] }, { nombre: 'Lila', hoja: '#FFF9FF', banda: '#8A4FFF', tintaBanda: '#fff', tinta: '#2B1055', detras: '#DCCBF7', pared: ['#FFC6E0', '#F28AB8'] }],
    fondo: (g, P, W, H) => { liso(g, W, H, ...P.pared); LT.grano(g, 0, 0, W, H, 700, ['rgba(0,0,0,.05)', 'rgba(255,255,255,.08)'], 0.6 * U, 43); }
  };
  LT.gira.calendario = 0.08;

  /* ================= Página de libro ================= */
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const hacerLibro = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 107, [['editorial', 400], ['revista', 900], ['elite', 400], ['abril', 400]]), q = mide(c, e, l.texto, f, 53, 40, 7.4, 1.26), w = Math.max(56 * U, q.ancho + 16 * U), h = q.alto + 25 * U, n = Math.max(0, l.n);
    const p = pieza('libro|' + clave(e, l), e.S, w, h, g => {
      g.fillStyle = P.tapa; caja(g, -1.4 * U, -1.2 * U, w + 2.8 * U, h + 2.4 * U, 0.9 * U); sombra(g, e.S, 'rgba(0,0,0,.4)', 2.8 * U, 0, 1.2 * U); g.fill(); sinSombra(g);
      for (const d of [0.9, 0.45]) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, w + d * U, h - (0.9 - d) * U); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(w + d * U - 0.12 * U, 0, 0.12 * U, h); }
      g.fillStyle = P.papel; g.fillRect(0, 0, w, h);
      LT.grano(g, 0, 0, w, h, 260, ['rgba(120,90,50,.08)', 'rgba(255,255,255,.2)'], 0.45 * U, l.n + 15);
      g.fillStyle = degradado(g, 0, 0, w, 0, [0, 'rgba(60,35,10,.32)'], [0.09, 'rgba(60,35,10,.07)'], [0.24, 'rgba(60,35,10,0)'], [1, 'rgba(60,35,10,.05)']); g.fillRect(0, 0, w, h);
      g.fillStyle = P.tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.75; g.font = tipo(3 * U, 'prensa', 700); g.fillText('Capítulo ' + ROMANOS[n % 12], w / 2 + 2 * U, 5.4 * U); g.globalAlpha = 1;
      g.fillStyle = P.adorno; g.fillRect(w / 2 - 9 * U, 9.4 * U, 9 * U, 0.2 * U); g.fillRect(w / 2 + 4 * U, 9.4 * U, 9 * U, 0.2 * U); estrella(g, w / 2 + 2 * U, 9.5 * U, 1.3 * U, 4, 0.36); g.fill();
      g.fillStyle = P.tinta; renglones(g, q, f, w / 2 + 2 * U, 13.4 * U, 1.26);
      g.globalAlpha = 0.65; g.font = tipo(2.8 * U, 'prensa', 700); g.fillText(String(21 + n * 2), w / 2 + 2 * U, h - 4 * U); g.globalAlpha = 1;
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.libro = simple(hacerLibro, (c, v, o) => { const k = sale(o.s / 0.36); c.translate(-v.w / 2, 0); c.scale(Math.max(0.03, k), 1); c.translate(v.w / 2, 0); pon(c, v.p, 0, 0, 0, 1, lim(o.s / 0.08)); });
  estilos.libro = {
    nombre: 'Página de libro', suelto: true, fuentes: ['editorial', 'revista'],
    paletas: [{ nombre: 'Novela', papel: '#F6EDD9', tinta: '#2B2118', adorno: '#9B2C2C', tapa: '#6B1F24', mesa: ['#7D5A3C', '#735237', '#3E2A1A'] }, { nombre: 'Cuento', papel: '#FFF9EE', tinta: '#26324F', adorno: '#E08E0B', tapa: '#1D4E89', mesa: ['#C9B08A', '#BFA47C', '#8E7450'] }, { nombre: 'Antiguo', papel: '#E3CFA4', tinta: '#3A2410', adorno: '#5B3A12', tapa: '#3A2412', mesa: ['#2F3B3A', '#293433', '#141B1B'] }, { nombre: 'De noche', papel: '#20232C', tinta: '#EDE6D3', adorno: '#F2C14E', tapa: '#0E1016', mesa: ['#3B2A4A', '#34243F', '#1B1224'] }],
    fondo: (g, P, W, H) => madera(g, W, H, P.mesa)
  };
  LT.gira.libro = 0.08;

  /* ================= Cinta de peligro ================= */
  const acomodaPeligro = (c, e, l) => {
    const f = varia(e, l, 109, [['anton', 400], ['cartel', 400], ['pesada', 400]]), q = mide(c, e, LT.may(l.texto, f), f, 62, 42, 8.8, 1.1), b = q.tam * Math.max(1.5, q.alt * 1.25);
    return { f, q, b, w: Math.max(66 * U, q.ancho + 26 * U), h: q.filas.length * b * 1.14 + 2 * U, tam: q.tam };
  };
  objetos.peligro = {
    mide: acomodaPeligro,
    pinta(c, e, l, o) {
      const v = acomodaPeligro(c, e, l), P = e.pal, N = v.q.filas.length;
      v.q.filas.forEach((r, k) => {
        const p = pieza(`peligro|${k}|` + clave(e, l), e.S, v.w, v.b, (g, w, h) => {
          sombra(g, e.S, 'rgba(0,0,0,.4)', 1.4 * U, 0, 0.7 * U); g.fillStyle = P.cinta; g.fillRect(0, 0, w, h); sinSombra(g);
          g.font = tipo(v.q.tam, v.f.fam, v.f.peso); const a = g.measureText(r).width, m = (w - a) / 2 - 2.4 * U;
          g.save(); g.beginPath(); g.rect(0, 0, m, h); g.rect(w - m, 0, m, h); g.clip(); g.fillStyle = P.raya; const d = h * 0.62; for (let x = -h; x < w + h; x += d * 2) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + d, h); g.lineTo(x + d + h * 0.7, 0); g.lineTo(x + h * 0.7, 0); g.fill(); } g.restore();
          g.fillStyle = P.raya; g.fillRect(0, h * 0.04, w, h * 0.045); g.fillRect(0, h * 0.915, w, h * 0.045);
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r, w / 2, h * 0.525);
          g.fillStyle = degradado(g, 0, 0, 0, h, [0, 'rgba(255,255,255,.26)'], [0.3, 'rgba(255,255,255,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.16)']); g.fillRect(0, 0, w, h);
        }, 3 * U);
        const lado = (k + l.n) % 2 ? 1 : -1, q = sale((o.s - k * 0.1) / 0.36); if (q <= 0) return;
        pon(c, p, lado * (1 - q) * 110 * U, (k - (N - 1) / 2) * v.b * 1.14, lado * (0.018 + azar(l.n + 3, k, 921) * 0.03));
      });
    }
  };
  estilos.peligro = {
    nombre: 'Cinta de peligro', suelto: true, fuentes: ['cartel', 'pesada'],
    paletas: [{ nombre: 'Amarilla', cinta: '#FFD60A', raya: '#111', pared: ['#8D949C', '#5B6169'] }, { nombre: 'Roja', cinta: '#FFFFFF', raya: '#D90429', pared: ['#2B2D42', '#14151F'] }, { nombre: 'Rosada', cinta: '#FF5DA2', raya: '#2B0A3D', pared: ['#3DD6C6', '#1A9C91'] }, { nombre: 'Verde', cinta: '#B8F500', raya: '#0B1F0A', pared: ['#23262B', '#0D0F12'] }],
    fondo(g, P, W, H) { liso(g, W, H, ...P.pared); LT.grano(g, 0, 0, W, H, 3000, ['rgba(0,0,0,.09)', 'rgba(255,255,255,.07)'], 0.55 * U, 47); }
  };
  LT.gira.peligro = 0.12;

  /* ================= Placa ================= */
  const hacerPlaca = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 113, [['cartel', 400], ['anton', 400], ['tablero', 400]]), q = mide(c, e, LT.may(l.texto, f), f, 58, 34, 10.4, 1.08), w = Math.max(58 * U, q.ancho + 15 * U), h = q.alto + 16 * U;
    const p = pieza('placa|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.45)', 2.6 * U, 0, 1.2 * U);
      g.fillStyle = degradado(g, 0, 0, w * 0.4, h, ...P.lata); caja(g, 0, 0, w, h, 2.8 * U); g.fill(); sinSombra(g);
      for (const [d, col] of [[0.18, 'rgba(255,255,255,.65)'], [0, P.tinta]]) { g.strokeStyle = col; g.lineWidth = 0.75 * U; caja(g, (1.7 + d) * U, (1.7 + d) * U, w - 3.4 * U, h - 3.4 * U, 1.7 * U); g.stroke(); }
      for (const [x, y] of [[0.16, 4.2 * U], [0.84, 4.2 * U], [0.16, h - 4.2 * U], [0.84, h - 4.2 * U]]) { g.fillStyle = '#C9CDD4'; g.beginPath(); g.arc(w * x, y, 1.15 * U, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 0.28 * U; g.beginPath(); g.moveTo(w * x - 0.7 * U, y - 0.3 * U); g.lineTo(w * x + 0.7 * U, y + 0.3 * U); g.stroke(); }
      g.fillStyle = P.tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(3 * U, 'figtree', 700); g.fillText(LT.recorta(g, quien(e).toLocaleUpperCase('es'), w * 0.56), w / 2, h - 4.2 * U); g.fillText('LETRERO', w / 2, 4.4 * U);
      const y = (h - q.alto) / 2; g.fillStyle = 'rgba(255,255,255,.75)'; renglones(g, q, f, w / 2 - 0.22 * U, y - 0.22 * U, 1.08); g.fillStyle = 'rgba(0,0,0,.35)'; renglones(g, q, f, w / 2 + 0.3 * U, y + 0.34 * U, 1.08); g.fillStyle = P.tinta; renglones(g, q, f, w / 2, y, 1.08);
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.placa = simple(hacerPlaca, (c, v, o) => { const k = sale(o.s / 0.16), g = o.s > 0.16 ? Math.exp(-(o.s - 0.16) * 7) * Math.sin(o.s * 46) * 0.035 : 0; pon(c, v.p, 0, 0, g, mezcla(1.8, 1, k), lim(o.s / 0.06)); });
  estilos.placa = {
    nombre: 'Placa de carro', suelto: true, fuentes: ['cartel', 'tablero'],
    paletas: [{ nombre: 'Amarilla', lata: ['#FFDD3C', '#F4B400'], tinta: '#141414', carro: ['#B3121D', '#5E060D'] }, { nombre: 'Blanca', lata: ['#FFFFFF', '#E4E7EC'], tinta: '#12325E', carro: ['#22262E', '#0A0C10'] }, { nombre: 'Azul', lata: ['#2D7DD2', '#134E93'], tinta: '#fff', carro: ['#E8E4DA', '#B7B1A3'] }, { nombre: 'Negra', lata: ['#2A2A30', '#0D0D10'], tinta: '#F6C445', carro: ['#F2F2F0', '#C4C6CA'] }],
    fondo(g, P, W, H) { liso(g, W, H, ...P.carro); g.fillStyle = degradado(g, 0, H * 0.2, 0, H * 0.36, 'rgba(255,255,255,0)', 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)'); g.fillRect(0, H * 0.2, W, H * 0.16); g.fillStyle = '#0B0C0F'; for (let y = H * 0.76; y < H * 0.92; y += 3.4 * U) g.fillRect(W * 0.08, y, W * 0.84, 1.9 * U); for (const x of [0.08, 0.92]) { const m = g.createRadialGradient(W * x, H * 0.68, 0, W * x, H * 0.68, 20 * U); m.addColorStop(0, 'rgba(255,250,225,.95)'); m.addColorStop(0.3, 'rgba(255,240,190,.5)'); m.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = m; g.fillRect(W * x - 20 * U, H * 0.68 - 20 * U, 40 * U, 40 * U); } }
  };
  LT.gira.placa = 0.1;

  /* ================= Letrero de madera ================= */
  const hacerMadera = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 127, [['vaquera', 400], ['alfa', 400], ['lobster', 400], ['pincel', 400]]), q = mide(c, e, l.texto, f, 60, 36, 8.6, 1.14), w = Math.max(50 * U, q.ancho + 14 * U), a = q.alto + 9.6 * U, h = a + 9 * U;
    const p = pieza('madera|' + clave(e, l), e.S, w, h, g => {
      g.strokeStyle = P.cuerda; g.lineWidth = 0.95 * U; g.lineCap = 'round';
      for (const x of [w * 0.16, w * 0.84]) { g.beginPath(); g.moveTo(w / 2 + (x - w / 2) * 0.35, -2 * U); g.lineTo(x, 11.6 * U); g.stroke(); }
      g.save(); g.translate(0, 9 * U);
      sombra(g, e.S, 'rgba(0,0,0,.45)', 2.6 * U, 0, 1.4 * U); g.fillStyle = P.tabla[0]; caja(g, 0, 0, w, a, 1.2 * U); g.fill(); sinSombra(g); g.clip();
      const filas = Math.max(2, Math.round(a / (8.5 * U)));
      for (let k = 0; k < filas; k++) {
        const y = a * k / filas; g.fillStyle = P.tabla[azar(l.n + 5, k, 931) > 0.5 ? 0 : 1]; g.fillRect(0, y, w, a / filas + 1);
        g.strokeStyle = P.veta; for (let j = 0; j < 8; j++) { const yy = y + azar(l.n + 5, k * 9 + j, 932) * a / filas, d = (azar(l.n + 5, k * 9 + j, 933) - 0.5) * 2.2 * U; g.globalAlpha = 0.16 + azar(j, k, 934) * 0.24; g.lineWidth = (0.12 + azar(j, k, 935) * 0.26) * U; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + d, w * 0.65, yy - d, w, yy + d * 0.5); g.stroke(); }
        g.globalAlpha = 0.55; g.fillStyle = P.veta; if (k) g.fillRect(0, y - 0.18 * U, w, 0.36 * U); g.globalAlpha = 1;
      }
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1 * U; caja(g, 0, 0, w, a, 1.2 * U); g.stroke();
      for (const x of [w * 0.16, w * 0.84]) { g.fillStyle = '#4B4B50'; g.beginPath(); g.arc(x, 2.6 * U, 0.95 * U, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - 0.25 * U, 2.3 * U, 0.3 * U, 0, TAU); g.fill(); }
      // la letra va tallada: luz abajo, sombra arriba
      g.textAlign = 'center'; const y = (a - q.alto) / 2 + 0.5 * U; g.fillStyle = 'rgba(255,240,210,.55)'; renglones(g, q, f, w / 2 + 0.16 * U, y + 0.28 * U, 1.14); g.fillStyle = 'rgba(0,0,0,.55)'; renglones(g, q, f, w / 2 - 0.12 * U, y - 0.2 * U, 1.14); g.fillStyle = P.letra; renglones(g, q, f, w / 2, y, 1.14);
      g.restore();
    }, 6 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.madera = {
    simple: true, mide: hacerMadera,
    pinta(c, e, l, o) { const v = hacerMadera(c, e, l), k = brincoSuave(o.s); c.translate(0, -(1 - k) * 60 * U); c.translate(0, -v.h / 2); c.rotate(Math.sin(e.t * 1.9 + l.n) * (0.025 + 0.13 * Math.exp(-o.s * 1.6))); c.translate(0, v.h / 2); pon(c, v.p, 0, 0, 0, 1, lim(o.s / 0.05)); }
  };
  const brincoSuave = s => { const k = lim(s / 0.5); return 1 - Math.exp(-6 * k) * Math.cos(k * 7) * (1 - k); };
  estilos.madera = {
    nombre: 'Letrero de madera', suelto: true, fuentes: ['vaquera', 'pincel'],
    paletas: [{ nombre: 'Roble', tabla: ['#C48A4E', '#B67B40'], veta: '#5E3614', letra: '#3A1E08', cuerda: '#D9C08C', cielo: ['#7EC8F2', '#E6F6FF'], campo: '#7DB84B' }, { nombre: 'Oscura', tabla: ['#5B3A26', '#4C2F1E'], veta: '#1E1009', letra: '#F1D9A8', cuerda: '#B79A66', cielo: ['#2C2A5A', '#F08A5D'], campo: '#2E3B2E' }, { nombre: 'Blanca', tabla: ['#EFE9DD', '#E2DACA'], veta: '#9C907A', letra: '#1D5C6E', cuerda: '#C2B08A', cielo: ['#9BE1F2', '#FFF6DC'], campo: '#F0D9A0' }, { nombre: 'Roja', tabla: ['#B5402E', '#A03525'], veta: '#4E120A', letra: '#FFF1D6', cuerda: '#D9C08C', cielo: ['#F7C873', '#FFF0CF'], campo: '#8AA84F' }],
    fondo(g, P, W, H) { const y = H * 0.74; g.fillStyle = degradado(g, 0, 0, 0, y, ...P.cielo); g.fillRect(0, 0, W, H); g.fillStyle = P.campo; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); g.bezierCurveTo(W * 0.3, y - 14 * U, W * 0.6, y + 8 * U, W, y - 7 * U); g.lineTo(W, H); g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y + 14 * U); g.bezierCurveTo(W * 0.4, y + 2 * U, W * 0.7, y + 20 * U, W, y + 8 * U); g.lineTo(W, H); g.fill(); }
  };

  /* ================= Avioneta ================= */
  const hacerPancarta = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 131, [['alegre', 400], ['titan', 400], ['caricatura', 400]]), q = mide(c, e, l.texto, f, 52, 24, 7.6, 1.08), bw = q.ancho + 9 * U, bh = q.alto + 5.4 * U;
    const p = pieza('pancarta|' + clave(e, l), e.S, bw, bh, g => {
      g.fillStyle = P.tela; g.beginPath(); g.moveTo(0, 0); g.lineTo(bw, 0); g.lineTo(bw - 3.4 * U, bh / 2); g.lineTo(bw, bh); g.lineTo(0, bh); g.closePath(); g.fill(); g.strokeStyle = P.borde; g.lineWidth = 0.7 * U; g.stroke();
      g.fillStyle = P.letra; g.textAlign = 'center'; renglones(g, q, f, bw / 2 - 0.6 * U, (bh - q.alto) / 2, 1.08);
    }, 2 * U);
    return { p, bw, bh, w: bw + 27 * U, h: Math.max(bh, 15 * U) + 5 * U, tam: q.tam };
  };
  objetos.pancarta = {
    simple: true, mide: hacerPancarta,
    pinta(c, e, l, o) {
      const v = hacerPancarta(c, e, l), P = e.pal, k = 1 - sale(o.s / 0.95), s = v.p.cv, N = 26, B = v.p.borde, y0 = Math.sin(e.t * 1.7 + l.n) * 0.9 * U;
      c.translate(-v.w / 2 + k * 120 * U, y0 - k * 6 * U); c.rotate(-0.02 + k * 0.05);
      // la tela ondea más hacia la punta
      const tw = v.bw + 2 * B, th = v.bh + 2 * B, x0 = 27 * U - B;
      for (let j = 0; j < N; j++) { const u = j / N, dy = Math.sin(u * 5.5 - e.t * 6.5) * 1.15 * U * (0.25 + u); c.drawImage(s, u * s.width, 0, s.width / N + 1, s.height, x0 + u * tw, -th / 2 + dy, tw / N + 0.7, th); }
      c.strokeStyle = 'rgba(40,40,50,.75)'; c.lineWidth = 0.28 * U; const d0 = Math.sin(-e.t * 6.5) * 0.29 * U; c.beginPath(); c.moveTo(19.5 * U, 0); c.lineTo(27 * U, -v.bh / 2 + d0); c.moveTo(19.5 * U, 0); c.lineTo(27 * U, v.bh / 2 + d0); c.stroke();
      // la avioneta mira a la izquierda
      c.fillStyle = P.avion[1]; c.beginPath(); c.moveTo(15.5 * U, -1 * U); c.lineTo(20.6 * U, -7 * U); c.lineTo(21.6 * U, -6.4 * U); c.lineTo(20 * U, 0.4 * U); c.closePath(); c.fill();
      c.fillStyle = degradado(c, 0, -4 * U, 0, 4 * U, P.avion[0], P.avion[1]); c.beginPath(); c.moveTo(1.6 * U, 0); c.bezierCurveTo(1.8 * U, -4.4 * U, 8 * U, -4.2 * U, 11 * U, -3.6 * U); c.lineTo(20.4 * U, -1 * U); c.lineTo(20.4 * U, 0.8 * U); c.bezierCurveTo(14 * U, 3.6 * U, 5 * U, 4 * U, 2.6 * U, 2.4 * U); c.closePath(); c.fill();
      c.fillStyle = '#CDEFFF'; c.beginPath(); c.moveTo(6.2 * U, -3.7 * U); c.quadraticCurveTo(8.6 * U, -7 * U, 12 * U, -3.5 * U); c.closePath(); c.fill();
      c.fillStyle = P.avion[2]; caja(c, 5.6 * U, 0.2 * U, 8.6 * U, 1.7 * U, 0.85 * U); c.fill(); c.fillStyle = P.avion[1]; caja(c, 4.6 * U, -7.2 * U, 9.4 * U, 1.4 * U, 0.7 * U); c.fill(); c.strokeStyle = P.avion[1]; c.lineWidth = 0.35 * U; c.beginPath(); c.moveTo(6.4 * U, -6 * U); c.lineTo(7 * U, 0.6 * U); c.moveTo(12.4 * U, -6 * U); c.lineTo(12.2 * U, 0.6 * U); c.stroke();
      c.fillStyle = '#26262C'; for (const x of [6.4, 9.6]) { c.beginPath(); c.arc(x * U, 5 * U, 1.1 * U, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(230,240,255,.55)'; c.beginPath(); c.ellipse(1.1 * U, -0.2 * U, 0.55 * U, (3.2 + 1.6 * Math.abs(Math.sin(e.t * 34))) * U, 0, 0, TAU); c.fill(); c.fillStyle = '#26262C'; c.beginPath(); c.arc(1.5 * U, -0.2 * U, 0.75 * U, 0, TAU); c.fill();
    }
  };
  estilos.pancarta = {
    nombre: 'Avioneta', suelto: true, fuentes: ['alegre', 'caricatura'],
    paletas: [{ nombre: 'Roja', tela: '#FFFDF5', borde: '#D7263D', letra: '#1B2A49', avion: ['#FF5964', '#B3121D', '#FFE74C'], cielo: ['#3FA9F5', '#CFEFFF'] }, { nombre: 'Amarilla', tela: '#FFF3B0', borde: '#0E6BA8', letra: '#0A2472', avion: ['#FFD23F', '#E08E0B', '#0E6BA8'], cielo: ['#7AD0E8', '#F2FBFF'] }, { nombre: 'Atardecer', tela: '#FFFFFF', borde: '#7A1F5C', letra: '#7A1F5C', avion: ['#7D5BA6', '#4A2A73', '#FFB86F'], cielo: ['#FF7E5F', '#FFE0B0'] }, { nombre: 'Noche', tela: '#1D2140', borde: '#7CF0FF', letra: '#F4F7FF', avion: ['#C9D6FF', '#6C7BC0', '#7CF0FF'], cielo: ['#0B1030', '#3B3F8F'] }],
    fondo(g, P, W, H) { g.fillStyle = degradado(g, 0, 0, 0, H, ...P.cielo); g.fillRect(0, 0, W, H); const n = LT.nube(1, '#ffffff', '#dfeaf7'); for (let k = 0; k < 6; k++) pon(g, n, azar(k, 941) * W, (0.1 + azar(k, 942) * 0.8) * H, 0, 0.8 + azar(k, 943) * 0.9, 0.8); }
  };

  /* ================= Claqueta ================= */
  const hacerClaqueta = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 137, [['marcador', 400], ['apuntes', 400], ['gochi', 400]]), w = 74 * U, q = mide(c, e, l.texto, f, 64, 32, 8.4, 1.1), h = 16 * U + q.alto + 13 * U, n = Math.max(0, l.n);
    const franjas = (g, x, y, a, b) => { g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); g.fillStyle = P.negro; g.fillRect(x, y, a, b); g.fillStyle = P.blanco; for (let k = -1; k < 9; k++) { g.beginPath(); g.moveTo(x + k * 10.6 * U, y + b); g.lineTo(x + k * 10.6 * U + 5.3 * U, y + b); g.lineTo(x + k * 10.6 * U + 9.6 * U, y); g.lineTo(x + k * 10.6 * U + 4.3 * U, y); g.fill(); } g.restore(); };
    const p = pieza('claqueta|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 2.8 * U, 0, 1.2 * U); g.fillStyle = P.negro; caja(g, 0, 8 * U, w, h - 8 * U, 1.4 * U); g.fill(); sinSombra(g);
      franjas(g, 0, 8 * U, w, 6.4 * U);
      g.fillStyle = P.tiza; g.textAlign = 'left'; renglones(g, q, f, 5 * U, 16.4 * U, 1.1);
      const y = h - 11 * U; g.fillStyle = P.linea; g.fillRect(3 * U, y, w - 6 * U, 0.25 * U); for (const x of [w / 3, w * 2 / 3]) g.fillRect(x, y, 0.25 * U, 9 * U);
      [['ESCENA', String(1 + Math.floor(n / 4))], ['TOMA', String(1 + n % 4)], ['MINUTO', LT.reloj(l.t)]].forEach(([a, b], k) => { const x = w * k / 3 + 4 * U; g.textBaseline = 'middle'; g.globalAlpha = 0.65; g.font = tipo(2.1 * U, 'figtree', 700); g.fillStyle = P.tiza; g.fillText(a, x, y + 2.5 * U); g.globalAlpha = 1; g.font = tipo(4.4 * U, 'marcador'); g.fillText(b, x, y + 6.4 * U); });
    }, 5 * U);
    const t = pieza('claqueta-t|' + P.nombre, e.S, w, 6.4 * U, g => franjas(g, 0, 0, w, 6.4 * U), 1 * U);
    return { p, t, w, h, tam: q.tam };
  };
  objetos.claqueta = {
    simple: true, mide: hacerClaqueta,
    pinta(c, e, l, o) {
      const v = hacerClaqueta(c, e, l), z = mezcla(0.8, 1, rebote(o.s / 0.26)), a = o.s < 0.28 ? -0.42 : o.s < 0.38 ? -0.42 * (1 - (o.s - 0.28) / 0.1) : -0.05 * Math.abs(Math.sin((o.s - 0.38) * 14)) * Math.exp(-(o.s - 0.38) * 7);
      c.scale(z, z); c.globalAlpha *= lim(o.s / 0.08);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2 + 1.6 * U, -v.h / 2 + 7.6 * U); c.rotate(a);
      pon(c, v.t, v.w / 2 - 1.6 * U, -3.2 * U);
      c.rotate(-a); c.fillStyle = '#B9BEC8'; c.beginPath(); c.arc(0.6 * U, 0.4 * U, 1.3 * U, 0, TAU); c.fill();
    }
  };
  estilos.claqueta = {
    nombre: 'Claqueta de cine', suelto: true, fuentes: ['marcador', 'apuntes'],
    paletas: [{ nombre: 'Clásica', negro: '#1B1C20', blanco: '#F6F4EE', tiza: '#F6F4EE', linea: 'rgba(255,255,255,.35)', noche: ['#0E0B14', '#F6C445', '#D7263D'] }, { nombre: 'Color', negro: '#14213D', blanco: '#FCA311', tiza: '#FFFFFF', linea: 'rgba(255,255,255,.35)', noche: ['#06080F', '#3A86FF', '#FCA311'] }, { nombre: 'Blanca', negro: '#FFFFFF', blanco: '#1B1C20', tiza: '#1B1C20', linea: 'rgba(0,0,0,.25)', noche: ['#1D0F2B', '#FF5DA2', '#7CF0FF'] }, { nombre: 'Roja', negro: '#7A0F1C', blanco: '#FFE8D6', tiza: '#FFE8D6', linea: 'rgba(255,232,214,.35)', noche: ['#12060A', '#FF7A45', '#FFD27F'] }],
    fondo: (g, P, W, H) => luces(g, W, H, P.noche[0], P.noche.slice(1), 38)
  };
  LT.gira.claqueta = 0.1;

  /* ================= Holograma ================= */
  const hacerHolo = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 139, [['futuro', 800], ['tablero', 400], ['ancha', 800]]), q = mide(c, e, l.texto, f, 64, 38, 9.6, 1.16), w = q.ancho + 9 * U, h = q.alto + 15 * U;
    const p = pieza('holo|' + clave(e, l), e.S, w, q.alto + 4 * U, (g, a, b) => {
      g.textAlign = 'center'; g.lineJoin = 'round';
      sombra(g, e.S, P.luz, 2.6 * U); g.fillStyle = P.luz; g.globalAlpha = 0.55; renglones(g, q, f, a / 2, 2 * U, 1.16); sinSombra(g); g.globalAlpha = 1;
      g.fillStyle = degradado(g, 0, 2 * U, 0, b, '#FFFFFF', P.luz, P.otra); renglones(g, q, f, a / 2, 2 * U, 1.16);
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.16 * U; renglones(g, q, f, a / 2, 2 * U, 1.16, 'strokeText');
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.holo = {
    simple: true, mide: hacerHolo,
    pinta(c, e, l, o) {
      const v = hacerHolo(c, e, l), P = e.pal, k = sale(o.s / 0.4), s = v.p.cv, B = v.p.borde, tw = v.p.w + 2 * B, th = v.p.h + 2 * B, y0 = -v.h / 2, N = 20, paso = Math.floor(e.t * 15), falla = o.s < 0.45 || azar(Math.floor(e.t * 2.6), l.n, 954) > 0.82, alfa = c.globalAlpha * lim(o.s / 0.1);
      // el proyector y su cono de luz
      const y1 = v.h / 2 - 2.4 * U, g = c.createLinearGradient(0, y1, 0, y0);
      g.addColorStop(0, P.luz + 'AA'); g.addColorStop(1, P.luz + '00');
      c.globalAlpha = alfa * (0.5 + 0.08 * Math.sin(e.t * 19)); c.fillStyle = g; c.beginPath(); c.moveTo(-5 * U, y1); c.lineTo(5 * U, y1); c.lineTo(v.w * 0.54 * k, y0 + 2 * U); c.lineTo(-v.w * 0.54 * k, y0 + 2 * U); c.fill();
      c.globalAlpha = alfa; c.fillStyle = '#1A1F2B'; c.beginPath(); c.ellipse(0, y1 + 1.2 * U, 11 * U, 2.4 * U, 0, 0, TAU); c.fill(); c.fillStyle = P.luz; c.beginPath(); c.ellipse(0, y1 + 0.5 * U, 6.6 * U, 1.3 * U, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, y1 + 0.4 * U, 3.4 * U, 0.7 * U, 0, 0, TAU); c.fill();
      c.globalAlpha = alfa * (0.86 + 0.14 * azar(paso, l.n, 951)) * k;
      for (let j = 0; j < N; j++) { const u = j / N, salta = falla && azar(paso, j, 952) > 0.86 ? (azar(paso, j, 953) - 0.5) * 7 * U : 0; c.drawImage(s, 0, u * s.height, s.width, s.height / N, -tw / 2 + salta + (1 - k) * (j % 2 ? 9 : -9) * U, y0 - B + u * th, tw, th / N + 0.3); }
      // renglones que bajan
      c.globalAlpha = alfa * 0.26 * k; c.fillStyle = '#04121C'; const d = 0.95 * U, f0 = (e.t * 3.2 * U) % d; for (let y = y0 + f0; y < y0 + v.p.h; y += d) c.fillRect(-v.w / 2, y, v.w, d * 0.34);
    }
  };
  estilos.holo = {
    nombre: 'Holograma', suelto: true, fuentes: ['futuro', 'tablero', 'ancha'],
    paletas: [{ nombre: 'Celeste', luz: '#3FE0FF', otra: '#2A7BFF', base: '#040B18', aire: ['#0B3B66', '#123E7A'] }, { nombre: 'Verde', luz: '#5CFF9D', otra: '#12B886', base: '#03110B', aire: ['#0B5A3A', '#0F6B5A'] }, { nombre: 'Rosa', luz: '#FF7AE0', otra: '#9B5CFF', base: '#13051C', aire: ['#6B1670', '#3A1B8C'] }, { nombre: 'Ámbar', luz: '#FFC85C', otra: '#FF7A1A', base: '#140A02', aire: ['#6B3A08', '#7A1F10'] }],
    fondo(g, P, W, H) { manchas(g, W, H, P.base, P.aire); g.strokeStyle = P.luz; g.globalAlpha = 0.1; g.lineWidth = 0.2 * U; g.beginPath(); for (let x = 0; x < W; x += 9 * U) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 0; y < H; y += 9 * U) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); g.globalAlpha = 1; }
  };

  /* ================= Parche bordado ================= */
  const hacerParche = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 149, [['alfa', 400], ['lobster', 400], ['rechoncha', 400], ['sabor', 400]]), q = mide(c, e, l.texto, f, 58, 38, 9, 1.12), w = q.ancho + 17 * U, h = q.alto + 15 * U, tela = de(P.telas, l), t2 = cual(l, 2);
    const p = pieza('parche|' + clave(e, l), e.S, w, h, g => {
      const forma = d => { if (t2) { g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - d, h / 2 - d, 0, 0, TAU); } else caja(g, d, d, w - 2 * d, h - 2 * d, 6 * U - d * 0.6); };
      sombra(g, e.S, 'rgba(0,0,0,.42)', 1.9 * U, 0, 1 * U); g.fillStyle = tela[1]; forma(0); g.fill(); sinSombra(g);
      g.save(); forma(1.2 * U); g.clip(); g.fillStyle = tela[0]; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,.09)'; g.lineWidth = 0.18 * U; g.beginPath(); for (let x = -h; x < w; x += 0.62 * U) { g.moveTo(x, 0); g.lineTo(x + h, h); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); for (let x = 0; x < w + h; x += 0.9 * U) { g.moveTo(x, 0); g.lineTo(x - h, h); } g.stroke(); g.restore();
      // el borde de puntadas
      g.strokeStyle = tela[1]; g.lineWidth = 2.5 * U; forma(1.4 * U); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.setLineDash([0.32 * U, 0.42 * U]); g.lineWidth = 2.3 * U; forma(1.4 * U); g.stroke(); g.strokeStyle = tela[2]; g.lineWidth = 0.42 * U; g.setLineDash([1.7 * U, 0.9 * U]); forma(4 * U); g.stroke(); g.setLineDash([]);
      // la letra, con hilo
      const y = (h - q.alto) / 2, k = LT.lienzo(w * e.S, h * e.S), s = k.getContext('2d'); s.scale(e.S, e.S); s.textAlign = 'center'; s.lineJoin = 'round'; s.fillStyle = s.strokeStyle = tela[2]; s.lineWidth = q.tam * 0.03; renglones(s, q, f, w / 2, y, 1.12, 'strokeText'); renglones(s, q, f, w / 2, y, 1.12);
      s.globalCompositeOperation = 'source-atop'; s.lineWidth = 0.17 * U; for (const [col, d] of [['rgba(0,0,0,.2)', 0], ['rgba(255,255,255,.34)', 0.22 * U]]) { s.strokeStyle = col; s.beginPath(); for (let x = -h; x < w + h; x += 0.55 * U) { s.moveTo(x + d, 0); s.lineTo(x + d + h * 0.34, h); } s.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineJoin = 'round'; g.lineWidth = q.tam * 0.1; g.textAlign = 'center'; renglones(g, q, f, w / 2 + 0.2 * U, y + 0.34 * U, 1.12, 'strokeText'); g.drawImage(k, 0, 0, w, h);
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.parche = simple(hacerParche, (c, v, o) => { const k = sale(o.s / 0.2); pon(c, v.p, 0, 0, (1 - k) * -0.3, mezcla(1.5, 1, k), lim(o.s / 0.07)); });
  estilos.parche = {
    nombre: 'Parche bordado', suelto: true, fuentes: ['rechoncha', 'sabor'],
    paletas: [{ nombre: 'Variados', telas: [['#C1121F', '#FFD166', '#FFF3D6'], ['#1D4E89', '#F4A259', '#FFFFFF'], ['#2D6A4F', '#F2E8CF', '#FFE066'], ['#F4A261', '#264653', '#1B2F38']], jean: ['#2F4F7F', '#223B63'] }, { nombre: 'Negro', telas: [['#1C1C20', '#E5E5E5', '#FFFFFF'], ['#1C1C20', '#E63946', '#FFDDD9']], jean: ['#A98B5D', '#8E7348'] }, { nombre: 'Rosado', telas: [['#FF8FB1', '#7A1245', '#FFFFFF'], ['#FFF0F5', '#E0245E', '#E0245E']], jean: ['#6E8FBF', '#5577A8'] }, { nombre: 'Militar', telas: [['#6B7A3A', '#2F3618', '#F2E8CF'], ['#C8B27A', '#4A3F1E', '#3A3116']], jean: ['#4B5320', '#383F17'] }],
    fondo(g, P, W, H) { g.fillStyle = P.jean[0]; g.fillRect(0, 0, W, H); g.lineWidth = 0.3 * U; for (const [col, d] of [[P.jean[1], 0], ['rgba(255,255,255,.1)', 0.5 * U]]) { g.strokeStyle = col; g.beginPath(); for (let x = -H; x < W; x += 1.3 * U) { g.moveTo(x + d, 0); g.lineTo(x + d + H, H); } g.stroke(); } g.strokeStyle = '#E0A458'; g.lineWidth = 0.6 * U; g.setLineDash([2.6 * U, 1.3 * U]); for (const x of [W * 0.9, W * 0.93]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.setLineDash([]); }
  };
  LT.gira.parche = 0.16;

  /* ================= Imanes de nevera ================= */
  const acomodaImanes = (c, e, l) => {
    const f = varia(e, l, 151, [['titan', 400], ['rechoncha', 400], ['blanda', 700]]), q = mide(c, e, l.texto, f, 66, 44, 11, 1.14), aire = q.tam * 0.05, letras = [];
    c.font = tipo(q.tam, f.fam, f.peso);
    const esp = c.measureText(' ').width, an = r => [...r].reduce((a, x) => a + (x === ' ' ? esp : c.measureText(x).width + aire), 0);
    let ancho = 0;
    q.filas.forEach((r, k) => { const t = an(r); ancho = Math.max(ancho, t); let x = -t / 2; for (const s of r) { const w = s === ' ' ? esp : c.measureText(s).width + aire; if (s !== ' ') letras.push({ s, x: x + w / 2, y: q.tam * q.alt * (k + 0.5) - q.alto / 2, w }); x += w; } });
    return { f, q, letras, w: ancho + 4 * U, h: q.alto + 3 * U, tam: q.tam };
  };
  objetos.imanes = {
    mide: acomodaImanes,
    pinta(c, e, l, o) {
      const { f, q, letras } = acomodaImanes(c, e, l), P = e.pal, dura = Math.min((o.dice || o.voz) * 0.8, letras.length * 0.05 + 0.1);
      letras.forEach((v, k) => {
        const s = o.s - dura * k / letras.length; if (s <= 0) return;
        const [luz, col, oscuro] = P.imanes[Math.floor(azar(l.n + 3, k, 961) * P.imanes.length)], b = q.tam * 1.5;
        const p = pieza(`iman|${P.nombre}|${col}|${v.s}|${q.tam.toFixed(1)}|${f.fam}`, e.S, v.w + q.tam * 0.3, b, (g, a) => {
          g.font = tipo(q.tam, f.fam, f.peso); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
          sombra(g, e.S, 'rgba(0,0,0,.45)', 0.9 * U, 0.2 * U, 0.6 * U); g.fillStyle = g.strokeStyle = oscuro; g.lineWidth = q.tam * 0.05; g.strokeText(v.s, a / 2 + q.tam * 0.03, b / 2 + q.tam * 0.05); g.fillText(v.s, a / 2 + q.tam * 0.03, b / 2 + q.tam * 0.05); sinSombra(g);
          g.fillStyle = degradado(g, 0, b * 0.2, 0, b * 0.8, luz, col); g.fillText(v.s, a / 2, b / 2); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = q.tam * 0.018; g.strokeText(v.s, a / 2 - q.tam * 0.008, b / 2 - q.tam * 0.012);
        }, 2 * U);
        const m = rebote(s / 0.26); pon(c, p, v.x, v.y + (azar(l.n + 3, k, 962) - 0.5) * q.tam * 0.12, (azar(l.n + 3, k, 963) - 0.5) * 0.24 + (1 - lim(s / 0.26)) * 0.6, Math.max(0.01, mezcla(1.9, 1, lim(m))), lim(s / 0.05));
      });
    }
  };
  estilos.imanes = {
    nombre: 'Imanes de nevera', suelto: true, fuentes: ['rechoncha', 'blanda'],
    paletas: [{ nombre: 'Primarios', imanes: [['#FF7A70', '#E5322D', '#8E1310'], ['#6CB8FF', '#1F7BE0', '#0B4384'], ['#FFE46B', '#FFC21A', '#B07A00'], ['#7BE28A', '#22A745', '#0C5E22']], nevera: ['#F2F5F7', '#D3DADF'] }, { nombre: 'Dulces', imanes: [['#FFC2DE', '#FF6FAE', '#A82A66'], ['#C8F5E6', '#4FD1B0', '#1C7A63'], ['#D9C8FF', '#9B7BFF', '#5736B8'], ['#FFE7B0', '#FFB74A', '#A86A10']], nevera: ['#BFE8E2', '#93CFC7'] }, { nombre: 'Rojos', imanes: [['#FF8178', '#D7263D', '#7A0A1A'], ['#FFFFFF', '#F2EFEA', '#B9B2A6']], nevera: ['#2E3238', '#17191D'] }, { nombre: 'Azules', imanes: [['#8FD0FF', '#2F80ED', '#10428F'], ['#FFFFFF', '#E3EEFA', '#9DB4CE']], nevera: ['#F6D8A8', '#E3B878'] }],
    fondo(g, P, W, H) { g.fillStyle = degradado(g, 0, 0, W, H * 0.2, ...P.nevera); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(W * 0.12, 0, W * 0.05, H); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, H * 0.7, W, 0.8 * U); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(0, H * 0.7 + 0.8 * U, W, 0.5 * U); for (const [y, h] of [[0.42, 0.24], [0.73, 0.16]]) { sombra(g, 1, 'rgba(0,0,0,.35)', 1.6 * U, 0.6 * U, 0.6 * U); g.fillStyle = degradado(g, W * 0.9, 0, W * 0.945, 0, '#FDFDFD', '#9AA3AB'); caja(g, W * 0.9, H * y, W * 0.04, H * h, W * 0.02); g.fill(); sinSombra(g); } }
  };
  LT.gira.imanes = 0.05;

  /* ---------- Grupos y orden ---------- */
  LT.gruposEstilo = [
    ['Letra suelta', ['brillo', 'karaoke', 'cromo', 'globos', 'grafiti', 'comic', 'cintas', 'recortes', 'imanes', 'holo', 'gigante', 'sub']],
    ['Computador', ['marco', 'clasica', 'ventana', 'terminal', 'codigo', 'buscador', 'correo', 'hoja', 'juego', 'tele']],
    ['Celular', ['chat', 'llamada', 'voz', 'publi', 'encuesta', 'repro', 'avisos', 'mapa', 'lista']],
    ['Papel y objetos', ['notas', 'cuaderno', 'carta', 'libro', 'instante', 'calendario', 'vinilo', 'casete', 'naipe', 'parche', 'boleta', 'recibo', 'periodico', 'sello']],
    ['Calle y luces', ['neon', 'cartelera', 'claqueta', 'led', 'salidas', 'madera', 'peligro', 'placa', 'pancarta', 'tiza', 'oferta', 'senal']]
  ];
  LT.ordenEstilos = LT.gruposEstilo.flatMap(x => x[1]);
  Object.assign(LT.dosColores, {
    llamada: P => [P.fondo[0], '#25C35A'], mapa: P => [P.banda, P.ruta], encuesta: P => P.fondo, correo: P => [P.hoja, P.acento], hoja: P => [P.hoja, P.acento], carta: P => [P.raya1, P.raya2], vinilo: P => [P.tapas[0][0], P.tapas[1][0]], naipe: P => [P.carta, P.rojo],
    calendario: P => [P.banda, P.hoja], libro: P => [P.papel, P.tapa], peligro: P => [P.cinta, P.raya], placa: P => [P.lata[0], P.tinta], madera: P => [P.tabla[0], P.letra], pancarta: P => [P.avion[0], P.tela], claqueta: P => [P.negro, P.blanco], holo: P => [P.luz, P.otra],
    parche: P => [P.telas[0][0], P.telas[0][1]], imanes: P => [P.imanes[0][1], P.imanes[1][1]]
  });
})();
