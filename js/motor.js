'use strict';
/* Letrero: el motor. Toma el proyecto y un segundo de la canción, y dibuja ese cuadro. */
(() => {
  const LT = Letrero;
  const { U, lim, suave } = LT;

  /* Los estilos con los que empieza la mezcla. */
  LT.estilosMezcla = ['marco', 'cromo', 'clasica', 'instante', 'brillo', 'comic', 'ventana', 'cuaderno', 'karaoke', 'chat', 'grafiti', 'terminal'];
  LT.proyectoNuevo = () => ({
    titulo: '', artista: '', lineas: [],
    inicio: 0, dura: 30, desfase: 0,
    estilos: LT.estilosMezcla.slice(), cada: 4, unico: false, juntos: true,
    efectos: ['barras', 'polvo'], modoEfectos: 'juntos', fuerza: 1,
    pal: {}, letras: [], caso: '', entran: [], salen: [], mueven: [], tamano: 1, lugar: 'libre', fondo: 'estilo', color: 0, borroso: 0, oscuro: 0, fotos: [], fotosCon: '', fotosPaso: '', fotosTono: '', red: false,
    verTitulo: true, firma: '', segun: 'todo', ajusta: true, baila: 1, enfoca: true, coro: true, dirige: true, pulso: null, ...LT.sinGanchos,
    formato: '9:16', calidad: 720
  });

  /* ---------- Cuándo suena cada palabra ---------- */
  const trozos = s => String(s).split(/\s+/).filter(Boolean);
  /* Los tiempos que se sacaron oyendo la canción: `l.w` trae, en centésimas desde que empieza la línea, el inicio de cada palabra y el final de la última.
     Si la persona cambió el texto y ya no calzan, no se usan. */
  LT.tiemposDe = l => {
    const n = l.w ? trozos(l.texto).length : 0;
    if (!n || l.w.length !== n + 1) return null;
    return Array.from({ length: n }, (_, k) => [l.w[k] / 100, l.w[k + 1] / 100]);
  };
  /* Qué parte de la línea se ha cantado a los `s` segundos, de 0 a 1, contando letras. */
  const cantado = (l, s) => {
    if (!l.pesos) { let a = 0; const w = l.ws.map(x => x.x.length + 1.5), T = w.reduce((x, y) => x + y, 0); l.pesos = w.map(v => { const de = a / T; a += v; return [de, a / T]; }); }
    for (let k = l.ws.length - 1; k >= 0; k--) { const { i, f, x } = l.ws[k]; if (s >= i) return l.pesos[k][0] + (l.pesos[k][1] - l.pesos[k][0]) * lim((s - i) / Math.max(0.06, Math.min(f - i, 0.3 + 0.13 * x.length))); }
    return 0;
  };
  /* Cuánto hace que empezó a sonar la palabra `k` de las `n` que tiene la línea. Si no se sabe, `calcula` da el dato de siempre. */
  LT.haceDe = (l, k, n, s, calcula) => (l.ws && l.ws.length === n ? s - l.ws[k].i : calcula());
  /* Los estilos miden su avance con s / voz. Con las palabras ya cuadradas, esta voz hace que ese avance sea lo que de verdad va cantado. */
  LT.vozViva = (l, s) => {
    const v = Math.max(0.3, l.voz);
    if (!l.ws || s < 0.02) return v;
    const q = cantado(l, s);
    return q >= 1 ? Math.min(v, s) : s / Math.max(q, 0.02);
  };

  /* ---------- Preparar las líneas ---------- */
  /* Devuelve las líneas con inicio, fin y tiempo de voz, desde el minuto elegido. */
  LT.preparar = (p, desde, total) => {
    const d = p.desfase || 0, fin = total || 0;
    const con = p.lineas.filter(l => l.t != null).map(l => ({ ...l, de: l, t: Math.max(0, l.t + d), ts: LT.tiemposDe(l) })).sort((a, b) => a.t - b.t);
    // con las palabras cuadradas, la tarjeta entra un pelo antes de la voz: así ya se está leyendo cuando suena
    con.forEach((l, k) => { if (!l.ts) return; const a = con[k - 1], libre = a ? (a.ts ? a.t + a.ts[a.ts.length - 1][1] : a.t + 0.3) : 0, t = Math.max(0, Math.min(l.t, Math.max(l.t - 0.13, libre))), d = l.t - t; l.t = t; l.ts = l.ts.map(([x, y]) => [x + d, y + d]); });
    const salida = [];
    const caso = p.caso === 'may' ? s => s.toLocaleUpperCase('es') : p.caso === 'min' ? s => s.toLocaleLowerCase('es') : s => s;
    const ajusta = p.ajusta !== false, caben = Math.round(44 / lim(p.tamano || 1, 0.85, 1.3)), vozDe = s => Math.max(1.1, s.length * 0.085 + 0.5);
    con.forEach((l, k) => {
      const texto = l.texto.trim();
      if (!texto) return;
      const sig = con[k + 1], tope = sig ? sig.t : Math.max(l.t + 4, fin && fin - l.t < 8 ? fin : 0), voz0 = vozDe(texto);
      const hueco = tope - l.t, oida = l.ts ? l.ts[l.ts.length - 1][1] : 0, corte = oida ? (hueco > oida + 4.5 ? l.t + Math.max(3.6, oida + 1.8) : tope) : hueco > Math.max(6, voz0 * 2.4) ? l.t + Math.max(5, voz0 * 1.8) : tope;
      // una frase muy larga sale en dos o tres tarjetas seguidas, si alcanza el tiempo para leerlas
      let piezas = ajusta ? LT.partirFrase(texto, caben) : [texto];
      while (piezas.length > 1 && (corte - l.t) / piezas.length < 0.62) { const antes = piezas.length; piezas = LT.partirFrase(texto, Math.ceil(texto.length / (antes - 1)) + 8); if (piezas.length >= antes) piezas = [texto]; }
      const van = l.ts ? piezas.reduce((r, x) => { r.push(r[r.length - 1] + trozos(x).length); return r; }, [0]) : null, W = van && van[piezas.length] === l.ts.length ? l.ts : null;
      const ts = W ? piezas.map((_, j) => (j ? l.t + Math.max(0.1, W[van[j]][0] - 0.06) : l.t)) : piezas.length > 1 ? LT.reparteLinea(piezas, l.t, corte) : [l.t];
      piezas.forEach((x, j) => { const a = ts[j], b = j < piezas.length - 1 ? ts[j + 1] : corte; const ws = W ? W.slice(van[j], van[j + 1]).map(([i, f], k) => ({ x: trozos(x)[k], i: l.t + i - a, f: l.t + f - a })) : null; salida.push({ t: a, fin: b, voz: ws ? lim(ws[ws.length - 1].f, 0.3, b - a) : Math.min((b - a) * 0.9, vozDe(x) * 1.25), ws, texto: caso(x), estilo: l.estilo || '', dib: l.dib || '', de: l.de, pz: j, mano: l.mano && l.mano[j] || null, n: salida.length }); });
    });
    let r = salida.filter(l => l.fin > desde + 0.15);
    r.forEach(l => { if (l.t < desde) { const d = desde - l.t; l.voz = Math.max(0.5, l.voz - d); if (l.ws) l.ws.forEach(w => { w.i -= d; w.f -= d; }); l.t = desde; } });
    if (!r.length || r[0].t - desde > 1.1) {
      const texto = caso(p.titulo || (r.length ? 'Letrero' : 'Aquí va tu canción'));
      const hasta = r.length ? r[0].t : desde + 6;
      r.unshift({ t: desde, fin: hasta, voz: Math.min(2, (hasta - desde) * 0.7), texto, intro: true, estilo: r[0] ? r[0].estilo : '', n: -1 });
    }
    // turnos de estilo
    const lista = p.estilos.length ? p.estilos : ['ventana'], delCoro = LT.buscaCoro(r);
    let cuenta = 0;
    r.forEach(l => {
      const turno = lista[(p.juntos && lista.length > 1 ? cuenta : Math.floor(cuenta / p.cada)) % lista.length];
      l.id = LT.estilos[l.estilo] ? l.estilo : turno;
      if (!l.intro) cuenta++;
    });
    // con el director, el coro se ve igual cada vez que vuelve: así la gente lo reconoce
    if (p.dirige && p.juntos && lista.length > 1) {
      const ids = [];
      let j = -1;
      delCoro.forEach((k, q) => { j = q && delCoro[q - 1] === k - 1 ? j + 1 : 0; const l = r[k]; if (LT.estilos[l.estilo]) return; if (ids[j]) l.id = ids[j]; else ids[j] = l.id; });
    }
    if (r.length > 1 && r[0].intro) r[0].id = r[1].id;
    // tramos seguidos con el mismo estilo
    const tramos = [];
    r.forEach((l, k) => {
      let u = tramos[tramos.length - 1];
      if (!u || u.id !== l.id) tramos.push(u = { id: l.id, lineas: [], t: l.t, k: tramos.length });
      u.lineas.push(l);
      u.ultimo = k === r.length - 1;
    });
    const letra = LT.quienEscribe(p, r);
    r.forEach((l, k) => {
      l.orden = k;
      l.id0 = l.id;
      if (ajusta && p.letras.length && LT.enMayusculas(l.texto) && LT.sinMayusculas(letra('', 0, l.n).fam)) l.texto = LT.aFrase(l.texto, p.artista);
    });
    // en qué líneas cambia la pantalla: no en todas, para que no canse
    const cortes = [];
    r.forEach((l, k) => { if (k && l.t - (cortes.length ? cortes[cortes.length - 1] : -9) >= 3.5) cortes.push(l.t); });
    // el coro: del primer segundo al último de cada vez que se canta
    const hallados = [];
    delCoro.forEach(k => { const l = r[k], u = hallados[hallados.length - 1]; l.coro = p.coro !== false; if (u && u.k === k - 1) { u.k = k; u.t1 = l.fin; } else hallados.push({ t0: l.t, t1: l.fin, k }); });
    return { lineas: r, tramos, letra, cortes, hallados, coros: p.coro !== false ? hallados : [], escenas: LT.ponTemas(r, p.segun) };
  };

  /* ---------- El coro ---------- */
  const llano = s => s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  /* Es el pedazo de varias líneas que vuelve a salir en la canción. Si ninguno se repite completo, es la línea que más vuelve.
     Devuelve los números de esas líneas. */
  let sabido = { clave: null, r: null };
  LT.buscaCoro = lineas => {
    const clave = lineas.map(l => (l.intro ? '' : l.texto)).join('\n');
    if (sabido.clave !== clave) sabido = { clave, r: hallaCoro(lineas) };
    return sabido.r;
  };
  const hallaCoro = lineas => {
    const W = lineas.map(l => (l.intro ? [] : llano(l.texto))), N = W.length, S = W.map(x => new Set(x)), sabidas = new Map();
    const igual = (a, b) => {
      const k = a * N + b;
      if (sabidas.has(k)) return sabidas.get(k);
      let n = 0;
      for (const x of S[a]) if (S[b].has(x)) n++;
      const v = n > 0 && n / Math.max(S[a].size, S[b].size) >= 0.7;
      sabidas.set(k, v);
      return v;
    };
    let mejor = null;
    for (let a = 0; a < N; a++) for (let largo = 2; largo <= 10 && a + largo <= N; largo++) {
      const veces = [a];
      for (let b = a + largo; b + largo <= N;) { let v = true; for (let j = 0; v && j < largo; j++) v = igual(a + j, b + j); if (v) { veces.push(b); b += largo; } else b++; }
      if (veces.length < 2) break;
      // dos veces seguidas no es un coro que vuelve: tiene que haber algo en medio
      const separadas = veces.filter((x, k) => k && x > veces[k - 1] + largo).length, parte = veces.length * largo / N;
      if (!separadas || parte > 0.62) continue;
      let letras = 0;
      for (let j = a; j < a + largo; j++) letras += W[j].join('').length;
      const nota = letras * (veces.length - 1) * (letras < 24 ? 0.4 : 1);
      if (!mejor || nota > mejor.nota) mejor = { nota, veces, largo };
    }
    if (mejor) return mejor.veces.flatMap(a => Array.from({ length: mejor.largo }, (_, j) => a + j)).sort((x, y) => x - y);
    let gancho = [];
    for (let a = 0; a < N; a++) { if (W[a].length < 2) continue; const v = [a]; for (let b = a + 1; b < N; b++) if (igual(a, b)) v.push(b); if (v.length > 1 && v[v.length - 1] - v[0] > 2 && v.length > gancho.length) gancho = v; }
    return gancho.length / N > 0.5 ? [] : gancho;
  };

  /* La línea que suena en el segundo t (la última que ya empezó). */
  const buscar = (lista, t) => {
    let a = 0, b = lista.length - 1, r = -1;
    while (a <= b) { const m = (a + b) >> 1; if (lista[m].t <= t + 1e-4) { r = m; a = m + 1; } else b = m - 1; }
    return r;
  };
  LT.buscar = buscar;

  const entornoTramo = (g, base, tramo, t) => {
    const i = Math.max(0, buscar(tramo.lineas, t)), l = tramo.lineas[i], P = LT.estilos[tramo.id].paletas;
    const p = base.p;
    return {
      ...base, t, lineas: tramo.lineas, i, tramo: tramo.k, final: tramo.ultimo,
      s: Math.max(0, t - l.t), dur: Math.max(0.3, l.fin - l.t), voz: LT.vozViva(l, Math.max(0, t - l.t)),
      pal: P[(p.pal[tramo.id] || 0) % P.length], k: p.tamano, fam: p.letras.join('+')
    };
  };

  /* Qué efectos salen en este momento. */
  const activos = (p, orden) => {
    const lista = p.efectos.filter(x => LT.efectos[x]);
    if (p.modoEfectos === 'turnos' && lista.length > 1) return [lista[Math.max(0, orden) % lista.length]];
    return lista;
  };

  /* Los estilos con escena propia pintan fondo y letra de corrido: la escena de la línea se mete justo después
     de lo primero que cubra todo el cuadro, para que quede detrás de lo que se está cantando. */
  const trasFondo = (c, W, H, escena, dibuja) => {
    if (!escena) return dibuja();
    const M = CanvasRenderingContext2D.prototype, cubre = (x, y, w, h) => x <= 1 && y <= 1 && x + w >= W - 1 && y + h >= H - 1;
    let dentro = false, van = 0;
    const ya = () => { dentro = true; van++; c.save(); escena(); c.restore(); dentro = false; };
    // hay estilos que ponen dos capas completas: la escena va después de cada una
    c.drawImage = function (...a) { M.drawImage.apply(this, a); if (!dentro && a.length === 5 && cubre(...a.slice(1))) ya(); };
    c.fillRect = function (...a) { M.fillRect.apply(this, a); if (!dentro && !van && cubre(...a)) ya(); };
    try { dibuja(); } finally { delete c.drawImage; delete c.fillRect; }
  };
  /* En esos estilos no se sabe dónde queda libre: el emoji sale en una esquina, distinta en cada línea. */
  const iconosSueltos = (c, e, l, t) => l.iconos.forEach((ic, j) => {
    const d = (j ? 11.5 : 16.5) * U, q = (l.n + 1 + j * 2) % 4, s = t - l.t, fin = lim((l.fin - t) / 0.25);
    c.save();
    c.globalAlpha = fin;
    LT.pintaIcono(c, e, ic, q % 2 ? d * 0.62 : e.W - d * 0.62, q < 2 ? d * 0.7 + 5 * U : e.H - d * 0.7 - 7 * U, d, s, true, q % 2 ? -0.14 : 0.14);
    c.restore();
  });

  /* Los emojis que más salen en toda la letra y las reacciones que le van. */
  const emojisDe = listo => {
    if (listo.emo) return listo.emo;
    const n = new Map();
    for (const l of listo.lineas) { const d = LT.dibujosDe(l.texto, l.dib); if (d) d.iconos.forEach(x => n.set(x.x, (n.get(x.x) || 0) + 1)); }
    return (listo.emo = { emojis: [...n].sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]), suben: LT.reaccionesDe(listo.lineas) });
  };

  /* Dibuja un cuadro. `listo` viene de LT.preparar y `cv` es el lienzo de `c`.
     `tramo` es el pedazo que se graba y `tg`, el segundo real de la canción (en pausa, `t` se corre para ver la línea completa). */
  LT.cuadro = (c, cv, o) => {
    const { W, H, S, t, p, listo, nivel = 0, mini = false } = o;
    if (o.rastro) { LT.enPantalla = []; LT.fraseEn = null; }      // dónde quedó cada cosa, para poder tocarla
    c.setTransform(S, 0, 0, S, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.shadowColor = 'transparent';
    // las fotos y los videos de la persona van primero; si no hay, la carátula o el video de la canción
    const suyas = p.fondo === 'foto' && !mini ? LT.album.lista(p) : [], una = suyas.length === 1 && suyas[0].m.tipo === 'foto' && !o.hueco ? suyas[0] : null, plan = suyas.length && !una ? LT.album.plan(suyas, listo, o.ritmo, o.total || 0, o.tramo, p, !!o.hueco) : null;
    const foto = p.fondo !== 'foto' ? null : una ? (o.teles || o.fina ? LT.album.grande(una.m, o.fina ? 'f' : 'v') : una.m.chico) : plan ? suyas[0].m.chico : o.foto || null;
    const base = {
      W, H, S, p, mini, nivel, foto, fotoId: una ? (o.teles || o.fina ? LT.album.clave(una.m, o.fina ? 'f' : 'v') : una.m.id + 'm') : foto ? o.fotoId || 'f' : '', entera: una && una.llena != null ? !una.llena : null,
      album: plan ? { lista: suyas, plan, j: LT.album.en(plan, t) } : null, teles: !!o.teles, corre: !!o.corre, fina: !!o.fina, cintas: o.cintas || null, version: o.version || 0, total: o.total || 0,
      titulo: p.titulo, artista: p.artista, libre: p.lugar !== 'centro' && p.lugar !== 'abajo', letra: listo.letra, marca: `${p.lugar}|${p.letras.join('+')}|${p.tamano}|${p.ajusta !== false}|${W}x${H}|${p.titulo}|${p.artista}`
    };
    const junta = !!o.junta || LT.esMezcla(p, !!(foto || o.video));
    base.espectro = o.espectro || null;
    base.hueco = junta && o.hueco || null;       // donde va el video de YouTube: ahí no se dibuja ninguna tarjeta
    base.video = junta && p.fondo === 'foto' && !suyas.length && o.video || null;
    const { lineas, tramos } = listo, ahora = Math.max(0, buscar(lineas, t));
    let k = 0;
    while (k < tramos.length - 1 && tramos[k + 1].t <= t + 1e-4) k++;
    const tramo = tramos[k], golpes = [];
    for (let j = ahora; j >= 0 && t - lineas[j].t < 3.2; j--) golpes.push({ s: Math.max(0, t - lineas[j].t), n: lineas[j].n + 2 });
    base.golpes = golpes;
    base.texto = lineas[ahora].texto;
    base.linea = lineas[ahora].n;
    let q = -1;
    while (q < listo.cortes.length - 1 && listo.cortes[q + 1] <= t + 1e-4) q++;
    // en pausa no se deja la pantalla a medio cambiar
    base.corte = o.fijo ? { s: 99, falta: 99, n: q + 1 } : { s: q < 0 ? 99 : t - listo.cortes[q], falta: q + 1 < listo.cortes.length ? listo.cortes[q + 1] - t : 99, n: q + 1 };
    const usa = activos(p, lineas[ahora].n), partes = p.dirige && !mini ? LT.partes(listo, o.ritmo, o.total) : null, dir = partes ? LT.direccion(listo, t, o.ritmo, o.total) : null;
    // en pausa la cámara y la subida se quedan quietas
    if (dir && o.fijo) Object.assign(dir, { zoom: 1, tiembla: 0, sube: 0, hace: 99, fuerza: 1, golpe: 1 });
    base.partes = partes;
    const z = p.fuerza * (dir ? dir.fuerza : 1);
    // el compás de la canción: cuánto hace del último golpe y qué tan fuerte fue
    const cp = p.baila && o.ritmo ? LT.pulsoEn(o.ritmo, t) : null;
    base.compas = cp;
    base.golpe = cp ? Math.exp(-cp.s * 6.5) * cp.f * (p.baila > 1 ? 1.9 : 1) : 0;
    if (cp) {
      base.nivel = Math.max(nivel, Math.exp(-cp.s * 7) * cp.f);
      base.pulsos = [];
      for (let j = cp.n; j >= 0 && t - o.ritmo.golpes[j] < 1.8; j--) if (!((j - o.ritmo.fase) % 2)) base.pulsos.push({ s: t - o.ritmo.golpes[j], n: j });
    }
    if (dir) base.golpe *= dir.golpe;
    // qué tanto está sonando el coro, de 0 a 1, para que el cambio sea suave
    base.coro = listo.coros.reduce((v, x) => Math.max(v, suave((t - x.t0 + 0.2) / 0.5) * suave((x.t1 + 0.25 - t) / 0.5)), 0);
    if (dir && p.coro !== false) base.coro = Math.max(base.coro, dir.coro);
    base.rastro = !!o.rastro;
    base.quieta = o.quieta;
    if (usa.some(id => id === 'emojis' || id === 'reacciones')) Object.assign(base, emojisDe(listo));
    // los ganchos: la frase del comienzo, el aviso del coro, la barra y el final
    const tg = o.tg == null ? t : o.tg, gan = mini ? null : LT.planGanchos(p, listo, o.tramo, p.baila ? o.ritmo : null);
    base.propia = !junta && !LT.estilos[tramo.id].suelto;
    base.tapas = gan ? LT.zonasGancho(c, base, gan) : null;
    base.tg = tg;

    // cámara
    let mx = 0, my = 0, mg = 0, mz = 1;
    for (const id of usa) if (LT.efectos[id].clase === 'camara') { const m = LT.efectos[id].mueve({ ...base, t }, z); mx += m.x; my += m.y; mg += m.g; mz *= m.z; }
    if (gan && !o.fijo) mz *= LT.empujonGancho(gan, tg);
    if (dir && !base.hueco) { mz *= dir.zoom; if (dir.tiembla) { mx += Math.sin(t * 37) * dir.tiembla; my += Math.cos(t * 43) * dir.tiembla; } }
    base.camara = mz;
    base.hondo = dir ? (dir.zoom - 1) * 2.6 : 0;      // el fondo se acerca más que las tarjetas: así se siente la profundidad
    c.save();
    if (mz !== 1 || mx || my || mg) {
      c.fillStyle = '#000';
      c.fillRect(0, 0, W, H);
      c.translate(W / 2 + mx, H / 2 + my);
      c.rotate(mg);
      c.scale(mz, mz);
      c.translate(-W / 2, -H / 2);
    }
    // estilo, con empujón cuando cambia de uno a otro
    const escena = tt => { if (listo.escenas.length) LT.pintaEscenas(c, base, listo.escenas, tt, z, cv); };
    const pinta = (tr, tt) => {
      c.save();
      c.beginPath();
      c.rect(-4 * U, -4 * U, W + 8 * U, H + 8 * U);
      c.clip();
      if (LT.estilos[tr.id].suelto) LT.pintaMezcla(c, base, tr.lineas, Math.max(0, buscar(tr.lineas, tt)), tt, () => escena(tt), p.fondo === 'estilo' ? tr.id : '');
      else { trasFondo(c, W, H, tr === tramo && tr.id !== 'gigante' ? () => { escena(tt); if (tr.id === 'led') { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, H); } } : null, () => LT.estilos[tr.id].dibuja(c, entornoTramo(c, base, tr, tt))); }
      c.restore();
    };
    const cambio = t - tramo.t, D = 0.36, detras = g => {
      if (junta) escena(t);
      for (const id of usa) if (LT.efectos[id].clase === 'detras') { g.save(); LT.efectos[id].dibuja(g, { ...base, t }, z, cv); g.restore(); }
      if (dir) LT.pintaPausa(g, { ...base, t }, dir);
      if (gan) LT.pintaConteo(g, { ...base, t }, gan, tg, o.fijo);
    };
    if (junta) LT.pintaMezcla(c, base, lineas, ahora, t, detras);
    else if (k > 0 && cambio < D) {
      const q = suave(cambio / D), lado = k % 4, dx = [1, 0, -1, 0][lado] * W, dy = [0, 1, 0, -1][lado] * H;
      c.save(); c.translate(-dx * q, -dy * q); pinta(tramos[k - 1], tramo.t - 0.02); c.restore();
      c.save(); c.translate(dx * (1 - q), dy * (1 - q)); pinta(tramo, t); c.restore();
    } else pinta(tramo, t);
    if (!junta) { if (!LT.estilos[tramo.id].suelto && lineas[ahora].iconos) iconosSueltos(c, { ...base, t }, lineas[ahora], t); detras(c); if (p.firma && !mini && !LT.estilos[tramo.id].suelto) LT.pintaTextos(c, base, '', p.firma, { ventana: 11.5, chat: 13.5, led: 18 }[tramo.id]); }
    c.restore();
    // encima y final
    for (const clase of ['encima', 'final']) for (const id of usa) {
      const ef = LT.efectos[id];
      if (ef.clase !== clase) continue;
      c.save();
      ef.dibuja(c, { ...base, t }, z, cv);
      c.restore();
    }
    if (dir) { LT.pintaDireccion(c, { ...base, t }, dir); LT.pintaVuelve(c, base, dir, o.ritmo); }
    if (!gan) return;
    LT.pintaGanchos(c, base, gan, tg, o.fijo);
    // la vuelta: el final se funde con el primer cuadro, para que al repetirse no se note el corte
    if (gan.vuelta && !o.sinVuelta && !o.fijo) vuelve(c, cv, o, gan, tg);
  };
  let primero = { clave: '', cv: null };
  const vuelve = (c, cv, o, gan, tg) => {
    const clave = `${o.version}|${cv.width}x${cv.height}|${gan.clave}|${o.fotoId || ''}`, copia = quien => { const k = primero.cv || (primero.cv = LT.lienzo(1, 1)); if (k.width !== cv.width || k.height !== cv.height) { k.width = cv.width; k.height = cv.height; } quien(k, k.getContext('2d')); primero.clave = clave; };
    if (o.guardaPrimero && tg < gan.ini + 0.02) return copia((k, g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-over'; });
    const u = lim((tg - gan.fin + gan.vuelta) / (gan.vuelta - 0.034));
    if (!(u > 0) || tg > gan.fin + 0.05) return;
    if (primero.clave !== clave) copia((k, g) => LT.cuadro(g, k, { ...o, t: gan.ini, tg: gan.ini, sinVuelta: true, rastro: false, quieta: null, espectro: null, nivel: 0, teles: false, cintas: null }));
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = suave(u);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(primero.cv, 0, 0);
    c.restore();
  };
  /* Al cerrar la grabación se suelta esa copia. */
  LT.olvidaPrimero = () => { if (primero.cv) primero.cv.width = primero.cv.height = 1; primero = { clave: '', cv: null }; };

  /* ---------- Letra: leer y escribir ---------- */
  const seg = (h, m, s, f) => (+h || 0) * 3600 + (+m) * 60 + (+s) + (f ? +('0.' + f) : 0);

  /* Entiende .lrc, .srt, .vtt y texto simple. */
  /* Lee la letra y la deja lista para la pantalla: una línea por frase, sin marcas de subtítulo. `quien` son los artistas. */
  LT.leerLetra = (texto, quien = '') => {
    const r = leer(texto), a = LT.arreglaLetra(r.lineas, quien || r.artista);
    return { ...r, lineas: a.lineas, pegadas: a.pegadas, mayusculas: a.mayusculas };
  };
  /* La letra copiada de una página trae cosas que no se cantan: avisos, créditos y los nombres de las partes. */
  const BASURA = /^\d*\s*contributors?|^you might also like$|^see .{1,60} live$|^get tickets as low as|^\d*embed$|^(?:letra|lyrics?)(?:\s+(?:de|of|by)\b.{0,80}|\s*:.{0,80})?$|^(?:compositor|autor|composer|writer|productor|producer|letrista|int[ée]rprete)(?:e?s|a)?\s*:.*$|^(?:written|produced) by\b.*$|^https?:\/\/\S+$|^©.*$|^ver (?:letra|m[aá]s).{0,40}$/i;
  const NOMBRE = '(?:(?:pre|post)[\\s-]*)?(?:coro|chorus|estribillo|hook|refr[aá]n|verso|verse|estrofa|puente|bridge|intro|outro|interludio|instrumental)', PARTE = new RegExp('^(?:\\[\\s*([^\\]]{1,70})\\]|\\(\\s*(' + NOMBRE + '\\b[^)]{0,50})\\)|(' + NOMBRE + '(?:\\s*(?:\\d+|[ivx]+|final))?(?:\\s*[(\\[]?\\s*x\\s*\\d\\s*[)\\]]?)?))\\s*:?$', 'i');
  const VUELVE = /^(?:(?:pre|post)[\s-]*)?(?:coro|chorus|estribillo|hook|refr[aá]n)/i, VECES = /(?:\bx\s*([2-6])\b|\b([2-6])\s*(?:x|veces)\b|\bbis\b)/i, cuantas = s => { const m = s.match(VECES); return m ? +(m[1] || m[2] || 2) : 1; };
  /* Y casi nunca repite el coro: solo dice «[Coro]», o «(x2)» al final de una línea. Aquí queda escrita completa, como se canta. */
  const despliega = renglones => {
    const l = renglones.map(x => x.replace(/\s+/g, ' ').trim()), cabeza = l.map(x => { const m = x.match(PARTE); return m ? (m[1] || m[2] || m[3]).trim() : ''; }), conVersos = cabeza.some(x => x && !VUELVE.test(x)), sabidas = new Map(), r = [];
    let parte = null, puestas = 0, bloque = 0;
    const cierra = () => {
      if (!parte) return;
      const { clave, veces, de } = parte;
      let suyo = r.slice(de);
      if (clave && !suyo.length && sabidas.has(clave)) { suyo = sabidas.get(clave); r.push(...suyo); puestas++; } else if (clave && suyo.length && !sabidas.has(clave)) sabidas.set(clave, suyo);
      for (let k = 1; k < veces; k++) if (suyo.length) { r.push(...suyo); puestas++; }
      parte = null;
      bloque = r.length;
    };
    l.forEach((x, k) => {
      if (cabeza[k]) { cierra(); const n = cabeza[k], m = n.match(VUELVE); parte = { clave: m ? m[0].toLowerCase().replace(/[\s-]/g, '').replace('chorus', 'coro').replace('estribillo', 'coro') : '', veces: cuantas(n), de: r.length }; return; }
      if (!x) { if (parte && !conVersos) cierra(); else if (!parte) bloque = r.length; else if (r.length > parte.de) parte.pausa = true; return; }
      if (BASURA.test(x) || (!r.length && /^.{1,80}\slyrics$/i.test(x))) return;
      const solo = x.replace(/[()[\]\s]/g, '');
      if (/^(?:x[2-6]|[2-6]x|[2-6]veces|bis)$/i.test(solo)) { const de = parte ? parte.de : bloque, suyo = r.slice(de); for (let j = 1; j < cuantas(x); j++) r.push(...suyo); if (suyo.length) puestas++; return; }
      const m = x.match(/^(.*\S)\s*(?:[(\[]\s*(?:x\s*[2-6]|[2-6]\s*(?:x|veces)|bis)\s*[)\]]|\sx\s?[2-6])\s*$/i);
      if (!m) return r.push(x);
      for (let j = cuantas(x.slice(m[1].length)); j > 0; j--) r.push(m[1]);
      puestas++;
    });
    cierra();
    return { lineas: r, puestas };
  };
  const leer = texto => {
    texto = String(texto || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const r = { titulo: '', artista: '', lineas: [], conTiempo: false };
    if (/-->/.test(texto)) {
      for (const b of texto.split(/\n\s*\n/)) {
        const m = b.match(/(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})[^\n]*\n([\s\S]*)/);
        if (!m) continue;
        const t = m[9].replace(/<[^>]+>/g, '').replace(/\{[^}]+\}/g, '').split('\n').map(x => x.trim()).filter(Boolean).map((x, k) => (k && /^[-–—]\s*\S/.test(x) ? '♪ ' : '') + x).join(' ');
        const fin = seg(m[5], m[6], m[7], m[8]);
        r.lineas.push({ t: seg(m[1], m[2], m[3], m[4]), texto: t });
        r.lineas.push({ t: fin, texto: '' });
      }
      r.lineas.sort((a, b) => a.t - b.t || (a.texto ? 1 : -1));
      r.lineas = r.lineas.filter((l, k, a) => l.texto || !a[k + 1] || a[k + 1].t - l.t > 1.2);
      r.conTiempo = r.lineas.length > 0;
      return r;
    }
    // la transcripción copiada de YouTube: el tiempo en un renglón y el texto en el siguiente
    const renglones = texto.split('\n').map(x => x.trim()), HORA = /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\s+(.*))?$/;
    if (renglones.filter(x => HORA.test(x)).length >= 3 && !/\[\d{1,3}:\d{2}/.test(texto)) {
      let ult = null;
      for (const x of renglones) {
        const m = x.match(HORA);
        // YouTube da segundos enteros, hacia abajo: en promedio la línea empieza medio segundo después
        if (m) r.lineas.push(ult = { t: seg(m[1], m[2], m[3]) + 0.4, texto: m[4] || '' });
        else if (ult && x && !/^\d+ (?:segundo|second|minuto|minute|hora|hour)s?\b[\d ,a-z]*$/i.test(x)) ult.texto = (ult.texto + ' ' + x).trim();
      }
      r.lineas.forEach(l => { l.texto = l.texto.replace(/^\d+ (?:segundo|second|minuto|minute)s?(?:[ ,y]+\d+ (?:segundo|second)s?)?\s+/i, '').replace(/\[[^\]]*\]|\((?:m[úu]sica|music|aplausos)\)/gi, '').replace(/\s+/g, ' ').trim(); });
      r.conTiempo = true;
      return r;
    }
    let desfase = 0;
    const con = [], sin = [], sinHoras = !/\[(?:\d+:)?\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]/.test(texto), limpia = sinHoras ? despliega(texto.split('\n').filter(x => !/^\s*\[(?:ti|ar|al|au|by|re|ve|length|offset|la|tool)\s*:/i.test(x) || /^\s*\[(?:ti|ar)\s*:/i.test(x))) : null;
    if (limpia) r.repetidas = limpia.puestas;
    for (const cruda of limpia ? [...texto.split('\n').filter(x => /^\s*\[(?:ti|ar)\s*:/i.test(x)), ...limpia.lineas] : texto.split('\n')) {
      const meta = cruda.match(/^\s*\[(ti|ar|al|au|by|re|ve|length|offset|la|tool)\s*:\s*(.*?)\]\s*$/i);
      if (meta) {
        const k = meta[1].toLowerCase();
        if (k === 'ti') r.titulo = meta[2];
        if (k === 'ar') r.artista = meta[2];
        if (k === 'offset') desfase = (parseFloat(meta[2]) || 0) / 1000;
        continue;
      }
      const marcas = [...cruda.matchAll(/\[(?:(\d+):)?(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)];
      const t = cruda.replace(/\[(?:\d+:)?\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]/g, '').replace(/<\d+:\d+(?:[.:]\d+)?>/g, '').replace(/\s+/g, ' ').trim();
      if (marcas.length) marcas.forEach(m => con.push({ t: Math.max(0, seg(m[1], m[2], m[3], m[4]) - desfase), texto: /^[♪♫\s]*$/.test(t) ? '' : t }));
      else if (t && !/^\[[^\]]*\]$/.test(t)) sin.push({ t: null, texto: t });
    }
    r.conTiempo = con.length > 0;
    r.lineas = r.conTiempo ? con.sort((a, b) => a.t - b.t) : sin;
    return r;
  };
  LT.escribirLetra = p => {
    const m = t => { const s = Math.max(0, t); return `[${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}]`; };
    return [p.titulo && `[ti:${p.titulo}]`, p.artista && `[ar:${p.artista}]`, ...p.lineas.filter(l => l.t != null).map(l => m(l.t + (p.desfase || 0)) + l.texto)].filter(Boolean).join('\n') + '\n';
  };
  /* Reparte tiempos parejos cuando la letra no los trae. */
  LT.repartir = (lineas, desde, hasta) => {
    const con = lineas.filter(l => l.texto.trim()), peso = l => l.texto.length + 9, total = con.reduce((a, l) => a + peso(l), 0);
    let x = 0;
    return con.map(l => { const t = desde + (hasta - desde) * x / total; x += peso(l); return { ...l, t: Math.round(t * 100) / 100 }; });
  };

  void lim;
})();
