'use strict';
/* Letrero: oye la voz de tu canción y le pone los tiempos a la letra.
   Una red pequeña (sus números están en oido.js) dice, 43 veces por segundo, qué tipo de sonido se oye: a, e, i, o, u, sss, soplo, n, l, golpe
   o nada de voz. Después se busca la única manera de recorrer toda la letra, en orden, que mejor calza con lo que se oyó.
   Todo pasa en tu equipo: el sonido no sale de aquí. */
(() => {
  const LT = Letrero;
  const N = 1024, SALTO = 512, HZ = 22050, FR = 40, CL = 11;     // CL: silencio y diez tipos de sonido
  LT.CUADROS = HZ / SALTO;
  const aCuadro = t => (t * HZ - N / 2) / SALTO, aSegundo = f => (f * SALTO + N / 2) / HZ;

  /* ================= De cómo se escribe a cómo suena ================= */
  const CLASE = { '-': 0, a: 1, e: 2, i: 3, o: 4, u: 5, s: 6, f: 7, n: 8, l: 9, t: 10 };
  const junta = s => s.replace(/(.)\1+/g, '$1');
  /* Español: se escribe casi como suena. */
  const esp = w => {
    const s = w.replace(/[áàâã]/g, 'a').replace(/[éèê]/g, 'e').replace(/[ìî]/g, 'í').replace(/[óòôõ]/g, 'o').replace(/[úùû]/g, 'u'), n = s.length, voc = c => !!c && 'aeiouíü'.includes(c), en = k => s[k] || '-';
    let r = '';
    for (let k = 0; k < n; k++) {
      const c = s[k], d = en(k + 1), entre = k > 0 && 'aeiouíürlsz'.includes(s[k - 1]);
      if (c === 'c') { if (d === 'h') { r += 'ts'; k++; } else r += 'eií'.includes(d) ? 's' : 't'; }
      else if (c === 's' && d === 'h') { r += 's'; k++; }
      else if (c === 'l' && d === 'l') { r += 'f'; k++; }
      else if (c === 'q') { r += 't'; if (d === 'u') k++; }
      else if (c === 'g') { if ('eií'.includes(d)) r += 'f'; else { r += entre ? 'f' : 't'; if (d === 'u' && 'eií'.includes(en(k + 2))) k++; } }
      else if (c === 'b' || c === 'v') r += entre ? 'f' : 't';
      else if (c === 'd') r += entre && k < n - 1 ? 'f' : 't';
      else if (c === 'j' || c === 'f') r += 'f';
      else if (c === 'h') r += d === 'u' && voc(en(k + 2)) ? 'f' : '';
      else if (c === 'x') r += 'ts';
      else if (c === 'z' || c === 's' || c === 'ç') r += 's';
      else if (c === 'ñ' || c === 'n' || c === 'm') r += 'n';
      else if (c === 'r' || c === 'l') r += 'l';
      else if (c === 'p' || c === 't' || c === 'k') r += 't';
      else if (c === 'w' || c === 'ü') r += 'u';
      else if (c === 'y') r += voc(d) ? 'f' : 'i';
      else if (c === 'í') r += 'i';
      else if (voc(c)) r += c;
    }
    return junta(r);
  };
  /* Inglés: no se escribe como suena. Las palabras más comunes vienen en una lista (LT.oido.ingles) y las demás salen de sus partes o de unas reglas. */
  let lista = null;
  const enLista = w => { if (!lista) lista = new Map(((LT.oido && LT.oido.ingles) || '').split(',').map(x => x.split(':'))); return lista.get(w); };
  const REGLAS = [[/^kn|^gn/, 'N'], [/^wr/, 'R'], [/tion|sion/g, 'SEN'], [/tch|ch/g, 'TS'], [/sh/g, 'S'], [/th|ph|gh(?=[aeiou])/g, 'F'], [/igh/g, 'AI'], [/gh/g, ''], [/ck|qu?/g, 'T'], [/dge|dg/g, 'TS'], [/a([bcdfgklmnpstvz])e(s?)$/, 'EI$1$2'], [/i([bcdfgklmnprstvz])e(s?)$/, 'AI$1$2'], [/o([bcdfgklmnprstvz])e(s?)$/, 'OU$1$2'], [/u([bcdfgklmnprstvz])e(s?)$/, 'U$1$2'], [/ee|ea|ie/g, 'I'], [/oo|ew|ue/g, 'U'], [/ou|ow/g, 'AU'], [/ai|ay|ei|ey/g, 'EI'], [/oa/g, 'OU'], [/oi|oy/g, 'OI'], [/au|aw/g, 'O'], [/er|ir|ur/g, 'EL'], [/c(?=[eiy])/g, 'S'], [/j|g(?=[eiy])/g, 'TS'], [/e(s?)$/, '$1'], [/y$/, 'I'], [/[bcdgkpt]/g, 'T'], [/[szx]/g, 'S'], [/[fv]/g, 'F'], [/[mn]/g, 'N'], [/[lr]/g, 'L'], [/w/g, 'U'], [/h/g, 'F'], [/y/g, 'I'], [/u/g, 'A'], [/a/g, 'A'], [/e/g, 'E'], [/i/g, 'I'], [/o/g, 'O']];
  const ing = w => {
    const x = enLista(w);
    if (x) return x;
    for (const [fin, suma] of [['ing', 'in'], ['in', 'in'], ['es', 'es'], ['ed', 't'], ['s', 's'], ['d', 't'], ['er', 'el'], ['ers', 'els'], ['ly', 'li'], ['y', 'i']]) if (w.length > fin.length + 2 && w.endsWith(fin)) { const b = w.slice(0, -fin.length), y = enLista(b) || (fin[0] !== 's' && (enLista(b + 'e') || (b[b.length - 1] === b[b.length - 2] && enLista(b.slice(0, -1))))); if (y) return junta(y + suma); }
    return junta(REGLAS.reduce((s, [a, b]) => s.replace(a, b), w).toLowerCase().replace(/r/g, 'l').replace(/[^aeiousfnlt]/g, ''));
  };
  const DE_ES = new Set('que,de,la,el,los,las,en,y,mi,tu,te,me,se,lo,un,una,con,por,para,como,pero,mas,más,si,sí,ya,es,eres,soy,está,esta,estoy,su,le,nos,cuando,donde,porque,todo,toda,nada,quiero,sin,al,del,muy,voy,vas,va,hay,ser,ti,yo,tú,él,ella,qué,solo,también,siempre,nunca,amor,vida,noche,corazón'.split(',')), DE_EN = new Set('the,you,i,my,your,and,to,of,is,are,was,it,in,on,that,this,with,for,be,we,she,he,they,but,not,all,so,what,when,where,how,im,dont,cant,youre,its,just,like,know,got,get,never,ever,let,want,love,baby,night,yeah,oh,if,do,will,out,up,down,from,have,been,gonna,wanna,there,time,way,feel,say,said,one,no,make,right,cause'.split(',')), RARO = /[wk]|sh|th|ph|ee|oo|ck|gh|[bcdfgmptv]$|[^aeiou]y$|([bdfgmnpstz])\1/;
  const pelada = x => String(x).toLocaleLowerCase('es').normalize('NFC').replace(/[^\p{L}\d]/gu, ''), cuenta = ps => ps.reduce((n, x) => n + (DE_EN.has(x) ? 1 : 0) - (DE_ES.has(x) || /[áéíóúñ¿¡]/.test(x) ? 1 : 0), 0);
  const DIGITO = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'], DIGIT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  /* Los sonidos de cada palabra de cada línea. El idioma se mira línea por línea: muchas canciones mezclan. */
  LT.suenan = lineas => {
    const p = lineas.map(ps => ps.map(pelada)), todo = cuenta(p.flat());
    return p.map(ps => {
      const n = cuenta(ps), ingles = n ? n > 0 : todo > 0;
      return ps.map(w => {
        const cifras = /\d/.test(w) ? [...w].map(d => (ingles ? DIGIT : DIGITO)[d] || d) : [w];
        const r = cifras.map(x => (ingles ? !/[áéíóúñ]/.test(x) || !DE_ES.has(x) : RARO.test(x) && !!enLista(x)) ? ing(x) : esp(x)).join('') || 'e';
        return [...junta(r)].map(c => CLASE[c]);
      });
    });
  };

  /* ================= Lo que se oye ================= */
  const franjas = () => {
    const m = f => 2595 * Math.log10(1 + f / 700), im = x => 700 * (10 ** (x / 2595) - 1), a = m(70), b = m(9500), e = Array.from({ length: FR + 2 }, (_, k) => im(a + (b - a) * k / (FR + 1))), r = [];
    for (let i = 0; i < FR; i++) {
      let w = new Float64Array(N / 2 + 1), s = 0;
      for (let k = 0; k <= N / 2; k++) { const f = k * HZ / N, v = Math.max(0, Math.min((f - e[i]) / (e[i + 1] - e[i]), (e[i + 2] - f) / (e[i + 2] - e[i + 1]))); w[k] = v; s += v; }
      if (s <= 0.5) { const k = e[i + 1] * N / HZ, j = Math.floor(k); w = w.fill(0); w[j] = 1 - (k - j); w[j + 1] = k - j; s = 1; }
      let de = 0, hasta = N / 2;
      while (!w[de]) de++;
      while (!w[hasta]) hasta--;
      r.push({ de, w: Float32Array.from(w.subarray(de, hasta + 1), v => v / s) });
    }
    return r;
  };
  /* Para cada cuadro, cuánta energía hay en 40 franjas: en el centro, solo lo igual en los dos lados (ahí va la voz) y en los costados. */
  const rasgos = async (sonido, turno, sigue) => {
    const L = sonido.getChannelData(0), R = sonido.numberOfChannels > 1 ? sonido.getChannelData(1) : L, T = Math.floor((sonido.length - N) / SALTO) + 1;
    if (T < 90) return null;
    const X = new Float32Array(T * FR * 3), F = franjas(), fft = LT.FFT(N), re = new Float32Array(N), im = new Float32Array(N), v = Float32Array.from({ length: N }, (_, k) => 0.5 - 0.5 * Math.cos(2 * Math.PI * k / N)), P = [0, 1, 2].map(() => new Float32Array(N / 2 + 1));
    for (let t = 0; t < T; t++) {
      const o = t * SALTO;
      for (let k = 0; k < N; k++) { re[k] = L[o + k] * v[k]; im[k] = R[o + k] * v[k]; }
      fft(re, im);
      for (let k = 0; k <= N / 2; k++) {
        const j = (N - k) & (N - 1), lr = (re[k] + re[j]) / 2, li = (im[k] - im[j]) / 2, rr = (im[k] + im[j]) / 2, ri = (re[j] - re[k]) / 2, mr = (lr + rr) / 2, mi = (li + ri) / 2, sr = (lr - rr) / 2, si = (li - ri) / 2, pm = mr * mr + mi * mi, ps = sr * sr + si * si, c = Math.max(0, 1 - Math.sqrt(ps / (pm + 1e-9)));
        P[0][k] = pm; P[1][k] = pm * c * c; P[2][k] = ps;
      }
      for (let f = 0; f < FR; f++) { const { de, w } = F[f]; for (let q = 0; q < 3; q++) { let s = 0; const p = P[q]; for (let k = 0; k < w.length; k++) s += p[de + k] * w[k]; X[(t * FR + f) * 3 + q] = Math.log(s + 1e-6); } }
      if (!(t & 31)) { await turno(t / T * 0.3); if (!sigue()) return null; }
    }
    // cada franja se compara con lo normal en esa misma canción
    for (let f = 0; f < FR * 3; f++) { let m = 0, q = 0; for (let t = 0; t < T; t++) m += X[t * FR * 3 + f]; m /= T; for (let t = 0; t < T; t++) q += (X[t * FR * 3 + f] - m) ** 2; const d = Math.sqrt(q / T) + 0.1; for (let t = 0; t < T; t++) X[t * FR * 3 + f] = (X[t * FR * 3 + f] - m) / d; }
    return { X, T };
  };

  /* ---------- La red ---------- */
  let red = null;
  /* Los números vienen en enteros de 8 bits, con una escala por cada salida. */
  const abreRed = () => {
    if (red) return red;
    const d = LT.oido, b = Uint8Array.from(atob(d.datos), c => c.charCodeAt(0)), e = new Float32Array(Uint8Array.from(atob(d.escalas), c => c.charCodeAt(0)).buffer);
    let i = 0, j = 0;
    red = { prior: d.prior };
    for (const [n, ent, sal] of d.capas) { const w = new Float32Array(ent * sal), s = e.subarray(j, j + sal), g = e.slice(j + sal, j + 2 * sal); j += 2 * sal; for (let k = 0; k < w.length; k++) w[k] = ((b[i + k] << 24) >> 24) * s[k % sal]; i += w.length; red[n] = { w, b: g, ent, sal }; }
    return red;
  };
  /* Las capas van de entrada a salida: se saltan los ceros, que son muchos. */
  const suma = (acc, w, sal, v, de) => { for (let o = 0; o < sal; o++) acc[o] += v * w[de + o]; };
  const plano = async (X, T, F, ent, q, turno, a, b) => {           // conv de 3×3 y se queda con la mayor de cada dos franjas
    const { w, b: g, sal } = q, Y = new Float32Array(T * (F / 2) * sal), acc = new Float32Array(sal);
    for (let t = 0; t < T; t++) {
      for (let f = 0; f < F; f++) {
        acc.set(g);
        for (let y = 0; y < 3; y++) { const tt = t + y - 1; if (tt < 0 || tt >= T) continue; for (let x = 0; x < 3; x++) { const ff = f + x - 1; if (ff < 0 || ff >= F) continue; const o = (tt * F + ff) * ent, p = (y * 3 + x) * ent; for (let c = 0; c < ent; c++) { const v = X[o + c]; if (v) suma(acc, w, sal, v, (p + c) * sal); } } }
        const o = (t * (F >> 1) + (f >> 1)) * sal;
        for (let c = 0; c < sal; c++) { const v = acc[c]; if (v > Y[o + c]) Y[o + c] = v; }
      }
      if (!(t & 15)) await turno(a + (b - a) * t / T);
    }
    return Y;
  };
  const tubo = async (X, T, ent, q, ancho, paso, turno, a, b, crudo) => {
    const { w, b: g, sal } = q, Y = new Float32Array(T * sal), m = ancho >> 1;
    for (let t = 0; t < T; t++) {
      const acc = Y.subarray(t * sal, (t + 1) * sal);
      acc.set(g);
      for (let y = 0; y < ancho; y++) { const tt = t + (y - m) * paso; if (tt < 0 || tt >= T) continue; const o = tt * ent, p = y * ent; for (let c = 0; c < ent; c++) { const v = X[o + c]; if (v) suma(acc, w, sal, v, (p + c) * sal); } }
      if (!crudo) for (let c = 0; c < sal; c++) if (acc[c] < 0) acc[c] = 0;
      if (!(t & 63)) await turno(a + (b - a) * t / T);
    }
    return Y;
  };
  /* Hay navegadores que no abren el sonido a 22 050: se le baja aquí. */
  const aHZ = s => {
    if (s.sampleRate === HZ) return s;
    const r = s.sampleRate / HZ, n = Math.floor(s.length / r), can = Array.from({ length: Math.min(2, s.numberOfChannels) }, (_, q) => {
      const x = s.getChannelData(q), y = new Float32Array(n);
      for (let k = 0; k < n; k++) { const m = k * r; let v = 0, p = 0; for (let j = Math.ceil(m - r); j <= m + r; j++) if (j >= 0 && j < x.length) { const w = 1 - Math.abs(j - m) / r; v += x[j] * w; p += w; } y[k] = p ? v / p : 0; }
      return y;
    });
    return { sampleRate: HZ, length: n, numberOfChannels: can.length, getChannelData: c => can[c] };
  };
  /* Devuelve { E, T }: qué tan probable es cada tipo de sonido en cada cuadro, en logaritmos. */
  LT.escucha = async (sonido, sigue = () => true, avance = () => {}) => {
    sonido = aHZ(sonido);
    let reloj = performance.now(), alto = false;
    const turno = async k => { if (performance.now() - reloj > 14) { avance(k); await LT.respira(); reloj = performance.now(); if (!sigue()) { alto = true; throw 0; } } };
    try {
      const r = await rasgos(sonido, turno, sigue), q = abreRed();
      if (!r) return null;
      const { T } = r;
      let h = await plano(r.X, T, FR, 3, q.a, turno, 0.3, 0.42);
      h = await plano(h, T, FR / 2, q.a.sal, q.b, turno, 0.42, 0.68);
      h = await tubo(h, T, FR / 4 * q.b.sal, q.e, 1, 1, turno, 0.68, 0.74);
      const C = q.e.sal;
      for (let k = 0; q['b' + k]; k++) { const y = await tubo(h, T, C, q['b' + k], 3, 2 ** k, turno, 0.74 + k * 0.04, 0.78 + k * 0.04); for (let j = 0; j < h.length; j++) h[j] += y[j]; }
      const E = await tubo(h, T, C, q.s, 1, 1, turno, 0.98, 1, true);
      for (let t = 0; t < T; t++) { let m = -1e9, s = 0; const o = t * CL; for (let c = 0; c < CL; c++) if (E[o + c] > m) m = E[o + c]; for (let c = 0; c < CL; c++) s += Math.exp(E[o + c] - m); s = m + Math.log(s); for (let c = 0; c < CL; c++) E[o + c] -= s; }
      return { E, T, dura: sonido.length / sonido.sampleRate };
    } catch (e) { if (alto) return null; throw e; }
  };

  /* ================= Recorrer la letra ================= */
  const VOCAL = [0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], HUECO = 11, LARGA = 3;     // LARGA: una vocal dura al menos tres cuadros, 70 milésimas
  /* `lineas` son listas de palabras. `fijas` dice entre qué segundos tiene que empezar una línea: { línea: [a, b] }.
     Devuelve, por línea, cuándo empieza y termina cada palabra y qué tan seguro está (de 0 a 1). */
  LT.recorre = (oido, lineas, fijas = {}, { comun = 0.4, hueco = 1.6 } = {}) => {
    const { E, T } = oido, pr = abreRed().prior.map(v => comun * Math.log(v)), seq = [HUECO], tipo = [2], donde = [], cabeza = [];   // tipo: 0 sonido, 1 silencio entre palabras, 2 hueco entre líneas, 3 vocal que todavía no puede terminar
    const suenan = LT.suenan(lineas);
    lineas.forEach((ps, i) => {
      donde.push(ps.map((x, j) => { const de = seq.length; if (!j) cabeza[i] = de; for (const c of suenan[i][j]) { if (VOCAL[c]) for (let k = 1; k < LARGA; k++) { seq.push(c); tipo.push(3); } seq.push(c); tipo.push(0); } const a = seq.length; if (j < ps.length - 1) { seq.push(0); tipo.push(1); } return [de, a]; }));
      if (!ps.length) cabeza[i] = seq.length;
      seq.push(HUECO); tipo.push(2);
    });
    const S = seq.length, K = CL + 1, G = new Float32Array(T * K);
    for (let t = 0; t < T; t++) { let m = -1e9; for (let c = 0; c < CL; c++) { const v = G[t * K + c] = E[t * CL + c] - pr[c]; if (c && v > m) m = v; } G[t * K + HUECO] = Math.max(G[t * K], m - hueco); }
    // cuánto cuesta quedarse en cada sonido y saltarse los silencios
    const queda = Float32Array.from(seq, (c, j) => (tipo[j] === 3 ? -1e9 : tipo[j] === 1 ? -0.5 : tipo[j] === 2 ? 0 : VOCAL[c] ? -0.06 : 0)), salta = Float32Array.from(tipo, x => (x === 2 ? -1 : x === 1 ? 0 : -1e9)), clase = Uint8Array.from(seq);
    // por dónde puede ir en cada momento
    const lo = new Int32Array(T), hi = new Int32Array(T).fill(S - 1);
    for (const i in fijas) { const j = cabeza[i], a = Math.max(0, Math.round(aCuadro(fijas[i][0]))), b = Math.min(T - 1, Math.round(aCuadro(fijas[i][1]))); for (let t = 0; t < Math.min(a, T); t++) if (hi[t] > j - 1) hi[t] = j - 1; for (let t = Math.max(0, b); t < T; t++) if (lo[t] < j) lo[t] = j; }
    for (let t = 0; t < T; t++) { hi[t] = Math.min(hi[t], 2 * t + 1); lo[t] = Math.max(lo[t], S - 2 * (T - t)); if (lo[t] > hi[t]) return null; }
    const fila = (S + 3) >> 2, de = new Uint8Array(T * fila);
    let V = new Float64Array(S).fill(-1e18), W = new Float64Array(S).fill(-1e18);
    V[0] = G[clase[0]];
    if (hi[0] > 0) V[1] = G[clase[1]];
    for (let t = 1; t < T; t++) {
      const a = lo[t], b = hi[t], g = t * K, f = t * fila;
      if (lo[t] > lo[t - 1]) for (let j = lo[t - 1]; j < a; j++) W[j] = -1e18;
      for (let j = a; j <= b; j++) {
        let v = V[j] + queda[j], q = 0;
        if (j > 0) { if (V[j - 1] > v) { v = V[j - 1]; q = 1; } if (j > 1 && (tipo[j - 1] === 1 || tipo[j - 1] === 2)) { const x = V[j - 2] + salta[j - 1]; if (x > v) { v = x; q = 2; } } }
        W[j] = v + G[g + clase[j]];
        if (q) de[f + (j >> 2)] |= q << ((j & 3) << 1);
      }
      if (a > 0) { W[a - 1] = -1e18; if (a > 1) W[a - 2] = -1e18; }
      const x = V; V = W; W = x;
    }
    let j = V[S - 2] > V[S - 1] ? S - 2 : S - 1;
    if (V[j] < -1e17) return null;
    const ini = new Int32Array(S).fill(-1), sale = new Int32Array(S).fill(-1);
    sale[j] = T;
    for (let t = T - 1; t > 0; t--) { const q = (de[t * fila + (j >> 2)] >> ((j & 3) << 1)) & 3; if (q) { ini[j] = t; j -= q; sale[j] = t; } }
    ini[j] = 0;
    return donde.map((ps, i) => {
      if (!ps.length) return { t: aSegundo(Math.max(0, ini[cabeza[i]])), fin: aSegundo(Math.max(0, ini[cabeza[i]])), w: [], fe: 0 };
      const w = ps.map(([a, b]) => [aSegundo(ini[a]), aSegundo(sale[b - 1])]);
      // qué tan bien calzó: cuánto le faltó a cada sonido para ser el que más se oía
      let s = 0, n = 0;
      for (const [a, b] of ps) for (let k = a; k < b; k++) for (let t = ini[k]; t < sale[k]; t++) { let m = -1e9; for (let c = 0; c < CL; c++) if (G[t * K + c] > m) m = G[t * K + c]; s += G[t * K + clase[k]] - m; n++; }
      return { t: w[0][0], fin: w[w.length - 1][1], w, fe: s / Math.max(1, n) };
    });
  };
  LT.partePalabras = s => String(s).split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x));

  /* ================= Cuadrar ================= */
  const enMedio = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length & 1 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
  /* De varios números, los que más se parecen entre sí (a menos de `cerca`) y su punto medio. */
  const acuerdo = (d, cerca) => { let mejor = []; for (const x of d) { const g = d.filter(y => Math.abs(y - x) < cerca); if (g.length > mejor.length) mejor = g; } return { n: mejor.length, d: enMedio(mejor) }; };
  /* Le pone tiempos a la letra oyendo la canción. `lineas`: [{ texto, t, fija }], con `t` en segundos o null.
     Si la letra ya trae tiempos, primero mira qué tan corrida está de esta grabación y después afina cada línea cerca de donde venía.
     Devuelve { lineas: [{ t, w, fe }], nota, corrio, venia } o null si no se pudo. `nota` va de 0 (perfecto) hacia abajo. */
  LT.cuadra = (oido, lineas, { cerca = 0.9, corre = true } = {}) => {
    const ps = lineas.map(l => LT.partePalabras(l.texto)), con = lineas.map((_, k) => k).filter(k => ps[k].length), fijas = {};
    if (!con.length) return null;
    con.forEach(k => { const l = lineas[k]; if (l.fija && l.t != null) fijas[k] = [l.t - 0.2, l.t + 0.2]; });
    const nota = r => enMedio(con.map(k => r[k].fe)), tienen = con.filter(k => lineas[k].t != null), venia = tienen.length >= con.length * 0.6;
    let r = null, corrio = 0, d = {};
    if (venia) {
      const libre = corre ? LT.recorre(oido, ps, fijas) : null, tira = {}, media = x => con.reduce((a, k) => a + x[k].fe * ps[k].length, 0) / con.reduce((a, k) => a + ps[k].length, 0);
      const cercaDe = d => { let x = null; for (const m of [cerca, cerca * 2.5]) { if (x) break; const v = {}; for (const k in d) v[k] = [lineas[k].t + d[k] - m, lineas[k].t + d[k] + m]; if (Object.keys(d).length) x = LT.recorre(oido, ps, { ...v, ...fijas }); } return x; };
      if (libre) for (const k of tienen) if (libre[k].fe > -0.9) tira[k] = libre[k].t - lineas[k].t;
      const junto = acuerdo(Object.values(tira), 0.45), vale = !corre || junto.n >= Math.max(3, tienen.length * 0.28);
      if (vale) { corrio = junto.d; for (const k of tienen) d[k] = corrio; r = cercaDe(d); }
      // una versión con una parte de más o de menos va corrida distinto antes y después: se mira con las líneas vecinas
      const e = {};
      if (corre) for (const k of tienen) { const v = []; for (let j = k - 6; j <= k + 6; j++) if (tira[j] !== undefined) v.push(tira[j]); const u = acuerdo(v, 0.45); if (u.n >= 5 && u.n > v.length * 0.6) e[k] = u.d; }
      const votan = Object.keys(e).map(Number);
      if (votan.length && (!vale || votan.some(k => Math.abs(e[k] - corrio) > 0.7))) {
        // las que no se ponen de acuerdo siguen a sus vecinas, si las de los dos lados van igual de corridas; si no, ahí es donde cambia y quedan sueltas
        for (const k of tienen) if (e[k] === undefined) { const a = votan.filter(j => j < k).pop(), b = votan.find(j => j > k); if (a === undefined || b === undefined || Math.abs(e[a] - e[b]) < 0.7) e[k] = a === undefined ? e[b] : b === undefined ? e[a] : (e[a] + e[b]) / 2; }
        const x = cercaDe(e);
        if (x && (!r || media(x) > media(r) + 0.04)) { r = x; d = e; }
      }
      if (!r) { r = libre; d = {}; }
    } else r = LT.recorre(oido, ps, fijas);
    if (!r) return null;
    return { nota: nota(r), corrio, venia, lineas: enLimpio(lineas, ps, r, d, corrio) };
  };
  /* Lo que se oyó, en el formato de la letra: `t` en segundos y `w` en centésimas desde ahí. */
  const enLimpio = (lineas, ps, r, d, corrio) => {
    const cien = x => Math.round(x * 100) / 100;
    return lineas.map((l, k) => {
      if (!ps[k].length) return { t: l.t == null ? cien(r[k].t) : cien(l.t + corrio), w: null, fe: 0 };
      // si en esa línea casi no se oyó la voz, vale más lo que ya traía
      if (d[k] !== undefined && r[k].fe < -1.1 && !l.fija) return { t: cien(l.t + d[k]), w: null, fe: r[k].fe };
      const t = cien(Math.max(0, r[k].t)), w = [];
      // los pedazos que no son palabras, como un guion, van pegados a la que sigue
      let j = 0;
      for (const x of String(l.texto).split(/\s+/).filter(Boolean)) { const si = /[\p{L}\p{N}]/u.test(x), q = r[k].w[Math.min(j, r[k].w.length - 1)]; w.push(Math.max(0, Math.round((si || j < r[k].w.length ? q[0] : r[k].fin) * 100 - t * 100))); if (si) j++; }
      w.push(Math.max(w[w.length - 1] + 5, Math.round((r[k].fin - t) * 100)));
      return { t, w, fe: r[k].fe };
    });
  };
  /* La persona dijo que la línea `k` suena en el segundo `t`. Se prueban dos cosas: que toda la letra iba igual de corrida,
     o que solo esa parte estaba mal. Gana la que mejor calza con lo que se oye. */
  LT.clava = (oido, lineas, k, t, margen = [0.4, 0.3]) => {
    const ps = lineas.map(l => LT.partePalabras(l.texto)), dif = t - lineas[k].t, ancla = { [k]: [t - margen[0], t + margen[1]] }, prueba = [];
    if (!ps[k].length) return null;
    const media = x => { let a = 0, n = 0; x.forEach((y, j) => { a += y.fe * ps[j].length; n += ps[j].length; }); return a / Math.max(1, n); };
    const con = f => { const v = {}; lineas.forEach((l, j) => { if (j === k || !ps[j].length || l.t == null) return; const x = f(l, j); if (x) v[j] = x; }); const r = LT.recorre(oido, ps, { ...v, ...ancla }); if (r) prueba.push({ r, m: media(r) }); };
    const quieta = (l, j) => (j < k ? l.t < t - 0.6 : l.t > t + 0.6);
    // solo esa parte: las de lejos se quedan donde están y las vecinas se vuelven a buscar
    for (const n of [4, 9]) con((l, j) => (Math.abs(j - k) > n && quieta(l, j) ? [l.t - 0.35, l.t + 0.35] : l.fija && quieta(l, j) ? [l.t - 0.2, l.t + 0.2] : null));
    // todo igual de corrido
    if (Math.abs(dif) > 0.4) con((l, j) => (l.fija ? null : [l.t + dif - 0.6, l.t + dif + 0.6]));
    if (!prueba.length) return null;
    const m = prueba.reduce((a, b) => (b.m > a.m + 0.02 ? b : a));
    return { lineas: enLimpio(lineas.map((l, j) => (j === k ? { ...l, fija: true } : l)), ps, m.r, {}, 0), nota: m.m };
  };
})();
