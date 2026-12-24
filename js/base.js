'use strict';
/* Letrero: herramientas de dibujo que comparten los estilos y los efectos. */
const Letrero = window.Letrero = {};

(() => {
  const LT = Letrero;

  /* Unidad base: 1 % del lado corto del cuadro (1080). Todo se dibuja en ese tamaño. */
  const U = LT.U = 10.8;

  LT.formatos = {
    '9:16': { W: 1080, H: 1920, nombre: 'Vertical' },
    '1:1': { W: 1080, H: 1080, nombre: 'Cuadrado' },
    '16:9': { W: 1920, H: 1080, nombre: 'Horizontal' }
  };

  /* ---------- Números ---------- */
  const lim = LT.lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  LT.mezcla = (a, b, t) => a + (b - a) * t;
  LT.sale = t => 1 - (1 - lim(t)) ** 3;
  LT.entra = t => lim(t) ** 3;
  LT.suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
  LT.rebote = t => { t = lim(t); const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

  /* Azar repetible: los mismos números dan siempre el mismo resultado,
     así un cuadro se ve igual al reproducir, al devolver y al grabar. */
  LT.azar = (a, b = 0, c = 0) => {
    let h = Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 101, 668265263) ^ Math.imul((c | 0) + 7919, 1274126177);
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  LT.elige = (lista, a, b = 0, c = 0) => lista[Math.floor(LT.azar(a, b, c) * lista.length) % lista.length];

  LT.reloj = s => {
    s = Math.max(0, Math.floor(s + 1e-6));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  /* ---------- Fuentes ---------- */
  const F = LT.F = {
    istok: '"Istok Web", Tahoma, Verdana, sans-serif',
    gochi: '"Gochi Hand", "Comic Sans MS", cursive',
    caveat: 'Caveat, "Comic Sans MS", cursive',
    mono: '"JetBrains Mono", Menlo, Consolas, monospace',
    figtree: 'Figtree, "Segoe UI", Roboto, sans-serif',
    caja: '"Share Tech Mono", Consolas, monospace',
    gotica: 'UnifrakturCook, "Old English Text MT", serif',
    prensa: '"Old Standard TT", Georgia, serif',
    abril: '"Abril Fatface", Georgia, serif',
    anton: 'Anton, Impact, sans-serif',
    alfa: '"Alfa Slab One", Rockwell, serif',
    elite: '"Special Elite", "Courier New", monospace',
    lobster: 'Lobster, "Brush Script MT", cursive',
    titan: '"Titan One", "Arial Black", sans-serif',
    neon: '"Tilt Neon", "Arial Rounded MT Bold", sans-serif',
    pixel: '"Pixelify Sans", "Courier New", monospace',
    silk: 'Silkscreen, "Courier New", monospace',
    vt: 'VT323, "Courier New", monospace',
    bungee: 'Bungee, Impact, sans-serif'
  };
  LT.archivosFuente = [
    ['400', 'Istok Web'], ['700', 'Istok Web'], ['400', 'Gochi Hand'], ['700', 'Caveat'], ['400', 'JetBrains Mono'],
    ['700', 'JetBrains Mono'], ['500', 'Figtree'], ['700', 'Figtree'], ['400', 'Share Tech Mono'], ['700', 'UnifrakturCook'],
    ['700', 'Old Standard TT'], ['400', 'Abril Fatface'], ['400', 'Anton'], ['400', 'Alfa Slab One'], ['400', 'Special Elite'],
    ['400', 'Lobster'], ['400', 'Titan One'], ['400', 'Tilt Neon'], ['400', 'Pixelify Sans'], ['400', 'Silkscreen'],
    ['400', 'VT323'], ['400', 'Bungee']
  ];
  /* Tipos de letra que la persona puede poner en cualquier estilo. */
  LT.letras = [
    { id: '', nombre: 'La de cada estilo' },
    { id: 'gochi', nombre: 'A mano', peso: 400 },
    { id: 'caveat', nombre: 'Cursiva suelta', peso: 700 },
    { id: 'lobster', nombre: 'Rótulo', peso: 400 },
    { id: 'titan', nombre: 'Redonda gruesa', peso: 400 },
    { id: 'anton', nombre: 'Alta y apretada', peso: 400 },
    { id: 'alfa', nombre: 'Bloque', peso: 400 },
    { id: 'bungee', nombre: 'Aviso de calle', peso: 400 },
    { id: 'abril', nombre: 'Elegante', peso: 400 },
    { id: 'gotica', nombre: 'Gótica', peso: 700 },
    { id: 'elite', nombre: 'Máquina de escribir', peso: 400 },
    { id: 'mono', nombre: 'Código', peso: 700 },
    { id: 'pixel', nombre: 'Píxel', peso: 400 },
    { id: 'neon', nombre: 'Tubo de neón', peso: 400 },
    { id: 'figtree', nombre: 'Limpia', peso: 700 }
  ];
  LT.tipo = (tam, fam, peso = 400) => `${peso} ${tam.toFixed(2)}px ${F[fam] || fam}`;

  /* ---------- Texto ---------- */
  /* Reparte el texto en renglones que caben en `ancho`. */
  const partir = LT.partir = (c, texto, ancho) => {
    const filas = [];
    let fila = '';
    for (let pal of String(texto).split(/\s+/).filter(Boolean)) {
      const junto = fila ? fila + ' ' + pal : pal;
      if (c.measureText(junto).width <= ancho) { fila = junto; continue; }
      if (fila) filas.push(fila);
      while (c.measureText(pal).width > ancho && pal.length > 1) {
        let n = pal.length - 1;
        while (n > 1 && c.measureText(pal.slice(0, n)).width > ancho) n--;
        filas.push(pal.slice(0, n));
        pal = pal.slice(n);
      }
      fila = pal;
    }
    if (fila) filas.push(fila);
    return filas.length ? filas : [''];
  };

  /* Renglones parejos: el ancho más angosto que no agrega renglones. */
  const parejo = LT.parejo = (c, texto, ancho) => {
    const base = partir(c, texto, ancho);
    if (base.length < 2) return base;
    let a = ancho * 0.45, b = ancho, mejor = base;
    for (let k = 0; k < 7; k++) {
      const m = (a + b) / 2, f = partir(c, texto, m);
      if (f.length <= base.length && !f.some(x => c.measureText(x).width > ancho)) { mejor = f; b = m; } else a = m;
    }
    return mejor;
  };

  /* El tamaño más grande con el que el texto cabe en la caja. */
  LT.cuadrar = (c, texto, o) => {
    const palabras = String(texto).split(/\s+/).filter(Boolean);
    const alt = o.alt || 1.15;
    let tam = o.max;
    for (;;) {
      c.font = LT.tipo(tam, o.fam, o.peso);
      const entera = palabras.every(p => c.measureText(p).width <= o.ancho);
      const filas = partir(c, texto, o.ancho);
      const cabe = filas.length * tam * alt <= o.alto && filas.length <= (o.filas || 99);
      if ((entera && cabe) || tam <= o.min) {
        const f = o.parejo === false ? filas : parejo(c, texto, o.ancho);
        return { tam, filas: f, alto: f.length * tam * alt, ancho: Math.max(...f.map(x => c.measureText(x).width)) };
      }
      tam = Math.max(o.min, tam * 0.94);
    }
  };

  /* Corta con puntos suspensivos. */
  LT.recorta = (c, texto, ancho) => {
    if (c.measureText(texto).width <= ancho) return texto;
    let n = texto.length;
    while (n > 1 && c.measureText(texto.slice(0, n).trimEnd() + '…').width > ancho) n--;
    return texto.slice(0, n).trimEnd() + '…';
  };

  /* ---------- Formas ---------- */
  LT.caja = (c, x, y, w, h, r = 0) => {
    const [a, b, d, e] = Array.isArray(r) ? r : [r, r, r, r];
    c.beginPath();
    c.moveTo(x + a, y);
    c.lineTo(x + w - b, y); c.arcTo(x + w, y, x + w, y + b, b);
    c.lineTo(x + w, y + h - d); c.arcTo(x + w, y + h, x + w - d, y + h, d);
    c.lineTo(x + e, y + h); c.arcTo(x, y + h, x, y + h - e, e);
    c.lineTo(x, y + a); c.arcTo(x, y, x + a, y, a);
    c.closePath();
  };
  LT.corazon = (c, x, y, r) => {
    c.beginPath();
    c.moveTo(x, y + r * 0.95);
    c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.95, y - r * 1.2, x, y - r * 0.42);
    c.bezierCurveTo(x + r * 0.95, y - r * 1.2, x + r * 1.7, y - r * 0.1, x, y + r * 0.95);
    c.closePath();
  };
  LT.estrella = (c, x, y, r, puntas = 5, dentro = 0.45, giro = -Math.PI / 2) => {
    c.beginPath();
    for (let k = 0; k < puntas * 2; k++) {
      const q = k % 2 ? r * dentro : r, a = giro + k * Math.PI / puntas;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  };
  LT.nota = (c, x, y, r) => {
    c.beginPath();
    c.ellipse(x - r * 0.3, y + r * 0.62, r * 0.42, r * 0.31, -0.35, 0, 7);
    c.fill();
    c.fillRect(x + r * 0.02, y - r * 0.85, r * 0.15, r * 1.45);
    c.beginPath();
    c.moveTo(x + r * 0.02, y - r * 0.95);
    c.quadraticCurveTo(x + r * 0.25, y - r * 0.55, x + r * 0.68, y - r * 0.42);
    c.quadraticCurveTo(x + r * 0.78, y - r * 0.05, x + r * 0.55, y + r * 0.2);
    c.quadraticCurveTo(x + r * 0.62, y - r * 0.28, x + r * 0.17, y - r * 0.38);
    c.closePath();
    c.fill();
  };
  LT.degradado = (c, x0, y0, x1, y1, ...paradas) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    paradas.forEach((p, i) => (Array.isArray(p) ? g.addColorStop(p[0], p[1]) : g.addColorStop(i / Math.max(1, paradas.length - 1), p)));
    return g;
  };

  /* ---------- Memoria de dibujos ---------- */
  const guardados = new Map(), capas = new Map();
  const lienzo = (w, h) => {
    const k = document.createElement('canvas');
    k.width = Math.max(1, Math.ceil(w));
    k.height = Math.max(1, Math.ceil(h));
    return k;
  };
  LT.lienzo = lienzo;

  /* Dibuja una pieza una sola vez y la reutiliza. */
  LT.pieza = (clave, S, w, h, dibuja, borde = 0) => {
    if (LT.midiendo) return null;   // solo se quiere saber cuánto ocupa
    const k = clave + '@' + S.toFixed(3);
    let p = guardados.get(k);
    if (p) { guardados.delete(k); guardados.set(k, p); return p; }
    const cv = lienzo((w + borde * 2) * S, (h + borde * 2) * S), g = cv.getContext('2d');
    g.scale(S, S);
    g.translate(borde, borde);
    dibuja(g, w, h);
    p = { cv, w, h, borde };
    guardados.set(k, p);
    if (guardados.size > 70) {
      const [vieja, d] = guardados.entries().next().value;
      d.cv.width = d.cv.height = 0;
      guardados.delete(vieja);
    }
    return p;
  };
  /* Pone una pieza con su centro en x, y. */
  LT.pon = (c, p, x, y, giro = 0, esc = 1, alfa = 1) => {
    if (alfa <= 0 || esc <= 0) return;
    const w = p.w + p.borde * 2, h = p.h + p.borde * 2;
    c.save();
    c.translate(x, y);
    if (giro) c.rotate(giro);
    if (esc !== 1) c.scale(esc, esc);
    if (alfa < 1) c.globalAlpha *= alfa;
    c.drawImage(p.cv, -w / 2, -h / 2, w, h);
    c.restore();
  };
  /* Una capa de cuadro completo por nombre: se rehace solo si cambia su clave. */
  LT.capa = (nombre, clave, e, dibuja) => {
    const n = nombre + '@' + e.S.toFixed(3) + (e.mini ? 'm' : '');
    const k = clave + '|' + e.W + 'x' + e.H;
    let p = capas.get(n);
    if (!p || p.clave !== k) {
      const cv = p ? p.cv : lienzo(1, 1);
      cv.width = Math.ceil(e.W * e.S);
      cv.height = Math.ceil(e.H * e.S);
      const g = cv.getContext('2d');
      g.scale(e.S, e.S);
      dibuja(g);
      p = { clave: k, cv };
    }
    capas.delete(n);
    capas.set(n, p);
    if (capas.size > 34) {
      const [vieja, d] = capas.entries().next().value;
      d.cv.width = d.cv.height = 0;
      capas.delete(vieja);
    }
    return p.cv;
  };
  LT.ponCapa = (c, cv, e) => c.drawImage(cv, 0, 0, e.W, e.H);
  LT.olvidar = () => {
    for (const p of guardados.values()) p.cv.width = p.cv.height = 0;
    for (const p of capas.values()) p.cv.width = p.cv.height = 0;
    guardados.clear();
    capas.clear();
  };

  /* Fondo: la imagen de la persona si puso una; si no, el del estilo.
     Si la imagen no tiene la forma del cuadro (una carátula en un video vertical),
     va completa al centro y difuminada alrededor. */
  LT.fondo = (c, e, propio) => {
    if (!e.foto) return propio(c);
    const f = e.foto, { W, H } = e, forma = (f.width / f.height) / (W / H);
    const cubre = (g, img, w, h) => { const r = Math.max(w / img.width, h / img.height); g.drawImage(img, (w - img.width * r) / 2, (h - img.height * r) / 2, img.width * r, img.height * r); };
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (forma > 0.72 && forma < 1.4) return cubre(c, f, W, H);
    // difuminado barato: encoger y volver a agrandar por pasos
    let k = lienzo(W / 16, H / 16);
    cubre(k.getContext('2d'), f, k.width, k.height);
    for (const paso of [40, 24]) { const m = lienzo(W / paso, H / paso), g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, m.width, m.height); k = m; }
    c.drawImage(k, -W * 0.03, -H * 0.03, W * 1.06, H * 1.06);
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.fillRect(0, 0, W, H);
    const r = Math.min(W / f.width, H / f.height), w = f.width * r, h = f.height * r;
    c.drawImage(f, (W - w) / 2, (H - h) / 2, w, h);
  };

  /* Dónde queda el centro de una línea que mide w por h: al centro, o en cualquier
     lugar del cuadro. El reparto evita que dos líneas seguidas caigan en la misma zona. */
  LT.sitio = (e, n, w, h, margen = 3 * U, alto = e.H) => {
    if (!e.libre) return { x: e.W / 2, y: alto / 2 };
    const k = n + 3, fx = (0.5 + k * 0.7548776662) % 1, fy = (0.5 + k * 0.569840291) % 1, lx = e.W - w - 2 * margen, ly = alto - h - 2 * margen;
    return { x: lx > 0 ? margen + w / 2 + fx * lx : e.W / 2, y: ly > 0 ? margen + h / 2 + fy * ly : alto / 2 };
  };

  /* Grano fino para papel, pared o corcho. */
  LT.grano = (c, x, y, w, h, n, tonos, tam, semilla = 1) => {
    for (let k = 0; k < n; k++) {
      c.fillStyle = tonos[k % tonos.length];
      const r = tam * (0.4 + LT.azar(semilla, k, 3));
      c.fillRect(x + LT.azar(semilla, k, 1) * w, y + LT.azar(semilla, k, 2) * h, r, r);
    }
  };
})();
