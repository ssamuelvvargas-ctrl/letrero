'use strict';
/* Letrero: más estilos. Pantallas, celular y letras sueltas. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, rebote, suave, azar, elige, caja, estrella, degradado, pieza, pon, tipo, sombra, sinSombra } = LT;
  const { simple, varia, de, mide, renglones, recuadro, manchas, rayosSol, trama } = LT.piezas, { objetos, estilos } = LT, TAU = Math.PI * 2;

  /* Texto que aparece letra por letra: cuántas letras tocan en cada renglón. */
  const tecleado = (filas, k) => { let n = Math.floor(lim(k) * filas.reduce((s, r) => s + r.length, 0) + 1e-6); return filas.map(r => { const a = r.slice(0, Math.max(0, n)); n -= r.length; return a; }); };
  const quien = e => (e.artista ? LT.primerArtista(e.artista) : 'Letrero');
  const inicial = e => (quien(e).match(/[\p{L}\p{N}]/u) || ['L'])[0].toLocaleUpperCase('es');
  /* Cara redonda: un pedazo de la imagen o la inicial del artista. */
  const cara = (c, e, l, x, y, r, a, b) => {
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (e.imagen) recuadro(c, e.imagen, x - r, y - r, 2 * r, 2 * r, { n: 0 }, 0); else {
      c.fillStyle = degradado(c, x - r, y - r, x + r, y + r, a, b); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = tipo(r * 1.15, 'moderna', 800); c.fillText(inicial(e), x, y + r * 0.06);
    }
    c.restore();
  };

  Object.assign(LT.piezas, { quien, cara, tecleado });

  /* ================= Editor de código ================= */
  const acomodaCodigo = (c, e, l) => {
    const f = e.letra('mono', 700, l.n), w = 84 * U, W = w - 14.4 * U, palabras = l.texto.split(/\s+/).filter(Boolean), an = s => c.measureText(s).width;
    let tam = 6 * U * e.k;
    for (;; tam *= 0.94) { c.font = tipo(tam, f.fam, f.peso); if (tam < 3 * U || palabras.every(x => an('  ' + x + '");') <= W)) break; }
    // el primer renglón lleva «cantar("» y los demás una sangría: cada uno tiene su propio ancho
    const alt = tam * Math.max(1.42, LT.altoDe(f.fam, f.peso) * 0.86), filas = [], lineas = [[['// minuto ' + LT.reloj(l.t), 'coment']]];
    let fila = '';
    palabras.forEach((x, k) => {
      const junto = fila ? fila + ' ' + x : x, cola = k === palabras.length - 1 ? '");' : '';
      if (fila && an((filas.length ? '  ' : 'cantar("') + junto + cola) > W) { filas.push(fila); fila = x; } else fila = junto;
    });
    filas.push(fila);
    filas.forEach((r, k) => lineas.push([...(k ? [['  ', 'signo']] : [[l.n % 2 ? 'gritar' : 'cantar', 'funcion'], ['(', 'signo']]), [(k ? '' : '"') + r + (k === filas.length - 1 ? '"' : ''), 'texto'], ...(k === filas.length - 1 ? [[');', 'signo']] : [])]));
    return { f, w, tam, alt, lineas, h: 8.6 * U + lineas.length * alt + 4 * U };
  };
  const hacerCodigo = (c, e, l) => {
    const P = e.pal, q = acomodaCodigo(c, e, l), { w, h } = q;
    const p = pieza(`codigo|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.46)', 3 * U, 0, 1.4 * U);
      g.fillStyle = P.fondo; caja(g, 0, 0, w, h, 1.4 * U); g.fill(); sinSombra(g);
      g.save(); g.clip();
      g.fillStyle = P.barra; g.fillRect(0, 0, w, 7 * U);
      g.fillStyle = P.fondo; g.fillRect(3 * U, 1.2 * U, 27 * U, 5.8 * U);
      g.fillStyle = P.funcion; g.fillRect(3 * U, 1.2 * U, 27 * U, 0.4 * U);
      g.fillStyle = P.texto; g.textBaseline = 'middle'; g.font = tipo(2.8 * U, 'figtree', 500);
      g.fillText('cancion.js', 6 * U, 4.3 * U);
      g.strokeStyle = P.coment; g.lineWidth = 0.35 * U; g.beginPath(); g.moveTo(26 * U, 3.5 * U); g.lineTo(27.6 * U, 5.1 * U); g.moveTo(27.6 * U, 3.5 * U); g.lineTo(26 * U, 5.1 * U); g.stroke();
      g.fillStyle = P.coment; g.textAlign = 'right'; g.font = tipo(3.4 * U, 'mono');
      q.lineas.forEach((r, k) => { g.globalAlpha = 0.7; g.fillText(String(Math.max(0, l.n) * 4 + k + 1), 8 * U, 9.6 * U + q.alt * (k + 0.5)); });
      g.restore();
    }, 5 * U);
    return { p, w, h, q };
  };
  objetos.codigo = {
    mide: hacerCodigo,
    pinta(c, e, l, o) {
      const { p, w, h, q } = hacerCodigo(c, e, l), P = e.pal, total = q.lineas.reduce((s, r) => s + r.reduce((a, x) => a + x[0].length, 0), 0);
      const z = mezcla(0.92, 1, sale(o.s / 0.12));
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.06);
      pon(c, p, 0, 0);
      c.translate(-w / 2, -h / 2);
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = tipo(q.tam, q.f.fam, q.f.peso);
      // el comentario ya viene escrito: lo que se teclea con la voz es la letra
      const ya = q.lineas[0][0][0].length;
      let n = ya + Math.floor(lim((o.s + 0.1) / (o.voz * 0.8)) * (total - ya)), x = 0, y = 0;
      q.lineas.forEach((r, k) => { if (n <= 0 && k) return; x = 11.4 * U; y = 9.6 * U + q.alt * (k + 0.5); for (const [s, tono] of r) { const a = s.slice(0, Math.max(0, n)); n -= s.length; if (!a) break; c.fillStyle = P[tono]; c.fillText(a, x, y); x += c.measureText(a).width; } });
      if (Math.floor(e.t * 2.4) % 2 === 0 || o.s < o.voz) { c.fillStyle = P.texto; c.fillRect(x + 0.2 * U, y - q.tam * 0.52, 0.4 * U, q.tam * 1.04); }
    }
  };
  estilos.codigo = {
    nombre: 'Editor de código', suelto: true,
    paletas: [
      { nombre: 'Noche', fondo: '#1E2030', barra: '#15161F', coment: '#6B7394', funcion: '#82AAFF', signo: '#C8D3F5', texto: '#C3E88D' }, { nombre: 'Dulce', fondo: '#2B1B36', barra: '#1D1126', coment: '#8D6CA3', funcion: '#FF7EDB', signo: '#F4EEFF', texto: '#FEDE5D' },
      { nombre: 'Clara', fondo: '#FCFCFA', barra: '#E7E7E2', coment: '#9AA0A6', funcion: '#0B62D6', signo: '#30343A', texto: '#B02A6B' }, { nombre: 'Bosque', fondo: '#0F2A2A', barra: '#0A1D1D', coment: '#5F8A84', funcion: '#7FE7C4', signo: '#DDF5EC', texto: '#FFC66D' }
    ],
    fondo(g, P, W, H) {
      g.fillStyle = P.barra; g.fillRect(0, 0, W, H);
      const tonos = [P.funcion, P.texto, P.signo, P.coment];
      g.globalAlpha = 0.14;
      for (let y = 4 * U, k = 0; y < H; y += 6 * U, k++) { let x = (4 + Math.floor(azar(k, 91) * 4) * 5) * U; for (let j = 0; j < 2 + azar(k, 92) * 5; j++) { const a = (4 + azar(k, j, 93) * 16) * U; g.fillStyle = tonos[Math.floor(azar(k, j, 94) * 4)]; caja(g, x, y, a, 2.2 * U, 1.1 * U); g.fill(); x += a + 2 * U; } }
      g.globalAlpha = 1;
    }
  };

  /* ================= Buscador ================= */
  const lupa = (g, x, y, r, color) => { g.strokeStyle = color; g.lineWidth = r * 0.3; g.lineCap = 'round'; g.beginPath(); g.arc(x - r * 0.15, y - r * 0.15, r * 0.66, 0, TAU); g.moveTo(x + r * 0.36, y + r * 0.36); g.lineTo(x + r * 0.95, y + r * 0.95); g.stroke(); };
  const hacerBuscador = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), w = 84 * U, q = mide(c, e, l.texto, f, 59, 26, 6, 1.2, { parejo: false }), a = Math.max(12.4 * U, q.alto + 5.4 * U), corto = l.texto.split(/\s+/).slice(0, 3).join(' ').replace(/[,.;:¿?¡!]+$/, '').toLocaleLowerCase('es');
    const ideas = [corto + ' letra', corto + ' ' + quien(e).toLocaleLowerCase('es'), (e.titulo || corto).toLocaleLowerCase('es') + ' en vivo'], h = a + 1.6 * U + ideas.length * 7.4 * U + 2.4 * U;
    const p = pieza(`buscador|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.3)', 3 * U, 0, 1.2 * U);
      g.fillStyle = P.caja; caja(g, 0, 0, w, h, 5.6 * U); g.fill(); sinSombra(g);
      lupa(g, 7 * U, a / 2, 2.6 * U, P.icono);
      g.fillStyle = P.linea; g.fillRect(4 * U, a, w - 8 * U, 0.25 * U);
      g.fillStyle = P.acento; g.beginPath(); g.arc(w - 7 * U, a / 2, 3.1 * U, 0, TAU); g.fill();
      g.strokeStyle = P.caja; g.lineWidth = 0.6 * U; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(w - 8.3 * U, a / 2); g.lineTo(w - 5.7 * U, a / 2); g.moveTo(w - 6.8 * U, a / 2 - 1.2 * U); g.lineTo(w - 5.6 * U, a / 2); g.lineTo(w - 6.8 * U, a / 2 + 1.2 * U); g.stroke();
    }, 5 * U);
    return { p, w, h, a, q, f, ideas };
  };
  objetos.buscador = {
    mide: hacerBuscador,
    pinta(c, e, l, o) {
      const { p, w, h, a, q, f, ideas } = hacerBuscador(c, e, l), P = e.pal, k = (o.s - 0.08) / (o.voz * 0.7), z = mezcla(0.86, 1, rebote(o.s / 0.26));
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.08);
      pon(c, p, 0, 0);
      c.translate(-w / 2, -h / 2);
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.tinta; c.font = tipo(q.tam, f.fam, f.peso);
      const filas = tecleado(q.filas, k), y0 = (a - q.alto) / 2;
      let ult = 0;
      filas.forEach((r, j) => { if (r) { ult = j; c.fillText(r, 12 * U, y0 + q.tam * q.alt * (j + 0.5)); } });
      if (k < 1.1 || Math.floor(e.t * 2) % 2) c.fillRect(12.2 * U + c.measureText(filas[ult]).width, y0 + q.tam * (q.alt * (ult + 0.5) - 0.5), 0.36 * U, q.tam);
      const alfa = c.globalAlpha;
      ideas.forEach((x, j) => { const m = lim((o.s - 0.25 - j * 0.12) / 0.2); if (!m) return; const y = a + 1.6 * U + 7.4 * U * (j + 0.5); c.globalAlpha = alfa * m; lupa(c, 7 * U, y, 1.7 * U, P.icono); c.fillStyle = P.tenue; c.font = tipo(4 * U, 'figtree', 500); c.fillText(LT.recorta(c, x, w - 19 * U), 12 * U, y); });
    }
  };
  estilos.buscador = {
    nombre: 'Buscador', suelto: true,
    paletas: [{ nombre: 'Claro', caja: '#fff', icono: '#7B8190', linea: '#E5E7EC', acento: '#6C4DFF', tinta: '#16181D', tenue: '#5B6170', base: '#CBB8FF', aire: ['#7C5CFF', '#FF8AC6', '#7CE0FF', '#FFD08A'] }, { nombre: 'Oscuro', caja: '#202228', icono: '#9AA0AE', linea: '#363A44', acento: '#FFCB45', tinta: '#fff', tenue: '#B8BDC9', base: '#0B0D14', aire: ['#2B3A8C', '#5A1F6B', '#0F5964'] }, { nombre: 'Durazno', caja: '#FFF7EF', icono: '#C0704C', linea: '#F1DCCB', acento: '#FF6B4A', tinta: '#3A1B10', tenue: '#8A5C48', base: '#FFB88C', aire: ['#FF7E67', '#FFD3A5', '#FF5E8A'] }, { nombre: 'Menta', caja: '#F2FFFA', icono: '#2E9E7F', linea: '#CFEFE3', acento: '#0FA97B', tinta: '#06382B', tenue: '#3F7A68', base: '#7FE3C5', aire: ['#12B08A', '#C9FFEB', '#4BC0F0'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Videojuego ================= */
  const pixelado = (g, x, y, w, h, a) => { g.fillRect(x + a, y, w - 2 * a, h); g.fillRect(x, y + a, w, h - 2 * a); };
  const CORAZON8 = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  const hacerJuego = (c, e, l) => {
    const P = e.pal, f = e.letra('arcade', 400, l.n), q = mide(c, e, l.texto, f, 68, 27, 9.4, 1.32, { parejo: false }), w = Math.max(60 * U, q.ancho + 13 * U), h = q.alto + 14 * U, clave = `${P.nombre}|${l.n}|${l.texto}|${e.marca}`;
    const p = pieza('juego|' + clave, e.S, w, h, g => {
      g.fillStyle = 'rgba(0,0,0,.35)'; pixelado(g, U, 4.2 * U, w, h - 3 * U, U);
      g.fillStyle = P.borde; pixelado(g, 0, 3 * U, w, h - 3 * U, U);
      g.fillStyle = P.raya; pixelado(g, U, 4 * U, w - 2 * U, h - 5 * U, U);
      g.fillStyle = degradado(g, 0, 4 * U, 0, h, ...P.caja); pixelado(g, 1.8 * U, 4.8 * U, w - 3.6 * U, h - 6.6 * U, U);
      g.textBaseline = 'middle'; g.font = tipo(4.6 * U, 'arcade');
      const n = LT.recorta(g, quien(e).toLocaleUpperCase('es'), w * 0.5), a = g.measureText(n).width + 5 * U;
      g.fillStyle = P.borde; pixelado(g, 4 * U, 0, a, 6.6 * U, U);
      g.fillStyle = P.placa; pixelado(g, 5 * U, 1 * U, a - 2 * U, 4.6 * U, 0.5 * U);
      g.fillStyle = P.tintaPlaca; g.fillText(n, 6.5 * U, 3.5 * U);
      // vidas
      for (let k = 0; k < 3; k++) { g.fillStyle = k < 3 - ((Math.max(0, l.n) >> 2) % 3) ? '#FF3B5C' : 'rgba(255,255,255,.25)'; CORAZON8.forEach((r, y) => [...r].forEach((b, x) => { if (b === '1') g.fillRect(w - (17 - k * 4.6) * U + x * 0.56 * U, 6.2 * U + y * 0.56 * U, 0.58 * U, 0.58 * U); })); }
    }, 2 * U);
    const t = pieza('juego-t|' + clave, e.S, w, h, g => { g.fillStyle = P.tinta; renglones(g, q, f, 6 * U, 9.6 * U, 1.32); });
    return { p, t, w, h, q, f };
  };
  objetos.juego = {
    mide: hacerJuego,
    pinta(c, e, l, o) {
      const v = hacerJuego(c, e, l), k = (o.s - 0.12) / (o.voz * 0.8), P = e.pal, z = sale(o.s / 0.12);
      c.save(); c.scale(1, Math.max(0.02, z)); pon(c, v.p, 0, 0); c.restore();
      if (k >= 1) pon(c, v.t, 0, 0); else if (k > 0) { c.fillStyle = P.tinta; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = tipo(v.q.tam, v.f.fam, v.f.peso); tecleado(v.q.filas, k).forEach((r, j) => r && c.fillText(r, 6 * U - v.w / 2, 9.6 * U - v.h / 2 + v.q.tam * v.q.alt * (j + 0.5))); }
      if (k > 1 && Math.floor(e.t * 2.4) % 2) { c.fillStyle = P.tinta; const x = v.w / 2 - 6.4 * U, y = v.h / 2 - 4.8 * U; for (let j = 0; j < 3; j++) c.fillRect(x + j * 0.6 * U, y + j * 0.6 * U, (3 - j) * 1.2 * U - 0.6 * U * 0, 0.6 * U); }
    }
  };
  estilos.juego = {
    nombre: 'Videojuego', suelto: true, fuentes: ['arcade'],
    paletas: [
      { nombre: 'Azul', borde: '#fff', raya: '#0A0F3C', caja: ['#2742C9', '#101B6B'], tinta: '#fff', placa: '#FFD23F', tintaPlaca: '#1A1030', cielo: ['#4EB4FF', '#8AD2FF', '#C6ECFF'], pasto: '#4CC24A', tierra: '#A8642F', luz: '#FFF3B0' }, { nombre: 'Noche', borde: '#E8E8F5', raya: '#000', caja: ['#23232E', '#0B0B12'], tinta: '#fff', placa: '#FF3B7F', tintaPlaca: '#fff', cielo: ['#0C0A2B', '#1E1550', '#3C2580'], pasto: '#2C6E63', tierra: '#2A2140', luz: '#F6F1D3' },
      { nombre: 'Portátil', borde: '#0F380F', raya: '#8BAC0F', caja: ['#9BBC0F', '#9BBC0F'], tinta: '#0F380F', placa: '#306230', tintaPlaca: '#CADC9F', cielo: ['#CADC9F', '#B4C96C', '#9BBC0F'], pasto: '#306230', tierra: '#0F380F', luz: '#8BAC0F' }, { nombre: 'Dulce', borde: '#fff', raya: '#7A1D63', caja: ['#FF7EC1', '#D63F93'], tinta: '#fff', placa: '#7DF0E3', tintaPlaca: '#3E0E46', cielo: ['#B79CFF', '#FFB3E0', '#FFE0C2'], pasto: '#FF6FB2', tierra: '#A33B86', luz: '#FFFBE0' }
    ],
    fondo(g, P, W, H) {
      const a = 2.4 * U, col = Math.ceil(W / a), fil = Math.ceil(H / a), suelo = Math.round(fil * 0.8), q = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x * a, y * a, w * a + 0.5, h * a + 0.5); };
      P.cielo.forEach((x, k) => q(0, Math.floor(suelo * k / 3), col, Math.ceil(suelo / 3) + 1, x));
      for (let y = -4; y <= 4; y++) { const d = Math.round(Math.sqrt(20 - y * y)); q(Math.round(col * 0.78) - d, Math.round(fil * 0.17) + y, d * 2, 1, P.luz); }
      for (let k = 0; k < 6; k++) { const x = Math.floor(azar(k, 95) * col), y = Math.floor(fil * (0.08 + azar(k, 96) * 0.42)); g.globalAlpha = 0.75; q(x, y, 8, 2, P.luz); q(x + 2, y - 1, 4, 1, P.luz); g.globalAlpha = 1; }
      for (let x = 0; x < col; x++) { const h = Math.round(5 + 4 * Math.sin(x * 0.16) + 2.4 * Math.sin(x * 0.37 + 2)); g.globalAlpha = 0.5; q(x, suelo - h, 1, h, P.pasto); g.globalAlpha = 1; }
      q(0, suelo, col, fil - suelo, P.tierra); q(0, suelo, col, 2, P.pasto);
      for (let x = 0; x < col; x += 2) q(x, suelo + 2, 1, 1, P.pasto);
      g.fillStyle = 'rgba(0,0,0,.14)';
      for (let k = 0; k < col; k++) g.fillRect(Math.floor(azar(k, 97) * col) * a, (suelo + 4 + Math.floor(azar(k, 98) * (fil - suelo))) * a, a * 2, a);
    }
  };

  /* ================= Televisor ================= */
  const hacerTele = (c, e, l) => {
    const P = e.pal, f = e.letra('pantalla', 400, l.n), w = 78 * U, h = 65 * U, q = mide(c, e, l.texto, f, 45, 32, 8.6, 1.06), clave = `${P.nombre}|${l.n}|${l.texto}|${e.marca}`;
    const p = pieza(`tele|${P.nombre}`, e.S, w, h, g => {
      g.strokeStyle = '#B9BEC6'; g.lineWidth = 0.7 * U; g.lineCap = 'round';
      g.beginPath(); g.moveTo(w * 0.42, 13 * U); g.lineTo(w * 0.24, 1 * U); g.moveTo(w * 0.5, 13 * U); g.lineTo(w * 0.72, 0.8 * U); g.stroke();
      g.fillStyle = '#2B2B30'; g.beginPath(); g.ellipse(w * 0.46, 13 * U, 6 * U, 2.6 * U, 0, Math.PI, TAU); g.fill();
      for (const x of [0.2, 0.74]) { g.beginPath(); g.moveTo(w * x, h - 5 * U); g.lineTo(w * x + 4 * U, h - 5 * U); g.lineTo(w * x + (x < 0.5 ? 0.6 : 4.8) * U, h); g.lineTo(w * x + (x < 0.5 ? -1 : 3.2) * U, h); g.fill(); }
      sombra(g, e.S, 'rgba(0,0,0,.4)', 3 * U, 0, 1.4 * U);
      g.fillStyle = degradado(g, 0, 13 * U, 0, h - 4 * U, ...P.mueble); caja(g, 0, 13 * U, w, h - 17.6 * U, 3 * U); g.fill(); sinSombra(g);
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 0.3 * U; caja(g, 0.8 * U, 13.8 * U, w - 1.6 * U, h - 19.2 * U, 2.5 * U); g.stroke();
      g.fillStyle = '#131316'; caja(g, 3.4 * U, 16.6 * U, 55 * U, 40.6 * U, 5 * U); g.fill();
      g.fillStyle = P.panel; caja(g, 61 * U, 16.6 * U, 14 * U, 40.6 * U, 1.6 * U); g.fill();
      for (const [y, r] of [[23.4, 4.1], [33.6, 3.3]]) { g.fillStyle = '#EDEAE2'; g.beginPath(); g.arc(68 * U, y * U, r * U, 0, TAU); g.fill(); g.fillStyle = '#4A4A50'; g.save(); g.translate(68 * U, y * U); g.rotate(y); g.fillRect(-0.4 * U, -r * U * 0.9, 0.8 * U, r * U * 1.1); g.restore(); }
      g.fillStyle = 'rgba(0,0,0,.45)'; for (let k = 0; k < 7; k++) { caja(g, 63.4 * U, (40.6 + k * 2.2) * U, 9.2 * U, 1 * U, 0.5 * U); g.fill(); }
    }, 5 * U);
    const t = pieza('tele-t|' + clave, e.S, 51 * U, 36.6 * U, (g, a, b) => {
      g.save(); caja(g, 0, 0, a, b, 4 * U); g.clip();
      const m = g.createRadialGradient(a / 2, b / 2, 0, a / 2, b / 2, a * 0.66); m.addColorStop(0, P.tubo[0]); m.addColorStop(1, P.tubo[1]); g.fillStyle = m; g.fillRect(0, 0, a, b);
      g.fillStyle = P.letra; g.textAlign = 'center'; sombra(g, e.S, P.letra, 1.3 * U); renglones(g, q, f, a / 2, (b - q.alto) / 2 + 0.6 * U, 1.06); sinSombra(g);
      g.textAlign = 'right'; g.font = tipo(3.2 * U, 'pantalla'); g.fillText('CANAL ' + String((Math.max(0, l.n) % 12) + 2).padStart(2, '0'), a - 3 * U, 3.4 * U);
      g.fillStyle = 'rgba(0,0,0,.24)'; for (let y = 0; y < b; y += 0.8 * U) g.fillRect(0, y, a, 0.34 * U);
      g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.ellipse(a * 0.3, -b * 0.1, a * 0.5, b * 0.42, -0.2, 0, TAU); g.fill();
      g.restore();
    });
    return { p, t, w, h, tam: q.tam };
  };
  objetos.tele = {
    mide: hacerTele,
    pinta(c, e, l, o) {
      const v = hacerTele(c, e, l), a = sale((o.s - 0.04) / 0.12), b = sale((o.s - 0.12) / 0.16), x = (3.4 + 27.5 - 39) * U, y = (16.6 + 20.3 - 32.5) * U;
      c.globalAlpha *= lim(o.s / 0.05);
      pon(c, v.p, 0, 0);
      if (o.s < 0.04) return;
      const alfa = c.globalAlpha;
      c.save(); c.translate(x, y); c.scale(Math.max(0.05, a), Math.max(0.025, b)); c.globalAlpha = alfa * (0.94 + 0.06 * azar(Math.floor(e.t * 18), 99)); pon(c, v.t, 0, 0);
      if (b < 0.9) { c.globalAlpha = alfa * (1 - b); c.fillStyle = '#fff'; c.fillRect(-25 * U, -18 * U, 50 * U, 36 * U); }
      c.restore();
      // la raya que baja
      const k = (e.t * 0.23) % 1; c.fillStyle = 'rgba(255,255,255,.06)'; if (b >= 1) c.fillRect(x - 25 * U, y - 17.8 * U + k * 31 * U, 50 * U, 4.4 * U);
    }
  };
  estilos.tele = {
    nombre: 'Televisor viejo', suelto: true, fuentes: ['pantalla'],
    paletas: [
      { nombre: 'Madera', mueble: ['#A9703F', '#6D4221'], panel: '#C9A171', tubo: ['#17493A', '#061A14'], letra: '#9CFFC8', pared: ['#C9A24B', '#B78D35'], piso: '#5A3A20' }, { nombre: 'Rojo', mueble: ['#E5483A', '#A82418'], panel: '#F3D8B8', tubo: ['#203B7A', '#0A1330'], letra: '#E8F4FF', pared: ['#F2E3C6', '#E6D2AC'], piso: '#7C4A2E' },
      { nombre: 'Menta', mueble: ['#7FD6C2', '#3F9D89'], panel: '#F4F0E2', tubo: ['#4A2560', '#170A24'], letra: '#FFC6F2', pared: ['#FFC9A8', '#F7B48C'], piso: '#A8694A' }, { nombre: 'Negro', mueble: ['#3A3B42', '#17181C'], panel: '#5B5E68', tubo: ['#4A3510', '#1A1204'], letra: '#FFC24D', pared: ['#3D4F63', '#33445A'], piso: '#1C222B' }
    ],
    fondo(g, P, W, H) {
      g.fillStyle = P.pared[0]; g.fillRect(0, 0, W, H);
      g.fillStyle = P.pared[1];
      for (let y = 0; y < H; y += 16 * U) for (let x = -8 * U; x < W + 8 * U; x += 16 * U) { const d = (y / (16 * U)) % 2 ? 8 * U : 0; g.beginPath(); g.ellipse(x + d, y, 5 * U, 7.6 * U, 0, 0, TAU); g.fill(); g.fillStyle = P.pared[0]; g.beginPath(); g.ellipse(x + d, y, 2.6 * U, 4.4 * U, 0, 0, TAU); g.fill(); g.fillStyle = P.pared[1]; }
      g.fillStyle = P.piso; g.fillRect(0, H * 0.84, W, H); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, H * 0.84, W, 1.4 * U);
    }
  };

  /* ================= Nota de voz ================= */
  const hacerVoz = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), w = 80 * U, q = mide(c, e, l.texto, f, 70, 30, 6, 1.18, { parejo: false }), h = 18 * U + q.alto + 5 * U, clave = `${P.nombre}|${l.n}|${l.texto}|${e.marca}`;
    const p = pieza('voz|' + clave, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.24)', 2.2 * U, 0, 0.8 * U);
      g.fillStyle = P.globo; caja(g, 0, 0, w, h, [5 * U, 5 * U, 1.2 * U, 5 * U]); g.fill(); sinSombra(g);
      g.fillStyle = P.linea; g.fillRect(4.6 * U, 17 * U, w - 9.2 * U, 0.25 * U);
      g.fillStyle = P.tinta; renglones(g, q, f, 5 * U, 19 * U, 1.18);
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.voz = {
    mide: hacerVoz,
    pinta(c, e, l, o) {
      const v = hacerVoz(c, e, l), P = e.pal, z = mezcla(0.6, 1, rebote(o.s / 0.3)), k = lim(o.s / o.voz), n = 34, x0 = 19 * U, a = (v.w - 34 * U) / n, y = 8.6 * U;
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.08);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      cara(c, e, l, 9 * U, y, 4.8 * U, P.boton, P.onda);
      // botón de reproducir y pausa
      c.fillStyle = P.boton; c.beginPath(); c.arc(v.w - 8 * U, y, 4 * U, 0, TAU); c.fill();
      c.fillStyle = P.signo; c.beginPath();
      if (k < 1) { c.rect(v.w - 9.6 * U, y - 1.7 * U, 1.15 * U, 3.4 * U); c.rect(v.w - 7.5 * U, y - 1.7 * U, 1.15 * U, 3.4 * U); } else { c.moveTo(v.w - 9.2 * U, y - 2 * U); c.lineTo(v.w - 5.8 * U, y); c.lineTo(v.w - 9.2 * U, y + 2 * U); }
      c.fill();
      for (const ya of [true, false]) { c.fillStyle = ya ? P.onda : P.apagada; c.beginPath(); for (let j = 0; j < n; j++) { if (j / n < k !== ya) continue; const alto = (1 + azar(l.n + 5, j, 81) * 6.4 * (0.4 + 0.6 * Math.sin(j / n * Math.PI))) * U; c.rect(x0 + j * a, y - 0.8 * U - alto / 2, a * 0.58, alto); } c.fill(); }
      c.beginPath(); c.fillStyle = P.onda; c.arc(x0 + k * n * a, y - 0.8 * U, 1.1 * U, 0, TAU); c.fill();
      c.fillStyle = P.tenue; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = tipo(2.7 * U, 'figtree', 500); c.fillText('0:' + String(Math.floor(o.voz * k)).padStart(2, '0'), x0, y + 5 * U);
    }
  };
  estilos.voz = {
    nombre: 'Nota de voz', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'Coral', globo: '#fff', linea: '#EFE6E4', tinta: '#2A1512', tenue: '#8E7C78', boton: '#FF5A4E', signo: '#fff', onda: '#FF5A4E', apagada: '#E4CFCB', base: '#FFE4DC', aire: ['#FFB199', '#FFD9C7', '#FF9AA8'] }, { nombre: 'Morada', globo: '#5B2EE0', linea: 'rgba(255,255,255,.25)', tinta: '#fff', tenue: '#D8CCFF', boton: '#fff', signo: '#5B2EE0', onda: '#fff', apagada: 'rgba(255,255,255,.4)', base: '#170A3A', aire: ['#4A1FB8', '#A03BFF', '#1F4FD8'] }, { nombre: 'Oscura', globo: '#22252C', linea: '#3A3F49', tinta: '#fff', tenue: '#A9B0BD', boton: '#2FD6A3', signo: '#0B2019', onda: '#2FD6A3', apagada: '#4D535F', base: '#0D0F13', aire: ['#123B33', '#1B2C4A'] }, { nombre: 'Azul', globo: '#E9F3FF', linea: '#C9DFF8', tinta: '#0B2A4A', tenue: '#4F7396', boton: '#1787F5', signo: '#fff', onda: '#1787F5', apagada: '#B3D0EE', base: '#BFE0FF', aire: ['#6DB6FF', '#E6F4FF', '#8FA8FF'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Publicación ================= */
  const usuario = e => (e.p.firma && /^@/.test(e.p.firma) ? e.p.firma : '@' + (quien(e).normalize('NFD').replace(/[^\w]/g, '').toLowerCase() || 'letrero'));
  const hacerPubli = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), w = 82 * U, q = mide(c, e, l.texto, f, 72, 38, 6.8, 1.2, { parejo: false }), h = 15.6 * U + q.alto + 13 * U;
    const p = pieza(`publi|${P.nombre}|${l.n}|${l.texto}|${usuario(e)}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.26)', 2.8 * U, 0, 1 * U);
      g.fillStyle = P.tarjeta; caja(g, 0, 0, w, h, 3.6 * U); g.fill(); sinSombra(g);
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = P.tinta; g.font = tipo(4 * U, 'figtree', 700);
      g.fillText(LT.recorta(g, quien(e), w - 34 * U), 15.6 * U, 6.4 * U);
      g.fillStyle = P.tenue; g.font = tipo(3.1 * U, 'figtree', 500); g.fillText(LT.recorta(g, usuario(e), w - 34 * U), 15.6 * U, 10.6 * U);
      g.textAlign = 'right'; g.fillText('ahora', w - 5 * U, 6.4 * U);
      g.fillStyle = P.tinta; g.textAlign = 'left'; renglones(g, q, f, 5 * U, 15.6 * U, 1.2);
      g.fillStyle = P.linea; g.fillRect(5 * U, h - 11 * U, w - 10 * U, 0.25 * U);
      // comentario y compartir
      g.strokeStyle = P.tenue; g.lineWidth = 0.5 * U; g.lineJoin = g.lineCap = 'round';
      const y = h - 5.6 * U;
      caja(g, 32 * U, y - 2.1 * U, 5 * U, 3.8 * U, 1.1 * U); g.stroke(); g.beginPath(); g.moveTo(33.4 * U, y + 1.7 * U); g.lineTo(33 * U, y + 3 * U); g.lineTo(35 * U, y + 1.7 * U); g.stroke();
      g.beginPath(); g.moveTo(59 * U, y + 1.6 * U); g.quadraticCurveTo(59.4 * U, y - 1 * U, 62.6 * U, y - 1 * U); g.moveTo(61.2 * U, y - 2.6 * U); g.lineTo(63 * U, y - 1 * U); g.lineTo(61.2 * U, y + 0.6 * U); g.stroke();
      g.fillStyle = P.tenue; g.font = tipo(3.1 * U, 'figtree', 700);
      g.fillText(String(120 + Math.floor(azar(l.n + 4, 82) * 800)), 39 * U, y); g.fillText(String(20 + Math.floor(azar(l.n + 4, 83) * 300)), 65 * U, y);
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.publi = {
    simple: true, mide: hacerPubli,
    pinta(c, e, l, o) {
      const v = hacerPubli(c, e, l), P = e.pal, k = sale(o.s / 0.3), y = v.h - 5.6 * U, m = o.s - 0.55, gusta = m > 0;
      c.translate(0, (1 - k) * 12 * U);
      c.globalAlpha *= k;
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      cara(c, e, l, 9.4 * U, 8.4 * U, 4.6 * U, P.acento, P.otro);
      const z = gusta ? 1 + 0.7 * Math.exp(-m * 6) * Math.sin(Math.min(m * 9, Math.PI)) : 1;
      LT.corazon(c, 7.2 * U, y, 2 * U * z);
      if (gusta) { c.fillStyle = P.acento; c.fill(); } else { c.strokeStyle = P.tenue; c.lineWidth = 0.5 * U; c.stroke(); }
      c.fillStyle = gusta ? P.acento : P.tenue; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = tipo(3.1 * U, 'figtree', 700);
      c.fillText((1200 + Math.floor(azar(l.n + 4, 84) * 7000) + Math.floor(Math.max(0, m) * 37)).toLocaleString('es-CO'), 11 * U, y);
    }
  };
  estilos.publi = {
    nombre: 'Publicación', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'Clara', tarjeta: '#fff', tinta: '#121418', tenue: '#6D7480', linea: '#E8EAEE', acento: '#FF2E63', otro: '#FF9A3D', base: '#FFD9E3', aire: ['#FF8FB0', '#FFE3B8', '#C7B6FF'] }, { nombre: 'Oscura', tarjeta: '#16181D', tinta: '#fff', tenue: '#8F97A5', linea: '#2B2F38', acento: '#FF3D71', otro: '#7A5CFF', base: '#08090C', aire: ['#3A1230', '#1B1F4A'] }, { nombre: 'Lila', tarjeta: '#F3EDFF', tinta: '#2A1259', tenue: '#7C68A8', linea: '#DDD0F7', acento: '#7A3BFF', otro: '#FF6FD8', base: '#B79CFF', aire: ['#8A5CFF', '#FFC2F0', '#7CD6FF'] }, { nombre: 'Verde', tarjeta: '#F4FFF0', tinta: '#10331A', tenue: '#5B7F63', linea: '#D3EBCF', acento: '#13A34A', otro: '#B6E34B', base: '#A9E8A0', aire: ['#36C06A', '#F0FFC2', '#5AD1C8'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Reproductor ================= */
  const hacerRepro = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 71, [['moderna', 800], ['figtree', 700], ['alegre', 400]]), w = 80 * U, q = mide(c, e, l.texto, f, 70, 32, 7.4, 1.14), h = 19 * U + q.alto + 22 * U;
    const p = pieza(`repro|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.36)', 3.2 * U, 0, 1.4 * U);
      g.fillStyle = degradado(g, 0, 0, w * 0.5, h, ...P.cuerpo); caja(g, 0, 0, w, h, 4.4 * U); g.fill(); sinSombra(g);
      g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 0.25 * U; caja(g, 0.3 * U, 0.3 * U, w - 0.6 * U, h - 0.6 * U, 4.2 * U); g.stroke();
      if (!e.imagen) { g.fillStyle = degradado(g, 5 * U, 4.6 * U, 17 * U, 17 * U, ...P.disco); caja(g, 5 * U, 4.6 * U, 12 * U, 12 * U, 1.6 * U); g.fill(); g.fillStyle = '#fff'; LT.nota(g, 11 * U, 10.6 * U, 3.4 * U); }
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = P.tinta; g.font = tipo(3.9 * U, 'figtree', 700); g.fillText(LT.recorta(g, e.titulo || 'Tu canción', w - 28 * U), 20 * U, 8.4 * U);
      g.fillStyle = P.tenue; g.font = tipo(3.1 * U, 'figtree', 500); g.fillText(LT.recorta(g, e.artista || 'Letrero', w - 28 * U), 20 * U, 13 * U);
      g.fillStyle = P.tinta; g.textAlign = 'center'; renglones(g, q, f, w / 2, 20 * U, 1.14);
      const y = h - 6 * U, t = (x, s) => { g.beginPath(); g.moveTo(x - 1.5 * U * s, y - 1.7 * U); g.lineTo(x + 1.5 * U * s, y); g.lineTo(x - 1.5 * U * s, y + 1.7 * U); g.fill(); };
      g.fillStyle = P.tinta; g.beginPath(); g.arc(w / 2, y, 4 * U, 0, TAU); g.fill();
      t(w / 2 - 14.4 * U, -1); t(w / 2 - 12 * U, -1); t(w / 2 + 12 * U, 1); t(w / 2 + 14.4 * U, 1);
      g.fillStyle = P.cuerpo[0]; g.fillRect(w / 2 - 1.5 * U, y - 1.7 * U, 1.1 * U, 3.4 * U); g.fillRect(w / 2 + 0.4 * U, y - 1.7 * U, 1.1 * U, 3.4 * U);
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.repro = {
    simple: true, mide: hacerRepro,
    pinta(c, e, l, o) {
      const v = hacerRepro(c, e, l), P = e.pal, z = mezcla(0.8, 1, rebote(o.s / 0.3)), total = e.total || 180, k = lim(e.t / total), x = 5 * U, a = v.w - 10 * U, y = v.h - 15.4 * U;
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.09);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      if (e.imagen) { c.save(); caja(c, 5 * U, 4.6 * U, 12 * U, 12 * U, 1.6 * U); c.clip(); recuadro(c, e.imagen, 5 * U, 4.6 * U, 12 * U, 12 * U, { n: 0 }, 0); c.restore(); }
      c.fillStyle = P.riel; caja(c, x, y, a, 0.8 * U, 0.4 * U); c.fill();
      c.fillStyle = P.acento; caja(c, x, y, Math.max(0.8 * U, a * k), 0.8 * U, 0.4 * U); c.fill();
      c.beginPath(); c.arc(x + a * k, y + 0.4 * U, 1.1 * U, 0, TAU); c.fill();
      c.fillStyle = P.tenue; c.font = tipo(2.5 * U, 'figtree', 700); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(LT.reloj(e.t), x, y + 3.2 * U); c.textAlign = 'right'; c.fillText(LT.reloj(total), x + a, y + 3.2 * U);
    }
  };
  estilos.repro = {
    nombre: 'Reproductor', suelto: true, fuentes: ['moderna', 'alegre'],
    paletas: [{ nombre: 'Vino', cuerpo: ['#5A1030', '#1E0512'], disco: ['#FF7A59', '#C2185B'], tinta: '#fff', tenue: '#E0B4C4', riel: 'rgba(255,255,255,.25)', acento: '#fff', base: '#2A0718', aire: ['#A3164F', '#FF6B4A', '#4A0D5C'] }, { nombre: 'Claro', cuerpo: ['#FFFFFF', '#EDEFF4'], disco: ['#7CC6FF', '#5B5BFF'], tinta: '#14161B', tenue: '#6C7280', riel: '#D6DAE3', acento: '#14161B', base: '#DDE6F7', aire: ['#9CC3FF', '#F5D6FF', '#C2F5E5'] }, { nombre: 'Azul', cuerpo: ['#0E2E6B', '#050F2A'], disco: ['#38E1FF', '#2952FF'], tinta: '#fff', tenue: '#A9C1EE', riel: 'rgba(255,255,255,.22)', acento: '#38E1FF', base: '#050C22', aire: ['#0F4CC2', '#18A5C9', '#3B1E9E'] }, { nombre: 'Mostaza', cuerpo: ['#F6B73C', '#E08A1E'], disco: ['#fff', '#FFE1A8'], tinta: '#2B1600', tenue: '#6E4510', riel: 'rgba(0,0,0,.18)', acento: '#2B1600', base: '#FFD98A', aire: ['#FF9F43', '#FFF1C2', '#FF7B54'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Lista de pendientes ================= */
  const hacerLista = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), w = 78 * U, k = e.lineas.indexOf(l), antes = e.lineas.slice(Math.max(0, k - 2), Math.max(0, k)).filter(x => !x.intro), q = mide(c, e, l.texto, f, 59, 28, 6.2, 1.16, { parejo: false }), h = 13 * U + antes.length * 7.4 * U + q.alto + 6 * U;
    const p = pieza(`lista|${P.nombre}|${l.n}|${l.texto}|${antes.length}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.26)', 2.6 * U, 0, 1 * U);
      g.fillStyle = P.hoja; caja(g, 0, 0, w, h, 3 * U); g.fill(); sinSombra(g);
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = P.acento; g.font = tipo(5 * U, 'moderna', 800); g.fillText('Pendientes', 5 * U, 7.2 * U);
      g.textAlign = 'right'; g.fillText(String(Math.max(1, l.n + 1)), w - 5 * U, 7.2 * U);
      antes.forEach((x, j) => {
        const y = 13 * U + 7.4 * U * (j + 0.4);
        g.fillStyle = P.acento; g.beginPath(); g.arc(7 * U, y, 2 * U, 0, TAU); g.fill();
        g.strokeStyle = P.hoja; g.lineWidth = 0.6 * U; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(6.1 * U, y + 0.1 * U); g.lineTo(6.8 * U, y + 0.8 * U); g.lineTo(8 * U, y - 0.7 * U); g.stroke();
        g.fillStyle = g.strokeStyle = P.tenue; g.textAlign = 'left'; g.font = tipo(4 * U, 'figtree', 500);
        const s = LT.recorta(g, x.texto, w - 18 * U), a = g.measureText(s).width; g.fillText(s, 12 * U, y); g.lineWidth = 0.35 * U; g.beginPath(); g.moveTo(12 * U, y); g.lineTo(12 * U + a, y); g.stroke();
      });
      g.fillStyle = P.tinta; g.textAlign = 'left'; renglones(g, q, f, 12 * U, 13 * U + antes.length * 7.4 * U + 0.6 * U, 1.16);
    }, 4 * U);
    return { p, w, h, y: 13 * U + antes.length * 7.4 * U + 0.6 * U + q.tam * q.alt * 0.5, tam: q.tam };
  };
  objetos.lista = {
    simple: true, mide: hacerLista,
    pinta(c, e, l, o) {
      const v = hacerLista(c, e, l), P = e.pal, z = mezcla(0.88, 1, sale(o.s / 0.18)), m = sale((o.s - (o.dice || o.voz) * 0.9) / 0.2);
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.08);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2 + 7 * U, -v.h / 2 + v.y);
      c.strokeStyle = P.acento; c.lineWidth = 0.5 * U; c.beginPath(); c.arc(0, 0, 2.2 * U, 0, TAU); c.stroke();
      if (m > 0) { c.fillStyle = P.acento; c.beginPath(); c.arc(0, 0, 2.4 * U * m, 0, TAU); c.fill(); c.strokeStyle = P.hoja; c.lineWidth = 0.65 * U; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-1 * U, 0.1 * U); c.lineTo(-0.25 * U, 0.9 * U); if (m > 0.5) c.lineTo(1.1 * U, -0.8 * U); c.stroke(); }
    }
  };
  estilos.lista = {
    nombre: 'Lista de pendientes', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'Blanca', hoja: '#fff', acento: '#2F6BFF', tinta: '#15171C', tenue: '#9AA0AC', base: '#CFE0FF', aire: ['#8FB4FF', '#F0D9FF', '#B7F0E1'] }, { nombre: 'Amarilla', hoja: '#FFF3B0', acento: '#E8590C', tinta: '#2A1E05', tenue: '#A08A4A', base: '#FFD166', aire: ['#FF9F43', '#FFF0B8', '#FF6B6B'] }, { nombre: 'Oscura', hoja: '#1E2025', acento: '#A3E635', tinta: '#fff', tenue: '#7F8794', base: '#0B0D10', aire: ['#1F3A1A', '#1A2A40'] }, { nombre: 'Rosada', hoja: '#FFF0F6', acento: '#E0245E', tinta: '#3A0A1E', tenue: '#B98A9C', base: '#FFC2D9', aire: ['#FF7AA8', '#FFE1C7', '#D3B5FF'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Subtítulo ================= */
  const hacerSub = (c, e, l) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), q = mide(c, e, l.texto, f, 74, 34, 7.4, 1.34), w = q.ancho + 5 * U, h = q.alto + 1 * U;
    const p = pieza(`sub|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      g.font = tipo(q.tam, f.fam, f.peso); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (P.caja) { g.fillStyle = P.caja; g.beginPath(); q.filas.forEach((r, k) => { const a = g.measureText(r).width + 4 * U; g.rect((w - a) / 2, 0.5 * U + q.tam * q.alt * k, a, q.tam * q.alt + 0.5); }); g.fill(); } else { sombra(g, e.S, 'rgba(0,0,0,.8)', 1.2 * U, 0, 0.5 * U); g.strokeStyle = '#000'; g.lineWidth = q.tam * 0.17; renglones(g, q, f, w / 2, 0.5 * U, 1.34, 'strokeText'); sinSombra(g); }
      g.fillStyle = P.tinta; renglones(g, q, f, w / 2, 0.5 * U + q.tam * 0.04, 1.34);
    }, 3 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.sub = simple(hacerSub, (c, v, o) => pon(c, v.p, 0, 0, 0, 1, lim(o.s / 0.09)));
  estilos.sub = {
    nombre: 'Subtítulo', suelto: true,
    paletas: [{ nombre: 'Caja negra', caja: 'rgba(0,0,0,.82)', tinta: '#fff', cine: ['#0F3D46', '#D98B4A'] }, { nombre: 'Amarillo', caja: '', tinta: '#FFE600', cine: ['#1B2A4A', '#B5533C'] }, { nombre: 'Blanco', caja: '', tinta: '#fff', cine: ['#2C1B3D', '#C9708A'] }, { nombre: 'Caja blanca', caja: 'rgba(255,255,255,.94)', tinta: '#111', cine: ['#14352A', '#C7B45A'] }],
    fondo(g, P, W, H) {
      // una escena al atardecer entre las franjas negras del cine
      const a = H * 0.13, m = degradado(g, 0, a, 0, H - a, [0, P.cine[0]], [0.62, P.cine[1]], [0.66, P.cine[0]], [1, '#05070A']);
      g.fillStyle = m; g.fillRect(0, 0, W, H);
      const y = a + (H - 2 * a) * 0.63, s = g.createRadialGradient(W * 0.64, y, 0, W * 0.64, y, 40 * U); s.addColorStop(0, 'rgba(255,240,200,.95)'); s.addColorStop(0.18, 'rgba(255,225,160,.8)'); s.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = s; g.fillRect(0, 0, W, y);
      g.fillStyle = 'rgba(4,8,12,.8)'; g.beginPath(); g.moveTo(0, y + 1); for (let x = 0; x <= W; x += 6 * U) g.lineTo(x, y - (2 + azar(Math.round(x), 88) * 9) * U); g.lineTo(W, y + 1); g.fill();
      g.fillStyle = '#000'; g.fillRect(0, 0, W, a); g.fillRect(0, H - a, W, a);
    }
  };

  /* ================= Cómic ================= */
  const hacerComic = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 73, [['comic', 400], ['caricatura', 400]]), texto = LT.may(l.texto, f), forma = (((l.n % 3) + 3) % 3), q = mide(c, e, texto, f, 56, 32, 8, 1.12), rx = q.ancho / 2 + 9 * U, ry = q.alto / 2 + 8 * U, w = 2 * rx * 1.16, h = 2 * ry * 1.2 + (forma === 1 ? 0 : 8 * U);
    const p = pieza(`comic|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      const x = w / 2, y = ry * 1.2, lado = l.n % 2 ? 1 : -1;
      const silueta = () => {
        g.beginPath();
        if (forma === 1) { const n = 24; for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * TAU, r = k % 2 ? 0.92 : 1.1 + azar(l.n + 9, k, 85) * 0.1; g.lineTo(x + Math.cos(a) * rx * r * 1.05, y + Math.sin(a) * ry * r * 1.08); } g.closePath(); }
        else if (forma === 2) { const n = 11; for (let k = 0; k < n; k++) { const a = k / n * TAU, r = (0.36 + azar(l.n + 9, k, 86) * 0.08) * Math.min(rx, ry * 1.5); g.moveTo(x + Math.cos(a) * rx * 0.82 + r, y + Math.sin(a) * ry * 0.76); g.arc(x + Math.cos(a) * rx * 0.82, y + Math.sin(a) * ry * 0.76, r, 0, TAU); } g.moveTo(x + lado * rx * 0.62 + 2.6 * U, h - 5.6 * U); g.arc(x + lado * rx * 0.62, h - 5.6 * U, 2.6 * U, 0, TAU); g.moveTo(x + lado * rx * 0.78 + 1.5 * U, h - 1.8 * U); g.arc(x + lado * rx * 0.78, h - 1.8 * U, 1.5 * U, 0, TAU); }
        else g.ellipse(x, y, rx * 1.08, ry * 1.1, 0, 0, TAU);
      };
      const cola = () => { g.beginPath(); g.moveTo(x + lado * rx * 0.2, y + ry * 0.9); g.lineTo(x + lado * rx * 0.74, h - 0.6 * U); g.lineTo(x + lado * rx * 0.56, y + ry * 0.75); g.closePath(); };
      g.lineJoin = 'round';
      g.save(); g.translate(1.1 * U, 1.3 * U); silueta(); g.fillStyle = '#0B0B0E'; g.fill(); if (!forma) { cola(); g.fill(); } g.restore();
      g.strokeStyle = '#0B0B0E'; g.lineWidth = 1.7 * U; silueta(); g.stroke(); if (!forma) { cola(); g.stroke(); }
      g.fillStyle = P.globo; silueta(); g.fill(); if (!forma) { cola(); g.fill(); }
      if (forma === 2) { g.beginPath(); g.ellipse(x, y, rx * 0.9, ry * 0.86, 0, 0, TAU); g.fill(); }
      g.save(); silueta(); g.clip(); trama(g, 0, y + ry * 0.1, w, ry * 1.1, P.trama, 1.9 * U); g.restore();
      g.textAlign = 'center';
      if (P.borde) { g.strokeStyle = '#0B0B0E'; g.lineWidth = q.tam * 0.14; renglones(g, q, f, x, y - q.alto / 2, 1.12, 'strokeText'); }
      g.fillStyle = forma === 1 ? P.grito : P.tinta; renglones(g, q, f, x, y - q.alto / 2, 1.12);
    }, 3 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.comic = simple(hacerComic, (c, v, o) => pon(c, v.p, 0, 0, (1 - sale(o.s / 0.2)) * -0.2, mezcla(0.2, 1, rebote(o.s / 0.34)), lim(o.s / 0.05)));
  estilos.comic = {
    nombre: 'Cómic', suelto: true, fuentes: ['comic', 'caricatura'],
    paletas: [{ nombre: 'Blanco', globo: '#fff', trama: 'rgba(60,160,255,.35)', tinta: '#0B0B0E', grito: '#E1121F', rayos: ['#FFD60A', '#FFB700'] }, { nombre: 'Amarillo', globo: '#FFE81A', trama: 'rgba(255,90,0,.4)', tinta: '#0B0B0E', grito: '#D6001C', rayos: ['#19A7FF', '#0C86DB'] }, { nombre: 'Rosado', globo: '#FF5FA8', trama: 'rgba(120,0,90,.35)', tinta: '#fff', grito: '#FFF04A', borde: true, rayos: ['#7DF0E3', '#4AD4C4'] }, { nombre: 'Celeste', globo: '#6FE0FF', trama: 'rgba(0,60,200,.32)', tinta: '#fff', grito: '#FFF04A', borde: true, rayos: ['#FF4D5E', '#E32C40'] }],
    fondo(g, P, W, H) { rayosSol(g, W, H, ...P.rayos, 0.5, 18); trama(g, 0, H * 0.45, W, H * 0.55, 'rgba(255,255,255,.4)', 3.2 * U); }
  };
  LT.gira.comic = 0.12;

  /* ================= Rotuladora ================= */
  const acomodaCintas = (c, e, l) => {
    const f = e.letra('mono', 700, l.n), palabras = LT.may(l.texto, f), a = 5.7 * U * e.k, aire = 0.7 * U;
    c.font = tipo(a, f.fam, f.peso);
    const filas = LT.parejo(c, palabras, 50 * U), mide1 = r => [...r].reduce((s, x) => s + c.measureText(x).width + aire, 0);
    return { f, a, aire, filas: filas.map((r, k) => ({ r, w: mide1(r) + 6 * U, x: (azar(l.n + 3, k, 87) - 0.5) * 7 * U, g: (azar(l.n + 3, k, 88) - 0.5) * 0.045 })), alto: 9.6 * U * e.k };
  };
  const hacerCintas = (c, e, l) => { const q = acomodaCintas(c, e, l); return { q, w: Math.max(...q.filas.map(r => r.w)) + 5 * U, h: q.filas.length * q.alto + 1 * U }; };
  objetos.cintas = {
    mide: hacerCintas,
    pinta(c, e, l, o) {
      const P = e.pal, { q, h } = hacerCintas(c, e, l), b = 8.4 * U * e.k, n = q.filas.length, dura = Math.min((o.dice || o.voz) * 0.75, 0.3 * n + 0.2);
      q.filas.forEach((r, k) => {
        const m = lim((o.s - dura * k / n) / (dura / n)); if (!m) return;
        const color = P.cintas[(((l.n + k) % P.cintas.length) + P.cintas.length) % P.cintas.length];
        const p = pieza(`cinta|${P.nombre}|${color}|${l.n}|${k}|${r.r}|${e.marca}`, e.S, r.w, b, g => {
          sombra(g, e.S, 'rgba(0,0,0,.4)', 0.9 * U, 0.2 * U, 0.6 * U);
          g.fillStyle = color; g.beginPath(); g.moveTo(0, 0); g.lineTo(r.w, 0); g.lineTo(r.w - 0.5 * U, b * 0.25); g.lineTo(r.w, b * 0.5); g.lineTo(r.w - 0.5 * U, b * 0.75); g.lineTo(r.w, b); g.lineTo(0, b); g.lineTo(0.5 * U, b * 0.75); g.lineTo(0, b * 0.5); g.lineTo(0.5 * U, b * 0.25); g.closePath(); g.fill(); sinSombra(g);
          g.fillStyle = degradado(g, 0, 0, 0, b, [0, 'rgba(255,255,255,.34)'], [0.2, 'rgba(255,255,255,.05)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.28)']); g.fillRect(0, 0, r.w, b);
          g.font = tipo(q.a, q.f.fam, q.f.peso); g.textBaseline = 'middle'; g.textAlign = 'left';
          let x = 3.4 * U;
          for (const s of r.r) { const a = g.measureText(s).width; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(s, x + 0.22 * U, b * 0.53 + 0.26 * U); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(s, x - 0.12 * U, b * 0.53 - 0.12 * U); g.fillStyle = '#FBFBF7'; g.fillText(s, x, b * 0.53); x += a + q.aire; }
        }, 2 * U);
        c.save();
        c.translate(r.x, -h / 2 + q.alto * (k + 0.5));
        c.rotate(r.g);
        if (m < 1) { c.beginPath(); c.rect(-r.w / 2 - 2 * U, -b, (r.w + 4 * U) * Math.ceil(m * r.r.length) / r.r.length, 2 * b); c.clip(); }
        pon(c, p, 0, 0);
        c.restore();
      });
    }
  };
  estilos.cintas = {
    nombre: 'Rotuladora', suelto: true,
    paletas: [{ nombre: 'Variadas', cintas: ['#D7263D', '#1B1B1F', '#0E6BA8', '#1B8A5A', '#E08E0B'], tapete: ['#2D6A5A', '#3C7F6D'] }, { nombre: 'Negras', cintas: ['#1B1B1F'], tapete: ['#D9C7A3', '#E6D7B8'] }, { nombre: 'Rojas', cintas: ['#D7263D'], tapete: ['#2B3E50', '#3A5169'] }, { nombre: 'Azules', cintas: ['#0E4FA8'], tapete: ['#C9CED6', '#DCE0E6'] }],
    fondo(g, P, W, H) {
      // tapete de corte cuadriculado
      g.fillStyle = P.tapete[0]; g.fillRect(0, 0, W, H); g.fillStyle = P.tapete[1];
      for (let x = 0, k = 0; x < W; x += 4 * U, k++) g.fillRect(x, 0, (k % 5 ? 0.12 : 0.34) * U, H);
      for (let y = 0, k = 0; y < H; y += 4 * U, k++) g.fillRect(0, y, W, (k % 5 ? 0.12 : 0.34) * U);
    }
  };
  LT.gira.cintas = 0.1;

  /* ================= Cromado ================= */
  const hacerCromo = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 79, [['disco', 400], ['sabor', 400], ['tablero', 400], ['futuro', 800]]), q = mide(c, e, l.texto, f, 74, 42, 11.4, 1.14), w = q.ancho + 5 * U, h = q.alto + 4 * U, y0 = 2 * U;
    const p = pieza(`cromo|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      g.textAlign = 'center'; g.lineJoin = 'round';
      g.fillStyle = P.lado; g.strokeStyle = P.lado; g.lineWidth = q.tam * 0.13;
      sombra(g, e.S, 'rgba(0,0,0,.5)', 1.8 * U, 0, 1 * U); renglones(g, q, f, w / 2 + 0.9 * U, y0 + 0.9 * U, 1.14, 'strokeText'); sinSombra(g);
      for (let k = 6; k > 0; k--) renglones(g, q, f, w / 2 + k * 0.15 * U, y0 + k * 0.15 * U, 1.14, 'strokeText');
      g.strokeStyle = P.filo; g.lineWidth = q.tam * 0.1; renglones(g, q, f, w / 2, y0, 1.14, 'strokeText');
      g.strokeStyle = P.lado; g.lineWidth = q.tam * 0.022; renglones(g, q, f, w / 2, y0, 1.14, 'strokeText');
      q.filas.forEach((r, k) => { const a = y0 + q.tam * (q.alt * (k + 0.5) - 0.42), b = a + q.tam * 0.84; g.fillStyle = degradado(g, 0, a, 0, b, ...P.metal); g.fillText(r, w / 2, y0 + q.tam * q.alt * (k + 0.5)); });
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.cromo = {
    simple: true, mide: hacerCromo,
    pinta(c, e, l, o) {
      const v = hacerCromo(c, e, l), z = mezcla(1.6, 1, sale(o.s / 0.2));
      c.scale(z, z);
      c.globalAlpha *= lim(o.s / 0.09);
      pon(c, v.p, 0, 0);
      c.fillStyle = '#fff';
      for (let k = 0; k < 5; k++) { const per = 1.1 + azar(l.n + 2, k, 89), f = e.t / per + azar(l.n + 2, k, 90), n = Math.floor(f), r = 3.4 * U * Math.sin((f - n) * Math.PI) * (0.5 + azar(k, n, 91) * 0.7); if (r > 0.2) { estrella(c, (azar(l.n + 2, k * 9 + n, 92) - 0.5) * v.w * 0.92, (azar(l.n + 2, k * 9 + n, 93) - 0.5) * v.h * 0.72, r, 4, 0.12); c.fill(); } }
    }
  };
  estilos.cromo = {
    nombre: 'Cromado', suelto: true, fuentes: ['disco', 'sabor', 'tablero', 'futuro'],
    paletas: [
      { nombre: 'Plata', metal: [[0, '#FFFFFF'], [0.3, '#B9CCE6'], [0.49, '#7E9CC8'], [0.51, '#44608F'], [0.64, '#B49AA2'], [0.86, '#F9EADC'], [1, '#FFFFFF']], lado: '#141B33', filo: '#F2F7FF', cielo: ['#12052E', '#5B1A8C', '#FF4F9A', '#FFB067'], malla: '#FF5FD2' }, { nombre: 'Oro', metal: [[0, '#FFFBE0'], [0.34, '#FFD755'], [0.49, '#D79A1E'], [0.52, '#9A5F0C'], [0.7, '#F2B632'], [1, '#FFF6C4']], lado: '#4A2504', filo: '#FFF1B8', cielo: ['#160A02', '#5E2A08', '#D9822B', '#FFE08A'], malla: '#FFC24D' },
      { nombre: 'Rosado', metal: [[0, '#FFFFFF'], [0.34, '#FFB8E4'], [0.49, '#F06BB4'], [0.52, '#A8247A'], [0.72, '#FF9BD3'], [1, '#FFE9F6']], lado: '#3D0633', filo: '#FFE3F4', cielo: ['#1C0430', '#7A1577', '#FF5FB0', '#FFC2D9'], malla: '#7CF5FF' }, { nombre: 'Tornasol', metal: [[0, '#C9FFF4'], [0.25, '#8FD3FF'], [0.49, '#B7A0FF'], [0.52, '#7452D6'], [0.73, '#FFA8E4'], [1, '#FFF3B8']], lado: '#1B1246', filo: '#FFFFFF', cielo: ['#060B2B', '#1B2F8C', '#4FA3FF', '#B7F5FF'], malla: '#C9A2FF' }
    ],
    fondo(g, P, W, H) {
      const y = H * 0.62;
      g.fillStyle = degradado(g, 0, 0, 0, y, ...P.cielo); g.fillRect(0, 0, W, H);
      g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); const r = Math.min(W, H) * 0.27; g.fillStyle = degradado(g, 0, y - 2 * r, 0, y, '#FFF3B0', '#FF5F8F'); g.beginPath(); g.arc(W / 2, y - r * 0.42, r, 0, TAU); g.fill();
      g.fillStyle = P.cielo[2]; for (let k = 0; k < 6; k++) g.fillRect(W / 2 - r, y - r * 0.12 - k * r * 0.17, 2 * r, r * 0.02 * (6 - k)); g.restore();
      g.fillStyle = P.cielo[0]; g.fillRect(0, y, W, H - y);
      g.strokeStyle = P.malla; g.lineWidth = 0.35 * U; g.globalAlpha = 0.85; g.beginPath();
      for (let k = 0; k < 13; k++) { const a = y + (H - y) * (k / 12) ** 2.2; g.moveTo(0, a); g.lineTo(W, a); }
      for (let k = -14; k <= 14; k++) { g.moveTo(W / 2 + k * W * 0.035, y); g.lineTo(W / 2 + k * W * 0.24, H); }
      g.stroke(); g.globalAlpha = 1;
    }
  };

  /* ================= Letras infladas ================= */
  const acomodaGlobos = (c, e, l) => {
    const f = varia(e, l, 83, [['titan', 400], ['rechoncha', 400], ['blanda', 700], ['alegre', 400]]), q = mide(c, e, l.texto, f, 70, 42, 11.6, 1.12), palabras = [];
    c.font = tipo(q.tam, f.fam, f.peso);
    const esp = c.measureText(' ').width;
    q.filas.forEach((r, k) => { let x = -c.measureText(r).width / 2; for (const s of r.split(' ')) { const w = c.measureText(s).width; palabras.push({ s, w, x: x + w / 2, y: q.tam * q.alt * (k + 0.5) - q.alto / 2 }); x += w + esp; } });
    return { f, q, palabras, w: q.ancho + 4 * U, h: q.alto + 3 * U };
  };
  objetos.globos = {
    mide: acomodaGlobos,
    pinta(c, e, l, o) {
      const { f, q, palabras } = acomodaGlobos(c, e, l), P = e.pal, dura = Math.min((o.dice || o.voz) * 0.8, palabras.length * 0.16 + 0.1), b = q.tam * 1.5;
      palabras.forEach((v, k) => {
        const s = o.s - dura * k / palabras.length; if (s <= 0) return;
        const [luz, color, oscuro] = P.globos[(((l.n + k) % P.globos.length) + P.globos.length) % P.globos.length];
        const p = pieza(`globo3|${P.nombre}|${color}|${v.s}|${q.tam.toFixed(1)}|${f.fam}`, e.S, v.w + 2 * U, b, (g, a) => {
          const t = LT.lienzo((a + 4 * U) * e.S, (b + 4 * U) * e.S), s2 = t.getContext('2d');
          s2.scale(e.S, e.S); s2.translate(2 * U, 2 * U); s2.font = tipo(q.tam, f.fam, f.peso); s2.textAlign = 'center'; s2.textBaseline = 'middle'; s2.lineJoin = 'round';
          const esc = (dx, dy, que = 'fillText') => s2[que](v.s, a / 2 + dx, b / 2 + dy);
          s2.fillStyle = s2.strokeStyle = color; s2.lineWidth = q.tam * 0.022; esc(0, 0, 'strokeText'); esc(0, 0);
          // sombra por dentro abajo y brillo arriba: parece inflado
          s2.globalCompositeOperation = 'source-atop';
          s2.fillStyle = degradado(s2, 0, b / 2 - q.tam * 0.45, 0, b / 2 + q.tam * 0.45, [0, luz], [0.45, color], [1, oscuro]); s2.fillRect(-2 * U, -2 * U, a + 4 * U, b + 4 * U);
          const orilla = (color2, dx, dy) => { const z = LT.lienzo(t.width, t.height), g2 = z.getContext('2d'); g2.drawImage(t, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = color2; g2.fillRect(0, 0, z.width, z.height); g2.globalCompositeOperation = 'destination-out'; g2.drawImage(t, dx * e.S, dy * e.S); s2.save(); s2.setTransform(1, 0, 0, 1, 0, 0); s2.drawImage(z, 0, 0); s2.restore(); };
          orilla('rgba(0,0,0,.2)', -q.tam * 0.035, -q.tam * 0.06);
          orilla('rgba(255,255,255,.72)', q.tam * 0.03, q.tam * 0.05);
          sombra(g, e.S, 'rgba(0,0,0,.38)', 1.2 * U, 0, 0.8 * U); g.drawImage(t, -2 * U, -2 * U, a + 4 * U, b + 4 * U); sinSombra(g);
        }, 4 * U);
        const m = rebote(s / 0.4), aplasta = Math.sin(lim(s / 0.5) * Math.PI * 3) * 0.12 * (1 - lim(s / 0.5));
        c.save(); c.translate(v.x, v.y + Math.sin(e.t * 1.9 + k * 1.3 + l.n) * 0.55 * U); c.rotate(Math.sin(e.t * 1.3 + k * 2) * 0.025); c.scale(Math.max(0.01, m * (1 + aplasta)), Math.max(0.01, m * (1 - aplasta))); pon(c, p, 0, 0, 0, 1, lim(s / 0.06)); c.restore();
      });
    }
  };
  estilos.globos = {
    nombre: 'Letras infladas', suelto: true, fuentes: ['rechoncha', 'blanda', 'alegre'],
    paletas: [{ nombre: 'Fiesta', globos: [['#FFB3C7', '#FF3B6B', '#B8123F'], ['#FFF0A0', '#FFC21A', '#D98200'], ['#A6F0FF', '#1FB6FF', '#0A6FC2'], ['#C9FFB0', '#4CD137', '#1F8A1A'], ['#E3C6FF', '#9B5CFF', '#5B25B5']], cielo: ['#8FE3FF', '#FFE1F2'] }, { nombre: 'Rosado', globos: [['#FFD6EA', '#FF5FA8', '#C11E6E'], ['#FFFFFF', '#FFC7E0', '#F088B6']], cielo: ['#FFB3D4', '#FFF0D9'] }, { nombre: 'Azul', globos: [['#C6EEFF', '#2EA8FF', '#0B5FC4'], ['#FFFFFF', '#CFE9FF', '#8CBDEB']], cielo: ['#2B57D9', '#9BE1FF'] }, { nombre: 'Dorado', globos: [['#FFF9D6', '#FFCF3F', '#B97A06']], cielo: ['#1A1330', '#6A3B8C'] }],
    fondo(g, P, W, H) { g.fillStyle = degradado(g, 0, 0, 0, H, ...P.cielo); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 7; k++) { const x = azar(k, 94) * W, y = (0.08 + azar(k, 95) * 0.84) * H, r = (4 + azar(k, 96) * 4) * U; g.globalAlpha = 0.35 + azar(k, 97) * 0.4; g.beginPath(); for (const [a, b, m] of [[0, 0, 1], [1.1, 0.2, 0.8], [-1.1, 0.25, 0.75], [0.4, -0.5, 0.8], [2, 0.45, 0.5], [-1.9, 0.5, 0.45]]) { g.moveTo(x + a * r + m * r, y + b * r); g.arc(x + a * r, y + b * r, m * r, 0, TAU); } g.fill(); } g.globalAlpha = 1; }
  };
  LT.gira.globos = 0.06;
  LT.gira.cromo = 0.08;

  /* ---------- Grupos y orden ---------- */
  LT.gruposEstilo = [
    ['Letra suelta', ['brillo', 'karaoke', 'cromo', 'globos', 'grafiti', 'comic', 'cintas', 'recortes', 'gigante', 'sub']],
    ['Computador', ['marco', 'clasica', 'ventana', 'terminal', 'codigo', 'buscador', 'juego', 'tele']],
    ['Celular', ['chat', 'voz', 'publi', 'repro', 'avisos', 'lista']],
    ['Papel y objetos', ['notas', 'cuaderno', 'instante', 'casete', 'boleta', 'recibo', 'periodico', 'sello']],
    ['Calle y luces', ['neon', 'cartelera', 'led', 'salidas', 'tiza', 'oferta', 'senal']]
  ];
  LT.ordenEstilos = LT.gruposEstilo.flatMap(x => x[1]);
  /* Los dos colores con los que se reconoce cada paleta. */
  LT.dosColores = {
    cuaderno: P => [P.papel, P.tinta], instante: P => [P.marco, P.cielos[0][1]], casete: P => [P.cuerpo, P.franjas[0]], boleta: P => [P.fondo[0], P.fondo[1]], sello: P => [P.papel, P.tinta], tiza: P => [P.tablero, P.marco[0]],
    grafiti: P => [P.latas[0][0], P.latas[0][1]], cartelera: P => [P.tope, P.luz], salidas: P => [P.ficha, P.letra], oferta: P => [P.papel, P.cinta], senal: P => [P.placa, P.tinta], codigo: P => [P.fondo, P.funcion], buscador: P => [P.caja, P.acento],
    juego: P => [P.caja[0], P.placa], tele: P => [P.mueble[0], P.letra], voz: P => [P.globo, P.onda], publi: P => [P.tarjeta, P.acento], repro: P => [P.cuerpo[0], P.disco[0]], lista: P => [P.hoja, P.acento], sub: P => [P.caja || '#33363D', P.tinta],
    comic: P => [P.globo, P.rayos[0]], cintas: P => [P.cintas[0], P.cintas[1] || P.cintas[0]], cromo: P => [P.metal[0][1], P.metal[1][1]], globos: P => [P.globos[0][1], (P.globos[1] || P.globos[0])[2]]
  };
  void elige; void suave;
})();
