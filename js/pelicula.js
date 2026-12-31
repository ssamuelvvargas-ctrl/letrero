'use strict';
/* Letrero: saca el video cuadro por cuadro, sin depender de que el computador alcance a dibujar en vivo.
   Usa el codificador del navegador (WebCodecs) y arma aquí mismo el archivo MP4.
   Si el navegador no lo tiene, la página graba en vivo como siempre (grabar.js). */
(() => {
  const LT = Letrero;

  /* ---------- El archivo MP4 ---------- */
  const junta = l => { const n = l.reduce((s, x) => s + x.length, 0), r = new Uint8Array(n); let k = 0; for (const x of l) { r.set(x, k); k += x.length; } return r; };
  const n8 = (...v) => Uint8Array.from(v), n16 = v => n8(v >> 8 & 255, v & 255), n32 = v => { v = Math.round(v) >>> 0; return n8(v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255); }, letras = s => Uint8Array.from(s, x => x.charCodeAt(0));
  const caja = (nombre, ...cosas) => { const c = junta(cosas); return junta([n32(c.length + 8), letras(nombre), c]); };
  const llena = (nombre, version, marcas, ...cosas) => caja(nombre, n8(version, marcas >> 16 & 255, marcas >> 8 & 255, marcas & 255), ...cosas);
  const tabla = l => { const r = new Uint8Array(l.length * 4), d = new DataView(r.buffer); l.forEach((v, k) => d.setUint32(k * 4, v)); return r; };
  const MATRIZ = junta([65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824].map(n32));
  /* Descriptores del sonido AAC. */
  const desc = (tag, c) => junta([n8(tag, 0x80, 0x80, 0x80, c.length), c]);
  const ESCALA = 1000;

  /* `pistas`: { video: {w, h, config, trozos}, sonido: {hz, canales, codec, config, trozos} }, con trozos {datos, t, dura, clave} en segundos. */
  LT.armaMP4 = ({ video, sonido }) => {
    const lista = [{ ...video, tipo: 'vide', escala: 90000 }, ...(sonido && sonido.trozos.length ? [{ ...sonido, tipo: 'soun', escala: sonido.hz }] : [])];
    for (const p of lista) {
      const v = p.trozos, paso = p.tipo === 'vide' ? 1 / p.fps : 0;
      p.duras = v.map(x => Math.max(1, Math.round(x.dura * p.escala)));
      if (p.tipo === 'vide') { let a = 0; p.duras = v.map((_, k) => { const b = Math.round((k + 1) * paso * p.escala), d = b - a; a = b; return d; }); }
      // cada bloque de AAC trae 1024 muestras, diga lo que diga el codificador: hay celulares que reportan otra duración
      else if (p.codec === 'aac') p.duras = v.map(() => 1024);
      p.dura = p.duras.reduce((s, x) => s + x, 0);
      // si el codificador entrega cuadros desordenados, se anota cuándo se muestra cada uno
      let d = 0;
      const muestra = v.map((x, k) => { const m = Math.round(x.t * p.escala) - d; d += p.duras[k]; return m; }), base = Math.min(...muestra);
      p.corre = muestra.map(x => x - base);
      p.desorden = p.tipo === 'vide' && p.corre.some(x => x > p.escala * paso * 0.5);
      // el AAC siempre empieza con un bloque de arranque: se salta para que el sonido no quede atrasado
      p.entra = p.desorden ? -base : p.tipo === 'soun' && p.codec === 'aac' ? 1024 : 0;
      p.grupos = [];
    }
    // sonido y video se van alternando cada medio segundo, para que se pueda ver mientras baja
    const orden = [], van = lista.map(() => ({ k: 0, t: 0 }));
    for (;;) {
      let q = -1;
      lista.forEach((p, j) => { if (van[j].k < p.trozos.length && (q < 0 || van[j].t < van[q].t)) q = j; });
      if (q < 0) break;
      const p = lista[q], a = van[q], tope = a.t + 0.5, g = { desde: a.k, n: 0 };
      while (a.k < p.trozos.length && a.t < tope) { a.t += p.duras[a.k] / p.escala; a.k++; g.n++; }
      p.grupos.push(g);
      orden.push([p, g]);
    }
    const total = Math.max(...lista.map(p => p.dura / p.escala));
    const moov = () => caja('moov',
      llena('mvhd', 0, 0, n32(0), n32(0), n32(ESCALA), n32(total * ESCALA), n32(65536), n16(256), n16(0), n32(0), n32(0), MATRIZ, new Uint8Array(24), n32(lista.length + 1)),
      ...lista.map((p, j) => {
        const v = p.tipo === 'vide', dur = p.dura / p.escala * ESCALA, tam = p.trozos.map(x => x.datos.length);
        // tiempos iguales seguidos se anotan una sola vez
        const juntos = l => { const r = []; l.forEach(x => { const u = r[r.length - 1]; if (u && u[1] === x) u[0]++; else r.push([1, x]); }); return r; }, st = juntos(p.duras), ct = p.desorden ? juntos(p.corre) : null, sc = [];
        p.grupos.forEach((g, k) => { if (!sc.length || sc[sc.length - 1][1] !== g.n) sc.push([k + 1, g.n, 1]); });
        const entrada = v
          ? caja('avc1', new Uint8Array(6), n16(1), new Uint8Array(16), n16(p.w), n16(p.h), n32(0x480000), n32(0x480000), n32(0), n16(1), new Uint8Array(32), n16(24), n16(65535), caja('avcC', p.config), ...(p.color ? [caja('colr', letras('nclx'), n16(p.color[0]), n16(p.color[1]), n16(p.color[2]), n8(p.color[3] ? 128 : 0))] : []))
          : caja(p.codec === 'opus' ? 'Opus' : 'mp4a', new Uint8Array(6), n16(1), new Uint8Array(8), n16(p.canales), n16(16), n32(0), n32(p.hz * 65536), p.codec === 'opus' ? caja('dOps', p.config) : llena('esds', 0, 0, desc(3, junta([n16(j + 1), n8(0), desc(4, junta([n8(0x40, 0x15, 0, 0, 0), n32(256000), n32(192000), desc(5, p.config)])), desc(6, n8(2))]))));
        return caja('trak',
          llena('tkhd', 0, 3, n32(0), n32(0), n32(j + 1), n32(0), n32(dur), n32(0), n32(0), n16(0), n16(0), n16(v ? 0 : 256), n16(0), MATRIZ, n32(v ? p.w * 65536 : 0), n32(v ? p.h * 65536 : 0)),
          ...(p.entra ? [caja('edts', llena('elst', 0, 0, n32(1), n32(Math.max(1, dur - (v ? 0 : p.entra / p.escala * ESCALA))), n32(p.entra), n16(1), n16(0)))] : []),
          caja('mdia', llena('mdhd', 0, 0, n32(0), n32(0), n32(p.escala), n32(p.dura), n16(0x55c4), n16(0)), llena('hdlr', 0, 0, n32(0), letras(p.tipo), new Uint8Array(12), letras(v ? 'Video\0' : 'Sonido\0')),
            caja('minf', v ? llena('vmhd', 0, 1, new Uint8Array(8)) : llena('smhd', 0, 0, n32(0)), caja('dinf', llena('dref', 0, 0, n32(1), llena('url ', 0, 1))),
              caja('stbl', llena('stsd', 0, 0, n32(1), entrada), llena('stts', 0, 0, n32(st.length), tabla(st.flat())), ...(ct ? [llena('ctts', 0, 0, n32(ct.length), tabla(ct.flat()))] : []),
                ...(v ? [llena('stss', 0, 0, n32(p.trozos.filter(x => x.clave).length), tabla(p.trozos.map((x, k) => (x.clave ? k + 1 : 0)).filter(Boolean)))] : []),
                llena('stsc', 0, 0, n32(sc.length), tabla(sc.flat())), llena('stsz', 0, 0, n32(0), n32(tam.length), tabla(tam)), llena('stco', 0, 0, n32(p.grupos.length), tabla(p.grupos.map(g => g.en || 0)))))));
      }));
    const ftyp = caja('ftyp', letras('isom'), n32(512), letras('isomiso2avc1mp41')), cab = ftyp.length + moov().length + 8;
    let en = cab;
    for (const [p, g] of orden) { g.en = en; for (let k = 0; k < g.n; k++) en += p.trozos[g.desde + k].datos.length; }
    return new Blob([ftyp, moov(), n32(en - cab + 8), letras('mdat'), ...orden.flatMap(([p, g]) => p.trozos.slice(g.desde, g.desde + g.n).map(x => x.datos))], { type: 'video/mp4' });
  };

  /* ---------- Qué puede este navegador ---------- */
  const VIDEOS = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.42001f'];
  const configVideo = async (w, h, fps) => {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return null;
    for (const codec of VIDEOS) for (const extra of [{ latencyMode: 'quality' }, {}]) {
      const c = { codec, width: w, height: h, bitrate: Math.round(Math.max(6e6, w * h * 6.2)), framerate: fps, avc: { format: 'avc' }, ...extra };
      try { const r = await VideoEncoder.isConfigSupported(c); if (r.supported) return c; } catch { /* prueba con el que sigue */ }
    }
    return null;
  };
  const configSonido = async (hz, canales) => {
    if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return null;
    for (const [codec, bitrate] of [['mp4a.40.2', 192000], ['mp4a.40.2', 128000]]) {
      const c = { codec, sampleRate: hz, numberOfChannels: canales, bitrate };
      try { const r = await AudioEncoder.isConfigSupported(c); if (r.supported) return c; } catch { /* prueba con el que sigue */ }
    }
    return null;
  };
  /* ¿Se puede sacar así, con o sin sonido? */
  LT.puedePelicula = async (w, h, conSonido) => !!(await configVideo(w, h, 30)) && (!conSonido || !!(await configSonido(48000, 2)));

  const bytes = d => (d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)));
  const COLORES = { bt709: 1, bt470bg: 5, smpte170m: 6, 'iec61966-2-1': 13, bt2020: 9, 'bt2020-ncl': 9 };
  const FRECUENCIAS = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];

  /* `o`: lienzo, pinta(t, k), desde, hasta, fps, sonido (AudioBuffer o nada), seguido (el sonido no baja al final), avance(de 0 a 1), sigue(). Devuelve { video, ext } o null si se paró. */
  LT.hazPelicula = async o => {
    const { lienzo, desde, hasta, fps = 30 } = o, w = lienzo.width, h = lienzo.height, cv = await configVideo(w, h, fps);
    if (!cv) throw new Error('sin codificador de video');
    let falla = null;
    const video = { w, h, fps, config: null, trozos: [] }, sale = (pista, x, m) => {
      const d = new Uint8Array(x.byteLength);
      x.copyTo(d);
      pista.trozos.push({ datos: d, t: x.timestamp / 1e6, dura: (x.duration || 0) / 1e6, clave: x.type === 'key' });
      const c = m && m.decoderConfig && m.decoderConfig.description;
      if (c && !pista.config) pista.config = bytes(c);
      // de qué manera se guardaron los colores: así se ven iguales en todas partes
      const q = m && m.decoderConfig && m.decoderConfig.colorSpace, n = q && [COLORES[q.primaries], COLORES[q.transfer], q.matrix === 'rgb' ? 0 : COLORES[q.matrix]];
      if (n && !pista.color && n.every(v => v != null)) pista.color = [...n, q.fullRange];
    };
    const enc = new VideoEncoder({ output: (x, m) => sale(video, x, m), error: e => { falla = e; } });
    enc.configure(cv);

    let sonido = null, encS = null;
    try {
      if (o.sonido) {
        const s = o.sonido, hz = s.sampleRate, cs = await configSonido(hz, 2);
        if (!cs) throw new Error('sin codificador de sonido');
        sonido = { hz, canales: 2, codec: 'aac', config: null, trozos: [] };
        encS = new AudioEncoder({ output: (x, m) => sale(sonido, x, m), error: e => { falla = e; } });
        encS.configure(cs);
        const a = Math.floor(desde * hz), n = Math.min(s.length - a, Math.round((hasta - desde) * hz)), izq = s.getChannelData(0), der = s.numberOfChannels > 1 ? s.getChannelData(1) : izq, N = 4096, suave = Math.round(hz * 0.02), baja = Math.round(hz * (o.seguido ? 0.012 : Math.min(0.35, (hasta - desde) * 0.05)));
        for (let k = 0; k < n; k += N) {
          const m = Math.min(N, n - k), d = new Float32Array(m * 2);
          for (let j = 0; j < m; j++) { const q = k + j, v = Math.min(1, q / suave, (n - q) / baja); d[j] = (izq[a + q] || 0) * v; d[m + j] = (der[a + q] || 0) * v; }
          const x = new AudioData({ format: 'f32-planar', sampleRate: hz, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(k / hz * 1e6), data: d });
          encS.encode(x);
          x.close();
          if (encS.encodeQueueSize > 40) await LT.respira();
          if (falla) throw falla;
        }
      }
      const total = Math.max(1, Math.round((hasta - desde) * fps));
      let reloj = performance.now();
      for (let k = 0; k < total; k++) {
        if (!o.sigue()) return null;
        LT.cuadroNuevo();
        await o.pinta(desde + k / fps, k);
        const f = new VideoFrame(lienzo, { alpha: 'discard', timestamp: Math.round(k * 1e6 / fps), duration: Math.round(1e6 / fps) });
        enc.encode(f, { keyFrame: k % (fps * 2) === 0 });
        f.close();
        if (falla) throw falla;
        // no se le amontona trabajo al codificador, y la página sigue respondiendo
        while (enc.encodeQueueSize > 8 && !falla) await new Promise(r => setTimeout(r, 2));
        if (performance.now() - reloj > 24) { o.avance((k + 1) / total); await LT.respira(); reloj = performance.now(); }
      }
      await enc.flush();
      if (encS) await encS.flush();
      if (falla) throw falla;
      if (!video.config || !video.trozos.length) throw new Error('el video salió vacío');
      if (sonido && !sonido.config) { const i = FRECUENCIAS.indexOf(sonido.hz); sonido.config = n8(2 << 3 | i >> 1, (i & 1) << 7 | 2 << 3); }
      return { video: LT.armaMP4({ video, sonido }), ext: 'mp4' };
    } finally {
      for (const x of [enc, encS]) if (x && x.state !== 'closed') try { x.close(); } catch { /* ya estaba cerrado */ }
    }
  };
})();
