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
  /* Tipos de letra que la persona puede poner en cualquier estilo, por grupos.
     id | familia | peso | nombre | ajuste de tamaño, para que todos se vean parejos | repuesto */
  LT.gruposLetra = [['lectura', 'Fáciles de leer'], ['mano', 'A mano'], ['cursiva', 'Cursivas'], ['gruesa', 'Gruesas'], ['clasica', 'Elegantes'], ['digital', 'Retro y digitales'], ['efecto', 'Con efecto'], ['propia', 'Tuyas']];
  const MANO = '"Comic Sans MS", cursive', TABLA = {
    lectura: `clara|Atkinson Hyperlegible|700|Clara|1
      amable|Nunito|900|Amable|1
      firme|Rubik|700|Firme|.98
      senales|Signika|700|Señales|1.04
      ligera|Quicksand|700|Ligera|1
      suave|Comfortaa|700|Suave|.94
      globito|Baloo 2|700|Globito|1.1
      angosta|Oswald|600|Angosta|1
      fuerte|Archivo Black|400|Fuerte|.94
      tarea|Patrick Hand|400|Tarea|1.12
      rotulador|Kalam|700|Rotulador|1.02
      lectura|Lora|700|De libro|1.04`,
    mano: `gochi|Gochi Hand|400|A mano|1
      marcador|Permanent Marker|400|Marcador|.92
      caveat|Caveat|700|Cursiva suelta|1
      cuaderno|Indie Flower|400|Cuaderno|1.1
      apuntes|Covered By Your Grace|400|Apuntes|1.1
      lapiz|Shadows Into Light Two|400|Lápiz|1
      garabato|Reenie Beanie|400|Garabato|1.38
      historieta|Gloria Hallelujah|400|Historieta|.88
      rayada|Rock Salt|400|Rayada|.64
      grafitero|Sedgwick Ave Display|400|Grafitero|.92
      brocha|Knewave|400|Brocha|.93
      barrio|Barrio|400|De barrio|.85
      carnaval|Bahiana|400|Carnaval|1.12
      cartavieja|Homemade Apple|400|Carta vieja|.77
      protesta|Protest Riot|400|Pancarta|.92`,
    cursiva: `lobster|Lobster|400|Rótulo|1
      baile|Dancing Script|700|Baile|1.22
      playa|Pacifico|400|Playa|.96
      pincel|Kaushan Script|400|Pincel|1.05
      firma|Satisfy|400|Firma|1.14
      cafeteria|Yellowtail|400|Cafetería|1.2
      gala|Great Vibes|400|Gala|1.38
      fina|Sacramento|400|Fina|1.42
      ochentera|Mr Dafoe|400|Ochentera|1.15
      panaderia|Leckerli One|400|Panadería|.97
      retrodulce|Oleo Script|700|Retro dulce|1.04
      paris|Parisienne|400|París|1.09`,
    gruesa: `titan|Titan One|400|Redonda gruesa|1
      moderna|Poppins|800|Moderna|.94
      urbana|Montserrat|900|Urbana|.92
      figtree|Figtree|700|Limpia|1
      anton|Anton|400|Alta y apretada|1
      cartel|Bebas Neue|400|Cartel|1.2
      alfa|Alfa Slab One|400|Bloque|1
      bungee|Bungee|400|Aviso de calle|1
      caricatura|Luckiest Guy|400|Caricatura|.92
      comic|Bangers|400|Cómic|1.06
      alegre|Lilita One|400|Alegre|1.04
      rechoncha|Paytone One|400|Rechoncha|.96
      blanda|Fredoka|700|Blandita|1
      chicle|Modak|400|Chicle|1.02
      sabor|Shrikhand|400|Con sabor|.95
      pesada|Bowlby One|400|Pesada|.84
      ancha|Unbounded|800|Ancha|.82
      cuadrada|Rubik Mono One|400|Cuadrada|.66
      gomita|Cherry Bomb One|400|Gomita|1.03
      rosquilla|Bagel Fat One|400|Rosquilla|.95
      malvavisco|DynaPuff|700|Malvavisco|.88
      compacta|Gasoek One|400|Compacta|.86
      concierto|Dela Gothic One|400|Concierto|.89
      derretida|Climate Crisis|400|Derretida|.77
      feria|Ranchers|400|Feria|.94
      masa|Matemasie|400|Masa|.84
      deportiva|Saira Extra Condensed|900|Deportiva|1.14
      galeria|Syne|800|De galería|.72`,
    clasica: `abril|Abril Fatface|400|Elegante|1
      revista|Playfair Display|900|Revista|1
      editorial|DM Serif Display|400|Editorial|1.06
      epica|Cinzel|700|Épica|.92
      teatro|Limelight|400|Teatro|.95
      vaquera|Rye|400|Vaquera|.92
      gotica|UnifrakturCook|700|Gótica|1
      pirata|Pirata One|400|Pirata|1.16
      cuerpo|Fraunces|900|Con cuerpo|1.01
      portada|Instrument Serif|400|De portada|1.1
      medieval|Grenze Gotisch|900|Medieval|1.09`,
    digital: `elite|Special Elite|400|Máquina de escribir|1
      mono|JetBrains Mono|700|Código|1
      pixel|Pixelify Sans|400|Píxel|1
      arcade|Press Start 2P|400|Videojuego|.58
      pantalla|VT323|400|Pantalla vieja|1.3
      neon|Tilt Neon|400|Tubo de neón|1
      futuro|Orbitron|800|Futurista|.88
      tablero|Audiowide|400|Tablero|.9
      disco|Righteous|400|Disco|1
      rayas|Monoton|400|Tres rayas|.86
      veloz|Faster One|400|Veloz|.92
      ochobits|Jersey 10|400|Ocho bits|1.24`,
    efecto: `volumen|Bungee Shade|400|Con volumen|.72
      caja3d|Rampart One|400|Caja 3D|.92
      pintura|Rubik Wet Paint|400|Pintura fresca|.95
      aerosol|Rubik Spray Paint|400|Aerosol|.94
      espuma|Rubik Bubbles|400|Espuma|.94
      danada|Rubik Glitch|400|Dañada|.94
      terror|Creepster|400|Terror|1.04
      goteo|Nosifer|400|Goteo|.66
      calcomania|Rubik Vinyl|400|Calcomanía|.92
      buseta|Danfo|400|Buseta|.84`
  }, AJUSTE = {};
  LT.letras = [];
  for (const [grupo, tabla] of Object.entries(TABLA)) for (const fila of tabla.split('\n')) {
    const [id, familia, peso, nombre, ajuste] = fila.trim().split('|');
    if (!F[id]) F[id] = `"${familia}", ${grupo === 'mano' || grupo === 'cursiva' ? MANO : grupo === 'clasica' || id === 'lectura' ? 'Georgia, serif' : grupo === 'lectura' ? 'system-ui, sans-serif' : grupo === 'digital' ? 'Consolas, monospace' : '"Arial Black", sans-serif'}`;
    if (+ajuste !== 1) AJUSTE[id] = +ajuste;
    LT.letras.push({ id, familia, peso: +peso, nombre, grupo });
  }
  const porId = new Map(LT.letras.map(x => [x.id, x]));
  LT.tipo = (tam, fam, peso = 400) => `${peso} ${(tam * (AJUSTE[fam] || 1)).toFixed(2)}px ${F[fam] || fam}`;

  /* Con qué tipo va cada línea: el del estilo o, si la persona eligió uno o varios, los suyos por turnos. */
  LT.quienEscribe = (p, lineas) => {
    const suyas = (p.letras || []).map(id => porId.get(id)).filter(Boolean), claras = suyas.filter(x => !ADORNO.has(x.id)), largas = new Set(p.ajusta === false || !claras.length ? [] : (lineas || []).filter(l => l.texto.length > 24).map(l => l.n));
    return (fam, peso = 400, n = 0) => {
      if (!suyas.length) return { fam, peso };
      // en una línea larga, los de adorno le ceden el turno a uno que se lea
      const l = largas.has(n) ? claras : suyas, L = l.length;
      n = Math.max(0, n);
      const x = l[(n + Math.floor(n / L)) % L];
      return { fam: x.id, peso: x.peso };
    };
  };
  /* Estos solo se entienden en letras grandes y pocas palabras. */
  const ADORNO = new Set('gala,fina,cafeteria,firma,garabato,rayada,gotica,pirata,rayas,volumen,caja3d,pintura,danada,terror,goteo,chicle,veloz,vaquera,teatro,cuadrada,arcade,cartavieja,buseta,medieval,calcomania,derretida,paris,masa,ochentera'.split(','));
  /* Las cursivas y la gótica en mayúsculas corridas no se entienden: van como una frase normal. */
  const SIN_MAYUS = new Set('lobster,baile,playa,pincel,firma,cafeteria,gala,fina,gotica,ochentera,panaderia,retrodulce,paris,cartavieja,medieval'.split(','));
  LT.sinMayusculas = fam => SIN_MAYUS.has(fam);
  LT.may = (texto, f) => (SIN_MAYUS.has(f && f.fam) ? texto : texto.toLocaleUpperCase('es'));
  /* Alto de un renglón de cada tipo, con tildes y colas, medido en tamaños de letra: los de adorno necesitan más aire para no encimarse. */
  const altos = new Map();
  let regla;
  LT.altoDe = (fam, peso) => {
    const k = fam + '|' + peso;
    let v = altos.get(k);
    if (v == null) {
      regla = regla || LT.lienzo(1, 1).getContext('2d');
      regla.font = LT.tipo(100, fam, peso);
      altos.set(k, v = (regla.measureText('ÁÑflhk').actualBoundingBoxAscent + regla.measureText('gjpqy').actualBoundingBoxDescent) / 100);
    }
    return v;
  };

  /* Los tipos se bajan solo cuando algo los usa. `pideFuentes` dice si faltaba alguno y ya llegó: entonces hay que volver a dibujar. */
  const listas = new Map();
  LT.pideFuentes = async ids => {
    let nueva = false;
    await Promise.all([...new Set(ids)].map(id => {
      const x = porId.get(id);
      let e = listas.get(id);
      if (!x || e === true) return null;
      if (!e) listas.set(id, e = document.fonts.load(`${x.peso} 40px "${x.familia}"`, 'áñA').then(f => { listas.set(id, true); return f.length > 0; }).catch(() => { listas.delete(id); return false; }));
      return e.then(v => { if (v) nueva = true; });
    }));
    return nueva;
  };
  /* Un tipo que trae la persona en un archivo. Se mide para que se vea del mismo porte que los demás. */
  LT.agregaLetra = async ({ id, nombre, datos }) => {
    const familia = 'Letrero ' + id, cara = await new FontFace(familia, datos).load();
    document.fonts.add(cara);
    F[id] = `"${familia}", "Arial Black", sans-serif`;
    const c = LT.lienzo(1, 1).getContext('2d');
    c.font = `400 100px ${F[id]}`;
    const alto = (c.measureText('H').actualBoundingBoxAscent + c.measureText('x').actualBoundingBoxAscent) / 2;
    if (alto > 5) AJUSTE[id] = Math.max(0.55, Math.min(1.7, 60 / alto));
    const x = { id, familia, peso: 400, nombre, grupo: 'propia', cara };
    porId.set(id, x);
    listas.set(id, true);
    LT.letras.push(x);
    return x;
  };
  LT.quitaLetra = id => { const x = porId.get(id); if (!x) return; document.fonts.delete(x.cara); porId.delete(id); LT.letras.splice(LT.letras.indexOf(x), 1); };
  /* Los que hacen falta para dibujar este proyecto. */
  LT.fuentesDe = (p, todos) => {
    const r = [...(p.letras || []), ...(LT.fuentesGancho ? LT.fuentesGancho(p) : [])];
    for (const id of todos ? Object.keys(LT.estilos) : [...p.estilos, ...p.lineas.map(l => l.estilo).filter(Boolean)]) r.push(...((LT.estilos[id] || {}).fuentes || []));
    return r;
  };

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
    // nunca más angosto que la palabra más larga, para no partirla
    let a = Math.min(ancho, Math.max(ancho * 0.45, ...String(texto).split(/\s+/).map(x => c.measureText(x).width))), b = ancho, mejor = base;
    for (let k = 0; k < 7; k++) {
      const m = (a + b) / 2, f = partir(c, texto, m);
      if (f.length <= base.length && !f.some(x => c.measureText(x).width > ancho)) { mejor = f; b = m; } else a = m;
    }
    return mejor;
  };

  /* El tamaño más grande con el que el texto cabe en la caja. */
  LT.cuadrar = (c, texto, o) => {
    const palabras = String(texto).split(/\s+/).filter(Boolean);
    const alt = Math.max(o.alt || 1.15, LT.altoDe(o.fam, o.peso) * 0.86);
    let tam = o.max;
    for (;;) {
      c.font = LT.tipo(tam, o.fam, o.peso);
      const entera = palabras.every(p => c.measureText(p).width <= o.ancho);
      const filas = partir(c, texto, o.ancho);
      const cabe = filas.length * tam * alt <= o.alto && filas.length <= (o.filas || 99);
      if ((entera && cabe) || tam <= o.min) {
        const f = o.parejo === false ? filas : parejo(c, texto, o.ancho);
        return { tam, alt, filas: f, alto: f.length * tam * alt, ancho: Math.max(...f.map(x => c.measureText(x).width)) };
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
  /* Se guardan los dibujos más recientes, hasta cierta cantidad de pixeles: el iPhone deja en blanco los lienzos si se pasa de su tope. */
  const guardados = new Map(), capas = new Map(), TOPE_PIEZAS = 15e6, TOPE_CAPAS = 13e6;
  let ocupan = 0;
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
    ocupan += p.px = cv.width * cv.height;
    while (guardados.size > 160 || (ocupan > TOPE_PIEZAS && guardados.size > 24)) {
      const [vieja, d] = guardados.entries().next().value;
      d.cv.width = d.cv.height = 0;
      ocupan -= d.px;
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
    let total = 0;
    for (const x of capas.values()) total += x.cv.width * x.cv.height;
    while (capas.size > 90 || (total > TOPE_CAPAS && capas.size > 6)) {
      const [vieja, d] = capas.entries().next().value;
      total -= d.cv.width * d.cv.height;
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
    altos.clear();
    ocupan = 0;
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
    if (!e.libre) return { x: e.W / 2, y: e.p && e.p.lugar === 'abajo' ? Math.max(alto / 2, Math.min(alto * 0.78, alto - h / 2 - 7 * U)) : alto / 2 };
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
