'use strict';
/* Letrero: leer un video cuadro por cuadro. Sirve para que un video tuyo quede en el que se arma sin saltarse ninguno.
   Abre el archivo por pedazos (MP4 o MOV), encuentra dónde está cada cuadro y se los va dando al decodificador del navegador. */
(() => {
  const LT = Letrero;
  const trae = async (blob, a, n) => new DataView(await blob.slice(a, a + n).arrayBuffer());
  const letras = (d, a) => String.fromCharCode(d.getUint8(a), d.getUint8(a + 1), d.getUint8(a + 2), d.getUint8(a + 3));
  const largo = (d, a) => d.getUint32(a) * 4294967296 + d.getUint32(a + 4);

  /* Un MP4 son cajas dentro de cajas: cada una dice cuánto mide y cómo se llama. */
  const cajas = function* (d, a, b) {
    while (a + 8 <= b) {
      let n = d.getUint32(a), c = 8;
      const q = letras(d, a + 4);
      if (n === 1) { n = largo(d, a + 8); c = 16; } else if (!n) n = b - a;
      if (n < c) return;
      yield { q, a: a + c, b: Math.min(b, a + n) };
      a += n;
    }
  };
  const baja = (d, x, ...ruta) => { for (const q of ruta) { let r = null; for (const y of cajas(d, x.a, x.b)) if (y.q === q) { r = y; break; } if (!r) return null; x = r; } return x; };
  /* El índice (moov) puede ir al comienzo o al final del archivo. */
  const indice = async blob => {
    for (let a = 0, k = 0; k < 500 && a + 16 <= blob.size; k++) {
      const d = await trae(blob, a, 16), q = letras(d, 4);
      let n = d.getUint32(0);
      if (n === 1) n = largo(d, 8); else if (!n) n = blob.size - a;
      if (n < 8 || q === 'moof') return null;                 // en fragmentos: no trae un índice completo
      if (q === 'moov') return n < 6e7 ? trae(blob, a, n) : null;
      a += n;
    }
    return null;
  };
  const hex = v => v.toString(16).padStart(2, '0');
  /* Cómo se llama el códec, según lo que dice el archivo de él. */
  const codec = (d, tipo, hijos) => {
    const de = q => hijos.find(x => x.q === q), copia = x => new Uint8Array(d.buffer.slice(d.byteOffset + x.a, d.byteOffset + x.b));
    let x;
    if ((x = de('avcC'))) return { codec: 'avc1.' + [1, 2, 3].map(k => hex(d.getUint8(x.a + k))).join(''), description: copia(x) };
    if ((x = de('hvcC'))) {
      const p = d.getUint8(x.a + 1), compat = d.getUint32(x.a + 2);
      let al = 0;
      for (let k = 0; k < 32; k++) if (compat & (1 << k)) al += 2 ** (31 - k);
      const resto = [6, 7, 8, 9, 10, 11].map(k => d.getUint8(x.a + k));
      while (resto.length && !resto[resto.length - 1]) resto.pop();
      return { codec: [(tipo === 'hev1' ? 'hev1' : 'hvc1'), ['', 'A', 'B', 'C'][p >> 6] + (p & 31), al.toString(16), (p & 32 ? 'H' : 'L') + d.getUint8(x.a + 12), ...resto.map(v => v.toString(16).toUpperCase())].join('.'), description: copia(x) };
    }
    if ((x = de('vpcC'))) return { codec: 'vp09.' + [d.getUint8(x.a + 4), d.getUint8(x.a + 5), d.getUint8(x.a + 6) >> 4].map(v => String(v).padStart(2, '0')).join('.') };
    if ((x = de('av1C'))) { const p = d.getUint8(x.a + 1), t = d.getUint8(x.a + 2); return { codec: `av01.${p >> 5}.${String(p & 31).padStart(2, '0')}${t & 128 ? 'H' : 'M'}.${t & 64 ? (t & 32 ? 12 : 10) : '08'}` }; }
    return null;
  };

  /* Cuánto mide cada trozo y en qué parte del archivo está. */
  const dondeVan = (d, stbl) => {
    const stsz = baja(d, stbl, 'stsz'), stsc = baja(d, stbl, 'stsc'), co64 = baja(d, stbl, 'co64'), stco = co64 || baja(d, stbl, 'stco');
    if (!stsz || !stsc || !stco) return null;
    const n = d.getUint32(stsz.a + 8), igual = d.getUint32(stsz.a + 4), tam = new Uint32Array(n), donde = new Float64Array(n), sc = d.getUint32(stsc.a + 4), grupos = d.getUint32(stco.a + 4);
    for (let k = 0; k < n; k++) tam[k] = igual || d.getUint32(stsz.a + 12 + k * 4);
    for (let g = 0, k = 0, j = 0; g < grupos && k < n; g++) {
      while (j + 1 < sc && d.getUint32(stsc.a + 8 + (j + 1) * 12) <= g + 1) j++;
      let a = co64 ? largo(d, stco.a + 8 + g * 8) : d.getUint32(stco.a + 8 + g * 4);
      for (let q = d.getUint32(stsc.a + 12 + j * 12); q > 0 && k < n; q--) { donde[k] = a; a += tam[k++]; }
    }
    return { n, tam, donde };
  };
  /* Los recortes que hizo el celular: desde qué segundo se usa y cuánto espera para empezar. Con varios (cámara lenta) no se sigue. */
  const recorte = (d, trak, esc, pelicula) => {
    const elst = baja(d, trak, 'edts', 'elst');
    let entra = 0, espera = 0;
    if (elst) {
      const v = d.getUint8(elst.a), n = d.getUint32(elst.a + 4);
      let de = 0;
      for (let k = 0, a = elst.a + 8; k < n; k++, a += v ? 20 : 12) {
        const dura = v ? largo(d, a) : d.getUint32(a), desde = v ? (d.getInt32(a + 8) < 0 ? -1 : largo(d, a + 8)) : d.getInt32(a + 4);
        if (desde < 0) espera += dura / pelicula; else { if (de++) return null; entra = desde / esc; }
      }
    }
    return { entra, espera };
  };
  /* Lo que hay que saber de la pista de video: dónde está cada cuadro, cuándo sale y si se puede empezar por él. */
  const lee = d => {
    const moov = [...cajas(d, 0, d.byteLength)].find(x => x.q === 'moov');
    if (!moov) return null;
    const mvhd = baja(d, moov, 'mvhd'), pelicula = d.getUint32(mvhd.a + (d.getUint8(mvhd.a) ? 20 : 12));
    for (const trak of cajas(d, moov.a, moov.b)) {
      if (trak.q !== 'trak') continue;
      const hdlr = baja(d, trak, 'mdia', 'hdlr'), tkhd = baja(d, trak, 'tkhd'), mdhd = baja(d, trak, 'mdia', 'mdhd'), stbl = baja(d, trak, 'mdia', 'minf', 'stbl');
      if (!hdlr || letras(d, hdlr.a + 8) !== 'vide' || !tkhd || !mdhd || !stbl || !(d.getUint8(tkhd.a + 3) & 1)) continue;
      const m = tkhd.a + (d.getUint8(tkhd.a) ? 52 : 40), giro = Math.round(Math.atan2(d.getInt32(m + 4), d.getInt32(m)) * 180 / Math.PI / 90) * 90, esc = d.getUint32(mdhd.a + (d.getUint8(mdhd.a) ? 20 : 12));
      const t = q => baja(d, stbl, q), stsd = t('stsd'), stts = t('stts'), ctts = t('ctts'), stss = t('stss'), van = dondeVan(d, stbl), corte = recorte(d, trak, esc, pelicula);
      if (!stsd || !stts || !van || !van.n || !corte) return null;
      const ent = stsd.a + 8, tipo = letras(d, ent + 4), c = codec(d, tipo, [...cajas(d, ent + 86, ent + d.getUint32(ent))]), { n, tam, donde } = van, { entra, espera } = corte;
      if (!c) return null;
      const w = d.getUint16(ent + 32), h = d.getUint16(ent + 34), cuando = new Float64Array(n), clave = new Uint8Array(n);
      // cuándo sale cada uno
      for (let j = 0, k = 0, v = 0, a = stts.a + 8; j < d.getUint32(stts.a + 4); j++, a += 8) { const paso = d.getUint32(a + 4); for (let q = d.getUint32(a); q > 0 && k < n; q--) { cuando[k++] = v; v += paso; } }
      if (ctts) for (let j = 0, k = 0, a = ctts.a + 8; j < d.getUint32(ctts.a + 4); j++, a += 8) { const mas = d.getInt32(a + 4); for (let q = d.getUint32(a); q > 0 && k < n; q--) cuando[k++] += mas; }
      for (let k = 0; k < n; k++) cuando[k] = cuando[k] / esc - entra + espera;
      if (stss) for (let j = 0; j < d.getUint32(stss.a + 4); j++) { const k = d.getUint32(stss.a + 8 + j * 4) - 1; if (k < n) clave[k] = 1; } else clave.fill(1);
      clave[0] = 1;
      const orden = Int32Array.from({ length: n }, (_, k) => k).sort((x, y) => cuando[x] - cuando[y]);
      return { ...c, w, h, giro: (giro + 360) % 360, n, tam, donde, cuando, clave, orden, dura: cuando[orden[n - 1]] + (n > 1 ? cuando[orden[n - 1]] - cuando[orden[n - 2]] : 0) };
    }
    return null;
  };

  /* ---------- Solo el sonido ---------- */
  /* Un video del celular puede pesar 200 megas y su sonido, dos: se saca ese pedazo sin abrir todo lo demás.
     Devuelve { blob, corre }: `corre` son los segundos que le sobran al comienzo. Si no es AAC dentro de un MP4, devuelve null. */
  const HZ = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  LT.soloSonido = async blob => {
    if (blob.size < 6e6) return null;            // pesa tan poco que se abre entero
    const d = await indice(blob), moov = d && [...cajas(d, 0, d.byteLength)].find(x => x.q === 'moov');
    if (!moov) return null;
    const mvhd = baja(d, moov, 'mvhd'), pelicula = d.getUint32(mvhd.a + (d.getUint8(mvhd.a) ? 20 : 12));
    for (const trak of cajas(d, moov.a, moov.b)) {
      if (trak.q !== 'trak') continue;
      const hdlr = baja(d, trak, 'mdia', 'hdlr'), mdhd = baja(d, trak, 'mdia', 'mdhd'), stbl = baja(d, trak, 'mdia', 'minf', 'stbl'), stsd = stbl && baja(d, stbl, 'stsd');
      if (!hdlr || letras(d, hdlr.a + 8) !== 'soun' || !mdhd || !stsd) continue;
      const ent = stsd.a + 8, fin = ent + d.getUint32(ent);
      if (letras(d, ent + 4) !== 'mp4a') continue;
      const v = d.getUint16(ent + 16), hijas = [...cajas(d, ent + 36 + (v === 1 ? 16 : v === 2 ? 36 : 0), fin)], onda = hijas.find(x => x.q === 'wave'), esds = hijas.find(x => x.q === 'esds') || (onda && [...cajas(d, onda.a, onda.b)].find(x => x.q === 'esds'));
      if (!esds) continue;
      // el descriptor 5 dice qué AAC es: tipo, frecuencia y canales
      let a = esds.a + 4, cfg = null;
      const mide = () => { let n = 0, b; do { b = d.getUint8(a++); n = n << 7 | b & 127; } while (b & 128); return n; };
      while (a < esds.b && !cfg) { const q = d.getUint8(a++), n = mide(); if (q === 3) a += 3; else if (q === 4) a += 13; else if (q === 5) cfg = [d.getUint8(a), d.getUint8(a + 1)]; else a += n; }
      if (!cfg) continue;
      let tipo = cfg[0] >> 3, hz = (cfg[0] & 7) << 1 | cfg[1] >> 7, canales = cfg[1] >> 3 & 15;
      if (tipo === 5 || tipo === 29) tipo = 2;               // el de calidad extendida lleva adentro uno normal
      if (tipo < 1 || tipo > 4 || !HZ[hz] || !canales || canales > 7) continue;
      const van = dondeVan(d, stbl), esc = d.getUint32(mdhd.a + (d.getUint8(mdhd.a) ? 20 : 12)), corte = recorte(d, trak, esc, pelicula);
      if (!van || !van.n || !corte) return null;
      const { n, tam, donde } = van, piezas = [];
      // los trozos vienen en grupos seguidos: se lee cada grupo de una vez
      for (let k = 0; k < n;) {
        let j = k + 1;
        while (j < n && donde[j] === donde[j - 1] + tam[j - 1] && j - k < 2000) j++;
        const b = new Uint8Array(await blob.slice(donde[k], donde[j - 1] + tam[j - 1]).arrayBuffer());
        let total = 0;
        for (let q = k; q < j; q++) total += tam[q] + 7;
        const r = new Uint8Array(total);
        for (let q = k, x = 0; q < j; q++) { const m = tam[q] + 7; r.set([255, 241, tipo - 1 << 6 | hz << 2 | canales >> 2, (canales & 3) << 6 | m >> 11, m >> 3 & 255, (m & 7) << 5 | 31, 252], x); r.set(b.subarray(donde[q] - donde[k], donde[q] - donde[k] + tam[q]), x + 7); x += m; }
        piezas.push(r);
        k = j;
      }
      return { blob: new Blob(piezas, { type: 'audio/aac' }), corre: corte.entra - corte.espera };
    }
    return null;
  };

  const sabidos = new WeakMap();
  /* Lo que trae este video, o null si aquí no se puede leer así. */
  LT.leeCinta = async blob => {
    if (sabidos.has(blob)) return sabidos.get(blob);
    let r = null;
    try {
      if (typeof VideoDecoder !== 'undefined' && typeof EncodedVideoChunk !== 'undefined') {
        const d = await indice(blob), i = d && lee(d);
        if (i) {
          i.config = { codec: i.codec, codedWidth: i.w, codedHeight: i.h, ...(i.description ? { description: i.description } : {}) };
          if ((await VideoDecoder.isConfigSupported(i.config)).supported) r = i;
        }
      }
    } catch { r = null; }
    sabidos.set(blob, r);
    return r;
  };

  LT.Cinta = class {
    constructor(blob, i) {
      Object.assign(this, { blob, i, cola: [], sig: -1, ultimo: -1e15, puesto: null, resto: null, falla: null, avisa: null, vacio: false, cerrando: false, ventana: { a: 0, d: null } });
      this.lienzo = LT.lienzo(2, 2);
      this.dec = new VideoDecoder({ output: f => { if (this.fin) return f.close(); this.cola.push(f); this.toca(); }, error: e => { this.falla = e; this.toca(); } });
    }
    toca() { const r = this.avisa; this.avisa = null; if (r) r(); }
    suelta() { for (const f of this.cola) f.close(); this.cola = []; if (this.resto) this.resto.close(); this.resto = null; }
    cierra() { this.fin = true; this.suelta(); try { this.dec.close(); } catch { /* ya estaba cerrado */ } this.lienzo.width = this.lienzo.height = 1; this.ventana.d = null; }
    /* Los datos se leen por pedazos de tres megas, no uno por uno. */
    async datos(k) {
      const a = this.i.donde[k], n = this.i.tam[k];
      let v = this.ventana;
      if (!v.d || a < v.a || a + n > v.a + v.d.length) v = this.ventana = { a, d: new Uint8Array(await this.blob.slice(a, a + Math.max(n, 3e6)).arrayBuffer()) };
      return v.d.subarray(a - v.a, a - v.a + n);
    }
    /* Deja en `lienzo` el cuadro que va en el segundo `t` del video. */
    async cuadro(t) {
      const { orden, cuando, clave, n, config } = this.i;
      let a = 0, b = n - 1;
      while (a < b) { const m = (a + b + 1) >> 1; if (cuando[orden[m]] <= t + 1e-4) a = m; else b = m - 1; }
      const k = orden[a], quiere = Math.round(cuando[k] * 1e6);
      if (this.puesto === quiere) return this.lienzo;
      let c = k;
      while (c > 0 && (!clave[c] || cuando[c] > cuando[k] + 1e-6)) c--;
      if (this.sig < 0 || quiere < this.ultimo || c > this.sig || this.vacio) {
        // hay que devolverse, o adelante hay otro cuadro completo por el que empezar
        this.suelta();
        this.dec.reset();
        this.dec.configure(config);
        this.sig = c;
        this.vacio = this.cerrando = false;
        this.ultimo = -1e15;
      }
      const limite = performance.now() + 9000;
      for (;;) {
        if (this.falla) throw this.falla;
        while (this.cola.length && this.cola[0].timestamp < quiere - 500) { if (this.resto) this.resto.close(); this.resto = this.cola.shift(); }
        if (this.cola.length || (this.vacio && this.resto)) break;
        if (this.vacio || performance.now() > limite) throw new Error('el video no respondió');
        for (let j = 0; j < 6 && this.sig < n && this.dec.decodeQueueSize < 9; j++) {
          const s = this.sig++;
          this.dec.decode(new EncodedVideoChunk({ type: clave[s] ? 'key' : 'delta', timestamp: Math.round(cuando[s] * 1e6), data: await this.datos(s) }));
        }
        if (this.sig >= n && !this.cerrando) { this.cerrando = true; this.dec.flush().then(() => { this.vacio = true; this.toca(); }, e => { if (this.cerrando) this.falla = this.falla || e; this.toca(); }); }
        if (!this.cola.length) await new Promise(r => { this.avisa = r; setTimeout(r, 25); });
      }
      const f = this.cola[0] || this.resto;
      this.dibuja(f);
      this.puesto = quiere;
      this.ultimo = Math.max(quiere, f.timestamp);
      if (this.resto && f !== this.resto) { this.resto.close(); this.resto = null; }
      if (f === this.cola[0] && f.timestamp <= quiere + 500) this.cola.shift().close();
      return this.lienzo;
    }
    dibuja(f) {
      const { giro } = this.i, w = f.displayWidth, h = f.displayHeight, de = giro % 180 !== 0, W = de ? h : w, H = de ? w : h, k = Math.min(1, 1920 / Math.max(W, H)), cv = this.lienzo, an = Math.round(W * k), al = Math.round(H * k);
      if (cv.width !== an || cv.height !== al) { cv.width = an; cv.height = al; }
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, an / 2, al / 2);
      g.rotate(giro * Math.PI / 180);
      g.drawImage(f, -w * k / 2, -h * k / 2, w * k, h * k);
    }
  };
})();
