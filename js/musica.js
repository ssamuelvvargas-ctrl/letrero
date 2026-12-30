'use strict';
/* Letrero: de dónde sale la canción y qué hora marca.
   Las tres clases responden a lo mismo: tiempo, total, sonando, reproducir(), pausar(), ir(). */
(() => {
  const LT = Letrero;
  const { lim } = LT;

  class Musica {
    constructor() { this.total = 0; this.aviso = () => {}; this.lista = Promise.resolve(); }
    get tiempo() { return 0; }
    get sonando() { return false; }
    async reproducir() {}
    pausar() {}
    ir() {}
    nivel() { return 0; }
    pistas() { return []; }
    cerrar() {}
  }

  /* De la medida del sonido salen el golpe de los graves (de 0 a 1) y las barras, de graves a agudos. */
  LT.nivelDe = (buf, memo) => {
    let s = 0;
    for (let k = 1; k < 7; k++) s += buf[k];
    s /= 6 * 255;
    memo.media = (memo.media ?? s) * 0.965 + s * 0.035;
    memo.pulso = Math.max(lim((s - memo.media * 1.06) * 7), (memo.pulso || 0) * 0.85);
    return memo.pulso;
  };
  LT.espectroDe = (buf, n = 40) => {
    const r = [];
    for (let k = 0; k < n; k++) {
      const a = Math.floor(1.5 * Math.pow(100, k / n)), b = Math.max(a + 1, Math.floor(1.5 * Math.pow(100, (k + 1) / n)));
      let s = 0;
      for (let j = a; j < b; j++) s += buf[j] || 0;
      r.push(Math.pow(s / (b - a) / 255, 1.5));
    }
    return r;
  };

  /* ---------- Archivo de la persona (o la muestra) ---------- */
  LT.Archivo = class extends Musica {
    constructor(url, video) {
      super();
      const a = this.a = document.createElement(video ? 'video' : 'audio');
      if (video) { a.playsInline = true; a.setAttribute('playsinline', ''); a.className = 'escondido'; document.body.append(a); }
      a.preload = 'auto';
      a.src = url;
      this.url = url;
      this.lista = new Promise((bien, mal) => {
        a.addEventListener('loadedmetadata', () => { this.total = isFinite(a.duration) ? a.duration : 0; if (a.videoWidth) { this.video = a; a.currentTime = 0.01; } bien(); }, { once: true });
        a.addEventListener('error', () => mal(new Error(video ? 'Este video no se pudo abrir aquí. Prueba con un MP4.' : 'Este archivo no se pudo abrir. Prueba con un MP3, M4A o WAV.')), { once: true });
      });
      this.lista.catch(() => {});
      a.addEventListener('durationchange', () => { if (isFinite(a.duration)) { this.total = a.duration; this.aviso(); } });
      for (const ev of ['play', 'pause', 'ended', 'seeked', 'loadeddata']) a.addEventListener(ev, () => this.aviso(ev));
      a.load();
    }
    get tiempo() { return this.a.currentTime; }
    get sonando() { return !this.a.paused && !this.a.ended; }
    /* El sonido pasa por aquí para medir el ritmo y para que el video grabado lo lleve. */
    conecta() {
      if (this.ctx !== undefined) return;
      this.ctx = null;
      if (location.protocol === 'file:') return;
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
        const C = window.AudioContext || window.webkitAudioContext, ctx = new C(), s = ctx.createMediaElementSource(this.a);
        s.connect(ctx.destination);
        this.an = ctx.createAnalyser();
        this.an.fftSize = 512;
        this.an.smoothingTimeConstant = 0.45;
        this.buf = new Uint8Array(this.an.frequencyBinCount);
        s.connect(this.an);
        this.salida = ctx.createMediaStreamDestination();
        s.connect(this.salida);
        this.ctx = ctx;
      } catch { this.ctx = null; }
    }
    async reproducir() {
      this.conecta();
      const r = this.ctx && this.ctx.state !== 'running' ? this.ctx.resume().catch(() => {}) : null;
      const p = this.a.play();
      await r;
      await p;
    }
    pausar() { this.a.pause(); }
    ir(t) { this.a.currentTime = lim(t, 0, Math.max(0, (this.total || 1e9) - 0.05)); }
    esperaSalto() {
      return new Promise(r => {
        if (!this.a.seeking) return r();
        this.a.addEventListener('seeked', () => r(), { once: true });
        setTimeout(r, 1500);
      });
    }
    nivel() {
      if (!this.an || !this.sonando) return 0;
      this.an.getByteFrequencyData(this.buf);
      return LT.nivelDe(this.buf, this);
    }
    /* Las barras de sonido: de graves a agudos, de 0 a 1. */
    espectro(n = 40) {
      if (!this.an || !this.sonando) return null;
      this.an.getByteFrequencyData(this.buf);
      return LT.espectroDe(this.buf, n);
    }
    pistas() { return this.salida ? this.salida.stream.getAudioTracks() : []; }
    cerrar() {
      this.aviso = () => {};
      this.a.pause();
      this.a.removeAttribute('src');
      this.a.load();
      this.a.remove();
      if (this.ctx) this.ctx.close().catch(() => {});
      if (this.url.startsWith('blob:')) URL.revokeObjectURL(this.url);
    }
  };

  /* ---------- La canción suena en otra app: aquí solo corre el reloj ---------- */
  LT.Reloj = class extends Musica {
    constructor(total = 210) { super(); this.total = total; this.base = 0; this.marca = null; }
    get tiempo() {
      const t = this.marca == null ? this.base : this.base + (performance.now() - this.marca) / 1000;
      if (this.total && t >= this.total && this.marca != null) { this.base = this.total; this.marca = null; queueMicrotask(() => this.aviso('ended')); }
      return this.total ? Math.min(t, this.total) : t;
    }
    get sonando() { return this.marca != null; }
    async reproducir() { if (this.marca == null) { if (this.total && this.base >= this.total - 0.05) this.base = 0; this.marca = performance.now(); this.aviso('play'); } }
    pausar() { if (this.marca != null) { this.base = this.tiempo; this.marca = null; this.aviso('pause'); } }
    ir(t) { this.base = lim(t, 0, this.total || 1e9); if (this.marca != null) this.marca = performance.now(); this.aviso('seeked'); }
  };

  /* ---------- YouTube ---------- */
  LT.idYouTube = link => {
    const s = String(link || '').trim();
    if (/^[\w-]{11}$/.test(s)) return { id: s, t: 0, alto: false };
    let u;
    try { u = new URL(/^https?:/i.test(s) ? s : 'https://' + s); } catch { return null; }
    const casa = u.hostname.replace(/^(www|m|music)\./, '');
    let id = '';
    if (casa === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (casa === 'youtube.com' || casa === 'youtube-nocookie.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/) || [])[1] || '';
    if (!/^[\w-]{11}$/.test(id)) return null;
    const m = (u.searchParams.get('t') || u.searchParams.get('start') || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
    return { id, alto: /\/shorts\//.test(u.pathname), t: m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0 };
  };

  let api = null;
  const cargarApi = () => api || (api = new Promise((bien, mal) => {
    if (window.YT && window.YT.Player) return bien(window.YT);
    window.onYouTubeIframeAPIReady = () => bien(window.YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { api = null; mal(new Error('No pude abrir YouTube. Revisa tu internet y vuelve a intentar.')); };
    document.head.append(s);
  }));
  const FALLAS = {
    2: 'Ese link no es de un video de YouTube.',
    5: 'YouTube no pudo reproducir este video aquí. Prueba con otra versión.',
    100: 'Ese video ya no existe o es privado.',
    101: 'YouTube no deja reproducir este video fuera de su sitio. Busca la misma canción con la palabra «lyrics» o «audio» y pega ese link.',
    150: 'YouTube no deja reproducir este video fuera de su sitio. Busca la misma canción con la palabra «lyrics» o «audio» y pega ese link.',
    153: 'YouTube no reconoce esta página. Ábrela con el iniciador del programa, no con doble clic en index.html.'
  };
  LT.YouTube = class extends Musica {
    constructor(id, caja) {
      super();
      this.id = id;
      this.est = -1;
      this.base = 0;
      this.marca = performance.now();
      this.lista = cargarApi().then(YT => new Promise((bien, mal) => {
        const d = document.createElement('div');
        caja.replaceChildren(d);
        this.p = new YT.Player(d, {
          videoId: id, width: '100%', height: '100%',
          playerVars: { playsinline: 1, rel: 0, origin: location.origin },
          events: {
            onReady: () => {
              const v = this.p.getVideoData ? this.p.getVideoData() || {} : {};
              this.titulo = v.title || '';
              this.autor = v.author || '';
              this.total = this.p.getDuration() || 0;
              this.vivo = true;
              bien();
            },
            onStateChange: ev => {
              this.est = ev.data;
              this.total = this.p.getDuration() || this.total;
              this.base = this.p.getCurrentTime();
              this.marca = performance.now();
              if (ev.data === 1 && this.pend != null) {
                const t = this.pend;
                this.pend = null;
                if (Math.abs(this.base - t) > 1) this.ir(t);
              }
              this.aviso(ev.data === 1 ? 'play' : ev.data === 0 ? 'ended' : 'pause');
            },
            // en muchos celulares el primer toque tiene que ser sobre el video
            onAutoplayBlocked: () => { this.falla && this.falla(new Error('Toca el video para que empiece. Después ya puedes usar los botones de aquí.')); },
            onError: ev => { const f = new Error(FALLAS[ev.data] || 'YouTube no pudo reproducir este video.'); mal(f); this.falla && this.falla(f); }
          }
        });
      }));
      this.lista.catch(() => {});
    }
    /* YouTube solo dice la hora cada tanto; en medio la llevamos nosotros. */
    get tiempo() {
      if (!this.vivo) return this.base;
      if (this.pend != null) return this.pend;
      const r = this.p.getCurrentTime(), ya = performance.now();
      if (this.est !== 1) return r;
      const mia = this.base + (ya - this.marca) / 1000;
      if (r !== this.ultima) {
        this.ultima = r;
        this.base = Math.abs(mia - r) > 0.4 ? r : mia + (r - mia) * 0.15;
        this.marca = ya;
        return this.base;
      }
      return Math.min(mia, r + 1.2);
    }
    /* Título y canal del video, para buscar la letra. */
    async datos() {
      try {
        const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + this.id));
        if (r.ok) { const j = await r.json(); return LT.limpiarTitulo(j.title || this.titulo, j.author_name || this.autor); }
      } catch { /* quedan los datos del reproductor */ }
      return LT.limpiarTitulo(this.titulo, this.autor);
    }
    get sonando() { return this.est === 1; }
    async reproducir() {
      if (!this.vivo) return;
      if (this.pend != null) this.p.seekTo(this.pend, true);
      this.p.playVideo();
      clearTimeout(this.espera);
      this.espera = setTimeout(() => { if (this.vivo && (this.est === -1 || this.est === 5) && this.falla) this.falla(new Error('Toca el video para que empiece. Después ya puedes usar los botones de aquí.')); }, 2200);
    }
    pausar() { if (this.vivo) this.p.pauseVideo(); }
    ir(t) {
      if (!this.vivo) return;
      // si el video no ha empezado o ya terminó, moverlo lo pone a sonar solo: se guarda el momento para cuando le den play
      if (this.est === -1 || this.est === 5 || this.est === 0) { this.pend = t; return; }
      this.p.seekTo(t, true);
      this.base = t;
      this.marca = performance.now();
      this.ultima = undefined;
    }
    cerrar() { this.aviso = () => {}; this.vivo = false; try { this.p.destroy(); } catch { /* ya no estaba */ } }
  };

  /* ---------- Datos que trae el archivo: título, artista, letra y carátula ---------- */
  const texto = (b, enc) => {
    const tipos = ['windows-1252', 'utf-16le', 'utf-16be', 'utf-8'];
    let t = tipos[enc] || 'utf-8';
    if (enc === 1) { if (b[0] === 0xFE && b[1] === 0xFF) t = 'utf-16be'; if ((b[0] === 0xFE && b[1] === 0xFF) || (b[0] === 0xFF && b[1] === 0xFE)) b = b.subarray(2); }
    return new TextDecoder(t).decode(b);
  };
  const corte = (b, desde, enc) => {
    const doble = enc === 1 || enc === 2;
    for (let k = desde; k < b.length; k += doble ? 2 : 1) if (!b[k] && (!doble || !b[k + 1])) return [k, k + (doble ? 2 : 1)];
    return [b.length, b.length];
  };
  const limpio = s => s.replace(/\0+$/, '').replace(/\0/g, ' / ').trim();
  const u32 = (b, k) => b[k] * 16777216 + (b[k + 1] << 16) + (b[k + 2] << 8) + b[k + 3];
  const imagen = (b, tipo) => new Blob([b], { type: /png/i.test(tipo) || (b[0] === 0x89 && b[1] === 0x50) ? 'image/png' : 'image/jpeg' });

  const leerID3 = b => {
    const r = {}, v = b[3], junto = k => (b[k] & 127) << 21 | (b[k + 1] & 127) << 14 | (b[k + 2] & 127) << 7 | (b[k + 3] & 127);
    let d = b.subarray(10, 10 + junto(6)), k = 0;
    if (b[5] & 128 && v < 4) { const s = []; for (let j = 0; j < d.length; j++) { s.push(d[j]); if (d[j] === 255 && d[j + 1] === 0) j++; } d = new Uint8Array(s); }
    if (b[5] & 64) k = v === 4 ? ((d[0] & 127) << 21 | (d[1] & 127) << 14 | (d[2] & 127) << 7 | (d[3] & 127)) : u32(d, 0) + 4;
    const cab = v === 2 ? 6 : 10;
    while (k + cab < d.length && d[k]) {
      const id = String.fromCharCode(...d.subarray(k, k + (v === 2 ? 3 : 4)));
      const n = v === 2 ? (d[k + 3] << 16) + (d[k + 4] << 8) + d[k + 5] : v === 4 ? ((d[k + 4] & 127) << 21 | (d[k + 5] & 127) << 14 | (d[k + 6] & 127) << 7 | (d[k + 7] & 127)) : u32(d, k + 4);
      if (n <= 0 || k + cab + n > d.length) break;
      const f = d.subarray(k + cab, k + cab + n), enc = f[0];
      if (id === 'TIT2' || id === 'TT2') r.titulo = limpio(texto(f.subarray(1), enc));
      else if (id === 'TPE1' || id === 'TP1') r.artista = limpio(texto(f.subarray(1), enc));
      else if (id === 'USLT' || id === 'ULT') { const [, q] = corte(f, 4, enc); r.letra = r.letra || texto(f.subarray(q), enc).replace(/\0/g, ''); }
      else if (id === 'TXXX' || id === 'TXX') { const [a, q] = corte(f, 1, enc); if (/lyrics|letra|uslt/i.test(texto(f.subarray(1, a), enc))) r.letra = r.letra || texto(f.subarray(q), enc).replace(/\0/g, ''); }
      else if (id === 'SYLT' && f[4] === 2) {
        let [, q] = corte(f, 6, enc);
        const filas = [];
        while (q < f.length) { const [a, z] = corte(f, q, enc); if (z + 4 > f.length) break; const ms = u32(f, z); filas.push(`[${Math.floor(ms / 60000)}:${((ms % 60000) / 1000).toFixed(2).padStart(5, '0')}]${texto(f.subarray(q, a), enc).trim()}`); q = z + 4; }
        if (filas.length > 2) r.letra = filas.join('\n');
      } else if ((id === 'APIC' || id === 'PIC') && !r.caratula) {
        let q = 1, tipo = '';
        if (id === 'PIC') { tipo = String.fromCharCode(f[1], f[2], f[3]); q = 4; } else { while (f[q]) tipo += String.fromCharCode(f[q++]); q++; }
        const [, z] = corte(f, q + 1, enc);
        r.caratula = imagen(f.slice(z), tipo);
      }
      k += cab + n;
    }
    return r;
  };
  const leerMP4 = b => {
    const r = {};
    const hijos = (desde, hasta, f) => {
      let k = desde;
      while (k + 8 <= hasta) {
        let n = u32(b, k), cab = 8;
        if (n === 1) { n = u32(b, k + 8) * 4294967296 + u32(b, k + 12); cab = 16; }
        if (n === 0) n = hasta - k;
        if (n < 8) break;
        f(String.fromCharCode(b[k + 4], b[k + 5], b[k + 6], b[k + 7]), k + cab, Math.min(hasta, k + n));
        k += n;
      }
    };
    const baja = (id, a, z) => {
      if (id === 'moov' || id === 'udta') hijos(a, z, baja);
      else if (id === 'meta') hijos(a + 4, z, baja);
      else if (id === 'ilst') hijos(a, z, (que, x, y) => hijos(x, y, (d, p, q) => {
        if (d !== 'data') return;
        const v = b.subarray(p + 8, q), t = () => new TextDecoder().decode(v).trim();
        if (que === '\u00A9nam') r.titulo = t();
        else if (que === '\u00A9ART') r.artista = t();
        else if (que === '\u00A9lyr') r.letra = t();
        else if (que === 'covr' && !r.caratula) r.caratula = imagen(v.slice(), '');
      }));
    };
    hijos(0, b.length, baja);
    return r;
  };
  const leerFLAC = b => {
    const r = {}, le = k => b[k] + (b[k + 1] << 8) + (b[k + 2] << 16) + b[k + 3] * 16777216;
    let k = 4, fin = false;
    while (!fin && k + 4 < b.length) {
      fin = !!(b[k] & 128);
      const tipo = b[k] & 127, n = (b[k + 1] << 16) + (b[k + 2] << 8) + b[k + 3];
      let q = k + 4;
      if (tipo === 4) {
        q += 4 + le(q);
        let c = le(q);
        q += 4;
        while (c-- > 0 && q < k + 4 + n) {
          const l = le(q), s = new TextDecoder().decode(b.subarray(q + 4, q + 4 + l)), p = s.indexOf('='), id = s.slice(0, p).toUpperCase(), val = s.slice(p + 1).trim();
          if (id === 'TITLE') r.titulo = val; else if (id === 'ARTIST') r.artista = val; else if (/^(SYNCED|UNSYNCED)?LYRICS$/.test(id)) r.letra = val;
          q += 4 + l;
        }
      } else if (tipo === 6 && !r.caratula) {
        q += 4;
        const m = u32(b, q), mime = new TextDecoder().decode(b.subarray(q + 4, q + 4 + m));
        q += 4 + m;
        q += 4 + u32(b, q) + 16;
        r.caratula = imagen(b.slice(q + 4, q + 4 + u32(b, q)), mime);
      }
      k += 4 + n;
    }
    return r;
  };
  /* Nombres que pone el celular o la app, no la canción: IMG 1234, VID-2026…, Snaptik… */
  const SIN_NOMBRE = /^(img|vid|mov|dsc|pxl|rpreplay|screen|grabaci[oó]n|video|whatsapp|snaptik|ssstik|tiktok|copy|trim|lv 0|[\d\W_]+$)/i;
  LT.leerArchivo = async archivo => {
    let r = {};
    // un video largo no se carga entero en memoria solo para leerle el título
    if (archivo.size < 6e7) try {
      const b = new Uint8Array(await archivo.arrayBuffer()), m = String.fromCharCode(...b.subarray(0, 12));
      if (m.startsWith('ID3')) r = leerID3(b);
      else if (m.slice(4, 8) === 'ftyp') r = leerMP4(b);
      else if (m.startsWith('fLaC')) r = leerFLAC(b);
    } catch { r = {}; }
    if (!r.titulo) {
      const n = archivo.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').replace(/^\d{1,3}[\s.-]+/, '').trim(), d = LT.limpiarTitulo(n);
      r.titulo = SIN_NOMBRE.test(n) ? '' : d.titulo;
      r.artista = r.artista || d.artista;
    }
    return r;
  };

  /* Separa «Artista - Canción (Official Video)» en dos datos limpios. */
  LT.limpiarTitulo = (titulo, autor = '') => {
    let t = titulo.replace(/[([{][^)\]}]*\b(official|oficial|video|v[ií]deo|audio|lyrics?|letra|visuali[sz]er|hd|hq|4k|remaster(ed|izado)?|karaoke|clip|en vivo|live)\b[^)\]}]*[)\]}]/gi, ' ')
      .replace(/\b(official (music )?video|video oficial|lyric video|audio oficial|con letra)\b/gi, ' ').replace(/\s*[|•].*$/, '').replace(/\s+/g, ' ').trim();
    const a = autor.replace(/\s*-\s*topic$/i, '').replace(/vevo$/i, '').trim(), p = t.split(/\s+[-–—]\s+/);
    if (p.length > 1) return { artista: p[0].trim(), titulo: p.slice(1).join(' - ').replace(/^["“«]|["”»]$/g, '').trim() };
    return { artista: a, titulo: t.replace(/^["“«]|["”»]$/g, '').trim() || titulo };
  };

  /* ---------- Servicios abiertos: letra y carátula ---------- */
  /* «BAD BUNNY x PJ SIN SUELA x ÑEJO» → «BAD BUNNY» */
  LT.primerArtista = a => String(a || '').split(/\s+(?:x|ft\.?|feat\.?|featuring|con|vs\.?|and|y)\s+|\s*[,&/;+]\s*/i)[0].trim();
  const plano = s => String(s || '').replace(/[¿?¡!"“”«»()[\]{}]/g, ' ').replace(/\s+/g, ' ').trim();
  const igual = s => plano(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pideLrc = async (que, datos) => {
    for (let k = 0; ; k++) {
      const r = await fetch(`https://lrclib.net/api/${que}?` + new URLSearchParams(datos), { headers: { 'Lrclib-Client': 'Letrero 1.0 (uso personal)' } });
      if (r.ok) return r.json();
      if (r.status === 404) return null;
      // si se le pregunta muy seguido pide esperar un poco
      if ((r.status !== 429 && r.status !== 503) || k > 2) throw new Error('El buscador de letras no respondió (' + r.status + '). Intenta de nuevo en un momento.');
      await new Promise(z => setTimeout(z, 1200 * (k + 1)));
    }
  };
  const sirven = l => (l || []).filter(x => x && !x.instrumental && (x.syncedLyrics || x.plainLyrics));
  const pideLetra = async consulta => sirven(await pideLrc('search', { q: consulta }));
  /* Prueba de lo más exacto a lo más suelto: con todos los artistas juntos muchas veces no aparece.
     `suya` dice si el resultado es de ese artista, para no poner la letra de otra canción que se llama igual. */
  LT.buscarLetra = async (titulo, artista, total) => {
    const uno = LT.primerArtista(artista), corto = titulo.replace(/\s*[([].*$/, '').replace(/\s+(?:ft|feat)\.?\s.*$/i, ''), partes = titulo.split(/\s+x\s+/i);
    const intentos = [...new Set([[titulo, artista], [titulo, uno], [corto, uno], partes.length > 1 ? [partes[0], ''] : null, [corto, '']].filter(Boolean).map(x => plano(x.join(' '))))].filter(Boolean);
    let lista = [];
    for (const q of intentos) {
      const r = await pideLetra(q);
      if (r.some(x => x.syncedLyrics)) { lista = r; break; }
      if (!lista.length) lista = r;
    }
    const lejos = x => (total ? Math.min(60, Math.abs((x.duration || 0) - total)) : 0), suya = x => !uno || igual(x.artistName).includes(igual(uno));
    // el video oficial suele durar más que el disco: se busca si hay letra hecha para esa duración
    if (total && uno && lista.length && !lista.some(x => x.syncedLyrics && suya(x) && lejos(x) < 3)) {
      const datos = { track_name: plano(corto), artist_name: uno };
      const [otras, justa] = await Promise.all([pideLrc('search', datos).catch(() => null), pideLrc('get', { ...datos, duration: Math.round(total) }).catch(() => null)]), hay = new Set(lista.map(x => x.id));
      lista = [...lista, ...sirven([justa, ...(otras || [])]).filter(x => x.id == null || !hay.has(x.id) && hay.add(x.id))];
    }
    return lista.sort((a, b) => (!!b.syncedLyrics - !!a.syncedLyrics) || suya(b) - suya(a) || lejos(a) - lejos(b)).slice(0, 10)
      .map(x => ({ titulo: x.trackName || x.name || '', artista: x.artistName || '', disco: x.albumName || '', dura: x.duration || 0, conTiempo: !!x.syncedLyrics, suya: suya(x), letra: x.syncedLyrics || x.plainLyrics }));
  };
  /* MusicBrainz contesta «ocupado» muchas veces: se insiste cada vez más espaciado.
     `sigue` corta la búsqueda si la persona ya cambió de canción. */
  const ESPERAS = [1300, 1800, 2600, 4000, 6000, 9000, 13000];
  LT.buscarCaratula = async (titulo, artista, sigue = () => true) => {
    const l = s => plano(s).replace(/\\/g, ' ').trim(), uno = LT.primerArtista(artista), corto = titulo.replace(/\s*[([].*$/, '') || titulo;
    const pide = async (que, consulta) => {
      for (let k = 0; ; k++) {
        const r = await fetch(`https://musicbrainz.org/ws/2/${que}?` + new URLSearchParams({ query: consulta, fmt: 'json', limit: '8' }));
        if (r.ok) return r.json();
        if (r.status !== 503 || k >= ESPERAS.length) throw new Error('El archivo de carátulas está ocupado. Intenta en un minuto o elige una imagen tuya.');
        await new Promise(z => setTimeout(z, ESPERAS[k]));
        if (!sigue()) throw new Error('');
      }
    };
    const de = uno ? ` AND artist:"${l(uno)}"` : '', grupos = [], suma = g => { if (g && !grupos.includes(g)) grupos.push(g); };
    for (const x of (await pide('recording', `recording:"${l(corto)}"${de}`)).recordings || []) for (const d of x.releases || []) suma(d['release-group'] && d['release-group'].id);
    if (!grupos.length) for (const x of (await pide('release-group', `releasegroup:"${l(corto)}"${de}`))['release-groups'] || []) suma(x.id);
    for (const g of grupos.slice(0, 6)) {
      try { const i = await fetch('https://coverartarchive.org/release-group/' + g + '/front-500'); if (i.ok) return await i.blob(); } catch { /* sigue con la próxima */ }
    }
    throw new Error('No encontré la carátula de esta canción. Elige una imagen tuya.');
  };
})();
