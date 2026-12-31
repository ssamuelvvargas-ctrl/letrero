'use strict';
/* Letrero: encuentra el ritmo de la canción para que la letra, el fondo y los efectos se muevan con ella.
   Con un archivo lo saca del sonido; con YouTube o Spotify, que no dejan oír, lo marca la persona tocando al compás.
   El resultado es siempre igual: { bpm, golpes, fuerza, fase, picos }. */
(() => {
  const LT = Letrero;
  const { lim } = LT;

  /* ---------- Transformada rápida, para separar graves y agudos ---------- */
  const FFT = LT.FFT = n => {
    const cos = new Float32Array(n / 2), sen = new Float32Array(n / 2), vuelta = new Uint32Array(n), bits = Math.log2(n);
    for (let k = 0; k < n / 2; k++) { cos[k] = Math.cos(2 * Math.PI * k / n); sen[k] = Math.sin(2 * Math.PI * k / n); }
    for (let k = 0; k < n; k++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((k >> b) & 1) << (bits - 1 - b); vuelta[k] = r; }
    return (re, im) => {
      for (let k = 0; k < n; k++) { const j = vuelta[k]; if (j > k) { let x = re[k]; re[k] = re[j]; re[j] = x; x = im[k]; im[k] = im[j]; im[j] = x; } }
      for (let m = 2; m <= n; m <<= 1) {
        const h = m >> 1, paso = n / m;
        for (let a = 0; a < n; a += m) for (let k = 0, w = 0; k < h; k++, w += paso) {
          const i = a + k, j = i + h, r = re[j] * cos[w] + im[j] * sen[w], s = im[j] * cos[w] - re[j] * sen[w];
          re[j] = re[i] - r; im[j] = im[i] - s; re[i] += r; im[i] += s;
        }
      }
    };
  };

  /* Suelta el hilo cada tanto para que la página no se trabe mientras se analiza. */
  const canal = typeof MessageChannel !== 'undefined' ? new MessageChannel() : null, cola = [];
  if (canal) canal.port1.onmessage = () => { const f = cola.shift(); if (f) f(); };
  LT.respira = () => new Promise(r => { if (!canal) return setTimeout(r); cola.push(r); canal.port2.postMessage(0); });

  /* El sonido de un archivo, ya abierto. `hz` baja la calidad cuando solo se quiere medir. */
  LT.abreSonido = async (blob, hz, canales = 2) => {
    const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    // de un video grande se saca primero el sonido, para no abrirlo entero
    const solo = await LT.soloSonido(blob).catch(() => null);
    if (solo) try {
      const s = await decodifica(C, await solo.blob.arrayBuffer(), hz, canales), k = Math.round(solo.corre * s.sampleRate);
      if (s.duration > 0.5) return k ? corre(s, k) : s;
    } catch { /* se intenta con el archivo completo */ }
    return decodifica(C, await blob.arrayBuffer(), hz, canales);
  };
  /* Quita `k` muestras del comienzo; si es negativo, agrega silencio. */
  const corre = (s, k) => {
    const n = Math.max(1, s.length - k), r = new AudioBuffer({ length: n, numberOfChannels: s.numberOfChannels, sampleRate: s.sampleRate });
    for (let c = 0; c < s.numberOfChannels; c++) r.copyToChannel(k > 0 ? s.getChannelData(c).subarray(k) : s.getChannelData(c), c, Math.max(0, -k));
    return r;
  };
  const decodifica = (C, datos, hz, canales) => {
    let ctx;
    try { ctx = new C(canales, 1, hz); } catch { ctx = new C(canales, 1, 44100); }
    return new Promise((bien, mal) => { const r = ctx.decodeAudioData(datos, bien, e => mal(e || new Error('No se pudo leer el sonido.'))); if (r && r.then) r.then(bien, mal); });
  };

  /* ---------- Del sonido a los golpes ---------- */
  const N = 1024, SALTO = 256, BORDES = [30, 105, 200, 400, 800, 1600, 3200, 6400, 10800], PESO = [2.4, 1.5, 0.9, 0.8, 0.8, 0.8, 0.7, 0.55];

  LT.analizaRitmo = async (sonido, sigue = () => true) => {
    const hz = sonido.sampleRate, largo = sonido.length, a = sonido.getChannelData(0), b = sonido.numberOfChannels > 1 ? sonido.getChannelData(1) : a, fps = hz / SALTO, cuadros = Math.floor((largo - N) / SALTO);
    if (cuadros < fps * 4) return null;
    let reloj = performance.now();
    const turno = async () => { if (performance.now() - reloj > 14) { await LT.respira(); reloj = performance.now(); } };

    // la onda, para la línea de tiempo
    const COL = Math.min(1600, Math.ceil(largo / hz * 8)), picos = new Float32Array(COL), paso = largo / COL;
    for (let k = 0; k < COL; k++) {
      let s = 0, n = 0;
      for (let j = Math.floor(k * paso), z = Math.min(largo, Math.floor((k + 1) * paso)); j < z; j += 5) { const v = (a[j] + b[j]) / 2; s += v * v; n++; }
      picos[k] = Math.sqrt(s / Math.max(1, n));
      if (!(k % 100)) { await turno(); if (!sigue()) return null; }
    }
    const alto = [...picos].sort((x, y) => x - y)[Math.floor(COL * 0.97)] || 1;
    for (let k = 0; k < COL; k++) picos[k] = Math.min(1, picos[k] / alto);

    // cuánto sube cada franja de sonido de un cuadro al siguiente: ahí hay un golpe
    const fft = FFT(N), re = new Float32Array(N), im = new Float32Array(N), ventana = Float32Array.from({ length: N }, (_, k) => 0.5 - 0.5 * Math.cos(2 * Math.PI * k / N));
    const B = PESO.length, corte = BORDES.map(f => Math.min(N / 2 - 1, Math.max(1, Math.round(f * N / hz)))), nivel = Array.from({ length: B }, () => new Float32Array(cuadros + 1));
    for (let q = 0; q < cuadros; q += 2) {
      // dos cuadros por vuelta: uno va en la parte real y el otro en la imaginaria
      const i = q * SALTO, j = i + SALTO;
      for (let k = 0; k < N; k++) { re[k] = (a[i + k] + b[i + k]) * ventana[k]; im[k] = ((a[j + k] || 0) + (b[j + k] || 0)) * ventana[k]; }
      fft(re, im);
      for (let f = 0; f < B; f++) {
        let u = 0, v = 0;
        for (let k = corte[f]; k < Math.max(corte[f] + 1, corte[f + 1]); k++) { const x = re[k], y = im[k], x2 = re[N - k], y2 = im[N - k]; u += (x + x2) ** 2 + (y - y2) ** 2; v += (y + y2) ** 2 + (x2 - x) ** 2; }
        nivel[f][q] = u;
        nivel[f][q + 1] = v;
      }
      if (!(q & 63)) { await turno(); if (!sigue()) return null; }
    }
    const sube = new Float32Array(cuadros), graves = new Float32Array(cuadros);
    for (let f = 0; f < B; f++) {
      const x = nivel[f];
      let media = 0;
      for (let k = 0; k < cuadros; k++) media += x[k];
      media = media / cuadros || 1;
      for (let k = 0; k < cuadros; k++) x[k] = Math.log1p(18 * x[k] / media);
      for (let k = 3; k < cuadros; k++) { const d = x[k] - Math.max(x[k - 2], x[k - 3] * 0.98); if (d > 0) { sube[k] += d * PESO[f]; if (f < 2) graves[k] += d; } }
    }
    // se le quita lo parejo: quedan solo los golpes que sobresalen de su vecindario
    const R = Math.round(fps * 0.45), O = new Float32Array(cuadros);
    let suma = 0, var2 = 0;
    for (let k = 0; k < Math.min(cuadros, R); k++) suma += sube[k];
    for (let k = 0, n = Math.min(cuadros, R); k < cuadros; k++) { if (k + R < cuadros) { suma += sube[k + R]; n++; } if (k - R > 0) { suma -= sube[k - R - 1]; n--; } O[k] = Math.max(0, sube[k] - suma / n * 1.05); var2 += O[k] * O[k]; }
    const desvio = Math.sqrt(var2 / cuadros) || 1;
    for (let k = 0; k < cuadros; k++) O[k] /= desvio;

    // qué tan seguido se repite: el pulso
    const tope = Math.min(cuadros - 1, Math.ceil(fps * 60 / 55 * 4) + 2), eco = new Float32Array(tope + 2);
    for (let l = Math.floor(fps * 60 / 200); l <= tope; l++) { let s = 0; for (let k = l; k < cuadros; k++) s += O[k] * O[k - l]; eco[l] = s / (cuadros - l); if (!(l & 15)) await turno(); }
    const ecoEn = x => { const k = Math.floor(x); return k >= tope ? 0 : eco[k] + (eco[k + 1] - eco[k]) * (x - k); };
    let bpm = 0, mejor = -1;
    for (let v = 62; v <= 188; v += 0.2) {
      const l = fps * 60 / v, nota = (ecoEn(l) + 0.75 * ecoEn(2 * l) + 0.45 * ecoEn(3 * l) + 0.6 * ecoEn(4 * l)) * Math.exp(-0.5 * (Math.log2(v / 112) / 0.75) ** 2);
      if (nota > mejor) { mejor = nota; bpm = v; }
    }
    if (mejor <= 0) return { bpm: 0, golpes: [], fuerza: [], fase: 0, picos, dura: largo / hz };

    // el camino de golpes que mejor calza con ese pulso y con el sonido
    const T = fps * 60 / bpm, C = new Float32Array(cuadros), de = new Int32Array(cuadros).fill(-1), cerca = Math.floor(T / 2), lejos = Math.ceil(T * 2), costo = Float32Array.from({ length: lejos + 1 }, (_, d) => (d ? 95 * Math.log(d / T) ** 2 : 1e9));
    for (let k = 0; k < cuadros; k++) {
      let v = 0, q = -1;
      for (let d = cerca; d <= lejos && k - d >= 0; d++) { const x = C[k - d] - costo[d]; if (x > v) { v = x; q = k - d; } }
      C[k] = O[k] + v;
      de[k] = q;
      if (!(k & 1023)) await turno();
    }
    let ult = cuadros - 1;
    for (let k = Math.max(0, cuadros - Math.ceil(T * 1.5)); k < cuadros; k++) if (C[k] > C[ult]) ult = k;
    const g = [];
    for (let k = ult; k >= 0; k = de[k]) g.push(k);
    g.reverse();
    // hacia el comienzo y el final se sigue con el mismo paso, aunque ahí no haya percusión
    while (g.length && g[0] - T > 0) g.unshift(g[0] - T);
    while (g.length && g[g.length - 1] + T < cuadros) g.push(g[g.length - 1] + T);

    // en una canción lenta a veces sale el doble: si uno sí y uno no son flojos, manda el fuerte
    const media = d => { let v = 0, n = 0; for (let k = d; k < g.length; k += 2, n++) v += Math.max(O[Math.round(g[k])] || 0, O[Math.round(g[k]) + 1] || 0, O[Math.round(g[k]) - 1] || 0); return v / Math.max(1, n); };
    if (bpm > 118 && g.length > 8) { const x = media(0), y = media(1); if (Math.min(x, y) < Math.max(x, y) * 0.5) { const d = x > y ? 0 : 1; for (let k = g.length - 1; k >= 0; k--) if (k % 2 !== d) g.splice(k, 1); } }

    const cima = (x, k, r) => { let v = 0; for (let j = Math.max(0, Math.round(k) - r), z = Math.min(cuadros - 1, Math.round(k) + r); j <= z; j++) if (x[j] > v) v = x[j]; return v; };
    const crudo = g.map(k => cima(O, k, 3)), orden = crudo.slice().sort((x, y) => x - y), ref = Math.max(0.8, orden[Math.floor(orden.length * 0.6)] || 1);
    // en una parte callada no hay golpe que mostrar
    const fuerza = crudo.map((v, k) => { const vecinos = crudo.slice(Math.max(0, k - 4), k + 5), m = vecinos.reduce((s, x) => s + x, 0) / vecinos.length, vol = picos[Math.min(COL - 1, Math.floor(g[k] * SALTO / paso))]; return lim(Math.max(v / ref, m / ref * 0.8), 0, 1) * lim((vol - 0.04) / 0.16); });
    // de cada cuatro, cuál es el fuerte
    const por = [0, 0, 0, 0];
    g.forEach((k, j) => { por[j % 4] += cima(graves, k, 3) + 0.25 * crudo[j]; });
    return { bpm: Math.round(60 * fps / ((g[g.length - 1] - g[0]) / Math.max(1, g.length - 1)) * 10) / 10, golpes: g.map(k => (k * SALTO + N * 0.36) / hz), fuerza, fase: por.indexOf(Math.max(...por)), picos, dura: largo / hz };
  };

  /* ---------- Lo que marca la persona ---------- */
  /* Un compás parejo de `bpm`, con un golpe en t0. */
  LT.compasParejo = (bpm, t0, total) => {
    const per = 60 / bpm, golpes = [];
    for (let t = t0 - Math.floor(t0 / per) * per; t < (total || 600) + 1; t += per) golpes.push(t);
    return { bpm, golpes, fuerza: golpes.map(() => 0.9), fase: Math.floor(t0 / per + 1e-6) % 4, a_mano: true };
  };
  /* De los toques sale la recta que mejor pasa por todos: un toque corrido no daña el resultado. */
  LT.compasDeToques = toques => {
    const n = toques.length;
    if (n < 4) return null;
    const pasos = toques.slice(1).map((t, k) => t - toques[k]).sort((x, y) => x - y), per0 = pasos[Math.floor(pasos.length / 2)];
    if (per0 < 0.24 || per0 > 1.6) return null;
    const ks = [0];
    for (let k = 1; k < n; k++) ks.push(ks[k - 1] + Math.max(1, Math.round((toques[k] - toques[k - 1]) / per0)));
    const mk = ks.reduce((s, x) => s + x, 0) / n, mt = toques.reduce((s, x) => s + x, 0) / n, per = ks.reduce((s, k, j) => s + (k - mk) * (toques[j] - mt), 0) / ks.reduce((s, k) => s + (k - mk) ** 2, 0);
    return per > 0.2 ? { bpm: Math.round(600 / per) / 10, t0: Math.round((mt - per * mk) * 1000) / 1000 } : null;
  };

  /* Cómo va el compás en el segundo t: cuánto hace del último golpe, cuál es y qué tan fuerte. */
  LT.pulsoEn = (r, t) => {
    if (!r || r.golpes.length < 2) return null;
    const g = r.golpes;
    let a = 0, b = g.length - 1;
    if (t < g[0]) return null;
    while (a < b) { const m = (a + b + 1) >> 1; if (g[m] <= t) a = m; else b = m - 1; }
    const per = a + 1 < g.length ? g[a + 1] - g[a] : g[a] - g[a - 1];
    return { s: t - g[a], n: a, per, va: lim((t - g[a]) / per), f: r.fuerza[a], sig: r.fuerza[Math.min(a + 1, g.length - 1)], uno: ((a - r.fase) % 4 + 4) % 4 };
  };

  /* ---------- El oído para el video cuadro por cuadro ---------- */
  /* Mide lo mismo que el medidor del navegador, pero en el segundo que se le pida. */
  LT.Oido = class {
    constructor(sonido) {
      this.s = sonido;
      this.fft = FFT(512);
      this.re = new Float32Array(512);
      this.im = new Float32Array(512);
      this.v = Float32Array.from({ length: 512 }, (_, k) => 0.42 - 0.5 * Math.cos(2 * Math.PI * k / 512) + 0.08 * Math.cos(4 * Math.PI * k / 512));
      this.suave = new Float32Array(256);
      this.buf = new Uint8Array(256);
    }
    mide(t) {
      const n = Math.floor(t * this.s.sampleRate) - 512, { re, im, v } = this, C = this.s.numberOfChannels, x = this.s.getChannelData(0), y = C > 1 ? this.s.getChannelData(1) : x;
      for (let k = 0; k < 512; k++) { re[k] = ((x[n + k] || 0) + (y[n + k] || 0)) / 2 * v[k]; im[k] = 0; }
      this.fft(re, im);
      for (let k = 0; k < 256; k++) { this.suave[k] = this.suave[k] * 0.45 + Math.hypot(re[k], im[k]) / 512 * 0.55; this.buf[k] = lim((20 * Math.log10(this.suave[k] + 1e-9) + 100) / 70) * 255; }
      return this.buf;
    }
  };
})();
