'use strict';
/* Letrero: transiciones. Cómo entra cada tarjeta, cómo se mueve mientras se canta y cómo se va.
   `mueve` solo transforma el lienzo antes de dibujar la tarjeta.
   `capa` recibe la tarjeta ya dibujada en una hoja aparte y la difumina, la borra o la deshace.
   k va de 0 a 1: al entrar, 1 es la tarjeta completa; al salir, 1 es que ya no está. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, entra, suave, rebote, azar } = LT;
  const TAU = Math.PI * 2, BORDE = 7 * U;

  /* ---------- Hojas para dibujar aparte ---------- */
  /* Se reutilizan siempre las mismas: el iPhone se queda sin memoria si se crean lienzos a cada rato.
     Pero dentro de un mismo cuadro no se repite ninguna: Safari dibuja con retraso, y si la hoja ya cambió, sale la tarjeta que no es. */
  const hojas = new Map(), van = new Map(), TOPE = 8;
  LT.cuadroNuevo = () => van.clear();
  const hoja = LT.hoja = (nombre, w, h) => {
    const a = Math.max(2, Math.ceil(w)) + 2, b = Math.max(2, Math.ceil(h)) + 2, n = van.get(nombre) || 0, clave = nombre + '#' + n % TOPE;
    van.set(nombre, n + 1);
    let k = hojas.get(clave);
    if (!k) hojas.set(clave, k = LT.lienzo(a, b));
    else if (k.width < a || k.height < b) { k.width = Math.max(k.width, a); k.height = Math.max(k.height, b); }
    const g = k.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.imageSmoothingEnabled = true;
    g.shadowColor = 'transparent';
    g.clearRect(0, 0, a, b);
    return { cv: k, g, w, h };
  };

  /* Difumina sin filtros, que Safari no los trae: encoge por mitades y vuelve a subir por los mismos pasos.
     Con un radio distinto a lo alto queda corrido hacia los lados, como cuando la cámara se mueve rápido. */
  const borroso = LT.borroso = (cv, w, h, r, ry = r) => {
    const tallas = [[w, h]];
    for (let f = Math.max(1, r / 1.4), g = Math.max(1, ry / 1.4); f > 1.01 || g > 1.01;) { const q = Math.min(2, f), v = Math.min(2, g), [a, b] = tallas[tallas.length - 1]; if (a / q < 2 || b / v < 2) break; tallas.push([a / q, b / v]); f /= q; g /= v; }
    let [aw, ah] = tallas[0];
    const paso = (nombre, [nw, nh]) => { const q = hoja(nombre, nw, nh); q.g.drawImage(cv, 0, 0, aw, ah, 0, 0, nw, nh); cv = q.cv; aw = nw; ah = nh; };
    for (let k = 1; k < tallas.length; k++) paso('baja' + k, tallas[k]);
    for (let k = tallas.length - 2; k > 0; k--) paso('alza' + k, tallas[k]);
    return { cv, w: aw, h: ah };
  };
  /* Difumina todo lo que ya tiene pintado el lienzo. */
  LT.difuminaTodo = (c, r, ry = r) => {
    const k = c.canvas;
    if (r < 1.2) return;
    const b = borroso(k, k.width, k.height, r, ry);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'copy';
    c.drawImage(b.cv, 0, 0, b.w, b.h, 0, 0, k.width, k.height);
    c.restore();
  };

  /* Lo mismo, pero estirado desde el centro: se suma la imagen con ella misma un poco más grande, cinco veces, y quedan 32 copias. */
  LT.zoomTodo = (c, k) => {
    const cv = c.canvas, z = Math.min(1, Math.sqrt(5e5 / (cv.width * cv.height))), w = cv.width * z, h = cv.height * z;
    let a = hoja('zoomA', w, h), b;
    a.g.drawImage(cv, 0, 0, w, h);
    for (let j = 0; j < 5; j++) { b = hoja(j % 2 ? 'zoomA' : 'zoomB', w, h); const f = 1 + k * 0.62 / 2 ** (j + 1); b.g.drawImage(a.cv, 0, 0, w, h, 0, 0, w, h); b.g.globalAlpha = 0.5; b.g.drawImage(a.cv, 0, 0, w, h, w / 2 * (1 - f), h / 2 * (1 - f), w * f, h * f); a = b; }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = lim(k * 4);
    c.drawImage(a.cv, 0, 0, w, h, 0, 0, cv.width, cv.height);
    c.restore();
  };

  /* Manchas al azar con distintos cortes: sirven para disolver y quemar. */
  let cortes;
  const NIVELES = 28;
  const manchas = nivel => {
    if (!cortes) {
      const N = 72, v = new Float32Array(N * N), red = (x, y, s, q) => { const a = Math.floor(x), b = Math.floor(y), u = LT.suave(x - a), w = LT.suave(y - b), p = (i, j) => azar(i, j, s); return mezcla(mezcla(p(a, b), p(a + 1, b), u), mezcla(p(a, b + 1), p(a + 1, b + 1), u), w) * q; };
      let max = 0, min = 9;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = red(x / 11, y / 11, 701, 0.55) + red(x / 5, y / 5, 702, 0.3) + red(x / 2, y / 2, 703, 0.15); v[y * N + x] = q; max = Math.max(max, q); min = Math.min(min, q); }
      cortes = Array.from({ length: NIVELES + 1 }, (_, n) => {
        const k = LT.lienzo(N, N), g = k.getContext('2d'), d = g.createImageData(N, N), borde = 1 - n / NIVELES;
        for (let i = 0; i < N * N; i++) d.data[i * 4 + 3] = 255 * lim(((v[i] - min) / (max - min) - borde * 1.12 + 0.06) * 11 + 0.5);
        g.putImageData(d, 0, 0);
        return k;
      });
    }
    return cortes[Math.round(lim(nivel) * NIVELES)];
  };

  /* ---------- Piezas de las transiciones ---------- */
  const tapa = (c, m, q = m.capa, dx = 0, dy = 0, zx = 1, zy = zx) => c.drawImage(q.cv, 0, 0, q.w, q.h, dx - m.an * zx / 2, dy - m.al * zy / 2, m.an * zx, m.al * zy);
  const mascara = (q, f) => { q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.globalAlpha = 1; q.g.globalCompositeOperation = 'destination-in'; f(q.g, q.w, q.h); q.g.globalCompositeOperation = 'source-over'; };
  /* Un pedazo de la tarjeta: de (u, v) y tamaño (a, b), todo de 0 a 1. */
  const trozo = (c, m, u, v, a, b, dx = 0, dy = 0) => a * m.capa.w >= 0.5 && b * m.capa.h >= 0.5 && c.drawImage(m.capa.cv, u * m.capa.w, v * m.capa.h, a * m.capa.w, b * m.capa.h, (u - 0.5) * m.an + dx, (v - 0.5) * m.al + dy, a * m.an, b * m.al);
  const tenida = (m, color, nombre) => { const q = hoja(nombre, m.capa.w, m.capa.h); q.g.drawImage(m.capa.cv, 0, 0, m.capa.w, m.capa.h, 0, 0, m.capa.w, m.capa.h); q.g.globalCompositeOperation = 'source-in'; q.g.fillStyle = color; q.g.fillRect(0, 0, m.capa.w, m.capa.h); return q; };
  const cuadricula = m => { const cols = 14; return [cols, lim(Math.round(cols * m.al / m.an), 4, 16)]; };
  /* Suma varias copias de modo que quede el promedio: así se ve el barrido del movimiento. */
  const promedio = (c, N, f) => { const a = c.globalAlpha; for (let j = 0; j < N; j++) { c.globalAlpha = a / (j + 1); f(j); } c.globalAlpha = a; };
  const brinca = t => { t = lim(t); const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + 0.75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + 0.9375 : n * (t -= 2.625 / d) * t + 0.984375; };

  /* v: cuánto se ve, de 0 a 1. Sirven para entrar y, al revés, para salir. */
  const doble = {
    difumina(c, v, m) { const q = suave(v); c.globalAlpha *= suave(lim(v / 0.7)); tapa(c, m, borroso(m.capa.cv, m.capa.w, m.capa.h, (1 - q) ** 1.5 * 6 * U * m.esc), 0, 0, 1 + 0.07 * (1 - q)); },
    funde(c, v, m) { c.globalAlpha *= suave(v); tapa(c, m); },
    zoomdif(c, v, m) { const d = 1 - sale(v); c.globalAlpha *= lim(v / 0.35); promedio(c, 9, j => tapa(c, m, m.capa, 0, 0, 1 + d * (0.35 + j * 0.13))); },
    latigo(c, v, m) { const d = 1 - sale(v); c.globalAlpha *= lim(v / 0.2); tapa(c, m, borroso(m.capa.cv, m.capa.w, m.capa.h, d * 34 * U * m.esc, 0), m.lado * d * m.W * 0.8, 0, 1 + d * 0.7, 1); },
    disuelve(c, v, m) { mascara(m.capa, (g, w, h) => g.drawImage(manchas(v), 0, 0, w, h)); tapa(c, m); },
    barre(c, v, m) { const x = mezcla(-0.3, 1, v); mascara(m.capa, (g, w, h) => { const [a, b] = m.lado > 0 ? [x * w, (x + 0.3) * w] : [w - x * w, w - (x + 0.3) * w], d = g.createLinearGradient(a, 0, b, h * 0.12); d.addColorStop(0, '#000'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }); tapa(c, m); },
    circulo(c, v, m) { mascara(m.capa, (g, w, h) => { const R = Math.hypot(w, h) * 0.56 * suave(v) + 0.01, d = g.createRadialGradient(w / 2, h / 2, R * 0.86, w / 2, h / 2, R); d.addColorStop(0, '#000'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }); tapa(c, m); },
    tiras(c, v, m) { const N = 9; for (let j = 0; j < N; j++) { const q = sale(lim(v * 1.55 - j / N * 0.55)); if (q <= 0) continue; trozo(c, m, 0, j / N, 1, 1 / N + 0.002, (j % 2 ? 1 : -1) * (1 - q) * m.W * 0.95); } },
    mosaico(c, v, m) {
      const [cols, fils] = cuadricula(m), a = 1 / cols, b = 1 / fils;
      for (let y = 0; y < fils; y++) for (let x = 0; x < cols; x++) {
        const q = lim((v - azar(m.n, x, y) * 0.62) / 0.36); if (q <= 0) continue;
        if (q >= 1) { trozo(c, m, x * a, y * b, a + 0.001, b + 0.001); continue; }
        const z = rebote(q), dx = (x + 0.5) * a * m.an - m.an / 2, dy = (y + 0.5) * b * m.al - m.al / 2;
        c.drawImage(m.capa.cv, x * a * m.capa.w, y * b * m.capa.h, a * m.capa.w, b * m.capa.h, dx - a * m.an * z / 2, dy - b * m.al * z / 2, a * m.an * z, b * m.al * z);
      }
    },
    pixela(c, v, m) {
      const lado = Math.max(1, (0.35 + 7.5 * (1 - v) ** 1.6) * U * m.esc), w = Math.max(3, m.capa.w / lado), h = Math.max(3, m.capa.h / lado);
      c.globalAlpha *= lim(v / 0.25);
      if (lado < 2 || v > 0.97) return tapa(c, m);
      const q = hoja('pixeles', w, h);
      q.g.drawImage(m.capa.cv, 0, 0, m.capa.w, m.capa.h, 0, 0, w, h);
      c.imageSmoothingEnabled = false;
      tapa(c, m, q);
      c.imageSmoothingEnabled = true;
    },
    falla(c, v, m) {
      const f = 1 - suave(v), paso = Math.floor(m.s * 18), N = 12;
      c.globalAlpha *= v < 0.1 ? 0 : azar(m.n, paso, 711) > f * 0.45 ? 1 : 0.72;
      if (f > 0.04) for (const [color, d] of [['#ff0a54', -1], ['#00e5ff', 1]]) { const a = c.globalAlpha; c.globalAlpha = a * 0.75; tapa(c, m, tenida(m, color, 'tinte' + d), d * f * 2.6 * U); c.globalAlpha = a; }
      for (let j = 0; j < N; j++) trozo(c, m, 0, j / N, 1, 1 / N + 0.002, azar(m.n * 13 + j, paso, 712) > 0.42 ? (azar(m.n * 7 + j, paso, 713) - 0.5) * 30 * U * f : 0);
    },
    ola(c, v, m) {
      // se arma en otra hoja y se pone de una vez: si no, donde se tocan las tiras quedan rayas
      const N = Math.min(90, Math.ceil(m.capa.h / 4)), f = (1 - suave(v)) * 9 * U, q = hoja('olas', m.capa.w * 1.3, m.capa.h), alto = m.capa.h / N, an = m.an;
      for (let j = 0; j < N; j++) q.g.drawImage(m.capa.cv, 0, j * alto, m.capa.w, alto, m.capa.w * 0.15 + Math.sin(j / N * 9 + m.s * 13) * f * m.esc, j * alto, m.capa.w, alto + 0.6);
      c.globalAlpha *= lim(v / 0.45);
      c.drawImage(q.cv, 0, 0, q.w, q.h, -an * 0.65, -m.al / 2, an * 1.3, m.al);
    },
    tinta(c, v, m) {
      const q = hoja('gotas', 150, 150 * m.al / m.an), n = 17, k = sale(v);
      for (let j = 0; j < n; j++) {
        const a = azar(m.n, j, 721) * TAU, d = j ? (0.12 + azar(m.n, j, 722) * 0.42) : 0, x = q.w * (0.5 + Math.cos(a) * d), y = q.h * (0.5 + Math.sin(a) * d), r = q.w * 0.42 * lim(k * 1.5 - d * 0.75) * (0.7 + azar(m.n, j, 723) * 0.6);
        if (r < 0.6) continue;
        const g = q.g.createRadialGradient(x, y, r * 0.72, x, y, r);
        g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
        q.g.fillStyle = g; q.g.beginPath(); q.g.arc(x, y, r, 0, TAU); q.g.fill();
      }
      if (v > 0.8) { q.g.globalAlpha = (v - 0.8) / 0.2; q.g.fillStyle = '#000'; q.g.fillRect(0, 0, q.w, q.h); }
      mascara(m.capa, (g, w, h) => g.drawImage(q.cv, 0, 0, q.w, q.h, 0, 0, w, h));
      tapa(c, m);
    }
  };
  const deEntrar = (id, nombre, dura) => ({ nombre, dura, capa: (c, k, m) => doble[id](c, k, m) });
  const deSalir = (id, nombre, dura) => ({ nombre, dura, capa: (c, k, m) => doble[id](c, 1 - k, m) });

  /* ================= Cómo entra ================= */
  LT.entradas = {
    difumina: deEntrar('difumina', 'Difuminado', 0.62),
    funde: deEntrar('funde', 'Fundido', 0.65),
    golpe: { nombre: 'Golpe', mueve(c, s) { const k = sale(s / 0.18), z = mezcla(2.4, 1, k); c.scale(z, z); c.globalAlpha *= lim(s / 0.08); } },
    rebote: { nombre: 'Rebote', mueve(c, s) { const z = Math.max(0.01, mezcla(0.2, 1, rebote(s / 0.42))); c.scale(z, z); c.globalAlpha *= lim(s / 0.08); } },
    desliza: { nombre: 'Desliza', mueve(c, s, lado, m) { const k = sale(s / 0.4), d = lado > 0 ? m.W - m.x + m.w : -(m.x + m.w); c.translate(d * (1 - k), 0); c.rotate((1 - k) * 0.2 * lado); } },
    zoomdif: deEntrar('zoomdif', 'Zoom difuminado', 0.5),
    latigo: deEntrar('latigo', 'Barrido veloz', 0.46),
    disuelve: deEntrar('disuelve', 'Disuelve', 0.8),
    barre: deEntrar('barre', 'Barrido suave', 0.62),
    circulo: deEntrar('circulo', 'Círculo', 0.55),
    reloj: { nombre: 'Reloj', dura: 0.6, capa(c, k, m) { mascara(m.capa, (g, w, h) => { g.fillStyle = '#000'; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, Math.hypot(w, h), -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(0.9999, suave(k))); g.closePath(); g.fill(); }); tapa(c, m); } },
    centro: { nombre: 'Se abre', dura: 0.5, capa(c, k, m) { const q = sale(k); trozo(c, m, 0.5 - q / 2, 0, q / 2, 1, 0); trozo(c, m, 0.5, 0, q / 2, 1, 0); c.globalAlpha *= 1 - q; c.fillStyle = '#fff'; for (const d of [-1, 1]) c.fillRect(d * m.an * q / 2 - 0.25 * U, -m.h / 2, 0.5 * U, m.h); } },
    cae: { nombre: 'Cae', mueve(c, s, lado, m) { c.translate(0, -(m.y + m.h) * (1 - brinca(s / 0.75))); } },
    sube: { nombre: 'Sube', mueve(c, s, lado, m) { const k = sale(s / 0.4); c.translate(0, (m.H - m.y) * 0.5 * (1 - k)); c.globalAlpha *= lim(s / 0.22); } },
    gira: { nombre: 'Gira', mueve(c, s, lado) { const k = sale(s / 0.45), z = Math.max(0.01, k); c.rotate((1 - k) * TAU * 0.9 * lado); c.scale(z, z); } },
    voltea: { nombre: 'Voltea', mueve(c, s) { const k = sale(s / 0.42); c.scale(Math.max(0.01, Math.abs(Math.cos((1 - k) * Math.PI * 1.5))), 1); c.globalAlpha *= lim(s / 0.05); } },
    tiras: deEntrar('tiras', 'En tiras', 0.6),
    mosaico: deEntrar('mosaico', 'Mosaico', 0.75),
    persiana: { nombre: 'Persiana', mueve(c, s, lado, m) { const k = sale(s / 0.4); c.beginPath(); for (let j = 0; j < 9; j++) c.rect(-m.w, -m.h * 0.75 + j * m.h / 6, m.w * 2, m.h / 6 * k + 0.5); c.clip(); } },
    pixela: deEntrar('pixela', 'Píxeles', 0.6),
    falla: deEntrar('falla', 'Falla digital', 0.5),
    ola: deEntrar('ola', 'Ondas', 0.8),
    estira: { nombre: 'Elástica', mueve(c, s) { const f = Math.exp(-s * 6.5), x = 1 - f * Math.cos(s * 19); c.scale(Math.max(0.02, x), Math.max(0.02, 1 + f * Math.cos(s * 19) * 0.55)); c.globalAlpha *= lim(s / 0.06); } },
    tinta: deEntrar('tinta', 'Tinta', 0.85),
    dobla: {
      nombre: 'Se desdobla', dura: 0.55,
      capa(c, k, m) {
        const a = sale(k / 0.4), b = Math.sin(suave((k - 0.25) / 0.75) * Math.PI / 2);
        c.globalAlpha *= a;
        c.translate(0, (1 - a) * -8 * U);
        trozo(c, m, 0, 0, 1, 0.5);
        if (b <= 0.01) return;
        c.scale(1, b);
        trozo(c, m, 0, 0.5, 1, 0.5);
        if (b < 0.98) { const q = tenida(m, '#000', 'sombra'); c.globalAlpha *= (1 - b) * 0.7; c.drawImage(q.cv, 0, q.h / 2, q.w, q.h / 2, -m.an / 2, 0, m.an, m.al / 2); }
      }
    },
    silueta: { nombre: 'Silueta', dura: 0.7, capa(c, k, m) { const q = suave((k - 0.35) / 0.65), z = mezcla(0.9, 1, sale(k / 0.4)); c.globalAlpha *= lim(k / 0.15); tapa(c, m, m.capa, 0, 0, z); c.globalAlpha *= 1 - q; tapa(c, m, tenida(m, '#0b0b12', 'sombra'), 0, 0, z); } },
    escaner: { nombre: 'Escáner', dura: 0.7, capa(c, k, m) { const q = suave(k), y = (q - 0.5) * m.al; trozo(c, m, 0, 0, 1, Math.max(0.002, q)); if (k > 0.97) return; c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y - 5 * U, 0, y + 0.6 * U); g.addColorStop(0, 'rgba(60,255,190,0)'); g.addColorStop(0.9, 'rgba(60,255,190,.65)'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(-m.an / 2, y - 5 * U, m.an, 5.6 * U); } },
    destella: { nombre: 'Destello', dura: 0.55, capa(c, k, m) { const q = sale(k), z = mezcla(1.12, 1, q); c.globalAlpha *= lim(k / 0.12); tapa(c, m, m.capa, 0, 0, z); c.globalAlpha *= (1 - q) * 0.9; tapa(c, m, tenida(m, '#fff', 'sombra'), 0, 0, z); } },
    parpadea: { nombre: 'Parpadea', mueve(c, s) { c.globalAlpha *= s > 0.62 || Math.floor(s / 0.155) % 2 === 1 ? 1 : 0.12; } },
    lejos: { nombre: 'Desde el fondo', mueve(c, s) { const k = suave(s / 0.7), z = mezcla(0.35, 1, k); c.scale(z, z); c.globalAlpha *= k; } }
  };

  /* ================= Cómo se va ================= */
  LT.salidas = {
    difumina: deSalir('difumina', 'Difuminado', 0.6),
    funde: deSalir('funde', 'Fundido', 0.6),
    encoge: { nombre: 'Se encoge', dura: 0.4, mueve(c, k) { const z = Math.max(0.01, 1 + 0.12 * Math.sin(lim(k * 2.2) * Math.PI) * (1 - k) - entra(k)); c.scale(z, z); c.globalAlpha *= lim((1 - k) / 0.2); } },
    vuela: { nombre: 'Sale volando', dura: 0.5, mueve(c, k, lado, m) { const q = entra(k); c.translate(lado * q * (m.W * 0.5 + m.w), -q * 16 * U); c.rotate(lado * q * 0.7); } },
    cae: { nombre: 'Se cae', dura: 0.7, mueve(c, k, lado, m) { const a = lim(k / 0.35), b = entra((k - 0.2) / 0.8); c.translate(-lado * m.w * 0.4, -m.h * 0.4); c.rotate(lado * (0.32 * Math.sin(a * Math.PI * 0.5) + b * 0.5)); c.translate(lado * m.w * 0.4, m.h * 0.4 + b * (m.H - m.y + m.h * 1.4)); } },
    sube: { nombre: 'Se eleva', dura: 0.65, mueve(c, k, lado) { const q = suave(k); c.translate(Math.sin(k * 5) * 2 * U * lado, -q * 26 * U); c.scale(1 - q * 0.15, 1 - q * 0.15); c.globalAlpha *= 1 - q; } },
    gira: { nombre: 'Se va girando', dura: 0.5, mueve(c, k, lado) { const q = entra(k), z = Math.max(0.01, 1 - q); c.rotate(q * TAU * lado); c.scale(z, z); } },
    voltea: { nombre: 'Se voltea', dura: 0.35, mueve(c, k) { c.scale(Math.max(0.01, Math.cos(suave(k) * Math.PI / 2)), 1); } },
    zoomdif: deSalir('zoomdif', 'Zoom difuminado', 0.45),
    latigo: deSalir('latigo', 'Barrido veloz', 0.42),
    disuelve: deSalir('disuelve', 'Se disuelve', 0.8),
    quema: {
      nombre: 'Se quema', dura: 0.95,
      capa(c, k, m) {
        const v = 1 - k * 1.08, q = tenida(m, '#ff7a18', 'brasa');
        // la orilla prendida va un poco adelante de lo que queda
        q.g.globalCompositeOperation = 'source-atop'; q.g.globalAlpha = 0.55; q.g.drawImage(manchas(lim(v + 0.05)), 0, 0, q.w, q.h); q.g.globalAlpha = 1;
        mascara(q, (g, w, h) => g.drawImage(manchas(lim(v + 0.1)), 0, 0, w, h));
        tapa(c, m, q);
        mascara(m.capa, (g, w, h) => g.drawImage(manchas(lim(v)), 0, 0, w, h));
        tapa(c, m);
        c.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 22; j++) { const r = azar(m.n, j, 731), s = k * 1.5 - r * 0.7; if (s < 0 || s > 0.8) continue; c.globalAlpha = (1 - s / 0.8) * 0.9; c.fillStyle = j % 3 ? '#ff8a2a' : '#ffe08a'; c.beginPath(); c.arc((azar(m.n, j, 732) - 0.5) * m.w + Math.sin(s * 9 + j) * 1.6 * U, (azar(m.n, j, 733) - 0.5) * m.h - s * 26 * U, (0.25 + r * 0.45) * U, 0, TAU); c.fill(); }
      }
    },
    polvo: {
      nombre: 'Se vuelve polvo', dura: 1,
      capa(c, k, m) {
        const cols = 22, fils = lim(Math.round(cols * m.al / m.an), 6, 20), a = 1 / cols, b = 1 / fils, al = c.globalAlpha;
        for (let y = 0; y < fils; y++) for (let x = 0; x < cols; x++) {
          const u = m.lado > 0 ? x / cols : 1 - x / cols, q = lim((k * 1.75 - u - azar(m.n, x, y) * 0.22) / 0.55);
          if (q >= 1) continue;
          if (q <= 0) { trozo(c, m, x * a, y * b, a + 0.001, b + 0.001); continue; }
          const e = q * q, r1 = azar(x, y, m.n + 741), r2 = azar(x, y, m.n + 742), z = 1 - q * 0.75;
          c.globalAlpha = al * (1 - q);
          c.drawImage(m.capa.cv, x * a * m.capa.w, y * b * m.capa.h, a * m.capa.w, b * m.capa.h, ((x + 0.5) * a - 0.5) * m.an + m.lado * e * (12 + r1 * 34) * U - a * m.an * z / 2, ((y + 0.5) * b - 0.5) * m.al - e * (4 + r2 * 26) * U + Math.sin(q * 6 + r1 * 9) * 2 * U * q - b * m.al * z / 2, a * m.an * z, b * m.al * z);
        }
        c.globalAlpha = al;
      }
    },
    explota: {
      nombre: 'Explota', dura: 0.75,
      capa(c, k, m) {
        const [cols, fils] = cuadricula(m), a = 1 / cols, b = 1 / fils, q = sale(k), z = k < 0.12 ? 1 + k * 0.9 : 1;
        if (k < 0.12) return tapa(c, m, m.capa, 0, 0, z);
        c.globalAlpha *= lim((1 - k) / 0.45);
        for (let y = 0; y < fils; y++) for (let x = 0; x < cols; x++) {
          const px = ((x + 0.5) * a - 0.5) * m.an, py = ((y + 0.5) * b - 0.5) * m.al, r = azar(x, y, m.n + 751), d = Math.hypot(px, py) || 1, f = q * (16 + r * 46) * U, w = a * m.an, h = b * m.al;
          c.save();
          c.translate(px + px / d * f, py + py / d * f + k * k * 26 * U);
          c.rotate((r - 0.5) * 7 * q);
          c.drawImage(m.capa.cv, x * a * m.capa.w, y * b * m.capa.h, a * m.capa.w, b * m.capa.h, -w / 2, -h / 2, w, h);
          c.restore();
        }
      }
    },
    derrite: { nombre: 'Se derrite', dura: 1, capa(c, k, m) { const N = 30; c.globalAlpha *= lim((1 - k) / 0.3); for (let j = 0; j < N; j++) { const r = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(j * 0.9 + m.n) * Math.sin(j * 0.37 + m.n * 2)), q = entra(lim(k * 1.25 - (1 - r) * 0.35)), baja = q * m.al * (0.7 + r); c.drawImage(m.capa.cv, j / N * m.capa.w, 0, m.capa.w / N + 1, m.capa.h, (j / N - 0.5) * m.an, -m.al / 2 + baja * 0.55, m.an / N + 0.6, m.al + baja * 0.8); } } },
    rompe: {
      nombre: 'Se rompe', dura: 0.8,
      capa(c, k, m) {
        const N = 9, q = entra(lim((k - 0.12) / 0.88)), x = j => (azar(m.n, j, 761) - 0.5) * 7 * U + (j % 2 ? 1.6 : -1.6) * U;
        for (const d of [-1, 1]) {
          c.save();
          c.translate(d * (lim(k / 0.12) * 0.8 * U + q * 13 * U), q * (m.H - m.y + m.h) * (d > 0 ? 1.1 : 0.95));
          c.rotate(d * (lim(k / 0.12) * 0.02 + q * 0.85));
          c.beginPath();
          c.moveTo(d * m.an, -m.al / 2);
          for (let j = 0; j <= N; j++) c.lineTo(x(j), (j / N - 0.5) * m.al);
          c.lineTo(d * m.an, m.al / 2);
          c.closePath(); c.clip();
          tapa(c, m);
          c.restore();
        }
      }
    },
    aspira: { nombre: 'Se la traga un punto', dura: 0.55, capa(c, k, m) { const N = 60, meta = m.al * 0.5 + 9 * U, f = v => suave(lim(k * 1.7 - (1 - v) * 0.7)), alto = v => mezcla((v - 0.5) * m.al, meta, f(v)); for (let j = 0; j < N; j++) { const q = f((j + 0.5) / N), w = m.an * Math.max(0.004, 1 - q), y = alto(j / N), h = alto((j + 1) / N) - y; if (q >= 1 || h <= 0) continue; c.drawImage(m.capa.cv, 0, j / N * m.capa.h, m.capa.w, m.capa.h / N, m.lado * q * 7 * U - w / 2, y, w, h + 0.7); } } },
    barre: deSalir('barre', 'Se borra', 0.6),
    circulo: deSalir('circulo', 'Se cierra', 0.5),
    tiras: deSalir('tiras', 'En tiras', 0.55),
    mosaico: deSalir('mosaico', 'Mosaico', 0.7),
    pixela: deSalir('pixela', 'Píxeles', 0.55),
    falla: deSalir('falla', 'Falla digital', 0.45),
    ola: deSalir('ola', 'Ondas', 0.7)
  };

  /* ================= Cómo se mueve mientras se canta ================= */
  /* Devuelve corrimiento, giro y escala. `l.s` son los segundos desde que empezó la línea. */
  const pulso = (e, t) => (e.compas ? Math.exp(-e.compas.s * 6) * e.compas.f : e.nivel > 0 ? e.nivel : Math.exp(-((t * 1.85) % 1) * 5));
  /* Cuántos golpes van, con decimales: con esto el vaivén cae justo en el compás. */
  const vuelta = e => e.compas.n + e.compas.va;
  LT.movimientos = {
    flota: { nombre: 'Flota', da: (e, t, n) => ({ x: Math.sin(t * 0.9 + n) * 0.9 * U, y: Math.sin(t * 1.35 + n * 2) * 1.5 * U, g: Math.sin(t * 0.75 + n) * 0.025 }) },
    late: { nombre: 'Late', da: (e, t) => { const z = 1 + 0.07 * pulso(e, t); return { zx: z, zy: z }; } },
    mece: { nombre: 'Se mece', da: (e, t, n, m) => { const g = (e.compas ? Math.sin(vuelta(e) * Math.PI) : Math.sin(t * 2.1 + n)) * 0.075; return { g, x: Math.sin(-g) * m.h * -0.5, y: 0 }; } },
    respira: { nombre: 'Respira', da: (e, t, n) => { const z = 1 + 0.045 * Math.sin(t * 1.9 + n); return { zx: z, zy: z }; } },
    brinca: { nombre: 'Brinca', da: (e, t, n) => { const k = e.compas ? Math.abs(Math.sin(vuelta(e) * Math.PI)) : Math.abs(Math.sin(t * 4.1 + n)); return { y: -k * 2.6 * U, zx: 1 + (1 - k) * 0.035, zy: 1 - (1 - k) * 0.045 }; } },
    gelatina: { nombre: 'Gelatina', da: (e, t, n) => { const k = e.compas ? Math.cos(e.compas.s * 21) * Math.exp(-e.compas.s * 4.2) * 0.085 * e.compas.f : Math.sin(t * 7.5 + n) * 0.045; return { zx: 1 + k, zy: 1 - k }; } },
    tiembla: { nombre: 'Tiembla', da: (e, t, n) => { const k = Math.floor(t * 22); return { x: (azar(n, k, 771) - 0.5) * 0.9 * U, y: (azar(n, k, 772) - 0.5) * 0.9 * U, g: (azar(n, k, 773) - 0.5) * 0.022 }; } },
    ladea: { nombre: 'Se ladea', da: (e, t, n) => ({ g: (e.compas ? Math.sin(vuelta(e) * Math.PI / 2 + n) : Math.sin(t * 1.25 + n * 1.7)) * 0.13 }) },
    tresd: { nombre: 'En 3D', da: (e, t, n) => { const a = Math.sin(t * 1.5 + n) * 0.75; return { zx: Math.cos(a), sesgo: Math.sin(a) * 0.13 }; } },
    crece: { nombre: 'Crece', da: (e, t, n, m) => { const z = 1 + 0.16 * lim(m.s / Math.max(1.2, m.dur)); return { zx: z, zy: z }; } },
    pasea: { nombre: 'Pasea', da: (e, t, n) => ({ x: Math.sin(t * 0.55 + n * 1.3) * 4.2 * U, y: Math.cos(t * 0.4 + n) * 1.2 * U }) }
  };

  /* A qué línea le toca cuál: con pocas elegidas se turnan; con muchas salen al azar, sin repetir la anterior. */
  LT.leToca = (tabla, lista, n, semilla) => {
    const l = (lista || []).filter(x => tabla[x]), L = l.length;
    if (!L) return null;
    n = Math.max(0, n);
    if (L < 7) return tabla[l[n % L]];
    const cual = k => Math.floor(azar(k, semilla) * L), a = cual(n);
    return tabla[l[n && a === cual(n - 1) ? (a + 1) % L : a]];
  };

  /* Dibuja la tarjeta con una transición. `m`: w, h (tamaño), esc (pixeles por unidad), lado, n, W, H, x, y (dónde está en el cuadro). */
  LT.conTransicion = (c, q, s, m, dibuja, saliendo) => {
    const dura = q ? q.dura || 1.2 : 0;
    if (!q || (!saliendo && s >= dura)) return dibuja(c);
    if (saliendo && s >= dura) return;
    if (q.mueve) { q.mueve(c, saliendo ? s / dura : s, m.lado, m); return dibuja(c); }
    const an = m.w + 2 * BORDE, al = m.h + 2 * BORDE, esc = Math.min(m.esc, Math.sqrt(1.15e6 / (an * al))), capa = hoja('tarjeta', an * esc, al * esc);
    capa.g.save();
    capa.g.setTransform(esc, 0, 0, esc, capa.w / 2, capa.h / 2);
    dibuja(capa.g);
    capa.g.restore();
    q.capa(c, lim(s / dura), { ...m, s, an, al, esc, capa });
  };
})();
