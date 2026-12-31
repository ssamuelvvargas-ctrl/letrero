'use strict';
/* Letrero: las fotos y los videos de la persona, detrás de la letra. Cambian con la canción: despacio en el verso, cada vez más seguido
   antes del coro y al golpe cuando entra. También salen dentro de las tarjetas que llevan imagen. Nada sale de su equipo. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, suave, sale, azar } = LT;
  const conDedo = matchMedia('(pointer:coarse)').matches, CHICO = 480, TV = conDedo ? 3 : 5;
  /* Cada foto se abre en dos tamaños: `v` para verla mientras se arma todo y para las tarjetas, y `f` para el fondo del video que se graba. */
  const TALLA = { v: 1120, f: conDedo ? 1600 : 1920 }, CUANTAS = { v: conDedo ? 8 : 14, f: 4 };

  /* ================= Lo que hay ================= */
  /* `banco` guarda cada foto o video por su nombre corto; el proyecto solo lleva la lista: p.fotos = ['k3f9', 'k3fa~1'…].
     Lo que va después de ~ dice si llena la pantalla (1) o sale completa (0). */
  const A = LT.album = { banco: new Map(), version: 1, faltan: new Map(), alCargar: () => {}, tope: 60, sinGuardar: 0 };
  let hecha = { clave: '', lista: [] };
  A.lista = p => {
    const clave = (p.fotos || []).join() + '#' + A.version;
    if (hecha.clave !== clave) hecha = { clave, lista: (p.fotos || []).map(x => { const m = x.match(/^(\w+)(?:~([01]))?$/), q = m && A.banco.get(m[1]); return q && { m: q, llena: m[2] == null ? null : m[2] === '1' }; }).filter(Boolean) };
    return hecha.lista;
  };
  A.esVideo = f => /^video\//.test(f.type) || (!/^image\//.test(f.type) && /\.(mp4|mov|m4v|webm|mkv|3gp)$/i.test(f.name || ''));
  A.esImagen = f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/i.test(f.name || '');

  const aBlob = (cv, tipo, q) => new Promise(r => cv.toBlob(r, tipo, q));
  const encoge = (im, w, h, tope) => { const k = Math.min(1, tope / Math.max(w, h)), cv = LT.lienzo(w * k, h * k), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cv.width, cv.height); return cv; };
  /* Con <img> el celular la abre ya encogida: una foto de 48 megapixeles no cabe en su memoria. */
  const abreImagen = async blob => {
    const url = URL.createObjectURL(blob), im = new Image();
    im.src = url;
    try { await im.decode(); if (im.naturalWidth) return { im, w: im.naturalWidth, h: im.naturalHeight, suelta: () => { im.src = ''; URL.revokeObjectURL(url); } }; } catch { /* se prueba de la otra forma */ }
    URL.revokeObjectURL(url);
    const b = await createImageBitmap(blob);
    return { im: b, w: b.width, h: b.height, suelta: () => b.close && b.close() };
  };
  const leeFoto = async f => {
    const o = await abreImagen(f), cv = encoge(o.im, o.w, o.h, 1920);
    let chico = encoge(cv, cv.width, cv.height, CHICO), calada = false;
    o.suelta();
    // una imagen sin fondo (un logo, un sticker) lleva uno claro u oscuro, el que la haga ver mejor
    if (!/jpe?g|hei[cf]/i.test(f.type)) {
      const d = chico.getContext('2d').getImageData(0, 0, chico.width, chico.height).data;
      let a = 0, luz = 0, n = 0;
      for (let k = 0; k < d.length; k += 44) { a += d[k + 3]; luz += (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) * d[k + 3]; n++; }
      if ((calada = a < n * 250)) { const g = cv.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = luz / Math.max(1, a) < 110 ? '#F3F0EA' : '#15101A'; g.fillRect(0, 0, cv.width, cv.height); chico = encoge(cv, cv.width, cv.height, CHICO); }
    }
    // si ya venía liviana se guarda igual, para no comprimirla dos veces
    const blob = !calada && o.w === cv.width && f.size < 1.5e6 && /jpe?g|webp|png/.test(f.type) ? f : await aBlob(cv, 'image/jpeg', 0.88), r = { tipo: 'foto', blob, w: cv.width, h: cv.height, chico };
    cv.width = cv.height = 1;
    return r;
  };
  const leeVideo = f => new Promise((bien, mal) => {
    const el = tele0(), url = URL.createObjectURL(f), fin = (e, r) => { clearTimeout(reloj); el.onseeked = el.onerror = el.onloadedmetadata = null; el.removeAttribute('src'); el.load(); el.remove(); URL.revokeObjectURL(url); e ? mal(e) : bien(r); }, reloj = setTimeout(() => fin(new Error('no se pudo abrir')), 20000);
    const toma = () => { const chico = encoge(el, el.videoWidth, el.videoHeight, CHICO); fin(null, { tipo: 'video', blob: f, w: el.videoWidth, h: el.videoHeight, dura: isFinite(el.duration) && el.duration > 0 ? el.duration : 60, chico }); };
    el.onloadedmetadata = () => { if (!el.videoWidth) return fin(new Error('no trae imagen')); el.currentTime = Math.max(0.05, Math.min(1, (isFinite(el.duration) ? el.duration : 4) * 0.12)); };
    el.onseeked = () => (el.requestVideoFrameCallback ? setTimeout(toma, 90) : setTimeout(toma, 60));
    el.onerror = () => fin(new Error('no se pudo abrir'));
    el.src = url;
    el.load();
  });
  let serie = 0;
  /* Agrega varias seguidas. Devuelve los nombres cortos de las que sirvieron y cuántas no. */
  A.agrega = async (archivos, avance = () => {}) => {
    const ids = [];
    let malas = 0, heic = 0;
    for (const [k, f] of archivos.entries()) {
      avance(k + 1, archivos.length);
      try {
        const m = await (A.esVideo(f) ? leeVideo(f) : leeFoto(f));
        m.id = Date.now().toString(36) + (serie++).toString(36);
        A.banco.set(m.id, m);
        ids.push(m.id);
        A.version++;
        await guarda(m);
      } catch { malas++; if (/hei[cf]/i.test(f.type + f.name)) heic++; }
      await LT.respira();
    }
    return { ids, malas, heic };
  };

  /* ---------- Quedan guardadas en este navegador ---------- */
  LT.baul = (caja, hacer) => new Promise((si, no) => {
    const r = indexedDB.open('letrero', 2);
    r.onupgradeneeded = () => { for (const n of ['fuentes', 'album', 'cancion']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); };
    r.onerror = r.onblocked = () => no(r.error);
    r.onsuccess = () => {
      const db = r.result;
      db.onversionchange = () => db.close();
      let q;
      try { q = hacer(db.transaction(caja, 'readwrite').objectStore(caja)); } catch (e) { db.close(); return no(e); }
      q.onsuccess = () => { si(q.result); db.close(); };
      q.onerror = () => { no(q.error); db.close(); };
    };
  });
  /* Guarda un archivo con sus datos. Hay navegadores (Safari en privado) que no reciben el archivo tal cual, pero sí lo que lleva adentro. */
  LT.metelo = async (caja, x, tope = 6e7) => {
    try { await LT.baul(caja, o => o.put(x)); } catch (e) {
      if (!(x.blob && x.blob.size < tope)) throw e;
      const y = { ...x };
      for (const k of ['blob', 'cara']) if (x[k]) { y[k] = null; y[k + 'D'] = await x[k].arrayBuffer(); y[k + 'T'] = x[k].type; }
      await LT.baul(caja, o => o.put(y));
    }
  };
  LT.sacalo = async (caja, id) => { const x = await LT.baul(caja, o => o.get(id)); if (x) for (const k of ['blob', 'cara']) if (!x[k] && x[k + 'D']) x[k] = new Blob([x[k + 'D']], { type: x[k + 'T'] }); return x; };
  const guarda = async m => {
    if (m.tipo === 'video' && m.blob.size > 150e6) { m.suelta = true; return; }
    try { const cara = await aBlob(m.chico, 'image/jpeg', 0.85); await LT.metelo('album', { id: m.id, tipo: m.tipo, blob: m.blob, w: m.w, h: m.h, dura: m.dura, cara, cuando: Date.now() }); } catch { m.suelta = true; }
  };
  /* Trae las de este proyecto. Las que ya nadie usa se borran a los dos días. */
  A.abre = async p => {
    const quiero = new Set((p.fotos || []).map(x => x.split('~')[0])), hay = await LT.baul('album', o => o.getAllKeys());
    for (const id of hay) {
      if (!quiero.has(id)) { const x = await LT.baul('album', o => o.get(id)); if (x && Date.now() - x.cuando > 1728e5) await LT.baul('album', o => o.delete(id)); continue; }
      try {
        const x = await LT.sacalo('album', id), c = await abreImagen(x.cara), chico = encoge(c.im, c.w, c.h, CHICO);
        c.suelta();
        A.banco.set(id, { id, tipo: x.tipo, blob: x.blob, w: x.w, h: x.h, dura: x.dura, chico });
        A.version++;
      } catch { /* esa no se pudo leer */ }
    }
    A.alCargar();
  };

  /* ---------- Las fotos en grande ---------- */
  /* Solo unas pocas a la vez: las que se están viendo y las que siguen. */
  const abiertas = { v: new Map(), f: new Map() };
  const carga = (m, q) => m['viene' + q] || (m['viene' + q] = (async () => {
    const l = abiertas[q];
    try {
      const o = await abreImagen(m.blob), cv = encoge(o.im, o.w, o.h, TALLA[q]);
      o.suelta();
      l.set(m.id, cv);
      while (l.size > CUANTAS[q]) { const [id, x] = l.entries().next().value; l.delete(id); x.width = x.height = 0; }
    } catch { m.chica = true; } finally { m['viene' + q] = null; A.alCargar(); }
  })());
  A.grande = (m, q = 'v') => {
    if (m.tipo === 'video' || m.chica) return m.chico;
    const l = abiertas[q], g = l.get(m.id);
    if (g) { l.delete(m.id); l.set(m.id, g); return g; }
    A.faltan.set(m.id + q, [m, q]);
    carga(m, q);
    return abiertas.v.get(m.id) || m.chico;
  };
  A.clave = (m, q = 'v') => m.id + (abiertas[q].has(m.id) ? q : abiertas.v.has(m.id) ? 'v' : 'c');
  A.adelanta = (m, q) => { if (m.tipo === 'foto' && !m.chica && !abiertas[q].has(m.id)) carga(m, q); };
  /* Para armar el video no se deja ninguna a medias. */
  A.espera = async () => { const l = [...A.faltan.values()]; A.faltan.clear(); if (l.length) await Promise.all(l.map(([m, q]) => (abiertas[q].has(m.id) ? null : carga(m, q)))); return l.length; };
  A.cierraGrandes = () => { for (const x of abiertas.f.values()) x.width = x.height = 0; abiertas.f.clear(); };

  /* ================= Los videos mientras suena ================= */
  const tele0 = () => { const el = document.createElement('video'); Object.assign(el, { muted: true, playsInline: true, preload: 'auto', className: 'escondido' }); el.setAttribute('playsinline', ''); el.setAttribute('muted', ''); document.body.append(el); return el; };
  const teles = [], url = m => m.url || (m.url = URL.createObjectURL(m.blob)), listaTele = v => v.el.readyState >= 2 && v.el.videoWidth;
  const prende = () => { const v = { el: tele0(), id: '', para: '', uso: 0, terco: false, copia: null, deQuien: '' }; v.el.onseeked = v.el.onloadeddata = () => A.alCargar(); teles.push(v); return v; };
  /* El celular solo deja correr un video si la persona tocó algo: el toque en reproducir los deja listos a todos. */
  A.bendice = p => { if (!A.lista(p).some(x => x.m.tipo === 'video')) return; while (teles.length < TV) prende(); for (const v of teles) { const q = v.el.play(); if (q) q.then(() => { if (!v.corre) v.el.pause(); }, () => {}); } };
  const busca = (v, t) => {
    if (listaTele(v)) { const w = v.el.videoWidth, h = v.el.videoHeight, k = Math.min(1, 640 / Math.max(w, h)), c = v.copia || (v.copia = LT.lienzo(1, 1)), a = Math.round(w * k), b = Math.round(h * k); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } try { c.getContext('2d').drawImage(v.el, 0, 0, a, b); v.deQuien = v.para; } catch { v.deQuien = ''; } }
    try { v.el.currentTime = t; } catch { /* todavía no abre */ }
  };
  /* Qué segundo del video va en el momento `t` de la canción. */
  const enCinta = (x, t) => { const s = Math.max(0, t - x.t0) + x.de; return x.m.dura > 0.2 ? s % x.m.dura : s; };
  const tele = (x, t, ya) => {
    const para = x.j + '|' + x.m.id;
    let v = teles.find(q => q.para === para);
    if (!v) {
      const libre = teles.filter(q => ya - q.uso > 120);
      v = libre.find(q => q.id === x.m.id) || (teles.length < TV ? prende() : libre.sort((a, b) => a.uso - b.uso)[0]);
      if (!v) return null;
      if (v.id !== x.m.id) { v.id = x.m.id; v.deQuien = ''; v.el.src = url(x.m); v.el.load(); }
      v.para = para;
      busca(v, enCinta(x, t));
    }
    v.uso = ya;
    return v;
  };
  const deTele = (x, t, corre) => {
    const v = tele(x, t, performance.now());
    if (!v) return x.m.chico;
    const quiere = enCinta(x, t), el = v.el, dif = Math.min(Math.abs(el.currentTime - quiere), Math.abs(Math.abs(el.currentTime - quiere) - x.m.dura));
    v.corre = corre;
    if (corre) { if (el.paused && !v.terco) { const q = el.play(); if (q) q.catch(() => { v.terco = true; setTimeout(() => { v.terco = false; }, 1500); }); } if (dif > (el.paused ? 0.09 : 0.45) && !el.seeking) busca(v, quiere + (el.paused ? 0 : 0.04)); } else { if (!el.paused) el.pause(); if (dif > 0.07 && !el.seeking) busca(v, quiere); }
    if (listaTele(v) && !el.seeking) return el;
    return v.copia && v.deQuien === v.para ? v.copia : listaTele(v) && !corre ? el : x.m.chico;
  };
  /* El que sigue se deja listo un poco antes, y los que ya no se ven paran. */
  A.cuidaTeles = (plan, j, t, corre) => {
    const ya = performance.now(), sig = plan && plan.tomas[j + 1];
    if (corre && sig && sig.m.tipo === 'video' && sig.t0 - t < 1.6) { const v = tele(sig, sig.t0, ya); if (v) { v.corre = false; if (!v.el.paused) v.el.pause(); } }
  };
  A.descansa = () => { const ya = performance.now(); for (const v of teles) if (!v.el.paused && ya - v.uso > 250) { v.corre = false; v.el.pause(); } };
  A.apaga = () => { for (const v of teles) { v.el.pause(); v.el.removeAttribute('src'); v.el.load(); v.el.remove(); } teles.length = 0; };

  /* ---------- Y cuando se arma cuadro por cuadro ---------- */
  /* Un lector por toma. Si algún video no se puede leer así, se graba viéndolo correr. */
  A.sirveCinta = async p => { for (const x of A.lista(p)) if (x.m.tipo === 'video' && !await LT.leeCinta(x.m.blob)) return false; return true; };
  A.Cintas = class {
    constructor() { this.de = new Map(); }
    get(j) { const c = this.de.get(j); return c && c.lienzo; }
    async pon(plan, t) {
      const j = enPlan(plan, t), usa = [j, j - 1].filter(k => k >= 0 && plan.tomas[k].m.tipo === 'video' && (k === j || t - plan.tomas[j].t0 <= plan.tomas[j].d));
      for (const [k, c] of this.de) if (!usa.includes(k)) { this.de.delete(k); c.cierra(); }
      for (const k of usa) { const x = plan.tomas[k]; if (!this.de.has(k)) this.de.set(k, new LT.Cinta(x.m.blob, await LT.leeCinta(x.m.blob))); await this.de.get(k).cuadro(enCinta(x, t)); }
    }
    cierra() { for (const c of this.de.values()) c.cierra(); this.de.clear(); }
  };

  /* ================= Cuándo cambia y cómo ================= */
  /* Segundos que dura cada una según la parte de la canción, y con qué cambios entra. */
  const RITMO = { verso: 2.9, coro: 1.2, pausa: 3.6 };
  const PASOS = { verso: ['funde', 'luz', 'funde', 'funde', 'circulo', 'funde', 'luz', 'funde'], sube: ['corte'], coro: ['acerca', 'corte', 'empuja', 'gira', 'corte', 'tiras', 'acerca', 'diagonal'], pausa: ['funde', 'luz'] };
  const DURA = { corte: 0.24, funde: 0.62, luz: 0.8, circulo: 0.55, empuja: 0.26, acerca: 0.3, gira: 0.3, tiras: 0.34, diagonal: 0.3 };
  LT.pasosAlbum = [['', 'Varían'], ['funde', 'Se funden'], ['empuja', 'Se empujan'], ['acerca', 'Se acercan'], ['corte', 'Corte seco']];

  const enPlan = (plan, t) => { const l = plan.tomas; let a = 0, b = l.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (l[m].t0 <= t + 1e-4) a = m; else b = m - 1; } return a; };
  const cerca = (l, t) => { if (!l.length) return null; let a = 0, b = l.length - 1; while (a < b) { const m = (a + b) >> 1; if (l[m] < t) a = m + 1; else b = m; } return a && t - l[a - 1] < l[a] - t ? a - 1 : a; };

  /* El plan completo: qué foto va en cada momento, hasta el final de la canción. */
  A.plan = (lista, listo, ritmo, total, tramo, p, hueco) => {
    const n = lista.length, solo = n === 1, [ini, fin] = tramo || [0, total], modo = hueco ? 'lento' : solo && !p.fotosCon ? 'corrido' : p.fotosCon || 'musica';
    const clave = [lista.map(x => x.m.id + (x.llena == null ? '' : x.llena ? 1 : 0)).join(), modo, p.fotosPaso, ritmo ? ritmo.bpm + ':' + ritmo.golpes.length : '', total, ini, fin].join('|');
    if (listo.album && listo.album.clave === clave) return listo.album;
    const P = LT.partes(listo, ritmo, total), acaba = Math.max(total || 0, fin || 0, listo.lineas.length ? listo.lineas[listo.lineas.length - 1].fin : 0) + 3, voces = listo.lineas.filter(l => !l.intro).map(l => l.t), g = ritmo && ritmo.golpes.length > 8 ? ritmo.golpes : null, per = g ? 60 / ritmo.bpm : 0;
    const zonaEn = t => { const en = l => l.some(x => t >= x.t0 - 0.02 && t < x.t1 - 0.02); return en(P.coros) ? 'coro' : en(P.subidas) ? 'sube' : en(P.pausas) ? 'pausa' : 'verso'; };
    const bordes = [...new Set([...P.coros, ...P.subidas, ...P.pausas].flatMap(x => [x.t0, x.t1]).concat(ini > 0.3 ? [ini] : []))].filter(t => t > 0.2).sort((a, b) => a - b);
    const cortes = f => {
      if (modo === 'corrido') return ini > 0.3 ? [0, ini] : [0];        // el video empieza donde empieza el pedazo
      if (modo === 'linea') { const r = [0]; for (const t of voces) if (t - r[r.length - 1] > 0.45) r.push(t); return r; }
      const r = [0];
      for (let t = 0, k = 0; t < acaba && k < 3000; k++) {
        const z = zonaEn(t + 0.05), sb = z === 'sube' && P.subidas.find(x => t + 0.05 >= x.t0 - 0.02 && t < x.t1), dur = Math.max(0.46, (modo === 'lento' ? 5 : sb ? mezcla(2.2, 0.52, lim((t + 0.6 - sb.t0) / (sb.t1 - sb.t0))) : RITMO[z]) * f), borde = bordes.find(b => b > t + 0.3) || acaba;
        let s = t + dur;
        if (g && modo !== 'lento') {
          // un cambio cada 1, 2, 4 u 8 golpes, según lo que quede más cerca
          let nb = 2 ** Math.round(Math.log2(dur / per));
          while (nb * per < 0.45) nb *= 2;
          nb = Math.max(1, nb);
          const a = cerca(g, t), m = Math.min(nb, 4);
          let b = a + nb - (nb > 1 ? (((a - ritmo.fase) % m) + m) % m : 0);
          if (g[b] != null && g[b] - t < dur * 0.55) b += m;
          if (g[b] != null) s = g[b];
        } else if (modo !== 'lento' && z === 'verso') { const v = voces[cerca(voces, s)]; if (v != null && Math.abs(v - s) < dur * 0.4 && v - t > 0.5) s = v; }
        if (s > borde - dur * 0.42) s = borde;
        r.push(t = s);
      }
      while (r.length > 1 && r[r.length - 1] > acaba - 0.4) r.pop();
      // entre dos cambios pegados se queda el que cae en el cambio de parte
      for (let k = r.length - 1; k > 0; k--) if (r[k] - r[k - 1] < 0.44) r.splice(k - 1 && bordes.includes(r[k]) ? k - 1 : k, 1);
      return r;
    };
    // con pocas no se repiten tan seguido; con muchas, se apuran para que alcancen a salir todas en el pedazo elegido
    let f = solo ? 0.9 : n <= 2 ? 1.7 : n === 3 ? 1.35 : n <= 5 ? 1.12 : 1, c = cortes(f);
    const dentro = l => l.filter((t, k) => t < fin - 0.3 && (l[k + 1] == null ? 1e9 : l[k + 1]) > ini + 0.3).length;
    if (modo === 'musica' || modo === 'lento') for (let k = 0; k < 14 && dentro(c) < n && f > 0.2; k++) c = cortes(f *= 0.84);
    let j0 = 0;
    while (j0 < c.length - 1 && c[j0 + 1] <= ini + 0.3) j0++;
    /* La primera vuelta va en el orden de la persona, desde donde empieza el video; después se revuelven, sin repetir dos seguidas. */
    const orden = v => { if (v <= 0 || n < 4) return lista; return lista.map((x, k) => ({ x, a: azar(k, v, 1601) })).sort((a, b) => a.a - b.a).map(q => q.x); };
    const tomas = [], cuenta = {}, vueltas = new Map();
    c.forEach((t0, j) => {
      const q = ((j - j0) % n + n) % n, v = Math.floor((j - j0) / n), u = tomas[j - 1], z = modo === 'lento' ? 'pausa' : zonaEn(t0 + 0.05), t1 = c[j + 1] || acaba;
      let x = (vueltas.get(v) || (vueltas.set(v, orden(v)), vueltas.get(v)))[q];
      if (u && u.m === x.m && n > 1) x = lista[(lista.indexOf(x) + 1) % n];
      const m = x.m;
      const paso = p.fotosPaso && DURA[p.fotosPaso] ? p.fotosPaso : modo === 'lento' ? 'funde' : solo ? ['corte', 'acerca', 'corte', 'gira'][j % 4] : PASOS[z][Math.floor(azar(j, 1602) * PASOS[z].length)];
      tomas.push({ j, m, llena: x.llena, t0, t1, z, paso, d: j && !(j === j0 && t0 > ini - 0.31) ? Math.min(DURA[paso] * (modo === 'lento' ? 2 : 1), (t1 - t0) * 0.55, u ? (t0 - u.t0) * 0.8 : 1) : 0, mov: Math.floor(azar(j, 1603) * 4), lado: j % 2 ? 1 : -1, de: 0 });
      if (t0 < fin && t1 > ini) cuenta[m.id] = (cuenta[m.id] || 0) + 1;
    });
    // cada vez que vuelve un video, sale otro pedazo de él
    const van = {};
    for (const x of tomas) if (x.m.tipo === 'video' && modo !== 'corrido') {
      const k = van[x.m.id] || 0, dura = x.t1 - x.t0 + 0.5, veces = Math.max(1, cuenta[x.m.id] || 1), sobra = Math.max(0, x.m.dura - dura);
      // en uno largo se va avanzando hasta el final; en uno corto se salta de un lado a otro, para que el corte se note
      x.de = veces < 2 ? 0 : sobra / (veces - 1) > 1.4 ? (k % veces) * sobra / (veces - 1) : (k * 0.618 % 1) * sobra;
      if (x.t0 < fin && x.t1 > ini) van[x.m.id] = k + 1;
    }
    const salen = new Set(tomas.filter(x => x.t0 < fin - 0.05 && x.t1 > ini + 0.05).map(x => x.m.id));
    return (listo.album = { clave, tomas, modo, salen: salen.size, cambios: tomas.filter(x => x.t0 > ini + 0.05 && x.t0 < fin).length });
  };
  A.en = enPlan;

  /* La imagen que va dentro de una tarjeta: otra distinta de la que está detrás. */
  A.deLinea = (e, l) => {
    const { lista, plan } = e.album, fotos = lista.filter(x => x.m.tipo === 'foto');
    if (!fotos.length) return deToma(plan.tomas[e.album.j], e);
    const saca = m => (e.fina ? A.grande(m) : m.chico);
    const detras = plan.tomas[enPlan(plan, l.t)].m, k = fotos.findIndex(x => x.m === detras);
    return saca(fotos[((k < 0 ? 0 : k) + 1 + (l.n * 2 + 1) % Math.max(1, fotos.length - 1)) % fotos.length].m);
  };

  /* ================= Cómo se dibuja ================= */
  const deToma = (x, e) => (x.m.tipo === 'foto' ? (e.fina ? A.grande(x.m, 'f') : e.teles ? A.grande(x.m) : x.m.chico) : (e.cintas && e.cintas.get(x.j)) || (e.teles ? deTele(x, e.t, e.corre) : x.m.chico));
  const halos = new Map();
  /* La misma foto, muy borrosa, para llenar lo que sobra alrededor. */
  const halo = (m, W, H, sombra) => {
    const k = m.id + '|' + W + 'x' + H + sombra;
    let cv = halos.get(k);
    if (!cv) {
      let b = LT.lienzo(W / 16, H / 16);
      LT.cubre(b.getContext('2d'), m.chico, b.width, b.height);
      for (const paso of [40, 26, 14, 8]) { const x = LT.lienzo(W / paso, H / paso), y = x.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(b, 0, 0, x.width, x.height); b = x; }
      const y = b.getContext('2d');
      y.fillStyle = `rgba(0,0,0,${sombra})`;
      y.fillRect(0, 0, b.width, b.height);
      halos.set(k, cv = b);
      if (halos.size > 40) halos.delete(halos.keys().next().value);
    }
    return cv;
  };
  const pintaToma = (c, e, x, q = {}) => {
    const { W, H, t } = e, im = deToma(x, e), w0 = im.videoWidth || im.width, h0 = im.videoHeight || im.height;
    if (!w0 || !h0) return;
    const forma = (w0 / h0) / (W / H), entera = x.llena == null ? forma < 0.6 || forma > 1.55 : !x.llena, dura = Math.max(0.5, x.t1 - x.t0), s = t - x.t0, u = lim(s / (dura + 0.5)), cine = x.m.tipo === 'video';
    // se acerca, se aleja o se corre un poco; en el coro, más
    const cuanto = cine ? 0 : Math.min(0.12, (x.z === 'coro' ? 0.035 : 0.017) * dura + 0.02), vivo = (cine ? 0.4 : 1) * (0.016 * (e.golpe || 0) + 0.035 * (e.coro || 0)) + (e.hondo || 0);
    let z = 1.02 + (x.mov === 1 ? cuanto * (1 - u) : x.mov === 0 ? cuanto * u : cuanto * 0.6) + vivo, px = 0, py = 0;
    c.save();
    if (q.a != null) c.globalAlpha *= lim(q.a);
    c.translate(W / 2 + (q.x || 0), H / 2 + (q.y || 0));
    if (q.g) c.rotate(q.g);
    if (q.z) c.scale(q.z, q.z);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = e.fina ? 'high' : 'medium';
    if (entera || e.hueco) {
      const k = 1.08 + (e.hondo || 0) * 0.5;
      if (cine && !e.hueco && im !== x.m.chico) { LT.difuso(c, im, -W * k / 2, -H * k / 2, W * k, H * k, W, H); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-W, -H, 2 * W, 2 * H); } else c.drawImage(halo(x.m, W, H, e.hueco ? 0.16 : 0.3), -W * k / 2, -H * k / 2, W * k, H * k);
      if (e.hueco) return c.restore();
      const r = Math.min(W / w0, H / h0) * (cine ? 1 : 1.1) * (z - 0.02), a = w0 * r, b = h0 * r;
      for (const m of [2.6, 1.7, 0.8]) { c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(-a / 2 - m * U, -b / 2 - m * U, a + 2 * m * U, b + 2 * m * U); }
      c.drawImage(im, -a / 2, -b / 2, a, b);
    } else {
      const r = Math.max(W / w0, H / h0), a = w0 * r, b = h0 * r, sx = a * z - W, sy = b * z - H;
      if (!cine) {
        // si la foto es más ancha que la pantalla, se recorre para que se alcance a ver
        const k = (u - 0.5) * x.lado, paso = Math.min(0.045 * dura + 0.03, 0.34);
        if (forma > 1.12) px = k * Math.min(sx * 0.8, W * paso * 1.6); else if (forma < 0.9) py = k * Math.min(sy * 0.8, H * paso); else if (x.mov === 2) px = k * Math.min(sx, W * 0.05); else if (x.mov === 3) py = k * Math.min(sy, H * 0.05);
      }
      c.drawImage(im, px - a * z / 2, py - b * z / 2, a * z, b * z);
    }
    c.restore();
  };
  const LADOS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  /* Cada cambio recibe cuánto lleva (de 0 a 1), la vieja y la nueva. */
  const CAMBIOS = {
    corte: (c, e, k, x, v, n) => n({ z: 1 + 0.13 * (1 - sale(k)) }),
    funde: (c, e, k, x, v, n) => { v(); n({ a: suave(k) }); },
    luz: (c, e, k, x, v, n) => {
      const { W, H } = e;
      v();
      n({ a: suave(k * 1.25 - 0.12) });
      // una luz tibia que cruza mientras cambia
      const g = c.createRadialGradient(W * mezcla(-0.3, 1.3, k), H * 0.35, 0, W * mezcla(-0.3, 1.3, k), H * 0.35, Math.max(W, H) * 0.62);
      g.addColorStop(0, 'rgba(255,196,120,.85)'); g.addColorStop(0.45, 'rgba(255,110,60,.35)'); g.addColorStop(1, 'rgba(255,80,40,0)');
      c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.75 * Math.sin(Math.PI * k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    },
    empuja: (c, e, k, x, v, n) => { const q = sale(k), [dx, dy] = LADOS[x.j % 4]; v({ x: -dx * e.W * q, y: -dy * e.H * q }); n({ x: dx * e.W * (1 - q), y: dy * e.H * (1 - q) }); },
    acerca: (c, e, k, x, v, n) => { v({ z: 1 + 0.75 * k * k }); n({ a: suave(k * 1.5), z: 1.4 - 0.4 * sale(k) }); },
    gira: (c, e, k, x, v, n) => { v({ g: x.lado * 0.3 * k * k, z: 1 + 0.55 * k }); n({ a: suave(k * 1.7), g: -x.lado * 0.26 * (1 - sale(k)), z: 1 + 0.5 * (1 - sale(k)) }); },
    circulo: (c, e, k, x, v, n) => { v(); c.save(); c.beginPath(); c.arc(e.W / 2, e.H * 0.45, Math.hypot(e.W, e.H) * 0.6 * suave(k), 0, 7); c.clip(); n(); c.restore(); },
    diagonal: (c, e, k, x, v, n) => { const q = sale(k) * 1.5 - 0.25, { W, H } = e, a = W * q * 1.25 - W * 0.1; v(); c.save(); c.beginPath(); if (x.lado > 0) { c.moveTo(-W, -H); c.lineTo(a + W * 0.22, -H * 0.05); c.lineTo(a - W * 0.22, H * 1.05); c.lineTo(-W, H * 2); } else { c.moveTo(2 * W, -H); c.lineTo(W - a - W * 0.22, -H * 0.05); c.lineTo(W - a + W * 0.22, H * 1.05); c.lineTo(2 * W, H * 2); } c.closePath(); c.clip(); n(); c.restore(); },
    tiras: (c, e, k, x, v, n) => { const { W, H } = e, m = 5; v(); for (let j = 0; j < m; j++) { const q = sale(lim(k * 1.5 - j * 0.12)); if (q <= 0) continue; c.save(); c.beginPath(); c.rect(W * j / m - 1, 0, W / m + 2, H); c.clip(); n({ y: (j % 2 ? 1 : -1) * H * (1 - q) }); c.restore(); } }
  };
  /* El color de todas, para que se vean de la misma película. */
  LT.tonosAlbum = [['', 'Normal'], ['coro', 'Color solo en el coro'], ['bn', 'Blanco y negro'], ['calida', 'Cálido'], ['fria', 'Frío'], ['antes', 'De antes']];
  const moja = (c, W, H, op, color, a) => { if (a <= 0.004) return; c.save(); c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = color; c.fillRect(0, 0, W, H); c.restore(); };
  const TONO = {
    bn: (c, W, H) => { moja(c, W, H, 'saturation', '#808080', 1); moja(c, W, H, 'overlay', '#6e6e6e', 0.35); },
    coro: (c, W, H, e) => { const hay = !e.partes || e.partes.coros.length; moja(c, W, H, 'saturation', '#808080', hay ? 1 - (e.coro || 0) : 0); },
    calida: (c, W, H) => { moja(c, W, H, 'soft-light', '#ff9a3c', 0.5); moja(c, W, H, 'multiply', '#fff1dc', 0.7); },
    fria: (c, W, H) => { moja(c, W, H, 'soft-light', '#2f7dff', 0.45); moja(c, W, H, 'multiply', '#e3efff', 0.7); },
    antes: (c, W, H) => { moja(c, W, H, 'saturation', '#808080', 0.55); moja(c, W, H, 'multiply', '#f4dcae', 0.85); moja(c, W, H, 'screen', '#2a1a3c', 0.55); }
  };
  A.tono = (c, e) => { const f = TONO[e.p.fotosTono]; if (f) f(c, e.W, e.H, e); };
  A.pinta = (c, e) => {
    const { plan, j } = e.album, x = plan.tomas[j], u = plan.tomas[j - 1], s = e.t - x.t0;
    if (u && s < x.d) CAMBIOS[x.paso](c, e, lim(s / x.d), x, q => pintaToma(c, e, u, q), q => pintaToma(c, e, x, q)); else pintaToma(c, e, x);
    A.tono(c, e);
    if (e.teles) { A.cuidaTeles(plan, j, e.t, e.corre); for (const k of [1, 2]) if (plan.tomas[j + k]) A.adelanta(plan.tomas[j + k].m, e.fina ? 'f' : 'v'); }
  };
})();
