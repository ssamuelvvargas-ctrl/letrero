'use strict';
/* Letrero: varias tarjetas distintas en una misma pantalla, sobre una imagen, un video o un color.
   Cada línea es una tarjeta; las últimas quedan a la vista y se reparten sin taparse. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, rebote, suave, azar, elige, caja, pieza, pon, capa, tipo, sombra, sinSombra } = LT;
  const H = LT.hacer, TAU = Math.PI * 2;

  /* ---------- Tres estilos que solo existen como tarjeta ---------- */
  /* Un tipo distinto para cada línea, sin repetir el de la anterior; o los que eligió la persona. */
  const varia = (e, l, salto, lista) => {
    if (e.fam) return e.letra('', 0, l.n);
    if (LT.enMayusculas(l.texto)) lista = lista.filter(x => !LT.sinMayusculas(x[0]));
    const L = lista.length, n = l.n + 3 + salto, cual = k => Math.floor(azar(k, 3, 1) * L) % L, a = cual(n), [fam, peso] = lista[a === cual(n - 1) ? (a + 1) % L : a];
    return { fam, peso };
  };
  const numero = l => String(Math.max(0, l.n) + 1).padStart(2, '0');

  const hacerMarco = (c, e, l) => {
    const P = e.pal, luz = P.luces[(l.n + P.luces.length) % P.luces.length], f = varia(e, l, 0, [['marcador', 400], ['moderna', 800], ['elite', 400], ['titan', 400], ['caveat', 700], ['abril', 400], ['historieta', 400], ['alfa', 400], ['baile', 700], ['anton', 400]]), pad = 3.6 * U, cab = 6 * U;
    const q = LT.cuadrar(c, l.texto, { ...f, ancho: 62 * U, alto: 34 * U, max: 7.8 * U * e.k, min: 3 * U, alt: 1.16 }), w = Math.max(44 * U, q.ancho + 2 * pad), h = cab + q.alto + pad * 1.5;
    const p = pieza(`marco|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, luz, 4.2 * U);
      g.fillStyle = luz;
      caja(g, 0, 0, w, h, 0.9 * U); g.fill();
      sombra(g, e.S, luz, 1.6 * U);
      caja(g, 0, 0, w, h, 0.9 * U); g.fill();
      sinSombra(g);
      g.fillStyle = P.fondo;
      caja(g, 0.55 * U, 0.55 * U, w - 1.1 * U, h - 1.1 * U, 0.6 * U); g.fill();
      g.fillStyle = g.strokeStyle = luz;
      g.textBaseline = 'middle';
      g.font = tipo(2.5 * U, 'mono', 700);
      g.fillText(l.intro ? 'canción' : 'letra_' + numero(l), pad * 0.7, 3.3 * U);
      g.lineWidth = 0.3 * U;
      for (const k of [0, 1]) { g.beginPath(); g.arc(w - (2.6 + k * 2.6) * U, 3.2 * U, 0.85 * U, 0, TAU); g.stroke(); }
      g.font = tipo(q.tam, f.fam, f.peso);
      g.fillStyle = '#fff';
      sombra(g, e.S, luz, 1.5 * U);
      q.filas.forEach((r, k) => g.fillText(r, pad, cab + q.tam * q.alt * (k + 0.5)));
      sinSombra(g);
    }, 8 * U);
    return { p, w, h, tam: q.tam };
  };

  const hacerClasica = (c, e, l) => {
    const P = e.pal, f = varia(e, l, 40, [['baile', 700], ['rechoncha', 400], ['elite', 400], ['lobster', 400], ['revista', 900], ['titan', 400], ['marcador', 400], ['alfa', 400], ['figtree', 700]]), pad = 3.4 * U, cab = 5.2 * U;
    const q = LT.cuadrar(c, l.texto, { ...f, ancho: 62 * U, alto: 36 * U, max: 8 * U * e.k, min: 3 * U, alt: 1.14 }), w = Math.max(46 * U, q.ancho + 2 * pad), h = cab + q.alto + pad * 1.7;
    const p = pieza(`clasica|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      g.fillStyle = P.sombra;
      g.fillRect(1.1 * U, 1.1 * U, w, h);
      g.fillStyle = P.borde;
      g.fillRect(0, 0, w, h);
      g.fillStyle = P.papel;
      g.fillRect(0.45 * U, 0.45 * U, w - 0.9 * U, h - 0.9 * U);
      g.fillStyle = P.borde;
      g.fillRect(0, cab, w, 0.4 * U);
      for (let k = 0; k < 3; k++) { g.fillRect(6 * U, (1.7 + k * 0.95) * U, w / 2 - 14 * U, 0.22 * U); g.fillRect(w / 2 + 8 * U, (1.7 + k * 0.95) * U, w / 2 - 10 * U, 0.22 * U); }
      g.strokeStyle = P.borde;
      g.lineWidth = 0.4 * U;
      g.strokeRect(2 * U, 1.5 * U, 2.3 * U, 2.3 * U);
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.font = tipo(2.5 * U, 'figtree', 700);
      g.fillText(l.intro ? 'Canción' : 'Letra ' + numero(l), w / 2, cab / 2 + 0.3 * U);
      g.textAlign = 'left';
      g.fillStyle = P.tinta;
      g.font = tipo(q.tam, f.fam, f.peso);
      q.filas.forEach((r, k) => g.fillText(r, pad, cab + pad * 0.85 + q.tam * q.alt * (k + 0.5)));
    }, 2 * U);
    return { p, w, h, tam: q.tam };
  };

  const hacerBrillo = (c, e, l) => {
    const P = e.pal, luz = P.luces[(l.n + P.luces.length) % P.luces.length], f = varia(e, l, 80, [['moderna', 800], ['titan', 400], ['lobster', 400], ['caveat', 700], ['bungee', 400], ['playa', 400], ['comic', 400], ['disco', 400]]);
    const q = LT.cuadrar(c, l.texto, { ...f, ancho: 70 * U, alto: 40 * U, max: 10 * U * e.k, min: 3.4 * U, alt: 1.14 }), w = q.ancho + 3 * U, h = q.alto + 2 * U;
    const p = pieza(`brillo|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      g.font = tipo(q.tam, f.fam, f.peso);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      const cada = que => q.filas.forEach((r, k) => que(r, w / 2, U + q.tam * q.alt * (k + 0.5)));
      sombra(g, e.S, 'rgba(0,0,0,.75)', 1.6 * U, 0.5 * U, 0.7 * U);
      g.strokeStyle = luz;
      g.lineWidth = q.tam * 0.16;
      cada((r, x, y) => g.strokeText(r, x, y));
      sombra(g, e.S, luz, 2.2 * U);
      cada((r, x, y) => g.strokeText(r, x, y));
      sinSombra(g);
      // un filo oscuro entre la luz y la letra, para que se lea también sobre claro
      g.strokeStyle = 'rgba(0,0,0,.62)';
      g.lineWidth = q.tam * 0.075;
      cada((r, x, y) => g.strokeText(r, x, y));
      g.fillStyle = P.tinta;
      cada((r, x, y) => g.fillText(r, x, y));
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };

  const LUCES = [
    { nombre: 'Variados', luces: ['#19E3FF', '#FF2FD0', '#8CFF4F', '#FFC22E', '#A77BFF'] },
    { nombre: 'Celeste', luces: ['#19E3FF'] }, { nombre: 'Rosa', luces: ['#FF2FD0'] }, { nombre: 'Verde', luces: ['#5CFF7A'] }
  ];
  Object.assign(LT.estilos, {
    marco: { nombre: 'Tarjeta brillante', suelto: true, fuentes: ['marcador', 'moderna', 'historieta', 'baile'], paletas: LUCES.map(x => ({ ...x, fondo: 'rgba(9,8,20,.94)' })) },
    clasica: {
      nombre: 'Ventana en blanco', suelto: true, fuentes: ['baile', 'rechoncha', 'revista', 'marcador'],
      paletas: [
        { nombre: 'Blanca', papel: '#fff', borde: '#000', tinta: '#000', sombra: '#000' }, { nombre: 'Amarilla', papel: '#FFE94A', borde: '#000', tinta: '#000', sombra: '#000' },
        { nombre: 'Rosada', papel: '#FFC1DC', borde: '#4A0626', tinta: '#4A0626', sombra: '#4A0626' }, { nombre: 'Negra', papel: '#101014', borde: '#fff', tinta: '#fff', sombra: 'rgba(0,0,0,.6)' }
      ]
    },
    brillo: { nombre: 'Texto con brillo', suelto: true, fuentes: ['moderna', 'playa', 'comic', 'disco'], paletas: LUCES.map(x => ({ ...x, tinta: '#fff' })) }
  });

  /* Panel de luces pequeño */
  const hacerPanel = (c, e, l) => {
    const P = e.pal, C = 1.18 * U, max = 58, texto = l.texto.toLocaleUpperCase('es'), r = H.partirPuntos(texto, 8, 'silk', 400, max - 4, true);
    const lineas = r.filas.map(t => H.puntos(t, 8, 'silk', 400)), cols = Math.max(30, Math.max(...lineas.map(q => q.w)) + 6), fils = lineas.length * 11 + 4, w = cols * C + 2.4 * U, h = fils * C + 2.4 * U;
    const p = pieza(`panel|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.5)', 2.4 * U, 0, 0.9 * U);
      g.fillStyle = '#26262B'; caja(g, 0, 0, w, h, 1.4 * U); g.fill();
      sinSombra(g);
      g.fillStyle = P.tablero; caja(g, 0.7 * U, 0.7 * U, w - 1.4 * U, h - 1.4 * U, 0.8 * U); g.fill();
      const punto = (x, y, radio) => { const a = 1.2 * U + (x + 0.5) * C, b = 1.2 * U + (y + 0.5) * C; g.moveTo(a + radio, b); g.arc(a, b, radio, 0, TAU); };
      g.fillStyle = P.apagado; g.beginPath();
      for (let y = 0; y < fils; y++) for (let x = 0; x < cols; x++) punto(x, y, C * 0.34);
      g.fill();
      lineas.forEach((q, k) => { g.fillStyle = P.luces[(k + l.n + P.luces.length) % P.luces.length]; g.beginPath(); for (const [x, y] of q.p) punto(x - q.x0 + Math.floor((cols - q.w) / 2), y + k * 11 + 1, C * 0.45); g.fill(); });
    }, 4 * U);
    return { p, w, h, tam: 7 * C };
  };

  /* ---------- Cómo se mide y se pinta cada estilo como tarjeta ---------- */
  const simple = (hace, entra) => ({
    simple: true,
    mide: (c, e, l) => hace(c, e, l),
    pinta(c, e, l, o) { const v = hace(c, e, l); entra ? entra(c, v, o, e, l) : pon(c, v.p, 0, 0, 0, mezcla(0.72, 1, rebote(o.s / 0.3)), lim(o.s / 0.1)); }
  });
  const caja2 = (e, w, h, mas) => ({ ...e, W: w * U, H: h * U, marca: e.marca + '|' + w + 'x' + h, ...mas });
  LT.piezas = { simple, varia, caja2, numero };
  const objetos = LT.objetos = {
    marco: simple(hacerMarco),
    clasica: simple(hacerClasica, (c, v, o) => pon(c, v.p, 0, 0, 0, mezcla(0.86, 1, sale(o.s / 0.12)), lim(o.s / 0.05))),
    brillo: simple(hacerBrillo, (c, v, o, e) => pon(c, v.p, 0, Math.sin(e.t * 1.6 + v.w) * 0.5 * U, 0, mezcla(1.35, 1, sale(o.s / 0.2)), lim(o.s / 0.12))),
    ventana: simple(H.ventana, (c, v, o) => pon(c, v.p, 0, 0, 0, mezcla(0.9, 1, sale(o.s / 0.11)), lim(o.s / 0.05))),
    notas: simple((c, e, l) => ({ p: H.nota(c, e, l, 46 * U), w: 46 * U, h: 46 * U, tam: LT.midiendo ? H.textoNota(c, e, l, 46 * U).tam : 0 }), (c, v, o) => { const k = sale(o.s / 0.2); pon(c, v.p, 0, 0, (1 - k) * 0.35, mezcla(1.6, 1, k), lim(o.s / 0.07)); }),
    terminal: {
      mide: (c, e, l) => H.terminal(c, e, l, 0, 0, 1, 'medir'),
      pinta: (c, e, l, o) => H.terminal(c, e, l, 0, o.s, o.voz, { x: 0, y: 0 })
    },
    chat: simple((c, e, l) => H.globo(c, e, l, ((l.n % 2) + 2) % 2 === 1)),
    avisos: simple((c, e, l) => H.aviso(c, e, l, 72 * U)),
    recibo: {
      mide: (c, e, l) => H.tiquete(c, e, l),
      pinta(c, e, l, o) {
        const v = H.tiquete(c, e, l), k = Math.floor(sale(o.s / 0.36) * 14) / 14, B = 5 * U;
        c.save(); c.beginPath(); c.rect(-v.w / 2 - B, -v.h / 2 - B, v.w + 2 * B, (v.h + 2 * B) * k); c.clip(); pon(c, v.p, 0, 0); c.restore();
      }
    },
    periodico: {
      mide: (c, e, l) => ({ w: 124 * U * 0.62, h: 91 * U * 0.62, tam: 0.62 * LT.cuadrar(c, l.texto, { ...e.letra('abril', 400, l.n), ancho: 116.8 * U, alto: 38 * U, max: 21 * U * e.k, min: 4 * U, alt: 1.02 }).tam }),
      pinta(c, e, l, o) { const k = sale(o.s / 0.5); pon(c, H.pagina(c, caja2(e, 178, 100), l), 0, 0, (1 - k) * TAU * 1.5, mezcla(0.05, 1, k) * 0.62, lim(o.s / 0.05)); }
    },
    recortes: {
      mide(c, e, l) { const q = H.recortes(c, caja2(e, 82, 66), l), xs = q.map(v => v.x), ys = q.map(v => v.y), t = q[0] ? q[0].tam : U; return { w: Math.max(...xs) - Math.min(...xs) + t * 1.4, h: Math.max(...ys) - Math.min(...ys) + t * 1.5, tam: t }; },
      pinta(c, e, l, o) {
        const q = H.recortes(c, caja2(e, 82, 66), l), fin = Math.min((o.dice || o.voz) * 0.8, q.length * 0.07 + 0.2);
        c.translate(-41 * U, -33 * U);
        q.forEach((v, k) => { const d = o.s - 0.02 - fin * k / q.length; if (d > 0) H.recorte(c, v, mezcla(1.7, 1, sale(d / 0.13)), 0, 0, (1 - sale(d / 0.13)) * 0.4); });
      }
    },
    karaoke: {
      mide(c, e, l) { const q = H.karaoke(c, caja2(e, 86, 100), l.texto, 11 * U * e.k, 42 * U, l.n); return { w: q.ancho + 4 * U, h: q.alto + 2 * U, tam: q.tam }; },
      pinta(c, e, l, o) { H.escribeKaraoke(c, e.pal, H.karaoke(c, caja2(e, 86, 100), l.texto, 11 * U * e.k, 42 * U, l.n), 0, 0, lim(o.s / o.voz), lim(o.s / 0.08), mezcla(0.9, 1, sale(o.s / 0.18))); }
    },
    neon: {
      mide(c, e, l) { const q = H.neon(c, caja2(e, 98, 90, { libre: true }), l); return { w: q.ancho + 13 * U, h: q.alto + 12 * U + (((l.n % 3) + 3) % 3 === 2 ? 14 * U : 0), tam: q.tam }; },
      pinta(c, e, l, o) {
        const f = caja2(e, 98, 90, { libre: true }), q = H.neon(c, f, l), w = q.ancho + 13 * U, h = q.alto + 11 * U;
        // un vidrio oscuro detrás, para que el tubo se lea sobre cualquier imagen
        c.fillStyle = 'rgba(12,6,18,.62)';
        c.globalAlpha *= lim(o.s / 0.1);
        caja(c, -w / 2, -h / 2, w, h, 5.4 * U); c.fill();
        c.globalAlpha = 1;
        H.pintaNeon(c, { ...f, W: w * 2, H: h * 2, vidrio: true }, l, q, 0, 0, o.s, o.voz);
      }
    },
    led: simple(hacerPanel, (c, v, o) => {
      const k = lim(o.s / 0.35);
      c.save(); c.beginPath(); c.rect(-v.w, -v.h, v.w * 2, v.h * (0.5 + k) + (k === 1 ? v.h : 0)); c.clip(); pon(c, v.p, 0, 0, 0, 1, lim(o.s / 0.06)); c.restore();
    }),
    gigante: {
      mide(c, e, l) { const q = H.gigante(c, caja2(e, 80, 66), l), ys = q.palabras.map(v => v.y), hs = q.palabras.map(v => v.h * (1.1 + v.aire)); return { w: 76 * U, h: Math.max(...ys) - Math.min(...ys.map((y, k) => y - hs[k])) + 5 * U, y0: Math.min(...ys.map((y, k) => y - hs[k])), tam: Math.min(...q.palabras.map(v => v.t)) }; },
      pinta(c, e, l, o) {
        const f = caja2(e, 80, 66), q = H.gigante(c, f, l), m = this.mide(c, e, l), P = e.pal, [fondo, tinta] = P.pares[(l.n + P.pares.length) % P.pares.length], k = sale(o.s / 0.16);
        c.save();
        c.beginPath(); c.rect(-m.w / 2, -m.h / 2, m.w * k, m.h); c.clip();
        c.fillStyle = fondo; c.fillRect(-m.w / 2, -m.h / 2, m.w, m.h);
        c.translate(-40 * U, -m.h / 2 - m.y0 + 2 * U);
        H.pintaGigante(c, f, l, q, o.s, o.voz, 80 * U, -1, fondo, tinta);
        c.restore();
      }
    }
  };

  /* ---------- El fondo ---------- */
  LT.colores = [
    { nombre: 'Verde', t: ['#0D4F27', '#35A853', '#07301A'] }, { nombre: 'Azul', t: ['#0A2A78', '#2F6BFF', '#061640'] }, { nombre: 'Vino', t: ['#5A0A2E', '#D02466', '#2A0416'] },
    { nombre: 'Naranja', t: ['#A83206', '#FF8A2B', '#5A1702'] }, { nombre: 'Negro', t: ['#101014', '#34343F', '#000'] },
    { nombre: 'Morado', t: ['#2B0F63', '#8A3FFC', '#12052E'] }, { nombre: 'Turquesa', t: ['#04545C', '#12C2B5', '#022A30'] }, { nombre: 'Rosado', t: ['#B01E6A', '#FF7EB6', '#5E0C3A'] },
    { nombre: 'Amarillo', t: ['#B87B00', '#FFD23F', '#6B4300'] }, { nombre: 'Rojo', t: ['#7A0A0F', '#EF3B3B', '#360306'] }
  ];
  /* Con qué color va el coro, según el color elegido para el resto. */
  const PAREJA = [8, 5, 3, 9, 5, 7, 1, 5, 3, 3], rgb = x => { const h = x.length < 5 ? x.replace(/[^#]/g, '$&$&') : x; return [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)); };
  const entreColores = (a, b, k) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, j) => Math.round(v + (y[j] - v) * k)).join()})`; };
  const medida = f => ({ w: f.videoWidth || f.width, h: f.videoHeight || f.height });
  const cubre = LT.cubre = (g, f, w, h) => { const m = medida(f), r = Math.max(w / m.w, h / m.h); g.drawImage(f, (w - m.w * r) / 2, (h - m.h * r) / 2, m.w * r, m.h * r); };
  /* Oscurece un poco arriba y abajo para que se lean el título y el usuario. */
  const velo = (g, W, Al) => { g.fillStyle = LT.degradado(g, 0, 0, 0, Al, [0, 'rgba(0,0,0,.34)'], [0.16, 'rgba(0,0,0,.05)'], [0.74, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.42)']); g.fillRect(0, 0, W, Al); };
  let chico, medio, grande, manchas;
  /* Un video muy borroso, hecho al vuelo: se encoge y se vuelve a agrandar. */
  LT.difuso = (c, f, x, y, w, h, W, Al) => {
    chico = chico || LT.lienzo(1, 1); medio = medio || LT.lienzo(1, 1); grande = grande || LT.lienzo(1, 1);
    const a = Math.ceil(W / 26), b = Math.ceil(Al / 26);
    if (chico.width !== a || chico.height !== b) { chico.width = a; chico.height = b; medio.width = Math.ceil(a / 1.8); medio.height = Math.ceil(b / 1.8); grande.width = a * 3; grande.height = b * 3; }
    cubre(chico.getContext('2d'), f, a, b);
    medio.getContext('2d').drawImage(chico, 0, 0, medio.width, medio.height);
    grande.getContext('2d').drawImage(medio, 0, 0, grande.width, grande.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(grande, x, y, w, h);
  };
  /* Un video que ya tiene algo que mostrar, o el cuadro ya leído de él. */
  const sirveVideo = v => !!v && (v.videoWidth ? v.readyState >= 2 : !('videoWidth' in v) && v.width > 2);
  const fondoVivo = (c, e) => {
    const { W, H: Al, t } = e, borroso = (e.p.borroso || 0) * 3.4 * U * e.S;
    c.imageSmoothingEnabled = true;
    // un estilo solo, con «el del estilo»: cada uno trae su lugar
    if (e.propio) return void c.drawImage(capa('propio', e.propio + '|' + (e.p.pal[e.propio] || 0) + '|' + borroso.toFixed(1), e, g => { const E = LT.estilos[e.propio]; E.fondo(g, E.paletas[(e.p.pal[e.propio] || 0) % E.paletas.length], W, Al, e); LT.difuminaTodo(g, borroso); velo(g, W, Al); }), 0, 0, W, Al);
    if (e.album) {
      LT.album.pinta(c, e);
      LT.difuminaTodo(c, borroso);
      velo(c, W, Al);
    } else if (sirveVideo(e.video)) {
      // el video completo al centro y, si no llena, él mismo difuminado a los lados
      const f = e.video, m = medida(f), forma = (m.w / m.h) / (W / Al);
      if (forma > 0.78 && forma < 1.28) cubre(c, f, W, Al);
      else {
        LT.difuso(c, f, -W * 0.03, -Al * 0.03, W * 1.06, Al * 1.06, W, Al);
        c.fillStyle = 'rgba(0,0,0,.25)';
        c.fillRect(0, 0, W, Al);
        const r = Math.min(W / m.w, Al / m.h);
        c.drawImage(f, (W - m.w * r) / 2, (Al - m.h * r) / 2, m.w * r, m.h * r);
      }
      LT.difuminaTodo(c, borroso);
      velo(c, W, Al);
    } else if (e.foto) {
      const z = 1.03 + 0.03 * Math.sin(t * 0.13) + 0.016 * (e.golpe || 0) + 0.05 * (e.coro || 0) + (e.hondo || 0), cv = capa('mezcla-foto', e.fotoId + (e.hueco ? '|h' : '') + (e.entera == null ? '' : e.entera ? '|e' : '|l') + '|' + borroso.toFixed(1), e, g => {
        const m = medida(e.foto), forma = (m.w / m.h) / (W / Al), entera = !e.hueco && (e.entera == null ? forma <= 0.72 || forma >= 1.4 : e.entera);
        if (!e.hueco && !entera) cubre(g, e.foto, W, Al);
        else {
          // los bordes de la imagen se funden con lo difuminado
          const r = Math.min(W / m.w, Al / m.h), w = m.w * r, h = m.h * r, k = LT.lienzo(W * e.S, Al * e.S), q = k.getContext('2d');
          q.scale(e.S, e.S);
          LT.fondo(q, { ...e, foto: e.foto }, () => {});
          q.globalCompositeOperation = 'destination-in';
          const lado = h >= Al - 1, d = lado ? LT.degradado(q, (W - w) / 2, 0, (W + w) / 2, 0, [0, 'rgba(0,0,0,0)'], [0.16, '#000'], [0.84, '#000'], [1, 'rgba(0,0,0,0)']) : LT.degradado(q, 0, (Al - h) / 2, 0, (Al + h) / 2, [0, 'rgba(0,0,0,0)'], [0.14, '#000'], [0.86, '#000'], [1, 'rgba(0,0,0,0)']);
          q.fillStyle = d;
          q.fillRect(0, 0, W, Al);
          // con un video en medio, la imagen va toda difuminada alrededor
          let b = LT.lienzo(W / 16, Al / 16);
          cubre(b.getContext('2d'), e.foto, b.width, b.height);
          // encoger y volver a agrandar de a poco: queda difuminado parejo, sin escalones
          for (const paso of [40, 26, 14, 7, 3.5]) { const x = LT.lienzo(W / paso, Al / paso), y = x.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(b, 0, 0, x.width, x.height); b = x; }
          g.imageSmoothingQuality = 'high';
          g.drawImage(b, -W * 0.03, -Al * 0.03, W * 1.06, Al * 1.06);
          g.fillStyle = 'rgba(0,0,0,.16)';
          g.fillRect(0, 0, W, Al);
          if (entera) g.drawImage(k, 0, 0, W, Al);
        }
        LT.difuminaTodo(g, borroso);
        velo(g, W, Al);
      });
      c.drawImage(cv, W / 2 - W * z / 2, Al / 2 - Al * z / 2, W * z, Al * z);
      LT.album.tono(c, e);
    } else {
      // las manchas de color se pintan en pequeño y se agrandan: se ve igual y cuesta mucho menos
      const base = e.p.color % LT.colores.length, hc = (e.coro || 0) * 0.9, late = e.golpe || 0, otro = LT.colores[PAREJA[base]].t, q = hc < 0.01 ? LT.colores[base].t : LT.colores[base].t.map((x, k) => entreColores(x, otro[k], hc)), R = Math.max(W, Al), w = Math.ceil(W / 14), h = Math.ceil(Al / 14);
      manchas = manchas || LT.lienzo(1, 1);
      if (manchas.width !== w || manchas.height !== h) { manchas.width = w; manchas.height = h; }
      const gg = manchas.getContext('2d');
      gg.setTransform(w / W, 0, 0, h / Al, 0, 0);
      gg.globalAlpha = 1;
      gg.fillStyle = q[0];
      gg.fillRect(0, 0, W, Al);
      [[0.5, 0.45, 0.62, q[1], 0.85], [0.1, 0.95, 0.5, q[2], 0.9], [0.95, 0.05, 0.45, q[2], 0.8]].forEach(([x, y, r, color, a], k) => {
        const cx = W * (x + 0.05 * Math.sin(t * 0.21 + k * 2)), cy = Al * (y + 0.04 * Math.cos(t * 0.17 + k)), g = gg.createRadialGradient(cx, cy, 0, cx, cy, R * (k ? r : r + 0.05 * hc + 0.075 * late));
        g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
        gg.globalAlpha = k ? a : Math.min(1, a + 0.12 * late); gg.fillStyle = g; gg.fillRect(0, 0, W, Al);
      });
      gg.globalAlpha = 1;
      velo(gg, W, Al);
      c.imageSmoothingQuality = 'medium';
      c.drawImage(manchas, 0, 0, W, Al);
    }
  };

  /* ---------- Dónde va cada tarjeta ---------- */
  const acomodos = new Map();
  /* Corre una tarjeta lo justo para que quede entera dentro del cuadro y sin tocar el video de YouTube. */
  LT.meteEn = (a, W, Al, u) => {
    const cs = Math.abs(Math.cos(a.g || 0)), sn = Math.abs(Math.sin(a.g || 0)), m = 0.8 * U;
    const talla = () => [(a.w * cs + a.h * sn) / 2 + m, (a.w * sn + a.h * cs) / 2 + m];
    let [bx, by] = talla();
    const dentro = () => { a.x = bx * 2 > W ? W / 2 : lim(a.x, bx, W - bx); a.y = by * 2 > Al ? Al / 2 : lim(a.y, by, Al - by); };
    dentro();
    if (!u) return a;
    const choca = () => a.x + bx > u.x && a.x - bx < u.x + u.w && a.y + by > u.y && a.y - by < u.y + u.h;
    if (!choca()) return a;
    // las cuatro salidas: la más corta que quepa; si no cabe en ninguna, se encoge hasta caber en la franja más amplia
    for (let vez = 0; vez < 2; vez++) {
      const salidas = [[a.x, u.y - by, u.y >= 2 * by], [a.x, u.y + u.h + by, Al - u.y - u.h >= 2 * by], [u.x - bx, a.y, u.x >= 2 * bx], [u.x + u.w + bx, a.y, W - u.x - u.w >= 2 * bx]].filter(s => s[2]).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.y) - Math.hypot(q[0] - a.x, q[1] - a.y));
      if (salidas.length) { [a.x, a.y] = salidas[0]; dentro(); return a; }
      const f = Math.min(1, Math.max(Math.max(u.y, Al - u.y - u.h) / (2 * by), Math.max(u.x, W - u.x - u.w) / (2 * bx))) * 0.985;
      a.w *= f; a.h *= f; a.z *= f;
      [bx, by] = talla();
    }
    return a;
  };
  /* La letra más chica que se lee sin esfuerzo en un celular. Si una tarjeta queda por debajo, crece; y si no cabe, la línea cambia de estilo. */
  const SE_LEE = 4.7 * U, tamDe = m => m.tam || (m.q && (m.q.tam || m.q.a)) || 6 * U;
  const RAS = { brillo: 1, cromo: 1, globos: 1, grafiti: 1, karaoke: 1, recortes: 1, gigante: 1, sub: 1, cintas: 1, neon: 1, led: 1, salta: 1, palabra: 1 };   // sin margen: el emoji va más afuera para no tapar la letra
  const LADOS = [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [0, 1]];
  const encima = (a, b) => Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2)) * Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2));
  const GIRA = LT.gira = { notas: 0.16, recibo: 0.14, periodico: 0.18, karaoke: 0.1, brillo: 0.08, recortes: 0.08, chat: 0.06, gigante: 0.06 };
  const entorno = (e, l) => {
    const P = LT.estilos[l.id].paletas;
    return { ...e, W: 1080, H: 1920, libre: false, foto: null, fotoId: '', imagen: e.album ? LT.album.deLinea(e, l) : sirveVideo(e.video) ? e.video : e.foto, pal: P[(e.p.pal[l.id] || 0) % P.length], marca: `obj|${e.fam}|${e.p.tamano}|${e.titulo}|${e.artista}` };
  };
  /* Lo que tapan las redes en un video vertical: el nombre arriba, los botones a la derecha y la descripción abajo. */
  LT.tapaRed = (p, W, Al) => (p.red && Al > W * 1.5 ? { arriba: Al * 0.115, abajo: Al * 0.215, lado: W * 0.12, izq: W * 0.03 } : null);
  const acomoda = (c, e, lineas) => {
    const u = e.hueco, clave = `${e.version}|${e.W}x${e.H}|${e.S.toFixed(3)}|${lineas.length}|${lineas[0].t}|${u ? [u.x, u.y, u.w, u.h].map(Math.round) : ''}|${e.arriba}|${e.abajo}|${e.lado}|${e.p.lugar}|${e.partes ? lineas.map(l => (l.limpia || '-')[0]).join('') : ''}|${lineas.map(l => l.id0 || l.id).join()}|${lineas.map(l => (l.iconos || []).length).join('')}|${(e.tapas || []).map(q => [q.x, q.y, q.w, q.h, q.t0 * 10, q.t1 * 10].map(Math.round).join()).join(';')}`;
    if (acomodos.has(clave)) return acomodos.get(clave);
    const { W, H: Al } = e, x0 = 2.6 * U + (e.lado ? W * 0.03 : 0), x1 = W - 2.6 * U - e.lado, y0 = e.arriba, y1 = Al - e.abajo, alta = Al > W * 1.2, ancha = W > Al * 1.2;
    const foco = e.p.enfoca === false || e.mini ? 1 : 1.13, max = W * (alta ? (u ? 0.52 : 0.6) : ancha ? 0.32 : 0.5) * (e.mini ? 1.25 : 1) * foco, libre = (x1 - x0) * (y1 - y0) - (u ? (u.w + 3 * U) * (u.h + 3 * U) : 0);
    // con el video en medio, cada tarjeta debe caber en una de las franjas libres
    const franja = u ? Math.max(u.y - y0, y1 - u.y - u.h) - 3 * U : y1 - y0, costado = u ? Math.max(u.x - x0, x1 - u.x - u.w) - 3 * U : W;
    const piso = e.mini || e.p.ajusta === false ? 0 : SE_LEE * lim(e.k, 0.8, 1.3), todo = (x1 - x0) * 0.97;
    const talla = (l, id) => {
      const antes = l.id;
      let m;
      l.id = id;
      LT.midiendo = true;
      try { m = objetos[id].mide(c, entorno(e, l), l); } finally { LT.midiendo = false; l.id = antes; }
      let z = Math.min(1.04, max / m.w, (y1 - y0) * (alta ? 0.24 : 0.42) * foco / m.h);
      if (u) { const enFranja = Math.min(1, franja / m.h, max / m.w), enCostado = Math.min(1, costado / m.w, (y1 - y0) * 0.5 / m.h); z = Math.min(Math.max(enFranja * (franja > 12 * U ? 1 : 0), enCostado * (costado > 26 * U ? 1 : 0), 0.3), max / m.w); }
      if (piso || l.coro) {
        const cabe = u ? Math.max(franja > 12 * U ? Math.min(franja / m.h, todo / m.w) : 0, costado > 26 * U ? Math.min(costado / m.w, (y1 - y0) * 0.9 / m.h) : 0) : Math.min(todo / m.w, (y1 - y0) * (alta ? 0.46 : 0.72) / m.h);
        if (piso) z = Math.max(z, Math.min(piso / tamDe(m), cabe, 1.7));
        // con el coro la pantalla se despeja: la primera línea entra bien grande y las demás, un poco menos
        if (l.coro || (e.partes && l.limpia === 'coro')) z = Math.max(z, Math.min(z * (!e.partes ? 1.18 : l.limpia === 'coro' ? 1.75 : 1.32), cabe, 2.3));
      }
      return { id, z, w: m.w * z, h: m.h * z, lee: tamDe(m) * z };
    };
    const rueda = piso && e.p.juntos && e.p.estilos.length > 1 ? e.p.estilos.filter(id => objetos[id]) : [];
    const tam = lineas.map(l => {
      let v = talla(l, l.id);
      if (v.lee < piso * 0.88 && !l.estilo) for (let i = Math.max(0, rueda.indexOf(l.id)), k = 1; k <= 7 && k < rueda.length && v.lee < piso * 0.95; k++) { const otra = talla(l, rueda[(i + k) % rueda.length]); if (otra.lee > v.lee * 1.08) v = otra; }
      l.id = v.id;
      return v;
    });
    // cuántas caben a la vez, según lo que ocupan de verdad
    // con el video en medio hay que caber entera en una de las franjas que deja: arriba, abajo o a los lados
    let zonas = [{ x0, x1, y0, y1 }];
    if (u) {
      const z = [{ x0, x1, y0, y1: u.y - U }, { x0, x1, y0: u.y + u.h + U, y1 }, { x0, x1: u.x - U, y0, y1 }, { x0: u.x + u.w + U, x1, y0, y1 }].filter((q, k) => q.y1 - q.y0 > (k < 2 ? 12 : 20) * U && q.x1 - q.x0 > (k < 2 ? 20 : 24) * U);
      if (z.length) zonas = z;
    }
    const K = lim(Math.round(libre / (tam.reduce((s, q) => s + q.w * q.h, 0) / tam.length * 1.95)), 2, 6), r = [];
    lineas.forEach((l, n) => {
      let { z, w, h } = tam[n];
      // al cambiar de parte la pantalla se despeja: las tarjetas de antes se van con esta línea
      if (e.partes && l.limpia) for (const v of r) if (v.fin > n) v.fin = n;
      const mano = l.mano, g = mano && mano.g != null ? mano.g : (azar(l.n + 9, 51) - 0.5) * 2 * (GIRA[l.id] || 0) * (e.libre ? 1 : 0.4);
      if (mano && mano.z) { const f = Math.min(mano.z, W * 0.98 / w, Al * 0.94 / h); z *= f; w *= f; h *= f; }
      // donde la persona la dejó, ahí va
      let mejor = mano && mano.x != null && e.libre ? LT.meteEn({ x: mano.x * W, y: mano.y * Al, w, h, z, g, nota: 0 }, W, Al, u) : null;
      for (let k = 0; k < 150 && !(mejor && mejor.nota === 0); k++) {
        // si no hay hueco limpio, se prueba un poco más pequeña
        if (k && k % 50 === 0 && tam[n].lee * z / tam[n].z * 0.88 >= piso * 0.9) { z *= 0.88; w *= 0.88; h *= 0.88; }
        const q = (n * 11 + k) + 1, s = zonas[(n + k) % zonas.length], m = Math.min(1, (s.x1 - s.x0) / w, (s.y1 - s.y0) / h), a = { w: w * m, h: h * m, z: z * m, g };
        a.x = s.x0 + a.w / 2 + ((0.5 + q * 0.7548776662) % 1) * (s.x1 - s.x0 - a.w);
        a.y = s.y0 + a.h / 2 + ((0.5 + q * 0.569840291) % 1) * (s.y1 - s.y0 - a.h);
        let nota = (1 - m) * 4;
        for (let j = 1; j < K && n - j >= 0; j++) if (r[n - j].fin > n) nota += encima(a, r[n - j]) / Math.min(a.w * a.h, r[n - j].w * r[n - j].h) * (j === 1 ? 8 : 2.2 - j * 0.3);
        for (let j = 1; j < K && n - j >= 0; j++) if (r[n - j].fin > n) for (const ic of r[n - j].ic) nota += encima(a, ic) / (a.w * a.h) * 2.4;
        // la frase del comienzo y la del final van despejadas
        for (const q of e.tapas || []) if (l.t < q.t1 - 0.1) { const v = encima(a, q) / Math.min(a.w * a.h, q.w * q.h); if (v) nota += v * (l.fin > q.t0 ? 9 : !lineas[n + K] || lineas[n + K].t > q.t0 ? 1.3 : 0); }
        if (!u && (e.foto || e.video)) nota += encima(a, { x: W / 2, y: Al * 0.44, w: W * 0.36, h: Al * 0.26 }) / (w * h) * 0.32;   // deja ver el centro de la imagen
        if (!mejor || nota < mejor.nota - 1e-6) mejor = { ...a, nota };
        if (nota < 0.001) break;
      }
      mejor.fin = n + K;
      mejor.lee = tam[n].lee * mejor.z / tam[n].z;
      if (mano && mano.x != null) mejor.puesta = true;
      // la tarjeta vieja que queda tapada se va cuando llega la nueva
      for (let j = 1; j < K && n - j >= 0; j++) { const v = r[n - j]; if (v.fin > n && encima(mejor, v) / (v.w * v.h) > 0.02) v.fin = n; if (v.fin > n) for (const ic of v.ic) if (ic.fin > n && encima(mejor, ic) / (ic.d * ic.d) > 0.12) ic.fin = n; }
      // cada emoji busca el lado más despejado de su tarjeta
      mejor.ic = [];
      const vecinas = r.slice(Math.max(0, n - K + 1)).filter(v => v.fin > n);
      (l.iconos || []).forEach((ic, j) => {
        const d = (j ? 12 : 18) * U * (u ? 0.86 : 1) * lim(0.45 + mejor.z * 0.62, 0.7, 1), fx = RAS[l.id] ? 0.3 : 0.14, fy = RAS[l.id] ? 0.42 : 0.28;
        let b = null;
        LADOS.forEach(([px, py], k) => {
          const a = { x: mejor.x + px * (mejor.w / 2 + d * (py ? fx : RAS[l.id] ? 0.58 : 0.5)), y: mejor.y + py * (mejor.h / 2 + d * (px ? (py > 0 ? 0.42 : fy) : 0.5)), w: d, h: d, d };
          // al centro van a los lados, que es donde sobra espacio
          if (!e.libre) {
            const lado = (l.n + j) % 2 ? -1 : 1;
            a.x = mejor.x + lado * Math.min(mejor.w / 2 + d * (RAS[l.id] ? 0.6 : 0.5), W / 2 - d * 0.6);
            a.y = mejor.y + py * mejor.h * 0.2;
            // la letra llega casi a los bordes: el emoji va arriba, para no taparla
            if (RAS[l.id] && W / 2 - mejor.w / 2 < d * 1.02) { a.x = mejor.x + lado * Math.min(mejor.w * 0.3, W / 2 - d * 0.6); a.y = mejor.y - mejor.h / 2 - d * 0.52; }
          }
          const fuera = 1 - encima(a, { x: W / 2, y: (y0 + y1) / 2, w: W - 1.6 * U, h: y1 - y0 + 4 * U }) / (d * d);
          let nota = fuera * 7 + encima(a, mejor) / (d * d) * 1.2 + azar(l.n + 2, k, 53) * 0.12 + (px && py ? 0 : 0.1);
          for (const v of vecinas) { nota += encima(a, v) / (d * d) * 3; for (const o of v.ic) nota += encima(a, o) / (d * d) * 2.5; }
          for (const o of mejor.ic) nota += encima(a, o) / (d * d) * 5;
          if (u) nota += encima(a, { x: u.x + u.w / 2, y: u.y + u.h / 2, w: u.w, h: u.h }) / (d * d) * 30;
          if (!b || nota < b.nota) b = { ...a, nota, g: (px || 1) * 0.13, fin: 1e9 };
        });
        mejor.ic.push(b);
      });
      r.push(mejor);
    });
    const s = LT.ultimoAcomodo = { r, K };
    acomodos.set(clave, s);
    if (acomodos.size > 12) acomodos.delete(acomodos.keys().next().value);
    return s;
  };
  LT.olvidarMezcla = () => acomodos.clear();

  /* ---------- El cuadro completo ---------- */
  LT.pintaMezcla = (c, base, lineas, i, t, detras, propio) => {
    const e = { ...base, t, lineas, propio: propio && LT.estilos[propio].fondo ? propio : '', k: base.p.tamano, fam: base.p.letras.join('+') }, { W, H: Al, p } = e;
    const callada = e.mini || (e.hueco && e.hueco.chico), titulo = p.verTitulo && !callada ? [p.titulo, p.artista].filter(Boolean).join(' - ') : '', firma = callada ? '' : p.firma;
    const red = e.hueco || e.mini ? null : LT.tapaRed(p, W, Al), bajo = p.lugar === 'abajo' && !e.hueco;
    e.arriba = (titulo ? 9 : 3) * U + (red ? red.arriba - 2.4 * U : 0);
    e.abajo = (firma ? 10.5 : 3.4) * U + (red ? red.abajo - 2 * U : 0);
    e.lado = red ? red.lado : 0;
    fondoVivo(c, e);
    if (p.oscuro) { c.fillStyle = `rgba(0,0,0,${(p.oscuro * 0.85).toFixed(3)})`; c.fillRect(0, 0, W, Al); }
    const nada = e.hueco && e.hueco.nada, { r, K } = nada ? {} : acomoda(c, e, lineas);
    // qué partes tapan las tarjetas cuando suena la línea n: así la luna o un carro salen donde se vean
    base.ocupa = n => { if (nada) return []; if (!e.libre) return [bajo ? { x: W / 2, y: Al * 0.8, w: 90 * U, h: Al * 0.26 } : { x: W / 2, y: Al / 2, w: 64 * U, h: Al * 0.7 }]; const k = Math.max(0, lineas.findIndex(l => l.n === n)); return r.filter((a, j) => j <= k + 1 && a.fin > k).flatMap(a => [a, ...a.ic]); };
    detras(c);
    if (nada) return;       // el campo es tan chico que solo cabe el video
    if (e.rastro) LT.enPantalla.r = r;
    /* La línea que suena va adelante. Las que ya sonaron quedan un poco atrás: más pequeñas y apagadas. */
    // cuando nadie canta, las tarjetas se van y queda la carátula con el sonido
    const vela = l => (e.partes && !e.hueco && !e.video ? e.partes.pausas.reduce((v, q) => (l.t < q.t0 && t > q.t0 ? Math.min(v, 1 - suave((t - q.t0) / 0.6)) : v), 1) : 1);
    const atras = n => (p.enfoca === false || n >= i || !lineas[n + 1] ? 0 : suave((t - lineas[n + 1].t - 0.04) / 0.5)), golpe = e.golpe || 0, lado = e.compas && e.compas.n % 2 ? 1 : -1;
    /* Apagada quiere decir a la sombra: la tarjeta se arma aparte y se tiñe con lo más oscuro del fondo. Así no se transparenta lo de atrás. */
    const sombra2 = p.fondo === 'foto' && (e.foto || e.video) || e.propio ? '#000' : entreColores(LT.colores[p.color % LT.colores.length].t[2], LT.colores[PAREJA[p.color % LT.colores.length]].t[2], (e.coro || 0) * 0.9);
    const deUna = (g, m, dibuja, f) => {
      if (g.globalAlpha > 0.985 && f < 0.01) return dibuja(g);
      const an = m.w + 14 * U, al = m.h + 14 * U, esc = Math.min(m.esc, Math.sqrt(1.15e6 / (an * al))), k = LT.hoja('foco', an * esc, al * esc);
      k.g.save();
      k.g.setTransform(esc, 0, 0, esc, k.w / 2, k.h / 2);
      dibuja(k.g);
      k.g.restore();
      if (f > 0.01) { k.g.setTransform(1, 0, 0, 1, 0, 0); k.g.globalAlpha = 0.52 * f; k.g.globalCompositeOperation = 'source-atop'; k.g.fillStyle = sombra2; k.g.fillRect(0, 0, k.w, k.h); }
      g.drawImage(k.cv, 0, 0, k.w, k.h, -an / 2, -al / 2, an, al);
    };
    /* `sal` es la transición con la que se está yendo y `ido`, los segundos que lleva yéndose. */
    const pintaUna = (n, x, y, z, alfa, sal, ido) => {
      const l = lineas[n], a = r[n], s = Math.max(0, t - l.t), f = atras(n);
      alfa *= vela(l);
      if (e.rastro && !sal && alfa > 0.4) LT.enPantalla.push({ n, x, y, w: a.w * z / a.z, h: a.h * z / a.z, g: a.g, z });
      const quieta = e.rastro && e.quieta && e.quieta(l);      // la que la persona está moviendo se ve completa
      if (!quieta) { z *= 1 - 0.16 * f; alfa *= 1 - 0.1 * f; }
      if (alfa <= 0.01) return;
      const o = objetos[l.id], ent = sal ? null : LT.leToca(LT.entradas, p.entran, l.n, 61), mov = quieta ? null : LT.leToca(LT.movimientos, p.mueven, l.n, 63);
      const m = { w: a.w / a.z, h: a.h / a.z, W: W / z, H: Al / z, x: x / z, y: y / z, esc: e.S * z, lado: l.n % 2 ? 1 : -1, n: l.n + 3, s, dur: l.fin - l.t }, q = mov ? mov.da(e, t, l.n, m) : null;
      const b = quieta ? 0 : golpe * (n === i ? 1 : 0.35);
      c.save();
      c.translate(x, y);
      c.rotate(a.g + b * 0.007 * lado);
      c.scale(z * (1 + 0.032 * b), z * (1 + 0.032 * b));
      if (q) { c.translate(q.x || 0, q.y || 0); if (q.g) c.rotate(q.g); if (q.zx != null) c.transform(q.zx, q.sesgo || 0, 0, q.zy == null ? 1 : q.zy, 0, 0); }
      c.globalAlpha = alfa;
      const seg = ent && o.simple ? s + 5 : s, dibuja = g => o.pinta(g, entorno(e, l), l, { s: seg, voz: LT.vozViva(l, seg), dice: Math.max(0.3, l.voz) });
      // con una entrada elegida, la tarjeta no hace además la suya
      LT.conTransicion(c, sal || ent, sal ? ido : s, m, o.simple && (quieta || f < 0.01) ? dibuja : g => deUna(g, m, dibuja, quieta ? 0 : f), !!sal);
      c.restore();
      if (!a.ic.length) return;
      const alfa2 = (sal ? alfa * (1 - lim(ido / sal.dura * 1.7)) : alfa) * (quieta ? 1 : 1 - 0.42 * f), dx = q ? (q.x || 0) * z : 0, dy = q ? (q.y || 0) * z : 0, ze = 1 + 0.07 * b;
      c.save();
      a.ic.forEach((ic, j) => {
        const fin = j ? n + 1 : ic.fin;
        c.globalAlpha = alfa2 * (fin <= i ? 1 - lim((t - lineas[fin].t) / 0.3) : 1);
        if (c.globalAlpha < 0.02) return;
        LT.pintaIcono(c, e, l.iconos[j], x + (ic.x - a.x) + dx, y + (ic.y - a.y) + dy, ic.d, s - j * 0.18, n === i, ic.g, ze);
      });
      c.restore();
    };
    const limpio = n => { let v = 1; if (e.partes) for (let k = n + 1; k <= i; k++) if (lineas[k].limpia) v = Math.min(v, 1 - sale((t - lineas[k].t) / 0.35)); return v; };
    const salida = n => LT.leToca(LT.salidas, p.salen, lineas[n].n, 67);
    if (e.libre) {
      for (let n = Math.max(0, i - K - 2); n <= i; n++) {
        const a = r[n], ido = a.fin <= i ? t - lineas[a.fin].t : -1;
        if (ido < 0) { pintaUna(n, a.x, a.y, a.z, 1); continue; }
        const sal = salida(n), q = sale(ido / 0.35);
        if (sal) { if (ido < sal.dura) pintaUna(n, a.x, a.y, a.z, 1, sal, ido); }
        // con el coro, lo que había sale volando hacia los bordes
        else if (q < 1 && e.partes && lineas[a.fin].limpia === 'coro') pintaUna(n, a.x + (a.x - W / 2) * q * 1.2, a.y + (a.y - Al / 2) * q * 1.2, a.z * (1 + 0.45 * q), 1 - q);
        else if (q < 1) pintaUna(n, a.x, a.y - q * 3 * U, a.z * (1 - 0.12 * q), 1 - q);
      }
    } else {
      // al centro: la nueva entra abajo y empuja a las anteriores hacia arriba
      const u = e.hueco, medio = Al * (bajo ? (Al > W * 1.2 ? 0.8 : 0.78) : 0.52), cx = (W - e.lado + (e.lado ? W * 0.03 : 0)) / 2, sube = u && u.y - e.arriba > Al - e.abajo - u.y - u.h, y0 = u && !sube ? u.y + u.h + 2 * U : e.arriba, y1 = sube ? u.y - 2 * U : Al - e.abajo, k = suave((t - lineas[i].t) / 0.32), baja = !u && (e.tapas || []).reduce((v, q) => { const w = suave((e.tg - q.t0 + 0.01) / (q.t0 > lineas[0].t + 0.5 ? 0.35 : 0.01)) * suave((q.t1 - e.tg) / 0.35); return w > 0 ? Math.max(v, w * (q.y + q.h / 2 + r[i].h / 2 + 1.5 * U - medio)) : v; }, 0), cy = u ? (y0 + y1) / 2 : bajo ? Math.min(medio, y1 - r[i].h / 2) : Math.min(medio + baja, Math.max(medio, y1 - r[i].h / 2));
      const salto = n => r[n].h / 2 + r[n + 1].h / 2 + 2.4 * U, fila = [];
      let y = cy + (i ? (1 - k) * salto(i - 1) : 0);
      for (let n = i; n >= Math.max(0, i - (bajo ? 1 : 4)); n--) {
        if (n < i) y -= salto(n);
        if (y + r[n].h / 2 < y0 - (u ? 0 : 6 * U)) break;
        fila.push([n, y, (n === i ? 1 : bajo ? 1 - k : lim((y - r[n].h / 2 - y0 + 8 * U) / (8 * U))) * limpio(n)]);
      }
      // la nueva va de última para que ninguna la tape
      fila.reverse().forEach(([n, y, alfa]) => { const sal = alfa < 1 && salida(n); if (sal) { if (alfa > 0.02) pintaUna(n, cx, y, r[n].z, 1, sal, (1 - alfa) * sal.dura); } else pintaUna(n, cx, y, r[n].z, alfa); });
    }
    LT.pintaTextos(c, e, titulo, firma, 5.6 + (red ? (red.abajo - 2 * U) / U : 0), red ? red.arriba - 2.4 * U : 0);
  };
  /* El título arriba y el usuario abajo. */
  LT.pintaTextos = (c, e, titulo, firma, sube = 5.6, baja = 0) => {
    const { W, H: Al } = e, z = e.camara || 1;
    if (!titulo && !firma) return;
    c.save();
    // aunque la cámara se acerque, el título y el usuario no se salen
    if (z > 1) { c.translate(W / 2, Al / 2); c.scale(1 / z, 1 / z); c.translate(-W / 2, -Al / 2); }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    sombra(c, e.S, 'rgba(0,0,0,.9)', 1 * U, 0, 0.25 * U);
    if (titulo) { c.font = tipo(3.1 * U, 'figtree', 700); c.fillText(LT.recorta(c, titulo, W - 8 * U), W / 2, 5 * U + baja); }
    if (firma) { c.font = tipo(4 * U, 'figtree', 700); c.fillText(LT.recorta(c, firma, W - 8 * U), W / 2, Al - sube * U); }
    sinSombra(c);
    c.restore();
  };

  /* ¿Se dibuja como tarjetas sueltas o como la escena propia del estilo? */
  LT.esMezcla = (p, imagen) => (p.fondo === 'foto' && imagen) || p.fondo === 'color' || (p.juntos && p.estilos.length > 1);
})();
