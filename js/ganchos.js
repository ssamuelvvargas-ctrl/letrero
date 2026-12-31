'use strict';
/* Letrero: los ganchos. Lo que hace que alguien se quede viendo el video: una frase desde el primer cuadro, el aviso y el golpe
   del coro, la barra de avance, la frase del final y la vuelta al comienzo sin corte.
   Van encima de todo y solo en el pedazo que se graba. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, rebote, suave, azar, caja, estrella, pieza, pon, tipo, sombra, sinSombra, degradado } = LT, TAU = Math.PI * 2;
  const AMARILLO = '#FFE600', FUCSIA = '#FF2E63', FIESTA = ['#FF3B5C', '#FFC93C', '#21D19F', '#3D8BFF', '#B45CFF', '#FF8A3D', '#FFFFFF'];

  LT.sinGanchos = { gEntrada: '', gTiempo: 3, gForma: 'cajas', gCuenta: false, gGolpe: false, gBarra: '', gCierre: '', gRepite: false, gConteo: 0, gConteoFin: '', gConteoEn: -1 };
  const CAMPOS = Object.keys(LT.sinGanchos);
  LT.hayGanchos = p => !!((p.gEntrada || '').trim() || (p.gCierre || '').trim() || p.gCuenta || p.gGolpe || p.gBarra || p.gRepite || p.gConteo);

  /* ================= Qué pasa en cada momento ================= */
  const cercano = (l, t) => { let k = 0; for (let j = 1; j < l.length; j++) if (Math.abs(l[j] - t) < Math.abs(l[k] - t)) k = j; return k; };
  /* `tramo` es [desde, hasta]: el pedazo de la canción que se graba. `r` es el ritmo, si se conoce. */
  LT.planGanchos = (p, listo, tramo, r) => {
    const ini = tramo ? tramo[0] : 0, fin = tramo ? tramo[1] : 0, dura = fin - ini;
    if (!(dura > 2) || !LT.hayGanchos(p)) return null;
    const clave = [...CAMPOS.map(k => p[k]), p.firma, ini, fin, r ? r.bpm + '|' + r.golpes.length : ''].join('|');
    if (listo.gan && listo.gan.clave === clave) return listo.gan;
    const g = listo.gan = { clave, ini, fin, dura, entrada: null, cierre: null, cuentas: [], golpes: [], partes: [], vuelta: p.gRepite && dura > 5 ? 0.45 : 0, sitios: new Map() };
    const e = (p.gEntrada || '').trim(), c = (p.gCierre || '').trim();
    if (e) g.entrada = { texto: e, t0: ini, t1: ini + Math.min(p.gTiempo || 3, dura * 0.4) };
    if (c && dura >= 6) g.cierre = { texto: c, t0: fin - g.vuelta - Math.min(2.6, dura * 0.22), t1: fin };
    const coros = listo.hallados.filter(x => x.t0 > ini - 0.3 && x.t0 < fin - 1), libre = (g.entrada ? g.entrada.t1 : ini) + 0.1;
    if (p.gConteo) g.conteo = conteo(p, coros, ini, fin, r);
    if (g.conteo) { const q = g.conteo, dice = (p.gConteoFin || '').trim(); if (dice) g.anio = { texto: dice, t0: q.cero, t1: Math.min(fin + 0.1, q.cero + 4.2) }; }
    for (const x of coros) {
      if (p.gGolpe) g.golpes.push(Math.max(ini, x.t0));
      if (!p.gCuenta || (g.conteo && Math.abs(g.conteo.cero - x.t0) < 1)) continue;
      // 3, 2, 1: con el compás si se sabe, y si no, parejo
      let paso = 0.75, llega = x.t0;
      if (r && r.golpes.length > 8) {
        const k = cercano(r.golpes, x.t0), per = k ? r.golpes[k] - r.golpes[k - 1] : 60 / r.bpm;
        paso = per; while (paso < 0.46) paso *= 2;
        if (Math.abs(r.golpes[k] - x.t0) < per * 0.52) llega = r.golpes[k];
      }
      const ts = [3, 2, 1].map(n => ({ n, t: llega - n * paso })).filter(q => q.t >= libre);
      if (ts.length && !(g.cierre && x.t0 > g.cierre.t0 - 0.1)) g.cuentas.push({ ts, paso, fin: Math.max(llega, x.t0) });
    }
    // la barra por partes: el coro va entero y lo demás, en pedazos de unos siete segundos
    const cortes = [ini], mete = t => { if (t - cortes[cortes.length - 1] > 1.4 && fin - t > 1.4) cortes.push(t); };
    listo.hallados.forEach(x => { mete(x.t0); mete(x.t1); });
    cortes.push(fin);
    const dentro = t => listo.hallados.some(x => t >= x.t0 - 0.05 && t < x.t1);
    for (let k = 0; k < cortes.length - 1; k++) {
      const a = cortes[k], b = cortes[k + 1], coro = dentro((a + b) / 2), n = coro ? 1 : Math.max(1, Math.round((b - a) / (cortes.length > 2 ? 8 : dura / 5)));
      for (let j = 0; j < n; j++) g.partes.push({ a: a + (b - a) * j / n, b: a + (b - a) * (j + 1) / n, coro });
    }
    return g;
  };
  /* La cuenta regresiva grande: 10, 9, 8… al paso de la canción, y el cero cae en el coro o donde la persona diga. */
  LT.pasoConteo = r => { if (!r || !r.bpm) return 1; const per = 60 / r.bpm; let b = per; for (const m of [1, 2, 4]) if (Math.abs(Math.log(per * m)) < Math.abs(Math.log(b))) b = per * m; return b; };
  const conteo = (p, coros, ini, fin, r) => {
    const paso = LT.pasoConteo(r), alcanza = x => x - ini > paso * 1.5 && x < fin - 0.5;
    let cero = p.gConteoEn >= 0 ? p.gConteoEn : (coros.find(x => x.t0 - ini > paso * p.gConteo - 0.2) || coros.filter(x => alcanza(x.t0)).pop() || { t0: ini + Math.min(paso * p.gConteo + 0.2, (fin - ini) * 0.7) }).t0;
    if (r && r.golpes.length > 8) { const g = r.golpes[cercano(r.golpes, cero)]; if (Math.abs(g - cero) < Math.min(0.3, 30 / r.bpm)) cero = g; }
    const ts = Array.from({ length: p.gConteo }, (_, k) => ({ n: p.gConteo - k, t: cero - (p.gConteo - k) * paso })).filter(q => q.t >= ini - 0.02);
    return ts.length && cero < fin ? { ts, paso, cero } : null;
  };
  /* Cuánto se acerca la imagen cuando llega el coro. */
  LT.empujonGancho = (g, t) => g.golpes.reduce((v, x) => (t >= x && t - x < 1.6 ? v + 0.11 * Math.exp(-(t - x) * 4.6) : v), 1);

  /* ================= Las cuatro formas de la frase ================= */
  const palabras = s => s.split(/\s+/).filter(Boolean);
  /* Los renglones de un texto y dónde queda cada palabra, medido desde el centro. */
  const acomoda = (c, e, texto, f, ancho, alto, max, alt, aire) => {
    const q = LT.plano(c, { k: 1 }, texto, f, ancho / U, alto / U, max / U, alt, aire), k = LT.palabraClave(palabras(texto)), filas = [];
    q.pal.forEach((w, j) => { let u = filas[filas.length - 1]; if (!u || Math.abs(u.cy - w.cy) > 1) filas.push(u = { cy: w.cy, a: w.cx - w.w / 2, b: 0 }); u.b = w.cx + w.w / 2; w.fila = filas.length - 1; w.clave = j === k; });
    return { ...q, filas };
  };
  /* `hace` mide una vez y devuelve `p`, que da el dibujo ya hecho cada vez que se necesita. */
  const F = {
    cajas: {
      nombre: 'Cajitas', fuentes: ['urbana'],
      hace(c, e, texto, W, H) {
        const f = { fam: 'urbana', peso: 900 }, q = acomoda(c, e, texto, f, W - 8 * U, H - 3 * U, 9 * U, 1.4, 0.04), T = q.tam, paso = T * q.alt, px = T * 0.42, w = q.ancho + 2 * px, h = q.alto + T * 0.12;
        const p = () => pieza(`gCajas|${texto}|${T.toFixed(1)}`, e.S, w, h, g => {
          g.translate(w / 2, h / 2);
          const bloque = m => q.filas.forEach(r => { caja(g, r.a - px - m, r.cy - paso * 0.53 - m, r.b - r.a + 2 * (px + m), paso * 1.06 + 2 * m, T * 0.3); g.fill(); });
          sombra(g, e.S, 'rgba(0,0,0,.45)', 2.4 * U, 0, 1 * U); g.fillStyle = '#fff'; bloque(0); sinSombra(g); bloque(0);
          g.font = tipo(T, f.fam, f.peso); g.textAlign = 'center'; g.textBaseline = 'middle';
          q.pal.forEach(x => { if (x.clave) { g.fillStyle = AMARILLO; caja(g, x.cx - x.w / 2 - T * 0.16, x.cy - T * 0.56, x.w + T * 0.32, T * 1.12, T * 0.2); g.fill(); } g.fillStyle = '#0C0C10'; g.fillText(x.x, x.cx, x.cy + T * 0.02); });
        }, 4 * U);
        return { p, w, h };
      }
    },
    calco: {
      nombre: 'Sticker', fuentes: ['titan'], giro: -0.05,
      hace(c, e, texto, W, H) {
        const f = { fam: 'titan', peso: 400 }, q = acomoda(c, e, texto, f, W - 10 * U, H - 5 * U, 10.5 * U, 1.12, 0.06), T = q.tam, w = q.ancho + T * 0.7, h = q.alto + T * 0.62;
        const p = () => pieza(`gCalco|${texto}|${T.toFixed(1)}`, e.S, w, h, g => {
          g.translate(w / 2, h / 2); g.font = tipo(T, f.fam, f.peso); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
          const cada = que => q.pal.forEach(x => que(x));
          sombra(g, e.S, 'rgba(0,0,0,.5)', 1.8 * U, 0.5 * U, 1.2 * U); g.strokeStyle = '#fff'; g.lineWidth = T * 0.56; cada(x => g.strokeText(x.x, x.cx, x.cy)); sinSombra(g); cada(x => g.strokeText(x.x, x.cx, x.cy));
          g.strokeStyle = '#22093F'; g.lineWidth = T * 0.24; cada(x => g.strokeText(x.x, x.cx, x.cy)); cada(x => g.strokeText(x.x, x.cx, x.cy + T * 0.07));
          cada(x => { g.fillStyle = x.clave ? degradado(g, 0, x.cy - T * 0.45, 0, x.cy + T * 0.4, '#FFF26B', '#FFB300') : degradado(g, 0, x.cy - T * 0.45, 0, x.cy + T * 0.4, '#FF7AB8', '#FF1F6B'); g.fillText(x.x, x.cx, x.cy); });
        }, 5 * U);
        return { p, w, h };
      }
    },
    papel: {
      nombre: 'Papel', fuentes: ['marcador'], giro: -0.028,
      hace(c, e, texto, W, H) {
        const f = { fam: 'marcador', peso: 400 }, q = acomoda(c, e, texto, f, W - 15 * U, H - 10 * U, 9 * U, 1.18, 0.04), T = q.tam, w = q.ancho + 13 * U, h = q.alto + 9 * U;
        const p = () => pieza(`gPapel|${texto}|${T.toFixed(1)}`, e.S, w, h, g => {
          const borde = (m, s) => { g.beginPath(); const nx = 26, ny = 7, r = (k, j) => (azar(k, j, 1301 + s) - 0.5) * 1.5 * U; for (let k = 0; k <= nx; k++) g[k ? 'lineTo' : 'moveTo'](m + (w - 2 * m) * k / nx, m + r(k, 1)); for (let k = 1; k <= ny; k++) g.lineTo(w - m + r(k, 2), m + (h - 2 * m) * k / ny); for (let k = nx - 1; k >= 0; k--) g.lineTo(m + (w - 2 * m) * k / nx, h - m + r(k, 3)); for (let k = ny - 1; k > 0; k--) g.lineTo(m + r(k, 4), m + (h - 2 * m) * k / ny); g.closePath(); };
          sombra(g, e.S, 'rgba(0,0,0,.46)', 2.4 * U, 0.4 * U, 1.2 * U); g.fillStyle = '#E6DDC8'; borde(0.4 * U, 0); g.fill(); sinSombra(g);
          g.fillStyle = '#FFFCF3'; borde(1.3 * U, 7); g.fill();
          g.save(); g.clip(); g.strokeStyle = 'rgba(70,120,190,.17)'; g.lineWidth = 0.3 * U; for (let y = 5 * U; y < h; y += 5.4 * U) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.restore();
          g.translate(w / 2, h / 2 + 0.4 * U); g.font = tipo(T, f.fam, f.peso); g.textAlign = 'center'; g.textBaseline = 'middle';
          q.pal.forEach(x => { g.fillStyle = x.clave ? '#E0102F' : '#17130D'; g.fillText(x.x, x.cx, x.cy); if (x.clave) { g.strokeStyle = '#E0102F'; g.lineWidth = T * 0.075; g.lineCap = 'round'; g.beginPath(); g.moveTo(x.cx - x.w * 0.5, x.cy + T * 0.54); g.quadraticCurveTo(x.cx, x.cy + T * 0.46, x.cx + x.w * 0.52, x.cy + T * 0.56); g.stroke(); } });
          g.save(); g.translate(0, -h / 2 - 0.2 * U); g.rotate(0.05); g.fillStyle = 'rgba(255,226,120,.82)'; g.fillRect(-8 * U, -2 * U, 16 * U, 4.2 * U); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-8 * U, -2 * U, 16 * U, 1 * U); g.restore();
        }, 4 * U);
        return { p, w, h };
      }
    },
    portada: {
      nombre: 'Portada', fuentes: ['anton'], todo: true,
      /* Cada renglón se estira hasta llenar el ancho, como un afiche. */
      hace(c, e, texto, W, H) {
        const T = texto.toLocaleUpperCase('es'), ps = palabras(T), clave = LT.palabraClave(ps), n = ps.length <= 2 ? ps.length : T.length < 18 ? 2 : T.length < 34 ? 3 : 4, mide = s => { c.font = tipo(100, 'anton'); return c.measureText(s).width / 100; };
        // el reparto que deja los renglones más parejos
        let mejor = null;
        const prueba = (desde, quedan, va) => { if (quedan === 1) { const l = [...va, ps.slice(desde).join(' ')], a = l.map(x => x.length), v = Math.max(...a) - Math.min(...a); if (!mejor || v < mejor.v) mejor = { v, l }; return; } for (let k = desde + 1; k <= ps.length - quedan + 1; k++) prueba(k, quedan - 1, [...va, ps.slice(desde, k).join(' ')]); };
        if (ps.length > 14) mejor = { l: LT.partir((c.font = tipo(10 * U, 'anton'), c), T, W) }; else prueba(0, Math.min(n, ps.length), []);
        const filas = mejor.l.map(x => ({ x, t: Math.min(W / mide(x), 46 * U) })), aire = 1.7 * U, alto = l => l.reduce((s, r) => s + r.t * 0.86 + aire, -aire), k = Math.min(1, H / alto(filas));
        let van = 0;
        filas.forEach(r => { r.t *= k; r.clave = clave >= van && clave < (van += palabras(r.x).length); });
        const w = W, h = alto(filas), p = () => pieza(`gPortada|${texto}|${Math.round(W)}|${Math.round(h)}`, e.S, w, h, g => {
          g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let y = 0;
          for (const r of filas) { y += r.t * 0.86; g.font = tipo(r.t, 'anton'); g.fillStyle = r.clave ? AMARILLO : '#fff'; g.fillText(r.x, w / 2, y); y += aire; }
        }, Math.max(3 * U, filas[0].t * 0.28));      // que quepan las tildes de arriba
        return { p, w, h };
      }
    }
  };
  LT.formasGancho = F;
  const forma = p => F[p.gForma] || F.cajas;
  LT.fuentesGancho = p => ((p.gEntrada || '').trim() || (p.gCierre || '').trim() ? forma(p).fuentes : []);

  /* ================= Dónde va ================= */
  /* Arriba, bajo el título. Con el video de YouTube en medio, en la franja libre más amplia: nunca encima de él.
     Los estilos con escena propia empiezan a escribir arriba: ahí la frase de entrada va abajo. */
  const sitio = (e, cual) => {
    const { W, H, p } = e, u = e.hueco, red = u ? null : LT.tapaRed(p, W, H), arr = (p.verTitulo && (p.titulo || p.artista) && !(u && u.chico) ? 8.4 : 3.4) * U + (red ? red.arriba - 2.4 * U : 0), aba = (p.firma ? 10 : 3) * U;
    if (!u) { const alta = H > W * 1.2, h = (alta ? 38 : 27) * U; if (e.propia && cual === 'entrada') return { x: W / 2, y: H * (red ? 0.64 : 0.72), w: Math.min(W - 8 * U, 104 * U), h }; return { x: W / 2, y: arr + (alta ? H * 0.032 : 0.6 * U) + h / 2, w: Math.min(W - 8 * U, 104 * U), h }; }
    const f = [[arr, u.y - 1.5 * U], [u.y + u.h + 1.5 * U, H - aba]].map(([a, b]) => ({ a, b, al: b - a })).sort((x, y) => y.al - x.al)[0];
    if (f.al >= 13 * U) { const h = Math.min(f.al, 30 * U); return { x: W / 2, y: f.a < u.y ? f.a + h / 2 : f.a + h / 2, w: Math.min(W - 6 * U, 100 * U), h }; }
    const l = [[1.6 * U, u.x - 1.5 * U], [u.x + u.w + 1.5 * U, W - 1.6 * U]].map(([a, b]) => ({ a, b, an: b - a })).sort((x, y) => y.an - x.an)[0];
    return l.an >= 32 * U ? { x: (l.a + l.b) / 2, y: arr + 17 * U, w: l.an, h: 34 * U } : null;
  };
  /* La frase ya medida y puesta. `cual` es 'entrada' o 'cierre'. */
  const puesta = (c, e, g, cual) => {
    const k = `${cual}|${e.propia ? 'p' : ''}${e.W}x${e.H}|${e.S.toFixed(3)}|${e.hueco ? [e.hueco.x, e.hueco.y, e.hueco.w, e.hueco.h].map(Math.round) : ''}|${LT.fuentesVan || 0}`;
    if (g.sitios.has(k)) return g.sitios.get(k);
    const q = g[cual], f = cual === 'anio' && forma(e.p).todo ? F.cajas : forma(e.p), todo = f.todo && !e.hueco, s = todo ? { x: e.W / 2, y: e.H * 0.47, w: Math.min(e.W - 12 * U, 118 * U), h: e.H * (e.H > e.W ? 0.5 : 0.62) } : sitio(e, cual), firma = cual === 'cierre' && e.p.firma ? 10.6 * U : 0;
    let r = null;
    if (s) {
      let v = f.hace(c, e, q.texto, s.w, Math.max(9 * U, s.h - firma)), esc = 1;
      // lo que dice el cero va en grande: es el momento del video
      if (cual === 'anio') { esc = lim(Math.min((s.w - 4 * U) / v.w, s.h * 0.95 / v.h), 1, 2.1); if (esc > 1.02) v = f.hace(c, { ...e, S: e.S * esc }, q.texto, s.w, Math.max(9 * U, s.h - firma)); }
      r = { ...v, w: v.w * esc, h: v.h * esc, esc, x: s.x, y: s.y - firma / 2, giro: f.giro || 0, todo, firma, alto: v.h * esc + firma };
    }
    g.sitios.set(k, r);
    if (g.sitios.size > 12) g.sitios.delete(g.sitios.keys().next().value);
    return r;
  };
  const lugarCuenta = e => { const s = sitio(e); return s && s.w >= 50 * U ? { x: s.x, y: s.y - s.h / 2 + 7.5 * U } : null; };
  /* Las partes de la pantalla que hay que dejar libres, y mientras cuánto. */
  LT.zonasGancho = (c, e, g) => ['entrada', 'anio', 'cierre'].filter(x => g[x]).map(cual => { const v = puesta(c, e, g, cual); return v && !v.todo ? { x: v.x, y: v.y + v.firma / 2, w: v.w + 4 * U, h: v.alto + 5 * U, t0: g[cual].t0, t1: g[cual].t1 } : null; }).concat(g.cuentas.map(q => { const v = lugarCuenta(e); return v && { x: v.x, y: v.y, w: 56 * U, h: 16 * U, t0: q.ts[0].t, t1: q.fin }; })).filter(Boolean);

  /* ================= Dibujar ================= */
  const pildora = (e, firma) => {
    const g0 = LT.lienzoRegla || (LT.lienzoRegla = LT.lienzo(1, 1).getContext('2d'));
    g0.font = tipo(4.5 * U, 'figtree', 700);
    const a = Math.min(g0.measureText(firma).width, 62 * U), w = a + 15 * U, h = 9 * U;
    return pieza('gFirma|' + firma, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 1.8 * U, 0, 0.8 * U); g.fillStyle = FUCSIA; caja(g, 0, 0, w, h, h / 2); g.fill(); sinSombra(g);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(h / 2, h / 2, 3.2 * U, 0, TAU); g.fill(); g.fillStyle = FUCSIA; g.fillRect(h / 2 - 1.8 * U, h / 2 - 0.42 * U, 3.6 * U, 0.84 * U); g.fillRect(h / 2 - 0.42 * U, h / 2 - 1.8 * U, 0.84 * U, 3.6 * U);
      g.fillStyle = '#fff'; g.font = tipo(4.5 * U, 'figtree', 700); g.textBaseline = 'middle'; g.fillText(LT.recorta(g, firma, 62 * U), h + 0.8 * U, h * 0.53);
    }, 3 * U);
  };
  const pintaFrase = (c, e, g, cual, t, fijo) => {
    const q = g[cual];
    if (!q || t < q.t0 - 1e-3 || t >= q.t1) return;
    const v = puesta(c, e, g, cual);
    if (!v) return;
    const s = fijo ? 0.8 : t - q.t0, falta = fijo ? 9 : q.t1 - t, late = e.golpe || 0, { W, H, p } = e;
    let z, dy = 0, a = 1, giro = v.giro;
    if (cual === 'entrada') {
      // desde el primer cuadro ya se lee: el movimiento es solo un empujón
      z = mezcla(v.todo ? 1.05 : lim((W - 3 * U) / v.w, 1, 1.13), 1, sale(s / 0.24));
      const m = lim((s - 1.05) / 0.5); if (m > 0 && m < 1) giro += Math.sin(m * Math.PI * 5) * 0.035 * (1 - m);
      if (falta < 0.3) { const k = 1 - falta / 0.3; if (v.todo) dy = 0; else { dy = -k * k * 16 * U; a = 1 - k * k; z *= 1 - 0.12 * k; } }
    } else { z = Math.max(0.01, mezcla(0.4, 1, rebote(s / 0.36))); a = lim(s / 0.08); if (cual === 'anio' && falta < 0.35) { const k = 1 - falta / 0.35; dy = -k * k * 16 * U; a = 1 - k * k; } }
    z *= (1 + 0.028 * late) * (v.esc || 1);
    // dónde quedó, para poder tocarla
    if (e.rastro) LT.fraseEn = { cual, x: v.x, y: v.y, w: v.w, h: v.h };
    c.save();
    if (v.todo) {
      // la portada cubre todo y al irse sube como una persiana
      const k = cual === 'entrada' ? suave(1 - falta / 0.42) : 0, entra = cual === 'entrada' ? 1 : sale(s / 0.25);
      c.translate(0, -H * 1.02 * k);
      c.globalAlpha = entra; c.fillStyle = degradado(c, 0, 0, 0, H, 'rgba(10,6,20,.8)', 'rgba(10,6,20,.62)', 'rgba(10,6,20,.86)'); c.fillRect(0, 0, W, H);
      c.fillStyle = FUCSIA; c.fillRect(0, H - 1.4 * U, W, 1.4 * U);
      c.globalAlpha = a; pon(c, v.p(), v.x, v.y, 0, z);
      const linea = [p.titulo, p.artista].filter(Boolean).join('  ·  ');
      if (cual === 'entrada' && linea) { c.fillStyle = 'rgba(255,255,255,.88)'; c.font = tipo(4.2 * U, 'figtree', 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♪  ' + LT.recorta(c, linea, W - 22 * U), W / 2, v.y + v.h / 2 + 8.5 * U); }
    } else pon(c, v.p(), v.x, v.y + dy, giro, z, a);
    if (v.firma) { const d = s - 0.4, b = Math.max(0.01, rebote(lim(d / 0.34))) * (1 + 0.045 * (e.compas ? late : Math.max(0, Math.sin(t * 6)) ** 3)); if (d > 0) { c.globalAlpha = 1; pon(c, pildora(e, p.firma), v.x, v.y + v.h / 2 + 7 * U, 0, b); } }
    c.restore();
  };

  /* «Viene el coro»: 3, 2, 1. */
  const pintaCuenta = (c, e, g, t) => {
    const q = g.cuentas.find(x => t >= x.ts[0].t && t < x.fin);
    if (!q) return;
    const u = q.ts.filter(x => x.t <= t).pop(), s = t - u.t, k = lim(s / q.paso), h = 13 * U;
    const p = pieza('gCuenta', e.S, 53 * U, h, (z, w) => { sombra(z, e.S, 'rgba(0,0,0,.45)', 2 * U, 0, 0.9 * U); z.fillStyle = 'rgba(12,10,18,.93)'; caja(z, 0, 0, w, h, h / 2); z.fill(); sinSombra(z); z.fillStyle = '#fff'; z.font = tipo(5.3 * U, 'figtree', 700); z.textBaseline = 'middle'; z.fillText('Viene el coro', h + 1.6 * U, h * 0.53); }, 3 * U);
    const w = p.w, v = lugarCuenta(e);
    if (!v) return;
    const primero = u === q.ts[0], z = (primero ? Math.max(0.01, rebote(lim(s / 0.26))) : 1) * (1 + 0.075 * Math.exp(-s * 8)), x0 = -w / 2 + h / 2;
    c.save(); c.translate(v.x, v.y); c.scale(z, z); pon(c, p, 0, 0);
    c.fillStyle = AMARILLO; c.beginPath(); c.arc(x0, 0, 4.7 * U, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 0.9 * U; c.beginPath(); c.arc(x0, 0, 5.6 * U, 0, TAU); c.stroke();
    c.strokeStyle = AMARILLO; c.lineCap = 'round'; c.beginPath(); c.arc(x0, 0, 5.6 * U, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke();
    const n = mezcla(1.5, 1, sale(s / 0.2)); c.translate(x0, 0); c.scale(n, n); c.fillStyle = '#0C0C10'; c.font = tipo(7 * U, 'titan'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u.n, 0, 0.35 * U);
    c.restore();
  };

  /* Los números van detrás de las tarjetas, enormes: entran de golpe y se quedan suaves, para que la letra se siga leyendo. */
  LT.pintaConteo = (c, e, g, t, fijo) => {
    const q = g.conteo;
    if (!q || t < q.ts[0].t - 0.02) return;
    // con el video de YouTube en medio, el número va en la franja libre más amplia
    const { W, H } = e, v = e.hueco ? sitio(e, 'anio') : null, R = v ? Math.min(v.h * 0.4, v.w * 0.3) : Math.min(W, H) * 0.4, cx = v ? v.x : W / 2, cy = v ? v.y : H * 0.49;
    if (e.hueco && !v) return;
    if (t >= q.cero) {
      // el cero: fuegos por todo el cielo
      const s = t - q.cero;
      if (s < 5 && !fijo) LT.efectos.fuegos.dibuja(c, { ...e, t, alfa: lim(s / 0.1) * lim((5 - s) / 0.9) }, 1.5, null);
      return;
    }
    const u = q.ts.filter(x => x.t <= t + 0.001).pop() || q.ts[0], s = fijo ? 0.4 : Math.max(0, t - u.t), k = lim(s / q.paso), fuerte = u.n <= 3 ? 1.16 : 1, z = fuerte * mezcla(1.55, 1, sale(s / 0.24)), alfa = lim(s / 0.05) * mezcla(1, 0.5, suave((s - 0.12) / 0.4)) * (1 - suave((k - 0.86) / 0.14) * 0.6);
    c.save();
    c.translate(cx, cy);
    // el aro se va vaciando con cada número
    c.globalAlpha = 0.28; c.strokeStyle = '#fff'; c.lineWidth = 0.037 * R; c.beginPath(); c.arc(0, 0, R * 1.14, 0, TAU); c.stroke();
    c.globalAlpha = 0.9; c.strokeStyle = u.n <= 3 ? FUCSIA : AMARILLO; c.lineWidth = 0.065 * R; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R * 1.14, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); c.stroke();
    if (s < 0.5) { c.globalAlpha = 0.6 * (1 - s / 0.5); c.strokeStyle = '#fff'; c.lineWidth = 0.075 * R * (1 - s / 0.5); c.beginPath(); c.arc(0, 0, R * (1.14 + 0.5 * sale(s / 0.5)), 0, TAU); c.stroke(); }
    const txt = String(u.n), p = pieza('gConteo|' + txt + '|' + Math.round(R), e.S, R * (txt.length > 1 ? 2.5 : 1.7), R * 1.9, (z0, w, h) => {
      z0.font = tipo(R * 1.62, 'titan'); z0.textAlign = 'center'; z0.textBaseline = 'middle'; z0.lineJoin = 'round';
      z0.strokeStyle = 'rgba(0,0,0,.55)'; z0.lineWidth = 0.125 * R; z0.strokeText(txt, w / 2, h * 0.53);
      z0.fillStyle = degradado(z0, 0, h * 0.1, 0, h * 0.9, '#FFFFFF', u.n <= 3 ? '#FF9DB4' : '#FFE66B'); z0.fillText(txt, w / 2, h * 0.53);
    }, 4 * U);
    c.globalAlpha = 1;
    pon(c, p, u.n <= 3 && !fijo ? Math.sin(s * 60) * 1.1 * U * Math.exp(-s * 6) : 0, 0, 0, z, alfa);
    c.restore();
  };

  /* Llega el coro: un aro que se abre, una luz corta y papelitos desde las dos esquinas de abajo. */
  const pintaGolpe = (c, e, t0, t) => {
    const s = t - t0, { W, H } = e;
    if (s < 0 || s > 2.6) return;
    c.save();
    if (s < 0.2) { c.globalAlpha = 0.34 * (1 - s / 0.2); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); }
    if (s < 0.75) { const u = s / 0.75, r = sale(u) * Math.hypot(W, H) * 0.56; for (const [f, col, w] of [[1, '#fff', 3.4], [0.86, AMARILLO, 2], [0.73, FUCSIA, 1.4]]) { c.globalAlpha = (1 - u) * 0.85; c.strokeStyle = col; c.lineWidth = w * U * (1 - u * 0.7); c.beginPath(); c.arc(W / 2, H * 0.48, r * f, 0, TAU); c.stroke(); } }
    const N = Math.round(120 * Math.sqrt(W * H / (1080 * 1920))), sube = Math.sqrt(H / (178 * U)), G = 168 * U;
    for (let k = 0; k < N; k++) {
      const d = k % 2 ? 1 : -1, r = azar(k, 1311), a = 0.08 + azar(k, 1312) * 0.8, v = (92 + azar(k, 1313) * 132) * U * sube, x = (d > 0 ? 0 : W) + d * Math.sin(a) * v * s * (1 - 0.14 * s) * (W / (100 * U)) ** 0.55, y = H + 2 * U - Math.cos(a) * v * s + G / 2 * s * s * 0.92, g = s * (5 + r * 9) + k;
      if (y > H + 6 * U || y < -10 * U) continue;
      c.globalAlpha = lim((2.6 - s) / 0.7); c.fillStyle = FIESTA[k % 7];
      c.save(); c.translate(x + Math.sin(s * 4 + k) * 1.6 * U, y); c.rotate(g * 0.6); const an = (1.5 + r * 1.3) * U;
      if (k % 11 === 0) { estrella(c, 0, 0, an * 1.3, 5, 0.45, 0); c.fill(); } else c.fillRect(-an / 2, -an * 0.8, an, an * 1.6 * Math.max(0.12, Math.abs(Math.cos(g))));
      c.restore();
    }
    c.restore();
  };

  /* Cuánto lleva el video. */
  const pintaBarra = (c, e, g, t) => {
    const { W, H, p } = e, v = e.hueco, u = lim((t - g.ini) / g.dura), que = p.gBarra === 'borde' && v ? 'linea' : p.gBarra, tapa = y => v && v.y < y + 2.4 * U && v.y + v.h > y && v.w > W * 0.5;
    c.save();
    if (que === 'borde') {
      // cinco tramos rectos que salen del centro de arriba y dan la vuelta
      const g0 = 1.8 * U, m = g0 / 2, a = W, b = H, tramos = [[W / 2, m, 1, 0, a / 2], [W - m, 0, 0, 1, b], [W, H - m, -1, 0, a], [m, H, 0, -1, b], [0, m, 1, 0, a / 2]], raya = ([x, y, dx, dy], l) => c.fillRect(dx < 0 ? x - l : dx ? x : x - m, dy < 0 ? y - l : dy ? y : y - m, dx ? l : g0, dy ? l : g0);
      c.fillStyle = 'rgba(255,255,255,.2)'; tramos.forEach(q => raya(q, q[4]));
      c.fillStyle = degradado(c, 0, 0, W, H, AMARILLO, FUCSIA, '#8A3FFC');
      let d = 2 * (a + b) * u;
      for (const q of tramos) { const l = Math.min(d, q[4]); raya(q, l); d -= q[4]; if (d <= 0) { c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0] + q[2] * l, q[1] + q[3] * l, 1.7 * U, 0, TAU); c.fill(); break; } }
    } else {
      const abajo = tapa(0); if (abajo && tapa(H - 2.4 * U)) return c.restore();
      if (que === 'partes') {
        const m = 2.2 * U, aire = 0.9 * U, h = 1.15 * U, y = abajo ? H - 2.8 * U : 1.5 * U, total = W - 2 * m - aire * (g.partes.length - 1);
        let x = m;
        for (const q of g.partes) {
          const w = total * (q.b - q.a) / g.dura, k = lim((t - q.a) / (q.b - q.a));
          sombra(c, e.S, 'rgba(0,0,0,.4)', 0.8 * U); c.fillStyle = q.coro ? 'rgba(255,230,0,.42)' : 'rgba(255,255,255,.36)'; caja(c, x, y, w, h, h / 2); c.fill(); sinSombra(c);
          if (k > 0) { c.fillStyle = q.coro ? AMARILLO : '#fff'; caja(c, x, y, Math.max(h, w * k), h, h / 2); c.fill(); }
          if (q.coro) { const late = k > 0 && k < 1 ? 1.25 + 0.15 * (e.golpe || 0) : 1; c.fillStyle = AMARILLO; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 0.7 * U; c.lineJoin = 'round'; estrella(c, x + w / 2, y + h / 2, 2 * U * late, 5, 0.46, 0); c.stroke(); c.fill(); }
          x += w + aire;
        }
      } else {
        const h = 1.5 * U, y = abajo ? H - h : 0;
        c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, y, W, h);
        c.fillStyle = degradado(c, 0, 0, W, 0, AMARILLO, FUCSIA); c.fillRect(0, y, W * u, h);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(W * u, y + h / 2, 1.5 * U, 0, TAU); c.fill();
      }
    }
    c.restore();
  };

  /* Todo junto, encima de lo demás. Con `fijo` (en pausa) se ve quieto. */
  LT.pintaGanchos = (c, e, g, t, fijo) => {
    if (t < g.ini - 0.02 || t > g.fin + 0.05) return;
    if (!fijo) for (const x of g.golpes) pintaGolpe(c, e, x, t);
    if (!fijo && g.conteo && !g.golpes.some(x => Math.abs(x - g.conteo.cero) < 1)) pintaGolpe(c, e, g.conteo.cero, t);
    pintaCuenta(c, e, g, t);
    pintaFrase(c, e, g, 'cierre', t, fijo);
    pintaFrase(c, e, g, 'anio', t, fijo);
    pintaFrase(c, e, g, 'entrada', t, fijo);
    if (e.p.gBarra) pintaBarra(c, e, g, t);
  };
  /* Una muestra de cada forma, para elegir. */
  LT.muestraFrase = (cv, id, texto) => {
    const c = cv.getContext('2d'), S = cv.width / 1080, e = { W: 1080, H: 1080, S, p: { gForma: id } };
    c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1;
    c.fillStyle = degradado(c, 0, 0, 0, 1080, '#4B1D8F', '#C2246B'); c.fillRect(0, 0, 1080, 1080);
    if (F[id].todo) { c.fillStyle = 'rgba(10,6,20,.72)'; c.fillRect(0, 0, 1080, 1080); }
    const v = F[id].hace(c, e, texto, 52 * U, 46 * U), z = Math.min(1.75, 90 * U / v.w, 72 * U / v.h);
    pon(c, F[id].hace(c, { ...e, S: S * z }, texto, 52 * U, 46 * U).p(), 540, 540, F[id].giro || 0, z);
  };

  /* ================= Ideas de frases ================= */
  const llano = s => s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const TEMAS = {
    amor: /\b(amor|amo|amar|quiero|quererte|besos?|besar|abrazos?|corazon|enamor\w*|carino|linda|bella|bonita|preciosa|piel|contigo|juntos|love|lover|baby|kiss|heart|beautiful|darling)\b/g,
    pena: /\b(llor\w*|duele\w*|dolor|adios|olvid\w*|extran\w*|perdi\w*|perder\w*|lagrimas?|mentiras?|herida\w*|despedida|sola|solo|soledad|volveras?|vuelve|sin ti|ya no|cry|crying|tears|alone|lonely|goodbye|broken|miss|lost|leave|gone)\b/g,
    fiesta: /\b(bail\w*|fiesta|rumba|parran\w*|perre\w*|discoteca|gozar?|goza|muevel\w*|mueve|cintura|sabor|viernes|sabado|party|dance|dancing|club|tonight|move)\b/g,
    noche: /\b(noches?|luna|madrugada|calles?|carretera|ciudad|estrellas?|manejar|manejo|night|moon|city|drive|driving|midnight|stars?|road)\b/g
  };
  const FRASES = {
    amor: [['Mándasela a quien te gusta', 'Así se siente enamorarse', 'La canción que le dedicaría'], ['¿A quién se la dedicas?', 'Mándasela a esa persona']],
    pena: [['No la escuches a las 3 a. m.', 'La que duele hasta el final', 'La canción que nunca le mandé'], ['¿En quién pensaste?', 'Guárdala para otro día']],
    fiesta: [['Intenta no moverte con esta', 'Súbele, que viene lo bueno', 'La que no puede faltar hoy'], ['¿Con quién la bailas?', 'Mándala al grupo']],
    noche: [['Para manejar de noche', 'Ponte audífonos y dale play', 'La canción de las 3 a. m.'], ['¿A dónde te llevó?', 'Guárdala para esta noche']]
  };
  const SIEMPRE = [['¿Te la sabes completa?', 'La canción que no puedo soltar', 'Espera a que llegue el coro', 'Canta sin mirar la letra', 'Súbele, que viene lo bueno'], ['¿Qué línea te llegó?', '¿Cuál canción sigue?', 'Guárdala para después', '¿Llegaste hasta aquí? Otra vez']];
  /* De qué habla la letra, si se nota. */
  LT.animoDe = lineas => {
    const s = llano(lineas.map(l => l.texto || '').join('\n')), n = Object.entries(TEMAS).map(([k, r]) => [k, (s.match(r) || []).length]).sort((a, b) => b[1] - a[1]);
    return n[0][1] >= 2 ? n[0][0] : '';
  };
  /* Las reacciones que suben, según de qué habla la letra. */
  const SUBEN = { amor: ['❤️', '😍', '🥰', '💕', '😘'], pena: ['💔', '🥺', '😭', '❤️‍🩹', '🖤'], fiesta: ['🔥', '💃', '🕺', '🎉', '😎'], noche: ['🌙', '✨', '💜', '🔥', '😮‍💨'] };
  LT.reaccionesDe = lineas => (SUBEN[LT.animoDe(lineas)] || ['❤️', '🔥', '😍', '👏', '🎶']).filter(LT.hayEmoji);
  LT.finDeAno = (hoy = new Date()) => (hoy.getMonth() === 11 && hoy.getDate() >= 20) || (hoy.getMonth() === 0 && hoy.getDate() <= 6);
  /* Frases para el comienzo y el final, según la letra y la época del año. */
  LT.ideasGancho = (p, hoy = new Date()) => {
    const m = hoy.getMonth(), d = hoy.getDate(), a = hoy.getFullYear(), animo = LT.animoDe(p.lineas), [e, c] = FRASES[animo] || [[], []];
    const fecha = m === 11 && d >= 10 ? [`Con esta despido el ${a}`, `Mi ${a} en una canción`] : m === 0 && d <= 20 ? [`La primera canción de mi ${a}`, `Así empieza mi ${a}`] : m === 1 && d <= 16 ? ['Para dedicar este 14 de febrero'] : m === 8 ? ['Para dedicar en Amor y Amistad'] : [];
    const una = l => [...new Set(l)];
    const nuevo = m === 11 ? a + 1 : a;
    return { conteo: LT.finDeAno(hoy) ? [`¡Feliz ${nuevo}!`, '¡Feliz Año Nuevo!', `¡Llegó el ${nuevo}!`, '¡Otro año juntos!'] : ['¡Ya!', '¡Ahora sí!', '¡Todos!', '¡Feliz cumpleaños!'], entrada: una([...e, ...fecha, ...SIEMPRE[0]]).slice(0, 8), cierre: una([...c, ...SIEMPRE[1]]).slice(0, 5) };
  };
})();
