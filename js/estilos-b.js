'use strict';
/* Letrero: estilos de letra, segunda parte. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, entra, suave, azar, elige, caja, pieza, pon, capa, ponCapa, tipo, sombra, sinSombra } = LT;
  const estilos = LT.estilos;
  const TAU = Math.PI * 2;

  /* Guarda cálculos de acomodo que no cambian entre cuadros. */
  const memoria = new Map();
  const recuerda = (clave, f) => {
    if (memoria.has(clave)) return memoria.get(clave);
    const v = f();
    memoria.set(clave, v);
    if (memoria.size > 160) memoria.delete(memoria.keys().next().value);
    return v;
  };
  LT.olvidarAcomodos = () => memoria.clear();
  /* Reparte la voz entre las palabras según su largo: [inicio, fin] de 0 a 1. */
  const tiempos = palabras => {
    const total = palabras.reduce((a, p) => a + p.length + 1.5, 0);
    let x = 0;
    return palabras.map(p => { const a = x / total; x += p.length + 1.5; return [a, x / total]; });
  };

  /* ================= Periódico ================= */
  const motivos = [
    (g, w, h) => { // disco
      const r = h * 0.44;
      g.fillStyle = '#111'; g.beginPath(); g.arc(w / 2, h / 2, r, 0, TAU); g.fill();
      g.strokeStyle = '#555'; g.lineWidth = h * 0.012;
      for (let k = 0.45; k < 0.95; k += 0.1) { g.beginPath(); g.arc(w / 2, h / 2, r * k, 0, TAU); g.stroke(); }
      g.fillStyle = '#ddd'; g.beginPath(); g.arc(w / 2, h / 2, r * 0.3, 0, TAU); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.arc(w / 2, h / 2, r * 0.05, 0, TAU); g.fill();
    },
    (g, w, h) => { // corazón partido
      g.fillStyle = '#1c1c1c'; LT.corazon(g, w / 2, h * 0.52, h * 0.36); g.fill();
      g.strokeStyle = '#eee'; g.lineWidth = h * 0.035; g.beginPath();
      g.moveTo(w * 0.51, h * 0.3); g.lineTo(w * 0.45, h * 0.44); g.lineTo(w * 0.55, h * 0.55); g.lineTo(w * 0.47, h * 0.68); g.lineTo(w * 0.51, h * 0.86); g.stroke();
    },
    (g, w, h) => { // luna sobre la ciudad
      g.fillStyle = '#444'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f5f5f5'; g.beginPath(); g.arc(w * 0.66, h * 0.36, h * 0.2, 0, TAU); g.fill();
      g.fillStyle = '#444'; g.beginPath(); g.arc(w * 0.73, h * 0.3, h * 0.17, 0, TAU); g.fill();
      for (let k = 0; k < 9; k++) {
        const a = h * (0.25 + azar(k, 3) * 0.38), x = k * w / 9;
        g.fillStyle = '#0c0c0c'; g.fillRect(x, h - a, w / 9 + 1, a);
        g.fillStyle = '#ddd';
        for (let j = 0; j < 6; j++) if (azar(k, j, 5) > 0.5) g.fillRect(x + w * 0.02 + (j % 2) * w * 0.045, h - a + h * 0.04 + Math.floor(j / 2) * h * 0.09, w * 0.022, h * 0.04);
      }
    },
    (g, w, h) => { // micrófono
      g.save(); g.translate(w * 0.5, h * 0.44); g.rotate(0.5);
      g.fillStyle = '#222'; caja(g, -h * 0.07, 0, h * 0.14, h * 0.62, h * 0.05); g.fill();
      g.fillStyle = '#555'; g.beginPath(); g.arc(0, -h * 0.08, h * 0.2, 0, TAU); g.fill();
      g.strokeStyle = '#ccc'; g.lineWidth = h * 0.014;
      for (let k = -3; k < 4; k++) { g.beginPath(); g.moveTo(k * h * 0.055, -h * 0.26); g.lineTo(k * h * 0.055, h * 0.1); g.moveTo(-h * 0.19, -h * 0.08 + k * h * 0.055); g.lineTo(h * 0.19, -h * 0.08 + k * h * 0.055); g.stroke(); }
      g.fillStyle = '#111'; caja(g, -h * 0.11, h * 0.1, h * 0.22, h * 0.06, h * 0.02); g.fill();
      g.restore();
    }
  ];
  const trama = (g, e, x, y, w, h, n) => {
    const paso = 1.05 * U, cx = Math.max(8, Math.round(w / paso)), cy = Math.max(8, Math.round(h / paso));
    const k = LT.lienzo(cx, cy), q = k.getContext('2d', { willReadFrequently: true });
    q.fillStyle = LT.degradado(q, 0, 0, 0, cy, '#f2f2f2', '#b9b9b9');
    q.fillRect(0, 0, cx, cy);
    let datos;
    try {
      if (e.foto) {
        const f = e.foto, r = Math.max(cx / f.width, cy / f.height);
        q.drawImage(f, (cx - f.width * r) / 2, (cy - f.height * r) / 2, f.width * r, f.height * r);
      } else motivos[n % motivos.length](q, cx, cy);
      datos = q.getImageData(0, 0, cx, cy).data;
    } catch { return; }
    g.fillStyle = e.pal.tinta;
    g.beginPath();
    for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
      const o = (j * cx + i) * 4, luz = (datos[o] * 0.3 + datos[o + 1] * 0.59 + datos[o + 2] * 0.11) / 255;
      const r = Math.sqrt(1 - luz) * paso * 0.68;
      if (r < paso * 0.12) continue;
      const px = x + (i + 0.5 + (j % 2) * 0.5) * w / cx, py = y + (j + 0.5) * h / cy;
      if (px > x + w - r * 0.3) continue;
      g.moveTo(px + r, py);
      g.arc(px, py, r, 0, TAU);
    }
    g.fill();
  };
  const medidaPagina = e => {
    const { W, H } = e;
    if (W > H * 1.2) return { w: 124 * U, h: 91 * U, ancha: true };
    const h = lim(H * 0.86, 90 * U, 142 * U);
    return { w: Math.min(W * 0.91, h * 0.98), h };
  };
  const hacerPagina = (c, e, l) => {
    const P = e.pal, { w, h, ancha } = medidaPagina(e), f = e.letra('abril', 400, l.n);
    return pieza(`pag|${P.nombre}|${l.n}|${l.texto}|${e.marca}|${e.fotoId}`, e.S, w, h, g => {
      const pad = 3.6 * U, wi = w - 2 * pad, alto = h > 120 * U;
      sombra(g, e.S, 'rgba(0,0,0,.5)', 3.4 * U, 0.6 * U, 1.6 * U);
      g.fillStyle = P.papel;
      g.fillRect(0, 0, w, h);
      sinSombra(g);
      LT.grano(g, 0, 0, w, h, 1300, ['rgba(90,70,40,.10)', 'rgba(255,255,255,.12)'], 0.5 * U, l.n + 3);
      g.fillStyle = LT.degradado(g, 0, 0, w, 0, [0, 'rgba(0,0,0,.10)'], [0.08, 'rgba(0,0,0,0)'], [0.49, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,.08)'], [0.53, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.08)']);
      g.fillRect(0, 0, w, h);
      g.fillStyle = g.strokeStyle = P.tinta;
      g.textBaseline = 'middle';
      let y = pad;
      const cab = (alto ? 15 : 11.5) * U;
      g.textAlign = 'center';
      g.font = tipo(cab * 0.98, 'gotica', 700);
      g.fillText('El Letrero', w / 2, y + cab * 0.5);
      y += cab + 0.6 * U;
      const regla = (yy, gr) => g.fillRect(pad, yy, wi, gr);
      regla(y, 0.42 * U); regla(y + 0.85 * U, 0.16 * U);
      y += 1.4 * U;
      g.font = tipo(2.7 * U, 'prensa', 700);
      g.textAlign = 'left'; g.fillText('Edición n.º ' + (l.n + 2), pad, y + 1.9 * U);
      g.textAlign = 'center'; g.fillText('Minuto ' + LT.reloj(l.t), w / 2, y + 1.9 * U);
      g.textAlign = 'right'; g.fillText('Ejemplar gratis', w - pad, y + 1.9 * U);
      y += 3.9 * U;
      regla(y, 0.16 * U);
      y += 1.7 * U;
      // titular
      const altoTitular = ancha ? h * 0.42 : (h - y) * (alto ? 0.46 : 0.54);
      const titular = l.texto.charAt(0).toLocaleUpperCase('es') + l.texto.slice(1);
      const t = LT.cuadrar(g, titular, { ...f, ancho: wi, alto: altoTitular, max: 21 * U * e.k, min: 4 * U, alt: 1.02 });
      g.font = tipo(t.tam, f.fam, f.peso);
      g.textAlign = 'center';
      t.filas.forEach((r, k) => g.fillText(r, w / 2, y + t.tam * t.alt * (k + 0.5)));
      y += t.alto + 1.4 * U;
      const firma = l.intro ? (e.artista || 'Primera plana') : [e.titulo, e.artista].filter(Boolean).join(', ') || 'Primera plana';
      g.font = tipo(3.3 * U, 'prensa', 700);
      g.fillText(LT.recorta(g, firma, wi), w / 2, y + 1.7 * U);
      y += 4 * U;
      regla(y, 0.16 * U);
      y += 1.6 * U;
      // foto y columnas
      const resto = h - y - pad;
      if (resto < 8 * U) return;
      const fw = ancha ? wi * 0.4 : wi * 0.6, fh = Math.min(resto, fw * 0.8);
      g.save();
      trama(g, e, pad, y, fw, fh, l.n + (l.intro ? 1 : 0));
      g.restore();
      g.lineWidth = 0.2 * U;
      g.strokeRect(pad, y, fw, fh);
      // las columnas repiten las líneas que ya sonaron
      const previas = e.lineas.filter(q => q.n <= l.n).map(q => q.texto).reverse().join('. ') + '. ';
      const cols = [];
      const col = (cx, cw, cy, ch) => cols.push([cx, cw, cy, ch]);
      if (ancha) { const cw = (wi - fw - 4 * U) / 3; for (let k = 0; k < 3; k++) col(pad + fw + 1.6 * U + k * (cw + 1.2 * U), cw, y, resto); }
      else {
        col(pad + fw + 1.8 * U, wi - fw - 1.8 * U, y, fh);
        const y2 = y + fh + 1.8 * U, cw = (wi - 3.2 * U) / 3;
        if (h - pad - y2 > 4 * U) for (let k = 0; k < 3; k++) col(pad + k * (cw + 1.6 * U), cw, y2, h - pad - y2);
      }
      const tc = 2.15 * U;
      g.font = tipo(tc, 'prensa', 700);
      g.textAlign = 'left';
      g.globalAlpha = 0.82;
      let bolsa = [];
      for (const [cx, cw, cy, ch] of cols) for (let yy = cy; yy + tc <= cy + ch; yy += tc * 1.16) {
        while (bolsa.length < 14) bolsa = bolsa.concat(previas.split(/\s+/).filter(Boolean));
        let r = bolsa.shift();
        while (g.measureText(r + ' ' + bolsa[0]).width < cw && bolsa.length) r += ' ' + bolsa.shift();
        const pal = r.split(' '), libre = cw - g.measureText(r.replace(/ /g, '')).width;
        let px = cx;
        pal.forEach(p => { g.fillText(p, px, yy + tc * 0.5); px += g.measureText(p).width + (pal.length > 1 ? Math.min(libre / (pal.length - 1), tc) : 0); });
      }
      g.globalAlpha = 1;
    }, 5 * U);
  };
  estilos.periodico = {
    nombre: 'Periódico',
    paletas: [
      { nombre: 'Clásico', mesa: '#8C1C22', veta: '#7A141A', papel: '#EFE8D6', tinta: '#1A1815' },
      { nombre: 'Salmón', mesa: '#17385E', veta: '#122D4C', papel: '#FAD8C3', tinta: '#1D1512' },
      { nombre: 'Tinta azul', mesa: '#F2B705', veta: '#DDA300', papel: '#F3F1EA', tinta: '#10349C' },
      { nombre: 'Negativo', mesa: '#CFCFCF', veta: '#BDBDBD', papel: '#1B1B1D', tinta: '#F2EFE6' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s } = e;
      const m = medidaPagina(e), z = e.libre ? (m.ancha ? 0.56 : 0.66) : 1;
      const pose = n => (e.libre ? { ...LT.sitio(e, n, m.w * z, m.h * z, U), g: (azar(n, 63) - 0.5) * 0.42 } : { x: W / 2 + (azar(n, 61) - 0.5) * 5 * U, y: H / 2 + (azar(n, 62) - 0.5) * 6 * U, g: (azar(n, 63) - 0.5) * 0.2 });
      ponCapa(c, capa('periodico-mesa', `${P.nombre}|${e.tramo}|${i}|${e.version}|${e.fotoId}`, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.mesa;
          g.fillRect(0, 0, W, H);
          g.fillStyle = P.veta;
          for (let y = 0; y < H; y += 16 * U) g.fillRect(0, y, W, 0.5 * U);
        });
        for (let n = Math.max(0, i - (e.libre ? 8 : 3)); n < i; n++) { const a = pose(n); pon(g, hacerPagina(g, e, e.lineas[n]), a.x, a.y, a.g, z); }
      }), e);
      if (i < 0) return;
      const a = pose(i), k = sale(s / 0.55);
      a.g *= e.libre ? 0.8 : 0.35;
      pon(c, hacerPagina(c, e, e.lineas[i]), a.x, a.y, a.g + (1 - k) * TAU * 1.75, mezcla(0.04, 1, k) * z, lim(s / 0.05));
    }
  };

  /* ================= Recortes ================= */
  const MODELOS = [['abril', 400], ['anton', 400], ['alfa', 400], ['prensa', 700], ['titan', 400], ['elite', 400], ['lobster', 400], ['figtree', 700]];
  const acomodaRecortes = (c, e, l) => recuerda(`rec|${l.n}|${l.texto}|${e.marca}|${e.W}x${e.H}|${e.pal.nombre}`, () => {
    const P = e.pal, { W, H } = e, ancho = e.libre && W > H ? W * 0.6 : W - 9 * U, alto = H * (e.libre ? (H > W ? 0.36 : 0.56) : H > W ? 0.66 : 0.8), palabras = l.texto.split(/\s+/).filter(Boolean);
    const cara = k => {
      const m = e.fam ? [e.letra('', 0, l.n).fam, e.letra('', 0, l.n).peso] : elige(MODELOS, l.n, k, 1), [papel, tinta] = elige(P.papeles, l.n, k, 2);
      return { fam: m[0], peso: m[1], papel, tinta, f: 0.86 + azar(l.n, k, 3) * 0.3, mayus: azar(l.n, k, 4) > 0.36, giro: (azar(l.n, k, 5) - 0.5) * 0.3, b: [0, 1, 2, 3, 4, 5, 6, 7].map(j => (azar(l.n * 31 + k, j, 6) - 0.5) * 0.13) };
    };
    let k = 0;
    const letras = palabras.map(p => [...p].map(ch => { const q = cara(k++); return { ...q, ch: q.mayus ? ch.toLocaleUpperCase('es') : ch, ord: k - 1 }; }));
    for (let tam = (e.libre ? 17 : 21) * U * e.k; ; tam *= 0.93) {
      const filas = [[]];
      let x = 0, ok = true;
      for (const p of letras) {
        let w = 0;
        for (const q of p) { c.font = tipo(tam * q.f, q.fam, q.peso); q.w = c.measureText(q.ch).width + tam * 0.24; q.h = tam * 1.12 * (0.92 + (q.f - 0.86) * 0.5); w += q.w * 0.95; }
        if (w > ancho) ok = false;
        if (x && x + tam * 0.34 + w > ancho) { filas.push([]); x = 0; }
        filas[filas.length - 1].push({ p, w });
        x += (x ? tam * 0.34 : 0) + w;
      }
      const altoFila = tam * 1.3;
      if ((ok && filas.length * altoFila <= alto) || tam < 4 * U) {
        const sueltas = [], y0 = H / 2 - filas.length * altoFila / 2;
        filas.forEach((fila, r) => {
          const total = fila.reduce((a, q) => a + q.w, 0) + (fila.length - 1) * tam * 0.34;
          let px = W / 2 - total / 2;
          fila.forEach(({ p, w }) => {
            let lx = px;
            p.forEach(q => { sueltas.push({ ...q, x: lx + q.w / 2, y: y0 + altoFila * (r + 0.5) + (azar(l.n, q.ord, 8) - 0.5) * tam * 0.16, tam: tam * q.f }); lx += q.w * 0.95; });
            px += w + tam * 0.34;
          });
        });
        const xs = sueltas.map(q => q.x), aw = Math.max(...xs) - Math.min(...xs) + tam * 1.3, q0 = LT.sitio(e, l.n, aw, filas.length * altoFila, 3 * U), mx = (Math.max(...xs) + Math.min(...xs)) / 2;
        if (e.libre) sueltas.forEach(q => { q.x += q0.x - mx; q.y += q0.y - H / 2; });
        return sueltas;
      }
    }
  });
  const ponRecorte = (c, q, esc, dx = 0, dy = 0, dg = 0) => {
    c.save();
    c.translate(q.x + dx, q.y + dy);
    c.rotate(q.giro + dg);
    c.scale(esc, esc);
    const a = q.w / 2, b = q.h / 2, v = q.b;
    const hoja = d => {
      c.beginPath();
      c.moveTo(-a + v[0] * a + d, -b + v[1] * b + d); c.lineTo(a + v[2] * a + d, -b + v[3] * b + d);
      c.lineTo(a + v[4] * a + d, b + v[5] * b + d); c.lineTo(-a + v[6] * a + d, b + v[7] * b + d);
      c.closePath();
      c.fill();
    };
    c.fillStyle = 'rgba(0,0,0,.3)';
    hoja(0.75 * U);
    c.fillStyle = q.papel;
    hoja(0);
    c.fillStyle = q.tinta;
    c.font = tipo(q.tam, q.fam, q.peso);
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    const m = c.measureText(q.ch);
    c.fillText(q.ch, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    c.restore();
  };
  estilos.recortes = {
    nombre: 'Recortes de revista',
    paletas: [
      { nombre: 'Rojo', fondo: '#C9182B', tiras: ['#AE1022', '#DB2F40'], papeles: [['#FFFFFF', '#111111'], ['#111111', '#FFFFFF'], ['#FFE14A', '#111111'], ['#F4EBD9', '#C9182B'], ['#2F6BFF', '#FFFFFF'], ['#F4EBD9', '#111111']] },
      { nombre: 'Kraft', fondo: '#B7875A', tiras: ['#A87849', '#C6986B'], papeles: [['#FFFFFF', '#111111'], ['#111111', '#FFFFFF'], ['#E5322D', '#FFFFFF'], ['#F4EBD9', '#111111'], ['#1E7B74', '#FFFFFF']] },
      { nombre: 'Negro', fondo: '#151515', tiras: ['#202020', '#0C0C0C'], papeles: [['#FFFFFF', '#111111'], ['#FF3EA5', '#111111'], ['#FFE14A', '#111111'], ['#39D5FF', '#111111'], ['#F4EBD9', '#111111']] },
      { nombre: 'Rosa', fondo: '#FF8DB9', tiras: ['#FF79AC', '#FFA3C8'], papeles: [['#FFFFFF', '#D6005C'], ['#D6005C', '#FFFFFF'], ['#FFE14A', '#111111'], ['#111111', '#FF8DB9'], ['#F4EBD9', '#111111']] }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, voz } = e;
      ponCapa(c, capa('recortes-fondo', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.fondo;
          g.fillRect(0, 0, W, H);
          for (let k = 0; k < 5; k++) {
            g.fillStyle = P.tiras[k % 2];
            const y = H * (0.04 + k * 0.21), a = H * (0.05 + azar(k, 71) * 0.06);
            g.beginPath();
            g.moveTo(-U, y);
            for (let x = 0; x <= W + U; x += 2.6 * U) g.lineTo(x, y + (azar(x, k, 72) - 0.5) * 1.6 * U + Math.sin(x / W * 3 + k) * 3 * U);
            for (let x = W + U; x >= -U; x -= 2.6 * U) g.lineTo(x, y + a + (azar(x, k, 73) - 0.5) * 1.6 * U + Math.sin(x / W * 2 + k * 2) * 3 * U);
            g.fill();
          }
          LT.grano(g, 0, 0, W, H, 1500, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.06)'], 0.8 * U, 5);
        });
      }), e);
      if (i > 0 && s < 0.5) acomodaRecortes(c, e, e.lineas[i - 1]).forEach(q => {
        const v = azar(q.ord, 74);
        ponRecorte(c, q, 1, (v - 0.5) * 60 * U * s, -18 * U * s + 420 * U * s * s, (v - 0.5) * 9 * s);
      });
      if (i < 0) return;
      const letras = acomodaRecortes(c, e, e.lineas[i]), fin = Math.min(voz * 0.8, letras.length * 0.07 + 0.2);
      letras.forEach((q, k) => {
        const d = s - 0.02 - fin * k / letras.length;
        if (d > 0) ponRecorte(c, q, mezcla(1.7, 1, sale(d / 0.13)), 0, 0, (1 - sale(d / 0.13)) * 0.4 + Math.sin(e.t * 2.4 + k * 1.7) * 0.012);
      });
    }
  };

  /* ================= Karaoke ================= */
  const acomodaKaraoke = (c, e, texto, max, alto, n) => recuerda(`kar|${n}|${texto}|${max.toFixed(0)}|${alto.toFixed(0)}|${e.marca}|${e.W}`, () => {
    const f = e.letra('titan', 400, n), q = LT.cuadrar(c, texto, { ...f, ancho: e.W - 12 * U, alto, max, min: 3.4 * U, alt: 1.22 });
    c.font = tipo(q.tam, f.fam, f.peso);
    const esp = c.measureText(' ').width, palabras = [];
    const filas = q.filas.map((r, k) => {
      const w = c.measureText(r).width;
      let x = -w / 2;
      r.split(' ').forEach(p => { const pw = c.measureText(p).width; palabras.push({ p, x: x + pw / 2, w: pw, fila: k }); x += pw + esp; });
      return { r, w };
    });
    const ts = tiempos(palabras.map(p => p.p));
    palabras.forEach((p, k) => { [p.a, p.b] = ts[k]; });
    return { ...q, filas, palabras, f };
  });
  const escribeKaraoke = (c, P, q, x0, y, p, alfa, zoom) => {
    c.save();
    c.translate(x0, y);
    c.scale(zoom, zoom);
    c.globalAlpha = alfa;
    c.font = tipo(q.tam, q.f.fam, q.f.peso);
    c.textAlign = 'center';
    const y0 = -q.alto / 2;
    c.strokeStyle = P.borde;
    c.lineWidth = q.tam * 0.26;
    q.filas.forEach((r, k) => c.strokeText(r.r, 0, y0 + q.tam * q.alt * (k + 0.5)));
    c.fillStyle = P.letra;
    q.filas.forEach((r, k) => c.fillText(r.r, 0, y0 + q.tam * q.alt * (k + 0.5)));
    if (p > 0) q.filas.forEach((r, k) => {
      const ps = q.palabras.filter(w => w.fila === k);
      let x = -r.w / 2;
      for (const w of ps) { if (p >= w.b) x = w.x + w.w / 2; else if (p > w.a) { x = w.x - w.w / 2 + w.w * (p - w.a) / (w.b - w.a); break; } }
      if (x <= -r.w / 2) return;
      c.save();
      c.beginPath();
      c.rect(-r.w / 2 - U, y0 + q.tam * q.alt * k, x + r.w / 2 + U, q.tam * q.alt);
      c.clip();
      c.fillStyle = P.canta;
      c.fillText(r.r, 0, y0 + q.tam * q.alt * (k + 0.5));
      c.restore();
    });
    c.restore();
  };
  estilos.karaoke = {
    nombre: 'Karaoke',
    paletas: [
      { nombre: 'Telón rojo', telon: ['#4E0510', '#D21D34'], piso: ['#7A3B12', '#C97A35'], letra: '#FFFFFF', canta: '#FFE23D', borde: '#2A0309', bola: '#39E0FF' },
      { nombre: 'Telón azul', telon: ['#08164A', '#2C5BF0'], piso: ['#1A2350', '#4968C9'], letra: '#FFFFFF', canta: '#FF6FB5', borde: '#050B2B', bola: '#FFE23D' },
      { nombre: 'Telón dorado', telon: ['#7A4300', '#FFC43A'], piso: ['#4A2500', '#A3651B'], letra: '#FFFFFF', canta: '#FF4B2B', borde: '#3A1C00', bola: '#FFFFFF' },
      { nombre: 'Telón verde', telon: ['#06321F', '#17A05E'], piso: ['#4A2B12', '#9A6430'], letra: '#FFFFFF', canta: '#FFE23D', borde: '#02180E', bola: '#FF6FB5' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, voz, dur, lineas } = e;
      ponCapa(c, capa('karaoke-fondo', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          const n = Math.round(W / (7.2 * U)), a = W / n, base = H * 0.86;
          for (let k = 0; k < n; k++) {
            g.fillStyle = LT.degradado(g, k * a, 0, (k + 1) * a, 0, [0, P.telon[0]], [0.35 + azar(k, 81) * 0.25, P.telon[1]], [1, P.telon[0]]);
            g.fillRect(k * a - 1, 0, a + 2, base);
          }
          g.fillStyle = LT.degradado(g, 0, base, 0, H, ...P.piso);
          g.fillRect(0, base, W, H - base);
          g.fillStyle = 'rgba(0,0,0,.35)';
          g.fillRect(0, base - 0.8 * U, W, 1.8 * U);
          // cenefa
          for (let k = -1, m = Math.ceil(W / (18 * U)); k <= m; k++) {
            g.fillStyle = LT.degradado(g, 0, 0, 0, 13 * U, P.telon[0], P.telon[1]);
            g.beginPath(); g.ellipse((k + 0.5) * 18 * U, 0, 9.6 * U, 12 * U, 0, 0, TAU); g.fill();
            g.strokeStyle = P.canta; g.lineWidth = 0.7 * U;
            g.beginPath(); g.ellipse((k + 0.5) * 18 * U, 0, 9.6 * U, 12 * U, 0, 0, Math.PI); g.stroke();
          }
          // luz del centro
          const luz = g.createRadialGradient(W / 2, H * 0.46, 4 * U, W / 2, H * 0.46, Math.max(W, H) * 0.5);
          luz.addColorStop(0, 'rgba(255,240,200,.42)'); luz.addColorStop(0.55, 'rgba(255,240,200,.08)'); luz.addColorStop(1, 'rgba(0,0,0,.45)');
          g.fillStyle = luz;
          g.fillRect(0, 0, W, H);
        });
        if (e.foto) { g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, W, H); }
      }), e);
      if (i < 0) return;
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      const alta = H > W * 1.2, yc = H * (alta ? 0.44 : 0.4), altoCaja = (alta ? 62 : 40) * U;
      const escribe = (q, x0, y, p, alfa, zoom) => escribeKaraoke(c, P, q, x0, y, p, alfa, zoom);
      const sigue = lineas[i + 1], pausa = s > dur + 0.25, maxLetra = (e.libre ? 11.5 : 13.5) * U * e.k;
      const donde = (q, n) => (e.libre ? LT.sitio({ ...e, H: H * 0.94 }, n, q.ancho + 4 * U, q.alto + 16 * U, 4 * U) : { x: W / 2, y: yc });
      if (!pausa) {
        const q = acomodaKaraoke(c, e, e.lineas[i].texto, maxLetra, altoCaja, e.lineas[i].n), p = lim(s / voz), a = donde(q, e.lineas[i].n);
        escribe(q, a.x, a.y, p, lim(s / 0.08), mezcla(0.92, 1, sale(s / 0.18)));
        // la bolita salta de palabra en palabra
        if (p < 1) {
          let k = q.palabras.findIndex(w => p < w.b);
          if (k < 0) k = q.palabras.length - 1;
          const w = q.palabras[k], ant = q.palabras[k - 1] || { x: w.x - 12 * U, fila: w.fila }, d = lim((p - w.a) / (w.b - w.a) * 1.7), fila = v => a.y - q.alto / 2 + q.tam * q.alt * v.fila - 1.4 * U;
          const bx = a.x + mezcla(ant.x, w.x, suave(d)), by = mezcla(fila(ant), fila(w), suave(d)) - Math.sin(d * Math.PI) * 8 * U - 0.8 * U;
          c.fillStyle = P.borde; c.beginPath(); c.arc(bx, by, 3.3 * U, 0, TAU); c.fill();
          c.fillStyle = P.bola; c.beginPath(); c.arc(bx, by, 2.7 * U, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(bx - 0.8 * U, by - 0.8 * U, 0.75 * U, 0, TAU); c.fill();
        }
      }
      if (sigue && !sigue.intro) {
        if (pausa) {
          const falta = sigue.t - e.t;
          const q = acomodaKaraoke(c, e, sigue.texto, maxLetra, altoCaja, sigue.n), a = donde(q, sigue.n), yb = a.y - q.alto / 2 - 7 * U;
          escribe(q, a.x, a.y, 0, lim((s - dur - 0.25) / 0.3) * 0.9, 1);
          if (falta < 3.2) for (let k = 0; k < 3; k++) if (falta > k) {
            c.fillStyle = P.borde; c.beginPath(); c.arc(a.x + (k - 1) * 7 * U, yb, 2.5 * U, 0, TAU); c.fill();
            c.fillStyle = P.canta; c.beginPath(); c.arc(a.x + (k - 1) * 7 * U, yb, 1.9 * U, 0, TAU); c.fill();
          }
        } else if (!e.libre) escribe(acomodaKaraoke(c, e, sigue.texto, 7.4 * U, 20 * U, sigue.n), W / 2, H * (alta ? 0.71 : 0.76), 0, 0.86 * lim(s / 0.25), 1);
      }
    }
  };

  /* ================= Neón ================= */
  const acomodaNeon = (c, e, l) => recuerda(`neo|${l.n}|${l.texto}|${e.marca}|${e.W}x${e.H}`, () => {
    const f = e.letra('neon', 400, l.n), alto = e.H * (e.libre ? (e.H > e.W ? 0.3 : 0.44) : e.H > e.W ? 0.5 : 0.62), q = LT.cuadrar(c, l.texto, { ...f, ancho: (e.libre ? Math.min(e.W, 100 * U) : e.W) - (e.libre ? 24 : 16) * U, alto, max: (e.libre ? 14 : 19) * U * e.k, min: 4 * U, alt: 1.16 });
    c.font = tipo(q.tam, f.fam, f.peso);
    const esp = c.measureText(' ').width, palabras = [];
    q.filas.forEach((r, k) => {
      let x = -c.measureText(r).width / 2;
      r.split(' ').forEach(p => { const w = c.measureText(p).width; palabras.push({ p, x: x + w / 2, w, y: -q.alto / 2 + q.tam * q.alt * (k + 0.5) }); x += w + esp; });
    });
    const ts = tiempos(palabras.map(p => p.p));
    palabras.forEach((p, k) => { p.a = ts[k][0]; });
    return { ...q, palabras, f };
  });
  const tubo = (e, q, w, color, prendido) => pieza(`tubo|${w.p}|${color}|${prendido}|${q.tam.toFixed(1)}|${e.marca}`, e.S, w.w + 2 * U, q.tam * 1.3, (g, a, b) => {
    g.font = tipo(q.tam, q.f.fam, q.f.peso);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (!prendido) {
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(w.p, a / 2 + 0.5 * U, b / 2 + 0.6 * U);
      g.fillStyle = '#4A4552'; g.fillText(w.p, a / 2, b / 2);
      return;
    }
    g.fillStyle = color;
    sombra(g, e.S, color, 5.5 * U); g.fillText(w.p, a / 2, b / 2);
    sombra(g, e.S, color, 2.4 * U); g.fillText(w.p, a / 2, b / 2);
    sombra(g, e.S, color, 0.9 * U); g.fillText(w.p, a / 2, b / 2);
    sinSombra(g);
    g.globalAlpha = 0.78;
    g.fillStyle = '#fff';
    g.fillText(w.p, a / 2, b / 2);
  }, 7 * U);
  const pintaNeon = (c, e, l, q, X, Y, s, voz) => {
    const P = e.pal, { W, H } = e, forma = ((l.n % 3) + 3) % 3, luz = k => {
      const d = LT.haceDe(l, k, q.palabras.length, s, () => s - q.palabras[k].a * voz * 0.92);
      if (d < 0) return 0;
      if (d < 0.26) return azar(l.n, k, Math.floor(d * 30)) > 0.42 ? 1 : 0.15;
      return azar(l.n, k, Math.floor(e.t * 9)) > 0.985 ? 0.4 : 1;
    };
    const prendidas = q.palabras.map((_, k) => luz(k)), total = prendidas.reduce((a, b) => a + b, 0) / prendidas.length;
    c.save();
    c.globalCompositeOperation = 'lighter';
    P.tubos.forEach((color, k) => {
      const x = X + (k ? 1 : -1) * Math.min(W * 0.18, q.ancho * 0.3), y = Y + (k ? 1 : -1) * q.alto * 0.22, R = Math.max(q.alto, 46 * U) * 1.05, g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 0.24 * total;
      c.fillStyle = g;
      e.vidrio ? c.fillRect(X - W / 2, Y - H / 2, W, H) : c.fillRect(0, 0, W, H);
    });
    c.restore();
    // marco o subrayado de tubo
    const mx = Math.min(W / 2 - 3.6 * U, q.ancho / 2 + 6 * U), my = q.alto / 2 + 5 * U, color2 = P.tubos[1], on = lim(total * 1.4) * (s > 0.08 ? 1 : 0);
    const traza = () => {
      c.beginPath();
      if (forma === 0) caja(c, X - mx, Y - my, mx * 2, my * 2, 5 * U);
      else if (forma === 1) { c.moveTo(X - mx * 0.8, Y + my); c.quadraticCurveTo(X, Y + my + 4 * U, X + mx * 0.8, Y + my - U); }
      else { LT.corazon(c, X, Y - my - 7 * U, 5.4 * U); }
    };
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 1.1 * U;
    c.strokeStyle = '#4A4552';
    traza(); c.stroke();
    if (on > 0) {
      c.save();
      c.globalAlpha = on;
      c.strokeStyle = color2;
      sombra(c, e.S, color2, 3.6 * U);
      traza(); c.stroke();
      sinSombra(c);
      c.globalAlpha = on * 0.75;
      c.strokeStyle = '#fff';
      c.lineWidth = 0.45 * U;
      traza(); c.stroke();
      c.restore();
    }
    q.palabras.forEach((w, k) => {
      const x = X + w.x, y = Y + w.y, v = prendidas[k];
      pon(c, tubo(e, q, w, '', false), x, y);
      if (v > 0) pon(c, tubo(e, q, w, P.tubos[k % 2 === (l.n % 2) ? 0 : 1], true), x, y, 0, 1, v);
    });
  };
  estilos.neon = {
    nombre: 'Neón',
    paletas: [
      { nombre: 'Rosa y celeste', pared: '#231424', ladrillo: ['#2E1B2F', '#33203A', '#291829'], tubos: ['#FF2E93', '#27E1FF'] },
      { nombre: 'Verde y amarillo', pared: '#11211C', ladrillo: ['#1A2F28', '#20382F', '#162721'], tubos: ['#3DFF8B', '#FFE83D'] },
      { nombre: 'Rojo bar', pared: '#1F0F0D', ladrillo: ['#3A1A16', '#44211B', '#311410'], tubos: ['#FF3B2F', '#FFB13D'] },
      { nombre: 'Blanco frío', pared: '#1A2230', ladrillo: ['#243044', '#2A384F', '#1F2A3B'], tubos: ['#DCEBFF', '#7FA8FF'] }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, voz } = e;
      ponCapa(c, capa('neon-pared', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.pared;
          g.fillRect(0, 0, W, H);
          const a = 15 * U, b = 6.2 * U;
          for (let y = 0, r = 0; y < H; y += b, r++) for (let x = -(r % 2) * a / 2; x < W; x += a) {
            g.fillStyle = elige(P.ladrillo, r, Math.round(x / a) + 9);
            caja(g, x + 0.35 * U, y + 0.35 * U, a - 0.7 * U, b - 0.7 * U, 0.5 * U);
            g.fill();
            g.fillStyle = 'rgba(255,255,255,.035)';
            g.fillRect(x + 0.7 * U, y + 0.5 * U, a - 1.4 * U, 0.4 * U);
          }
        });
        g.fillStyle = e.foto ? 'rgba(0,0,0,.6)' : LT.degradado(g, 0, 0, 0, H, 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.45)');
        g.fillRect(0, 0, W, H);
      }), e);
      if (i < 0) return;
      const l = e.lineas[i], q = acomodaNeon(c, e, l), arriba = l.n % 3 === 2 ? 15 * U : 0, a = LT.sitio(e, l.n, q.ancho + 13 * U, q.alto + 12 * U + arriba * 2, 3 * U);
      pintaNeon(c, e, l, q, a.x, a.y, s, voz);
    }
  };

  /* ================= Panel LED ================= */
  /* Convierte texto en puntos prendidos. */
  const puntos = (texto, px, fam, peso) => recuerda(`pun|${texto}|${px}|${fam}`, () => {
    const k = LT.lienzo(8, 8), q = k.getContext('2d', { willReadFrequently: true });
    q.font = `${peso} ${px}px ${LT.F[fam]}`;
    const w = Math.max(1, Math.ceil(q.measureText(texto).width) + 2), h = Math.ceil(px * 1.6);
    k.width = w; k.height = h;
    q.font = `${peso} ${px}px ${LT.F[fam]}`;
    q.textBaseline = 'alphabetic';
    q.fillStyle = '#fff';
    q.fillText(texto, 0, Math.round(px * 1.2));
    const d = q.getImageData(0, 0, w, h).data, r = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 118) r.push([x, y]);
    const xs = r.map(v => v[0]);
    return { p: r, w: r.length ? Math.max(...xs) - Math.min(...xs) + 1 : 0, x0: r.length ? Math.min(...xs) : 0, alto: h };
  });
  const partirPuntos = (texto, px, fam, peso, max, corta) => recuerda(`pp|${texto}|${px}|${fam}|${max}|${corta}`, () => {
    const filas = [];
    let fila = '';
    const trozos = [];
    for (const p of texto.split(/\s+/).filter(Boolean)) {
      let q = p;
      while (corta && q.length > 3 && puntos(q, px, fam, peso).w > max) {
        const partes = Math.ceil(puntos(q, px, fam, peso).w / (max - px * 0.8));
        let n = Math.ceil(q.length / partes);
        // mejor cortar antes de consonante + vocal
        for (const a of [n, n + 1, n - 1, n + 2, n - 2]) if (a > 2 && q.length - a > 1 && /[^aeiouáéíóúü]/i.test(q[a]) && /[aeiouáéíóúü]/i.test(q[a + 1] || '')) { n = a; break; }
        while (n > 2 && puntos(q.slice(0, n) + '-', px, fam, peso).w > max) n--;
        trozos.push(q.slice(0, n) + '-');
        q = q.slice(n);
      }
      trozos.push(q);
    }
    for (const p of trozos) {
      const j = fila ? fila + ' ' + p : p;
      if (puntos(j, px, fam, peso).w <= max) fila = j;
      else { if (fila) filas.push(fila); fila = p; }
    }
    if (fila) filas.push(fila);
    return { filas, ok: filas.every(f => puntos(f, px, fam, peso).w <= max) };
  });
  estilos.led = {
    nombre: 'Panel LED',
    paletas: [
      { nombre: 'Ámbar', tablero: '#0D0A06', apagado: '#241A0C', luces: ['#FFA51F'] },
      { nombre: 'Rojo', tablero: '#0D0606', apagado: '#26100E', luces: ['#FF3A2B'] },
      { nombre: 'Azul', tablero: '#05080F', apagado: '#0F1A30', luces: ['#49B6FF'] },
      { nombre: 'Colores', tablero: '#0A0A0C', apagado: '#1C1C22', luces: ['#FF4B5C', '#FFC93C', '#3DFF8B', '#49B6FF', '#FF6FD8'] }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s } = e, C = W === H ? 15 : 20, cols = Math.floor(W / C), fils = Math.floor(H / C);
      ponCapa(c, capa('led-tablero', P.nombre + e.fotoId, e, g => {
        if (e.foto) { LT.fondo(g, e, () => {}); g.fillStyle = 'rgba(0,0,0,.72)'; } else g.fillStyle = P.tablero;
        g.fillRect(0, 0, W, H);
        g.fillStyle = e.foto ? 'rgba(255,255,255,.07)' : P.apagado;
        g.beginPath();
        for (let y = 0; y < fils; y++) for (let x = 0; x < cols; x++) { const a = (x + 0.5) * C, b = (y + 0.5) * C; g.moveTo(a + C * 0.36, b); g.arc(a, b, C * 0.36, 0, TAU); }
        g.fill();
      }), e);
      const prende = (g, lista, dx, dy, color, m = 1) => {
        g.fillStyle = color;
        g.beginPath();
        for (const [x, y] of lista) for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) {
          const px = x * m + a + dx, py = y * m + b + dy;
          if (px < 0 || px >= cols || py < 0 || py >= fils) continue;
          const u = (px + 0.5) * C, v = (py + 0.5) * C;
          g.moveTo(u + C * 0.44, v);
          g.arc(u, v, C * 0.44, 0, TAU);
        }
        g.fill();
      };
      // primero se acomoda la letra: si ocupa mucho, la cinta de arriba le cede su espacio
      const l = e.lineas[Math.max(0, i)], f = e.fam ? e.letra('', 0, l.n) : { fam: 'silk', peso: 400 }, max = cols - 5;
      const texto = f.fam === 'silk' ? l.texto.toLocaleUpperCase('es') : l.texto;
      let libre = fils - 34, elegida = null, conCinta = true;
      const opciones = f.fam === 'silk' ? [[8, 4], [8, 3], [8, 2], [8, 1]] : [[34, 1], [27, 1], [22, 1], [18, 1], [15, 1], [12, 1]];
      const chica = opciones.length - 1;
      for (let o = 0; o <= chica; o++) {
        const [px, m] = opciones[o], q = partirPuntos(texto, px, f.fam, f.peso, Math.floor(max / m), o === chica);
        elegida = { ...q, px, m, paso: Math.ceil((px * 1.36 + (f.fam === 'silk' ? 0 : 1)) * m) };
        if (o === chica && q.filas.length * elegida.paso > libre) { conCinta = false; libre = fils - 18; }
        if (q.ok && q.filas.length * elegida.paso <= libre) break;
      }
      // cinta de arriba con el título
      if (conCinta) {
      const cinta = puntos((([e.titulo, e.artista].filter(Boolean).join(' * ')) || 'Letrero') + '   ', 8, 'silk', 400), largo = Math.max(cinta.w + 14, cols + 8);
      const corre = Math.floor(e.t * 13) % largo;
      prende(c, cinta.p, cols - corre, 1, P.luces[P.luces.length > 1 ? 3 : 0]);
      prende(c, cinta.p, cols - corre - largo, 1, P.luces[P.luces.length > 1 ? 3 : 0]);
      }
      // abajo, el tiempo y el avance
      const hora = puntos(LT.reloj(e.t), 8, 'silk', 400);
      prende(c, hora.p, cols - hora.w - 3 - hora.x0, fils - 13, P.luces[0]);
      const barra = cols - hora.w - 10, lleno = Math.round(barra * lim(e.t / Math.max(1, e.total)));
      const pista = [];
      for (let x = 0; x < barra; x++) if (x < lleno || x % 4 === 0) { pista.push([x, 0]); if (x < lleno) pista.push([x, 1]); }
      prende(c, pista, 3, fils - 7, P.luces[P.luces.length > 1 ? 1 : 0]);
      if (i < 0) return;
      const { filas, px, m, paso } = elegida, fx = e.libre ? (0.5 + (l.n + 3) * 0.7548776662) % 1 : 0.5, fy = e.libre ? (0.5 + (l.n + 3) * 0.569840291) % 1 : 0.5, y0 = (conCinta ? 15 : 1) + Math.floor(Math.max(0, libre - filas.length * paso) * fy);
      const entrada = l.n % 3, k = lim(s / 0.42);
      filas.forEach((r, j) => {
        const q = puntos(r, px, f.fam, f.peso), x = Math.max(2, Math.min(cols - q.w * m - 2, Math.floor((cols - q.w * m) * fx))) - q.x0 * m, y = y0 + j * paso, color = P.luces[(j + l.n) % P.luces.length];
        let lista = q.p, dx = 0, dy = 0;
        if (k < 1) {
          if (entrada === 0) lista = q.p.filter(v => v[0] - q.x0 < q.w * lim(k * filas.length - j));
          else if (entrada === 1) dy = -Math.round((1 - sale(k * 1.3 - j * 0.12)) * (y + paso));
          else dx = Math.round((1 - sale(k)) * cols) * (j % 2 ? -1 : 1);
        }
        prende(c, lista, x + dx, y + dy, color, m);
      });
      // resplandor
      c.save();
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.42);
      g.addColorStop(0, P.luces[0]); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 0.1;
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
  };

  /* ================= Letra gigante ================= */
  const acomodaGigante = (c, e, l) => recuerda(`gig|${l.n}|${l.texto}|${e.marca}|${e.W}x${e.H}`, () => {
    const f = e.letra('anton', 400, l.n), palabras = LT.may(l.texto, f).split(/\s+/).filter(Boolean), N = palabras.length;
    const ancho = e.libre && e.W > e.H ? e.W * 0.62 : e.W - 9 * U, alto = e.libre ? e.H * (e.H > e.W ? 0.5 : 0.64) : e.H - 12 * U, base = 100;
    c.font = tipo(base, f.fam, f.peso);
    const cap = c.measureText('H').actualBoundingBoxAscent / base, w = palabras.map(p => c.measureText(p).width), esp = c.measureText(' ').width;
    const anchoDe = (a, b) => { let t = (b - a) * esp; for (let k = a; k <= b; k++) t += w[k]; return t; };
    const ts = tiempos(palabras);
    let mejor = null;
    for (let r = 1; r <= Math.min(N, 8); r++) {
      // parte en r filas de ancho parecido
      const costo = Array.from({ length: r + 1 }, () => Array(N + 1).fill(Infinity)), corte = costo.map(x => x.slice());
      costo[0][0] = 0;
      for (let q = 1; q <= r; q++) for (let n = q; n <= N; n++) for (let a = q - 1; a < n; a++) {
        const v = Math.max(costo[q - 1][a], anchoDe(a, n - 1));
        if (v < costo[q][n]) { costo[q][n] = v; corte[q][n] = a; }
      }
      const filas = [];
      for (let q = r, n = N; q > 0; q--) { const a = corte[q][n]; filas.unshift([a, n - 1]); n = a; }
      const tams = filas.map(([a, b]) => Math.min(ancho / anchoDe(a, b) * base * e.k, e.H * (e.libre ? 0.24 : 0.42) / cap));
      const aire = filas.map(([a, b]) => (/[ÁÉÍÓÚÜÑ]/.test(palabras.slice(a, b + 1).join('')) ? 0.24 : 0));
      const total = tams.reduce((a, t, k) => a + t * cap * (1.2 + aire[k]), 0), z = Math.min(1, alto / total);
      const nota = tams.reduce((a, t, k) => a + (t * z) ** 2 * anchoDe(...filas[k]) / base, 0);
      if (!mejor || nota > mejor.nota) mejor = { nota, filas, aire, tams: tams.map(t => t * z), total: total * z };
    }
    const q0 = LT.sitio(e, l.n, ancho, mejor.total, 4.5 * U);
    let y = q0.y - mejor.total / 2;
    const salida = [];
    mejor.filas.forEach(([a, b], r) => {
      const t = mejor.tams[r], wf = anchoDe(a, b) * t / base, estira = lim(ancho / wf, 1, 1.22), h = t * cap;
      let x = q0.x - wf * estira / 2;
      for (let k = a; k <= b; k++) { const pw = w[k] * t / base; salida.push({ p: palabras[k], x, y: y + h * (1.1 + mejor.aire[r]), w: pw * estira, aire2: esp * t / base * estira / 2 + 1, t, h, estira, fila: r, aire: mejor.aire[r], a: ts[k][0], izq: k === a, der: k === b }); x += (pw + esp * t / base) * estira; }
      y += h * (1.2 + mejor.aire[r]);
    });
    return { palabras: salida, f, filas: mejor.filas.length };
  });
  const pintaGigante = (c, e, l, q, s, voz, W, invertida, fondo, tinta) => {
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    for (const [j, w] of q.palabras.entries()) {
      const d = LT.haceDe(l, j, q.palabras.length, s, () => s - w.a * voz * 0.9);
      if (d < 0) continue;
      const k = sale(d / 0.16), inv = w.fila === invertida, m = w.h * 0.11;
      c.save();
      c.beginPath();
      const x0 = w.izq && inv ? 0 : w.x - (inv ? w.aire2 : m), x1 = w.der && inv ? W : w.x + w.w + (inv ? w.aire2 : m);
      c.rect(x0 - (inv && w.izq ? W : 0), w.y - w.h * (1.1 + w.aire), x1 - x0 + (inv && w.der ? W : 0) + (inv && w.izq ? W : 0), w.h * (1.34 + w.aire));
      c.clip();
      if (inv) { c.fillStyle = tinta; c.fillRect(-W, w.y - w.h * (1.1 + w.aire), W * 3, w.h * (1.2 + w.aire)); }
      c.translate(w.x, w.y + (1 - k) * w.h * 1.15);
      c.scale(w.estira, 1);
      c.font = tipo(w.t, q.f.fam, q.f.peso);
      c.fillStyle = inv ? (e.foto ? '#000' : fondo) : tinta;
      c.fillText(w.p, 0, 0);
      c.restore();
    }
  };
  estilos.gigante = {
    nombre: 'Letra gigante',
    paletas: [
      { nombre: 'Afiche', pares: [['#FF3B1D', '#FFF3E0'], ['#FFF3E0', '#1438F5'], ['#1438F5', '#FFD400'], ['#FFD400', '#111111']] },
      { nombre: 'Blanco y negro', pares: [['#FFFFFF', '#000000'], ['#000000', '#FFFFFF']] },
      { nombre: 'Fiesta', pares: [['#FF2E93', '#FFFFFF'], ['#2B0A57', '#3DFFD2'], ['#3DFFD2', '#2B0A57'], ['#FFE23D', '#D6005C']] },
      { nombre: 'Tierra', pares: [['#6B2B1A', '#F7C59F'], ['#F7C59F', '#6B2B1A'], ['#2E4A3B', '#F2E3C6'], ['#D9762B', '#2A130A']] }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, voz, dur } = e, l = e.lineas[Math.max(0, i)], [fondo, tinta] = P.pares[(l ? l.n + P.pares.length : 0) % P.pares.length];
      if (e.foto) {
        ponCapa(c, capa('gigante-foto', fondo + e.fotoId, e, g => {
          LT.fondo(g, e, () => {});
          g.globalCompositeOperation = 'multiply';
          g.fillStyle = fondo;
          g.fillRect(0, 0, W, H);
          g.globalCompositeOperation = 'source-over';
          g.globalAlpha = 0.35;
          g.fillRect(0, 0, W, H);
        }), e);
      } else { c.fillStyle = fondo; c.fillRect(0, 0, W, H); }
      if (i < 0) return;
      const q = acomodaGigante(c, e, l), z = 1 + 0.035 * lim(s / Math.max(1, dur)), invertida = q.filas > 2 ? Math.floor(azar(l.n, 91) * q.filas) : -1;
      c.save();
      const eje = q.palabras.reduce((a, w) => a + w.y, 0) / q.palabras.length;
      c.translate(W / 2, eje);
      c.scale(z, z);
      c.translate(-W / 2, -eje);
      pintaGigante(c, e, l, q, s, voz, W, invertida, fondo, tinta);
      c.restore();
    }
  };

  Object.assign(LT.hacer, { recuerda, tiempos, pagina: hacerPagina, recortes: acomodaRecortes, recorte: ponRecorte, karaoke: acomodaKaraoke, escribeKaraoke, neon: acomodaNeon, pintaNeon, puntos, partirPuntos, gigante: acomodaGigante, pintaGigante });

  LT.ordenEstilos = ['marco', 'clasica', 'brillo', 'ventana', 'notas', 'terminal', 'chat', 'avisos', 'recibo', 'periodico', 'recortes', 'karaoke', 'neon', 'led', 'gigante'];
  void entra;
})();
