'use strict';
/* Letrero: estilos que atrapan. La palabra salta cuando se canta, o la línea se vuelve un juego. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, rebote, suave, azar, caja, estrella, degradado, pieza, pon, tipo, sombra, sinSombra } = LT;
  const { mide, renglones, manchas, madera, rayosSol, trama, quien, cara } = LT.piezas, { objetos, estilos } = LT, TAU = Math.PI * 2;
  const clave = (e, l) => `${e.pal.nombre}|${l.n}|${l.texto}|${e.marca}`;
  const cual = (l, n) => ((l.n % n) + n) % n;

  /* ---------- Cuándo suena cada palabra ---------- */
  const silabas = s => (s.match(/[aeiouáéíóúüy]+/gi) || [1]).length;
  /* En segundos desde que empieza la línea: lo que de verdad se oyó, si se sabe, y si no, según lo que se demora en cantarse cada una. */
  const cuando = LT.cuandoSuena = (texto, voz, l) => {
    if (l && l.ws) return l.ws;
    const p = String(texto).split(/\s+/).filter(Boolean), w = p.map(x => silabas(x) + 0.7), T = w.reduce((a, b) => a + b, 0) || 1;
    let a = 0;
    return p.map((x, k) => { const i = a / T * voz; a += w[k]; return { x, i, f: a / T * voz }; });
  };
  const VACIAS = new Set('el,la,los,las,un,una,unos,unas,mi,mis,tu,tus,su,sus,de,del,al,a,en,con,por,para,sin,y,e,o,u,ni,que,se,me,te,le,les,nos,lo,no,si,muy,mas,ya,yo,él,ella,es,son,fue,soy,eres,esta,estoy,como,cuando,donde,porque,pero,este,ese,eso,esto,todo,toda,the,and,you,your,are,was,for,with,that,this,but,not,all,its,i,to,of,in,on,my,me,we,it,is,so,oh,ay,eh,uh,yeah,na,la'.split(','));
  const pelada = x => x.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]/gu, '');
  /* La palabra más importante de una frase: larga, que diga algo y mejor si va al final. Devuelve su puesto, o -1. */
  const clavePal = LT.palabraClave = palabras => {
    let mejor = -1, nota = 0;
    palabras.forEach((x, k) => { const s = pelada(x), v = VACIAS.has(s) || s.length < 3 ? 0 : Math.min(9, s.length) + k / palabras.length * 3.2; if (v > nota) { nota = v; mejor = k; } });
    return mejor;
  };

  /* ---------- Palabra por palabra en su puesto ---------- */
  const planos = new Map();
  /* Dónde queda cada palabra de un texto acomodado en renglones, medido desde el centro. */
  const plano = (c, e, texto, f, ancho, alto, max, alt, aire = 0) => {
    const k = `${texto}|${f.fam}|${f.peso}|${ancho}|${alto}|${max}|${alt}|${aire}|${e.k}|${LT.fuentesVan || 0}`;
    let v = planos.get(k);
    if (v) return v;
    const q = mide(c, e, texto, f, ancho, alto, max, alt), pal = [];
    c.font = tipo(q.tam, f.fam, f.peso);
    const esp = c.measureText(' ').width + aire * q.tam, paso = q.tam * q.alt;
    let gordo = 0;
    q.filas.forEach((r, j) => {
      const ws = r.split(' ').filter(Boolean), ans = ws.map(w => c.measureText(w).width), todo = ans.reduce((a, b) => a + b, 0) + esp * (ws.length - 1);
      let x = -todo / 2;
      gordo = Math.max(gordo, todo);
      ws.forEach((w, i) => { pal.push({ x: w, cx: x + ans[i] / 2, cy: (j + 0.5) * paso - q.alto / 2, w: ans[i] }); x += ans[i] + esp; });
    });
    v = { tam: q.tam, alt: q.alt, pal, ancho: gordo, alto: q.alto };
    if (!LT.midiendo || planos.size < 400) planos.set(k, v);
    if (planos.size > 500) planos.delete(planos.keys().next().value);
    return v;
  };
  const olvida = LT.olvidar;
  LT.olvidar = () => { planos.clear(); olvida(); };
  LT.plano = plano;
  /* Una palabra ya dibujada: borde grueso y relleno. */
  const chapa = (e, f, tam, x, w, relleno, borde, grueso, sombraY = 0.05) => pieza(`chapa|${x}|${f.fam}|${tam.toFixed(1)}|${relleno}|${borde}|${grueso}`, e.S, w + tam * 0.5, tam * 1.5, (g, a, b) => {
    g.font = tipo(tam, f.fam, f.peso); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (borde) { g.strokeStyle = g.fillStyle = borde; g.lineWidth = tam * grueso; g.strokeText(x, a / 2, b / 2 + tam * sombraY); g.strokeText(x, a / 2, b / 2); }
    g.fillStyle = relleno; g.fillText(x, a / 2, b / 2);
  }, tam * 0.2);

  /* ================= Subtítulo que salta ================= */
  const planoSalta = (c, e, l) => { const f = e.letra('urbana', 900, l.n), q = plano(c, e, l.texto, f, 74, 40, 9.2, 1.26, 0.2); return { f, q }; };
  objetos.salta = {
    mide(c, e, l) { const { q } = planoSalta(c, e, l), T = q.tam, larga = Math.max(...q.pal.map(w => 2 * Math.abs(w.cx) + (w.w + T * 0.4) * 1.12)); return { w: Math.max(q.ancho + 3 * U, larga + 2 * U), h: q.alto + 3.4 * U, tam: T }; },
    pinta(c, e, l, o) {
      const { f, q } = planoSalta(c, e, l), P = e.pal, voz = o.dice || o.voz, ts = cuando(l.texto, voz * 0.95, l), T = q.tam, z0 = mezcla(0.86, 1, sale(o.s / 0.14));
      let va = -1;
      ts.forEach((t, k) => { if (o.s >= t.i - 0.02) va = k; });
      if (o.s > voz + 0.12) va = -1;
      c.scale(z0, z0); c.globalAlpha *= lim(o.s / 0.06);
      const a0 = c.globalAlpha, una = (k, viva) => {
        const w = q.pal[k], t = ts[k];
        if (!w || !t) return;
        if (!viva) { c.globalAlpha = a0 * (va >= 0 && k > va ? 0.62 : 1); return pon(c, chapa(e, f, T, w.x, w.w, P.tinta, P.borde, 0.22), w.cx, w.cy); }
        const d = o.s - t.i, z = 1.1 + Math.min(0.2, 9 * U / w.w) * Math.exp(-d * 9), g = (k % 2 ? 1 : -1) * 0.03;
        c.save(); c.translate(w.cx, w.cy); c.rotate(g); c.scale(z, z); c.globalAlpha = a0;
        sombra(c, e.S, 'rgba(0,0,0,.4)', 1.4 * U, 0, 0.7 * U);
        c.fillStyle = P.fichas[k % P.fichas.length]; caja(c, -w.w / 2 - T * 0.2, -T * 0.6, w.w + T * 0.4, T * 1.2, T * 0.26); c.fill(); sinSombra(c);
        c.fillStyle = P.activa; c.font = tipo(T, f.fam, f.peso); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w.x, 0, T * 0.02);
        c.restore();
      };
      q.pal.forEach((_, k) => { if (k !== va) una(k, false); });
      if (va >= 0) una(va, true);
      c.globalAlpha = a0;
    }
  };
  estilos.salta = {
    nombre: 'Subtítulo que salta', suelto: true, fuentes: ['urbana'],
    paletas: [{ nombre: 'Amarillo', tinta: '#fff', borde: '#000', activa: '#000', fichas: ['#FFE600'], base: '#10131F', aire: ['#2A3C7A', '#5A2A6E', '#10505A'] }, { nombre: 'De colores', tinta: '#fff', borde: '#000', activa: '#fff', fichas: ['#FF2E63', '#7B2FF7', '#00A8FF', '#FF7A00'], base: '#1A0B2E', aire: ['#7B2FF7', '#FF2E63', '#0B3C8C'] }, { nombre: 'Verde', tinta: '#fff', borde: '#04140A', activa: '#04140A', fichas: ['#3DFF7C'], base: '#071A10', aire: ['#0F6B3A', '#0B3D5C', '#1D7A2C'] }, { nombre: 'Negro', tinta: '#111', borde: '#fff', activa: '#fff', fichas: ['#111'], base: '#F3E9DC', aire: ['#FFD9B0', '#FFC2D4', '#CFE3FF'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Palabra por palabra ================= */
  /* De a una; las cortas se van con la que sigue. */
  const grupos = texto => { const r = []; for (const x of String(texto).split(/\s+/).filter(Boolean)) { const u = r[r.length - 1]; if (u && (pelada(u[u.length - 1]).length < 4 || pelada(x).length < 3) && u.join(' ').length + x.length < 11 && u.length < 3) u.push(x); else r.push([x]); } return r; };
  const planoPalabra = (c, e, l) => { const f = e.letra('compacta', 400, l.n), texto = LT.may(l.texto, f); return { f, texto, q: plano(c, e, texto, f, 78, 34, 9.4, 1.12) }; };
  objetos.palabra = {
    mide(c, e, l) { const { q } = planoPalabra(c, e, l); return { w: 84 * U, h: Math.max(27 * U, q.alto + 5 * U), tam: q.tam }; },
    pinta(c, e, l, o) {
      const { f, texto, q } = planoPalabra(c, e, l), P = e.pal, G = grupos(texto), voz = o.dice || o.voz, ts = cuando(texto, voz * 0.95, l), a0 = c.globalAlpha;
      let k = 0, n = 0, va = 0, ini = 0;
      for (const x of G) { if (ts[n] && o.s >= ts[n].i - 0.03) { va = k; ini = ts[n].i; } n += x.length; k++; }
      if (o.s < voz + 0.08) {
        const t = G[va].join(' '), qq = LT.cuadrar(c, t, { ...f, ancho: 80 * U, alto: 30 * U, max: 23 * U * Math.min(1.12, e.k), min: 6 * U, alt: 1, filas: 1 }), T = qq.tam, w = qq.ancho, d = Math.max(0, o.s - ini), z = mezcla(0.5, 1, rebote(d / 0.2)), g = (azar(l.n + 5, va, 1101) - 0.5) * 0.12, col = P.colores[(va + Math.max(0, l.n)) % P.colores.length];
        c.rotate(g); c.scale(z, z);
        // dos sombras de color que se abren con el golpe
        const lejos = (0.02 + 0.1 * Math.exp(-d * 7)) * T;
        for (const [m, x] of [[-1, P.eco[0]], [1, P.eco[1]]]) { c.globalAlpha = a0 * 0.85; pon(c, chapa(e, f, T, t, w, x, '', 0), m * lejos, m * lejos * 0.6); }
        c.globalAlpha = a0;
        pon(c, chapa(e, f, T, t, w, col, P.borde, 0.16, 0.06), 0, 0);
      } else {
        // al terminar queda la frase completa
        const d = o.s - voz - 0.08;
        q.pal.forEach((w, j) => { const s = d - j * 0.025, z = mezcla(0.4, 1, rebote(s / 0.22)); if (s > 0) pon(c, chapa(e, f, q.tam, w.x, w.w, P.colores[(j + Math.max(0, l.n)) % P.colores.length], P.borde, 0.2), w.cx, w.cy, 0, Math.max(0.01, z), lim(s / 0.05)); });
      }
      c.globalAlpha = a0;
    }
  };
  estilos.palabra = {
    nombre: 'Palabra por palabra', suelto: true, fuentes: ['compacta'],
    paletas: [{ nombre: 'Blanco', colores: ['#fff', '#FFE600'], eco: ['#FF2E63', '#00D5FF'], borde: '#000', campo: ['#1B1035', '#3B0D4E'] }, { nombre: 'Neón', colores: ['#39FF88', '#FF4FD8', '#FFF04A'], eco: ['#7B2FF7', '#00E1FF'], borde: '#0A0118', campo: ['#0A0118', '#1C0540'] }, { nombre: 'Rojo', colores: ['#FF3B3B', '#fff'], eco: ['#5A0000', '#FFB03A'], borde: '#160000', campo: ['#2A0000', '#5C0A12'] }, { nombre: 'Celeste', colores: ['#0B2A6B', '#E0007A'], eco: ['#7FD3FF', '#FFD23F'], borde: '#fff', campo: ['#BFE8FF', '#7CC6F5'] }],
    fondo(g, P, W, H) { rayosSol(g, W, H, P.campo[0], P.campo[1], 0.5, 18); }
  };

  /* ================= Adivina la palabra ================= */
  const hacerAdivina = (c, e, l) => {
    const P = e.pal, f = e.letra('amable', 900, l.n), q = plano(c, e, l.texto, f, 67, 36, 8, 1.3, 0.17), w = 80 * U, h = q.alto + 21 * U, ps = q.pal.map(x => x.x), oculta = clavePal(ps), cy = 3.2 * U;
    const p = pieza('adivina|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.4)', 3 * U, 0, 1.3 * U);
      g.fillStyle = degradado(g, 0, 0, w * 0.4, h, ...P.panel); caja(g, 0, 0, w, h, 5 * U); g.fill(); sinSombra(g);
      g.strokeStyle = P.filo; g.lineWidth = 0.7 * U; caja(g, 1.2 * U, 1.2 * U, w - 2.4 * U, h - 2.4 * U, 4 * U); g.stroke();
      g.fillStyle = P.lema; g.font = tipo(5 * U, 'titan'); g.textBaseline = 'middle'; g.fillText(['¿Te la sabes?', '¿Qué palabra falta?', 'Complétala'][cual(l, 3)], 5 * U, 7.4 * U);
      g.translate(w / 2, h / 2 + cy); g.font = tipo(q.tam, f.fam, f.peso); g.textAlign = 'center'; g.fillStyle = P.tinta;
      q.pal.forEach((x, k) => {
        if (k !== oculta) return g.fillText(x.x, x.cx, x.cy);
        // una rayita por letra
        const n = Math.max(2, pelada(x.x).length), a = x.w / n;
        g.fillStyle = P.hueco; caja(g, x.cx - x.w / 2 - q.tam * 0.12, x.cy - q.tam * 0.6, x.w + q.tam * 0.24, q.tam * 1.2, q.tam * 0.22); g.fill();
        g.fillStyle = P.lema; for (let j = 0; j < n; j++) g.fillRect(x.cx - x.w / 2 + a * (j + 0.14), x.cy + q.tam * 0.36, a * 0.72, q.tam * 0.09);
        g.fillStyle = P.tinta;
      });
    }, 5 * U);
    return { p, w, h, q, f, oculta, cy, tam: q.tam };
  };
  objetos.adivina = {
    mide: hacerAdivina,
    pinta(c, e, l, o) {
      const v = hacerAdivina(c, e, l), P = e.pal, a0 = c.globalAlpha, z = mezcla(0.7, 1, rebote(o.s / 0.28)), voz = o.dice || o.voz, ts = cuando(l.texto, voz, l), sabe = v.oculta >= 0 && ts[v.oculta] ? Math.max(l.ws ? 0.35 : Math.min(0.9, voz * 0.7), ts[v.oculta].i) : 0.4, d = o.s - sabe;
      c.scale(z, z); c.globalAlpha = a0 * lim(o.s / 0.08);
      pon(c, v.p, 0, 0);
      // el reloj que se vacía hasta que la cantan
      const x = v.w / 2 - 8.4 * U, y = -v.h / 2 + 7.6 * U, r = 3.8 * U, falta = lim(1 - o.s / sabe);
      c.lineWidth = 1.5 * U; c.lineCap = 'round'; c.strokeStyle = P.hueco; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      if (falta > 0) { c.strokeStyle = falta < 0.35 ? '#FF4B4B' : P.lema; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + falta * TAU); c.stroke(); } else { c.strokeStyle = P.bien; c.lineWidth = 1.2 * U; c.beginPath(); c.moveTo(x - 1.7 * U, y); c.lineTo(x - 0.3 * U, y + 1.5 * U); c.lineTo(x + 2 * U, y - 1.5 * U); c.stroke(); }
      const w = v.oculta >= 0 && v.q.pal[v.oculta];
      if (w && d > 0) {
        const T = v.q.tam, k = mezcla(0.3, 1, rebote(d / 0.26));
        c.translate(w.cx, w.cy + v.cy); c.save(); c.scale(Math.max(0.01, k), Math.max(0.01, k));
        c.fillStyle = P.bien; caja(c, -w.w / 2 - T * 0.16, -T * 0.62, w.w + T * 0.32, T * 1.24, T * 0.24); c.fill();
        c.fillStyle = P.sobre; c.font = tipo(T, v.f.fam, v.f.peso); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w.x, 0, 0);
        c.restore();
        if (d < 0.7) for (let j = 0; j < 12; j++) { const a = j / 12 * TAU + 0.2, m = sale(d / 0.7) * (w.w * 0.5 + 9 * U); c.globalAlpha = a0 * (1 - d / 0.7); c.fillStyle = [P.bien, P.lema, '#fff'][j % 3]; estrella(c, Math.cos(a) * m, Math.sin(a) * m * 0.62, (1.7 - d) * U, 4, 0.3); c.fill(); }
      }
      c.globalAlpha = a0;
    }
  };
  estilos.adivina = {
    nombre: 'Adivina la palabra', suelto: true, fuentes: ['amable'],
    paletas: [{ nombre: 'Morada', panel: ['#5B2BD9', '#2E0F86'], filo: 'rgba(255,255,255,.22)', tinta: '#fff', lema: '#FFD84A', hueco: 'rgba(0,0,0,.34)', bien: '#2FE38A', sobre: '#04331B', campo: ['#3A1494', '#4A1FB4'] }, { nombre: 'Fucsia', panel: ['#FF3D8B', '#B80F5A'], filo: 'rgba(255,255,255,.3)', tinta: '#fff', lema: '#FFF07A', hueco: 'rgba(70,0,35,.42)', bien: '#FFF07A', sobre: '#5A0030', campo: ['#8E0B45', '#A81254'] }, { nombre: 'Blanca', panel: ['#FFFFFF', '#EEF1FA'], filo: '#C9D2EA', tinta: '#1B2140', lema: '#3B5BFF', hueco: '#DDE4F6', bien: '#17B26A', sobre: '#fff', campo: ['#3B5BFF', '#5674FF'] }, { nombre: 'Noche', panel: ['#1C2233', '#0C101B'], filo: '#35415F', tinta: '#fff', lema: '#4FE3FF', hueco: '#2B3550', bien: '#4FE3FF', sobre: '#04222B', campo: ['#0B1526', '#10203A'] }],
    fondo(g, P, W, H) { rayosSol(g, W, H, P.campo[0], P.campo[1], 0.42, 20); }
  };

  /* ================= Sopa de letras ================= */
  const armaSopa = (e, l) => {
    const ps = l.texto.split(/\s+/).map(x => x.toLocaleUpperCase('es').normalize('NFD').replace(/N\u0303/g, 'Ñ').replace(/[\u0300-\u036f]/g, '').replace(/[^A-ZÑ0-9]/g, '')).filter(Boolean), largo = Math.max(...ps.map(x => x.length), 4), C = Math.max(10, Math.min(15, largo + 1), largo), filas = [];
    for (const x of ps) { const u = filas[filas.length - 1]; if (u && u.largo + 1 + x.length <= C) { u.ps.push(x); u.largo += 1 + x.length; } else filas.push({ ps: [x], largo: x.length }); }
    const R = Math.max(5, filas.length + 2), desde = Math.floor((R - filas.length) / 2), ABC = 'AEIOLNRSTCDMPUBGVJFHZÑQ', G = Array.from({ length: R }, (_, f) => Array.from({ length: C }, (_, k) => ABC[Math.floor(azar(l.n + 9, f * 31 + k, 1111) ** 1.35 * ABC.length)])), marcas = [];
    filas.forEach((q, j) => { let x = Math.floor(azar(l.n + 9, j, 1112) * (C - q.largo + 1)); for (const p of q.ps) { [...p].forEach((s, i) => { G[desde + j][x + i] = s; }); marcas.push({ f: desde + j, x, n: p.length }); x += p.length + 1; } });
    return { G, C, R, marcas };
  };
  const hacerSopa = (c, e, l) => {
    const P = e.pal, s = armaSopa(e, l), a = Math.min(6.6 * U * e.k, 78 * U / s.C, 58 * U / s.R), w = s.C * a + 6 * U, h = s.R * a + 13 * U;
    const p = pieza('sopa|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.36)', 2.4 * U, 0.4 * U, 1.1 * U); g.fillStyle = P.papel; caja(g, 0, 0, w, h, 1.6 * U); g.fill(); sinSombra(g);
      g.fillStyle = P.banda; caja(g, 0, 0, w, 7.4 * U, [1.6 * U, 1.6 * U, 0, 0]); g.fill();
      g.fillStyle = P.sobre; g.font = tipo(4.1 * U, 'titan'); g.textBaseline = 'middle'; g.fillText('Sopa de letras', 3 * U, 4 * U); g.textAlign = 'right'; g.font = tipo(3 * U, 'figtree', 700); g.fillText('N.º ' + (Math.max(0, l.n) + 1), w - 3 * U, 4 * U);
      const son = new Set(); s.marcas.forEach(m => { for (let i = 0; i < m.n; i++) son.add(m.f * 100 + m.x + i); });
      g.textAlign = 'center';
      s.G.forEach((r, y) => r.forEach((t, x) => { const si = son.has(y * 100 + x); g.fillStyle = si ? P.tinta : P.tenue; g.font = tipo(a * 0.72, 'mono', 700); g.fillText(t, 3 * U + (x + 0.5) * a, 10 * U + (y + 0.5) * a); }));
    }, 4 * U);
    return { p, w, h, a, s, tam: a * 0.82 };
  };
  objetos.sopa = {
    mide: hacerSopa,
    pinta(c, e, l, o) {
      const v = hacerSopa(c, e, l), P = e.pal, a0 = c.globalAlpha, z = mezcla(0.8, 1, rebote(o.s / 0.26)), ts = cuando(l.texto, o.dice || o.voz, l).filter(t => /[\p{L}\p{N}]/u.test(t.x));
      c.scale(z, z); c.globalAlpha = a0 * lim(o.s / 0.08);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2 + 3 * U, -v.h / 2 + 10 * U);
      c.lineWidth = 0.6 * U; c.lineCap = 'round';
      v.s.marcas.forEach((m, k) => {
        const t = ts[k]; if (!t || o.s < t.i) return;
        // un trazo de marcador que rodea la palabra
        const q = sale(lim((o.s - t.i) / Math.max(0.16, Math.min(0.42, t.f - t.i)))), col = P.marcas[k % P.marcas.length], y = (m.f + 0.5) * v.a, x = m.x * v.a, an = Math.max(v.a, m.n * v.a * q), al = v.a * 0.88;
        c.globalAlpha = a0 * 0.38; c.fillStyle = col; caja(c, x, y - al / 2, an, al, al / 2); c.fill();
        c.globalAlpha = a0; c.strokeStyle = col; c.stroke();
      });
      c.globalAlpha = a0;
    }
  };
  estilos.sopa = {
    nombre: 'Sopa de letras', suelto: true, fuentes: ['moderna'],
    paletas: [{ nombre: 'Periódico', papel: '#FBF7EA', banda: '#1F1B16', sobre: '#FBF7EA', tinta: '#17130D', tenue: '#B4AB97', marcas: ['#E5322D', '#1F7BE0', '#22A745', '#F2920C', '#8A3FFC'], mesa: ['#8A5A34', '#7A4C2A', '#4A2A12'] }, { nombre: 'Rosada', papel: '#FFF1F6', banda: '#E0438A', sobre: '#fff', tinta: '#4A0F2C', tenue: '#E3B1C7', marcas: ['#E0007A', '#7B2FF7', '#FF7A00'], mesa: ['#F3B8CF', '#EAA4C0', '#B9688A'] }, { nombre: 'Pizarra', papel: '#1E2B26', banda: '#0F1814', sobre: '#D8F5E3', tinta: '#F1FFF6', tenue: '#51685D', marcas: ['#FFE24A', '#6BE8FF', '#FF8FB8', '#9CFF7A'], mesa: ['#4C3A2A', '#3E2E20', '#1E140C'] }, { nombre: 'Azul', papel: '#EEF5FF', banda: '#1748B8', sobre: '#fff', tinta: '#0B1E4A', tenue: '#A9BEE3', marcas: ['#FF3B5C', '#FFB400', '#12B886', '#1748B8'], mesa: ['#3B6FC9', '#3160B4', '#173A78'] }],
    fondo: (g, P, W, H) => madera(g, W, H, P.mesa)
  };
  LT.gira.sopa = 0.06;

  /* ================= Rasca y descubre ================= */
  const hacerRaspa = (c, e, l) => {
    const P = e.pal, f = e.letra('rechoncha', 400, l.n), q = plano(c, e, l.texto, f, 66, 34, 8.4, 1.18), w = 82 * U, zh = q.alto + 9 * U, h = zh + 18 * U, zy = 11.4 * U;
    const p = pieza('raspa|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.4)', 2.8 * U, 0, 1.2 * U); g.fillStyle = degradado(g, 0, 0, w, h, ...P.tarjeta); caja(g, 0, 0, w, h, 3.4 * U); g.fill(); sinSombra(g);
      g.save(); caja(g, 0, 0, w, h, 3.4 * U); g.clip(); trama(g, 0, 0, w, h, P.puntos, 3.4 * U); g.restore();
      g.fillStyle = P.lema; g.font = tipo(5.4 * U, 'titan'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RASCA Y DESCUBRE', w / 2, 6.4 * U);
      g.font = tipo(2.7 * U, 'figtree', 700); g.fillText('Premio sorpresa   ·   Serie ' + String(1000 + (Math.max(0, l.n) * 137) % 9000), w / 2, h - 3.2 * U);
      g.fillStyle = P.zona; caja(g, 4 * U, zy, w - 8 * U, zh, 2 * U); g.fill();
      g.translate(w / 2, zy + zh / 2); g.fillStyle = P.tinta; g.font = tipo(q.tam, f.fam, f.peso); q.pal.forEach(x => g.fillText(x.x, x.cx, x.cy));
    }, 5 * U);
    return { p, w, h, zh, zy, q, tam: q.tam };
  };
  objetos.raspa = {
    mide: hacerRaspa,
    pinta(c, e, l, o) {
      const v = hacerRaspa(c, e, l), P = e.pal, a0 = c.globalAlpha, z = mezcla(0.75, 1, rebote(o.s / 0.26)), zw = v.w - 8 * U, fin = Math.max(0.7, Math.min(2.2, (o.dice || o.voz) * 0.8)), k = lim((o.s - 0.12) / fin);
      c.scale(z, z); c.globalAlpha = a0 * lim(o.s / 0.08);
      pon(c, v.p, 0, 0);
      if (k >= 1) { c.globalAlpha = a0; return; }
      // la capa plateada, con lo que ya se raspó
      const S = Math.min(e.S, 0.7), capa = pieza(`plata|${P.nombre}|${Math.round(v.zh)}`, S, zw, v.zh, (g, a, b) => {
        g.fillStyle = degradado(g, 0, 0, a, b, ...P.plata); g.fillRect(0, 0, a, b); g.fillStyle = 'rgba(255,255,255,.26)'; for (let j = -4; j < 20; j++) { g.beginPath(); g.moveTo(j * 7 * U, 0); g.lineTo(j * 7 * U + 2.4 * U, 0); g.lineTo(j * 7 * U + 2.4 * U - b * 0.6, b); g.lineTo(j * 7 * U - b * 0.6, b); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.2)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(5 * U, 'titan'); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) g.fillText('?', (x + 0.5 + (y % 2) * 0.5) * 13 * U, (y + 0.5) * 8 * U);
      }), h = LT.hoja('raspa', zw * S, v.zh * S), N = Math.max(3, Math.ceil(v.zh / (6 * U))), alto = v.zh / N, punto = u => { const f = Math.min(N - 1, Math.floor(u * N)), t = u * N - f; return [zw * (f % 2 ? 1 - t : t), (f + 0.5 + (t - 0.5) * 0.6) * alto]; };
      h.g.drawImage(capa.cv, 0, 0, h.w, h.h);
      h.g.globalCompositeOperation = 'destination-out'; h.g.setTransform(S, 0, 0, S, 0, 0); h.g.lineCap = h.g.lineJoin = 'round'; h.g.lineWidth = alto * 1.34; h.g.beginPath(); h.g.moveTo(...punto(0));
      for (let j = 1, M = Math.ceil(k * N * 10); j <= M; j++) { const [x, y] = punto(Math.min(k, j / (N * 10))); h.g.lineTo(x + Math.sin(j * 2.1) * 0.8 * U, y + Math.cos(j * 1.7) * 0.7 * U); }
      if (k > 0) h.g.stroke();
      h.g.globalCompositeOperation = 'source-over';
      c.drawImage(h.cv, 0, 0, h.w, h.h, -zw / 2, -v.h / 2 + v.zy, zw, v.zh);
      const [mx, my] = punto(k), x = -zw / 2 + mx, y = -v.h / 2 + v.zy + my;
      c.save(); c.translate(x, y); c.rotate(Math.sin(o.s * 30) * 0.12); sombra(c, e.S, 'rgba(0,0,0,.45)', 1.2 * U, 0.3 * U, 0.8 * U); c.fillStyle = degradado(c, -5 * U, -5 * U, 5 * U, 5 * U, '#FFE89A', '#E7A91B', '#9C6503'); c.beginPath(); c.arc(0, 0, 5.4 * U, 0, TAU); c.fill(); sinSombra(c); c.strokeStyle = 'rgba(120,70,0,.6)'; c.lineWidth = 0.5 * U; c.beginPath(); c.arc(0, 0, 4.3 * U, 0, TAU); c.stroke(); c.fillStyle = 'rgba(110,64,0,.75)'; LT.nota(c, 0, 0, 2.7 * U); c.restore();
      c.globalAlpha = a0;
    }
  };
  estilos.raspa = {
    nombre: 'Rasca y descubre', suelto: true, fuentes: ['rechoncha'],
    paletas: [{ nombre: 'Verde', tarjeta: ['#12A150', '#056B33'], puntos: 'rgba(255,255,255,.12)', lema: '#FFE24A', zona: '#FFFBEA', tinta: '#0B3D20', plata: ['#D9DEE4', '#9FA8B2', '#E8ECF0', '#8D97A3'], base: '#0A4A28', aire: ['#12A150', '#FFE24A', '#056B33'] }, { nombre: 'Roja', tarjeta: ['#F0353B', '#A80D1C'], puntos: 'rgba(255,255,255,.14)', lema: '#FFE9A8', zona: '#FFF7EE', tinta: '#7A0A18', plata: ['#F0D48A', '#C79A3A', '#F7E3AE', '#B5862A'], base: '#5E0510', aire: ['#F0353B', '#FFB03A', '#8A0A1A'] }, { nombre: 'Morada', tarjeta: ['#8A3FFC', '#4A12A8'], puntos: 'rgba(255,255,255,.14)', lema: '#7CF5E6', zona: '#F6F0FF', tinta: '#34107A', plata: ['#D9DEE4', '#9FA8B2', '#E8ECF0', '#8D97A3'], base: '#22074F', aire: ['#8A3FFC', '#E0438A', '#2F6BFF'] }, { nombre: 'Azul', tarjeta: ['#2F9BFF', '#0B4FB0'], puntos: 'rgba(255,255,255,.16)', lema: '#FFF07A', zona: '#F1F8FF', tinta: '#0A2F6B', plata: ['#D9DEE4', '#9FA8B2', '#E8ECF0', '#8D97A3'], base: '#062B66', aire: ['#2F9BFF', '#6BE8FF', '#0B4FB0'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };
  LT.gira.raspa = 0.08;

  /* ================= Escribiendo… ================= */
  const hacerEscribe = (c, e, l, ya) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), q = mide(c, e, l.texto, f, 56, 40, 7.2, 1.18), w = 78 * U, bw = Math.min(64 * U, q.ancho + 9 * U), h = 14 * U + q.alto + 15.5 * U;
    const p = pieza(`escribe${ya ? 1 : 0}|` + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.38)', 3 * U, 0, 1.3 * U); g.fillStyle = P.fondo; caja(g, 0, 0, w, h, 5 * U); g.fill(); sinSombra(g);
      g.fillStyle = P.barra; caja(g, 0, 0, w, 13 * U, [5 * U, 5 * U, 0, 0]); g.fill();
      g.textBaseline = 'middle'; g.fillStyle = P.titular; g.font = tipo(4.2 * U, 'figtree', 700); g.fillText(LT.recorta(g, quien(e), 40 * U), 15 * U, 5 * U);
      g.fillStyle = P.estado; g.font = tipo(2.9 * U, 'figtree', 500); g.fillText(ya ? 'en línea' : 'escribiendo…', 15 * U, 9.4 * U);
      g.strokeStyle = P.titular; g.lineWidth = 0.7 * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(w - 6 * U, 4.6 * U); g.lineTo(w - 6 * U, 8.6 * U); g.moveTo(w - 8 * U, 6.6 * U); g.lineTo(w - 4 * U, 6.6 * U); g.stroke();
      if (!ya) return;
      g.fillStyle = degradado(g, 5 * U, 17 * U, 5 * U + bw, 17 * U + q.alto + 6 * U, ...P.globo); caja(g, 5 * U, 17 * U, bw, q.alto + 6 * U, [4 * U, 4 * U, 4 * U, 0.9 * U]); g.fill();
      g.fillStyle = P.tinta; renglones(g, q, f, 9.5 * U, 20 * U, 1.18);
      g.fillStyle = P.estado; g.font = tipo(2.6 * U, 'figtree', 500); g.fillText('3:0' + cual(l, 10) + ' a. m.', 6 * U, h - 4 * U);
    }, 5 * U);
    return { p, w, h, bw, alto: q.alto, tam: q.tam };
  };
  objetos.escribe = {
    mide: (c, e, l) => hacerEscribe(c, e, l, true),
    pinta(c, e, l, o) {
      const P = e.pal, tarda = Math.min(0.62, (o.dice || o.voz) * 0.32), ya = o.s >= tarda, v = hacerEscribe(c, e, l, ya), a0 = c.globalAlpha, z = mezcla(0.84, 1, sale(o.s / 0.18));
      c.scale(z, z); c.globalAlpha = a0 * lim(o.s / 0.07);
      const d = o.s - tarda, brinca = ya && d < 0.3 ? 1 + 0.035 * Math.sin(d / 0.3 * Math.PI) : 1;
      c.scale(brinca, brinca);
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      cara(c, e, l, 8 * U, 6.6 * U, 4.6 * U, P.globo[0], P.globo[1]);
      if (!ya) {
        c.fillStyle = P.globo[0]; caja(c, 5 * U, 17 * U, 17 * U, 9 * U, [4 * U, 4 * U, 4 * U, 0.9 * U]); c.fill();
        for (let k = 0; k < 3; k++) { const u = Math.max(0, Math.sin(o.s * 11 - k * 0.9)); c.globalAlpha = a0 * (0.45 + 0.55 * u); c.fillStyle = P.tinta; c.beginPath(); c.arc((9.4 + k * 4.1) * U, (21.5 - u * 1.4) * U, 1.25 * U, 0, TAU); c.fill(); }
      }
      // la reacción llega un momento después
      const r = o.s - Math.max(tarda + 0.35, (o.dice || o.voz) * 0.72);
      if (r > 0) { const k = Math.max(0.01, rebote(r / 0.28)); c.globalAlpha = a0; c.save(); c.translate(5 * U + v.bw - 1.5 * U, 23 * U + v.alto); c.scale(k, k); c.fillStyle = P.fondo; c.beginPath(); c.arc(0, 0, 4.1 * U, 0, TAU); c.fill(); c.fillStyle = P.barra; c.beginPath(); c.arc(0, 0, 3.5 * U, 0, TAU); c.fill(); c.fillStyle = '#FF2E54'; LT.corazon(c, 0, 0.1 * U, 1.75 * U); c.fill(); c.restore(); }
      c.globalAlpha = a0;
    }
  };
  estilos.escribe = {
    nombre: 'Escribiendo…', suelto: true, fuentes: ['figtree'],
    paletas: [{ nombre: 'Noche', fondo: '#12141C', barra: '#1E222E', titular: '#fff', estado: '#8C94AB', globo: ['#7A5CFF', '#4B2FE0'], tinta: '#fff', base: '#0A0B12', aire: ['#2A1F6B', '#4B2FE0', '#0F3A5C'] }, { nombre: 'Clara', fondo: '#FFFFFF', barra: '#F0F2F7', titular: '#14161D', estado: '#7C8498', globo: ['#E9ECF4', '#DDE2EE'], tinta: '#14161D', base: '#D7E3F7', aire: ['#B9D0FF', '#FFD3EC', '#C9F2E4'] }, { nombre: 'Rosada', fondo: '#FFF3F8', barra: '#FFDCEB', titular: '#5E0F36', estado: '#B06A8B', globo: ['#FF5C9E', '#E0247A'], tinta: '#fff', base: '#FFC2DB', aire: ['#FF8FBE', '#FFD9A8', '#D9A8FF'] }, { nombre: 'Naranja', fondo: '#1B1210', barra: '#2B1D18', titular: '#FFE9DC', estado: '#B08F80', globo: ['#FF8A3D', '#E2541A'], tinta: '#fff', base: '#140A07', aire: ['#7A2E0C', '#5A1230', '#3A2A08'] }],
    fondo: (g, P, W, H) => manchas(g, W, H, P.base, P.aire)
  };

  /* ================= Galleta de la suerte ================= */
  const mediaGalleta = (e, P, lado) => pieza(`galleta|${P.nombre}|${lado}`, e.S, 22 * U, 21 * U, (g, w, h) => {
    if (lado > 0) { g.translate(w, 0); g.scale(-1, 1); }
    sombra(g, e.S, 'rgba(0,0,0,.42)', 2 * U, 0, 1 * U);
    g.fillStyle = degradado(g, 0, 0, w * 0.5, h, '#FFD98E', '#E9A44A', '#B96E1E');
    g.beginPath(); g.moveTo(w * 0.96, h * 0.13); g.bezierCurveTo(w * 0.62, -h * 0.05, w * 0.1, h * 0.08, w * 0.05, h * 0.5); g.bezierCurveTo(w * 0.02, h * 0.82, w * 0.3, h * 0.98, w * 0.52, h * 0.9); g.bezierCurveTo(w * 0.72, h * 0.83, w * 0.72, h * 0.66, w * 0.84, h * 0.6);
    // el borde por donde se partió
    for (let k = 0; k < 6; k++) g.lineTo(w * (0.84 + (k % 2 ? 0.13 : 0.02) + k * 0.004), h * (0.56 - k * 0.075));
    g.closePath(); g.fill(); sinSombra(g);
    g.strokeStyle = 'rgba(120,62,10,.5)'; g.lineWidth = 0.5 * U; g.stroke();
    g.fillStyle = 'rgba(110,55,8,.32)'; g.beginPath(); g.moveTo(w * 0.52, h * 0.9); g.bezierCurveTo(w * 0.4, h * 0.7, w * 0.5, h * 0.5, w * 0.84, h * 0.46); g.lineTo(w * 0.84, h * 0.6); g.bezierCurveTo(w * 0.72, h * 0.66, w * 0.72, h * 0.83, w * 0.52, h * 0.9); g.fill();
    g.fillStyle = 'rgba(255,246,214,.6)'; g.beginPath(); g.ellipse(w * 0.36, h * 0.26, w * 0.19, h * 0.06, -0.38, 0, TAU); g.fill();
  }, 3 * U);
  const hacerGalleta = (c, e, l) => {
    const P = e.pal, f = e.letra('elite', 400, l.n), q = mide(c, e, l.texto, f, 58, 34, 7.2, 1.2), w = 92 * U, tw = Math.max(48 * U, q.ancho + 12 * U), th = q.alto + 8.6 * U, h = Math.max(22 * U, th + 2 * U);
    const p = pieza('papelito|' + clave(e, l), e.S, tw, th, g => {
      sombra(g, e.S, 'rgba(0,0,0,.34)', 1.6 * U, 0, 0.8 * U); g.fillStyle = P.papel; g.fillRect(0, 0, tw, th); sinSombra(g); g.fillStyle = degradado(g, 0, 0, tw, 0, 'rgba(120,80,30,.24)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(120,80,30,.24)'); g.fillRect(0, 0, tw, th);
      g.textAlign = 'center'; g.fillStyle = P.tinta; renglones(g, q, f, tw / 2, 1.9 * U, 1.2);
      const s = new Set(); for (let k = 0; s.size < 5; k++) s.add(1 + Math.floor(azar(l.n + 3, k, 1121) * 44)); g.fillStyle = P.suerte; g.font = tipo(2.7 * U, 'figtree', 700); g.fillText('Números de la suerte:  ' + [...s].sort((a, b) => a - b).join('  '), tw / 2, th - 3 * U);
    }, 2 * U);
    return { p, w, h, tw, th, tam: q.tam };
  };
  objetos.galleta = {
    mide: hacerGalleta,
    pinta(c, e, l, o) {
      const v = hacerGalleta(c, e, l), P = e.pal, a0 = c.globalAlpha, junta = lim(o.s / 0.16), abre = sale(lim((o.s - 0.22) / 0.42)), tiem = o.s < 0.24 ? Math.sin(o.s * 70) * 0.05 : 0, x = mezcla(8.4 * U, v.w / 2 - 6 * U, abre), z = mezcla(0.6, 1, rebote(junta));
      c.globalAlpha = a0 * lim(o.s / 0.07);
      if (abre > 0) { c.save(); c.beginPath(); c.rect(-x, -v.h, 2 * x, 2 * v.h); c.clip(); pon(c, v.p, 0, 0); c.restore(); }
      c.rotate(tiem); c.scale(z, z);
      const a = mediaGalleta(e, P, -1), b = mediaGalleta(e, P, 1);
      pon(c, a, -x, 1 * U, -0.32 * abre); pon(c, b, x, 1 * U, 0.32 * abre);
      if (o.s > 0.2 && o.s < 0.9) for (let k = 0; k < 14; k++) { const d = o.s - 0.2, g = azar(l.n, k, 1122) * TAU, m = d * (26 + azar(l.n, k, 1123) * 40) * U; c.globalAlpha = a0 * lim((0.7 - d) / 0.4); c.fillStyle = k % 2 ? '#E9A44A' : '#B96E1E'; c.beginPath(); c.arc(Math.cos(g) * m, Math.sin(g) * m * 0.7 + 60 * d * d * U, (0.5 + azar(l.n, k, 1124)) * U, 0, TAU); c.fill(); }
      c.globalAlpha = a0;
    }
  };
  estilos.galleta = {
    nombre: 'Galleta de la suerte', suelto: true, fuentes: [],
    paletas: [{ nombre: 'Clásica', papel: '#FFFDF4', tinta: '#B3202C', suerte: '#8C7A5C', campo: ['#A5121F', '#6E0813'] }, { nombre: 'Menta', papel: '#F6FFFB', tinta: '#0B6B53', suerte: '#7C9A8F', campo: ['#0E8A6B', '#055541'] }, { nombre: 'Azul', papel: '#F8FBFF', tinta: '#1B3FA8', suerte: '#8392B8', campo: ['#1B3FA8', '#0C2266'] }, { nombre: 'Dorada', papel: '#FFF8E1', tinta: '#5A3A00', suerte: '#A5884A', campo: ['#E8B12C', '#B57E0C'] }],
    fondo(g, P, W, H) { g.fillStyle = degradado(g, 0, 0, 0, H, ...P.campo); g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 0.5 * U; const a = 12 * U; for (let y = 0; y < H + a; y += a / 2) for (let x = Math.round(y / (a / 2)) % 2 ? a / 2 : 0; x < W + a; x += a) for (const r of [0.5, 0.34, 0.18]) { g.beginPath(); g.arc(x, y, a * r, Math.PI, TAU); g.stroke(); } }
  };

  /* ================= Última hora ================= */
  const hacerUltima = (c, e, l) => {
    const P = e.pal, f = e.letra('angosta', 600, l.n), texto = LT.may(l.texto, f), q = mide(c, e, texto, f, 80, 36, 9, 1.16, { parejo: false }), w = 92 * U, h = 9 * U + q.alto + 6 * U + 7 * U;
    const p = pieza('ultima|' + clave(e, l), e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 2.6 * U, 0, 1.2 * U);
      g.fillStyle = degradado(g, 0, 9 * U, 0, h - 7 * U, ...P.barra); g.fillRect(0, 9 * U, w, q.alto + 6 * U); sinSombra(g);
      g.fillStyle = P.rojo; g.beginPath(); g.moveTo(0, 0); g.lineTo(43 * U, 0); g.lineTo(39.6 * U, 9 * U); g.lineTo(0, 9 * U); g.fill();
      g.fillStyle = '#fff'; g.font = tipo(5.6 * U, 'angosta', 600); g.textBaseline = 'middle'; g.fillText('ÚLTIMA HORA', 9.4 * U, 4.9 * U);
      g.fillStyle = P.tinta; renglones(g, q, f, 5 * U, 12 * U, 1.16);
      g.fillStyle = P.cinta; g.fillRect(0, h - 7 * U, w, 7 * U);
    }, 4 * U);
    return { p, w, h, tam: q.tam };
  };
  objetos.ultima = {
    mide: hacerUltima,
    pinta(c, e, l, o) {
      const v = hacerUltima(c, e, l), P = e.pal, a0 = c.globalAlpha, k = sale(o.s / 0.3);
      c.save(); c.beginPath(); c.rect(-v.w / 2 - 6 * U, -v.h / 2 - 6 * U, (v.w + 12 * U) * k, v.h + 12 * U); c.clip();
      pon(c, v.p, 0, 0);
      c.translate(-v.w / 2, -v.h / 2);
      c.fillStyle = '#fff'; c.globalAlpha = a0 * (0.35 + 0.65 * Math.abs(Math.cos(e.t * 2.6))); c.beginPath(); c.arc(5.4 * U, 4.5 * U, 1.7 * U, 0, TAU); c.fill(); c.globalAlpha = a0;
      // la cinta que corre abajo
      c.beginPath(); c.rect(0, v.h - 7 * U, v.w, 7 * U); c.clip(); c.fillStyle = P.sobre; c.font = tipo(3.8 * U, 'figtree', 700); c.textBaseline = 'middle'; c.textAlign = 'left';
      const s = `${e.titulo || 'Suena ahora'}   ♪   ${quien(e)}   ♪   Sigue sonando en vivo   ♪   `, a = c.measureText(s).width, x0 = -((e.t * 16 * U) % a);
      for (let x = x0; x < v.w; x += a) c.fillText(s, x, v.h - 3.4 * U);
      c.restore();
      c.globalAlpha = a0;
    }
  };
  estilos.ultima = {
    nombre: 'Última hora', suelto: true, fuentes: ['angosta'],
    paletas: [{ nombre: 'Azul', rojo: '#D3121F', barra: ['#0E2C6E', '#081B48'], tinta: '#fff', cinta: '#FFD21F', sobre: '#0A1A3C', campo: ['#0B2A66', '#050F2B'] }, { nombre: 'Blanca', rojo: '#D3121F', barra: ['#FFFFFF', '#E6EAF1'], tinta: '#0D1220', cinta: '#0D1220', sobre: '#fff', campo: ['#6A1018', '#2A0509'] }, { nombre: 'Rosa', rojo: '#7B2FF7', barra: ['#FF4F9A', '#D61F72'], tinta: '#fff', cinta: '#FFE3F0', sobre: '#5A0B34', campo: ['#5A0F8A', '#240338'] }, { nombre: 'Verde', rojo: '#111', barra: ['#0FA968', '#067044'], tinta: '#fff', cinta: '#D8FFE9', sobre: '#04331E', campo: ['#0B5A3B', '#032417'] }],
    fondo(g, P, W, H) {
      g.fillStyle = degradado(g, 0, 0, W, H, ...P.campo); g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 0.5 * U; const R = Math.min(W, H) * 0.42; for (let k = 1; k <= 6; k++) { g.beginPath(); g.ellipse(W / 2, H / 2, R, R * k / 6, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(W / 2, H / 2, R * k / 6, R, 0, 0, TAU); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 7; k++) { const x = azar(k, 1131) * W, a = (6 + azar(k, 1132) * 16) * U; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + a, 0); g.lineTo(x + a - H * 0.3, H); g.lineTo(x - H * 0.3, H); g.fill(); }
    }
  };

  /* ---------- Grupo y colores ---------- */
  LT.gruposEstilo.unshift(['Que atrapan', ['salta', 'palabra', 'adivina', 'sopa', 'raspa', 'escribe', 'galleta', 'ultima']]);
  LT.ordenEstilos = LT.gruposEstilo.flatMap(x => x[1]);
  Object.assign(LT.dosColores, {
    salta: P => [P.fichas[0], P.fichas[1] || P.tinta], palabra: P => [P.colores[0], P.colores[1]], adivina: P => [P.panel[0], P.bien], sopa: P => [P.papel, P.banda],
    raspa: P => [P.tarjeta[0], P.plata[1]], escribe: P => [P.fondo, P.globo[0]], galleta: P => [P.campo[0], P.papel], ultima: P => [P.rojo, P.barra[0]]
  });
})();
