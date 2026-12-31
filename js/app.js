'use strict';
/* Letrero: une los controles con el motor. */
(() => {
  const LT = Letrero, $ = id => document.getElementById(id);
  const { lim, U } = LT;
  const enClaude = typeof window.claude !== 'undefined';
  const lienzo = $('lienzo'), c = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)');

  let p = LT.proyectoNuevo(), musica = null, fuente = 'archivo', esMuestra = true, nombreAudio = '';
  let version = 1, sucio = true, panel = 'estilos', marcada = -1, elegida = -1, activo = 'ventana';   // marcada: la que suena; elegida: la que tocó la persona
  let letraSuelta = false;   // la persona puso la letra antes que la canción
  let foto = null, fotoId = 0, fotoDatos = '', grabando = null, cuenta = null, marcando = null, vuelta = 0, videoListo = null;

  /* ---------- Avisos ---------- */
  let relojAviso;
  const aviso = (texto, ms = 4600) => {
    const a = $('aviso');
    a.textContent = texto;
    a.hidden = false;
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => { a.hidden = true; }, ms);
  };

  /* ---------- Guardar lo que la persona va armando ---------- */
  const estado = () => ({ v: 4, p, fuente, esMuestra, nombreAudio, activo, panel, yt: $('yt-link').value, sp: $('sp-link').value, spDura: $('sp-dura').value, total: totalCancion(), pos: musica ? musica.tiempo : 0 });
  let relojGuardar, listo = false;
  const guardaYa = () => {
    clearTimeout(relojGuardar);
    relojGuardar = 0;
    try { localStorage.setItem('letrero:1', JSON.stringify(estado())); } catch { /* sin espacio o sin permiso */ }
    recuerdaVideo();
  };
  const guarda = () => { clearTimeout(relojGuardar); relojGuardar = setTimeout(guardaYa, 400); };
  // el celular cierra las pestañas sin avisar: al salir se guarda todo, también por dónde iba la canción
  document.addEventListener('visibilitychange', () => { if (document.hidden && listo) guardaYa(); });
  addEventListener('pagehide', () => { if (listo) guardaYa(); });
  /* La letra ya cuadrada de cada video de YouTube y de cada archivo, para no tener que hacerlo dos veces. */
  let cambiando = false;     // ya suena otra canción, pero su letra todavía no llega
  const cuadradas = () => { try { return JSON.parse(localStorage.getItem('letrero:videos')) || {}; } catch { return {}; } };
  const recuerdaVideo = () => {
    const clave = conYt() ? (p.ytMismo === musica.id ? musica.id : '') : musica instanceof LT.Archivo && !musica.deMuestra && p.nombreMismo ? 'archivo:' + p.nombreMismo : '';
    if (!clave || cambiando || esMuestra || !p.lineas.some(l => l.t != null)) return;
    const v = cuadradas(), ids = Object.keys(v).sort((a, b) => v[a].cuando - v[b].cuando);
    v[clave] = { titulo: p.titulo, artista: p.artista, lineas: p.lineas, desfase: p.desfase, pulso: p.pulso, cuando: Date.now() };
    while (ids.length > 40) delete v[ids.shift()];
    try { localStorage.setItem('letrero:videos', JSON.stringify(v)); } catch { /* sin espacio */ }
  };
  /* Si ya se cuadró antes, se pone igual. La letra que la persona acaba de pegar va primero. */
  const ponCuadrada = clave => {
    const s = cuadradas()[clave];
    if (!s || (letraSuelta && p.lineas.length)) return false;
    esMuestra = letraSuelta = cambiando = false;
    Object.assign(p, { titulo: s.titulo, artista: s.artista, lineas: LT.arreglaLetra(s.lineas, s.artista).lineas, desfase: s.desfase, inicio: 0, pulso: s.pulso || null, gConteoEn: -1 });
    olvidaPasos();
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    $('q-letra').value = [p.titulo, p.artista].filter(Boolean).join(' ');
    $('resultados').replaceChildren();
    marcada = elegida = -1;
    quitaFoto();
    ponInicio(0);
    cambia();
    pintaLetra();
    aviso('Puse la letra como la habías dejado la última vez.', 5000);
    return true;
  };
  const guardaFoto = () => { try { fotoDatos ? localStorage.setItem('letrero:foto', fotoDatos) : localStorage.removeItem('letrero:foto'); } catch { /* sin espacio */ } };

  /* ---------- Cuadro ---------- */
  const totalCancion = () => (musica && musica.total) || 0;
  let preparados = {};
  const cambia = (o = {}) => {
    version++;
    preparados = {};
    sucio = true;
    if (!o.sinMarcas) marcas();
    if (!o.sinMinis) minisPendientes = true;
    ideasViejas = true;
    anota(o.corrido);
    LT.pideFuentes(LT.fuentesDe(p)).then(nueva => { if (nueva) llegoFuente(); });
    if (listo && BUSCA[panel]) cuantos(panel);
    guarda();
  };
  /* ---------- Deshacer y rehacer ---------- */
  let ultimo = '', cuandoUlt = 0, corridoUlt = '', viajando = false;
  const atras = [], adelante = [];
  const pintaPasos = () => { $('atras').hidden = !atras.length; $('adelante').hidden = !adelante.length; };
  /* Guarda cómo estaba antes de cada cambio. Lo que se mueve de corrido, como una barra, cuenta como un solo cambio. */
  const anota = corrido => {
    if (!listo || viajando) return;
    const ya = JSON.stringify(p), t = performance.now();
    if (ya === ultimo) return;
    if (ultimo && !(corrido && corrido === corridoUlt && t - cuandoUlt < 1500 && atras.length)) { atras.push(ultimo); if (atras.length > 60) atras.shift(); }
    ultimo = ya;
    cuandoUlt = t;
    corridoUlt = corrido;
    adelante.length = 0;
    pintaPasos();
  };
  const olvidaPasos = () => { atras.length = adelante.length = 0; ultimo = JSON.stringify(p); pintaPasos(); };
  const viaja = (de, a) => {
    if (!de.length || grabando || marcando) return;
    a.push(JSON.stringify(p));
    ultimo = de.pop();
    p = JSON.parse(ultimo);
    viajando = true;
    manos.elige(null);
    pintaTodo();
    cambia();
    ajustar();
    viajando = false;
    pintaPasos();
  };
  const pintaTodo = () => {
    if (!p.estilos.includes(activo)) activo = p.estilos[0];
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    $('inicio').value = escribeMinuto(p.inicio);
    $('firma').value = p.firma;
    $('ver-titulo').checked = p.verTitulo;
    pintaEstilos();
    pintaFuentes();
    pintaEfectos();
    pintaFondo();
    pintaLetra();
    pintaRitmo();
    pintaGanchos();
    resumen();
    notaSonido();
  };
  const preparado = desde => preparados[desde] || (preparados[desde] = LT.preparar(p, desde, totalCancion()));
  const videoActual = () => (musica && musica.video) || null;
  /* Las fotos y los videos que puso la persona, en su orden. */
  const suyas = () => LT.album.lista(p);
  /* Con YouTube la escena llena todo el campo y el video va dentro, en un hueco donde no se dibuja nada. */
  const conYt = () => fuente === 'youtube' && musica instanceof LT.YouTube;
  let vista = LT.formatos['9:16'], ytAlto = false;
  /* En pausa, al tocar un efecto o una entrada se ve dos segundos en acción. */
  let ensayo = 0, ensayoDe = null, ensayoDura = 2.3;
  const ensaya = () => { if (!quieto.matches) { ensayo = performance.now(); ensayoDe = null; ensayoDura = 2.3; } };
  /* Lo mismo, pero corriendo la canción en silencio desde el segundo `t`: para ver una frase, el golpe del coro o el final. */
  const ensayaDesde = (t, dura) => { if (!musica || musica.sonando || grabando || cuenta) return; saltar(t); if (!quieto.matches) { ensayo = performance.now(); ensayoDe = t; ensayoDura = dura; } };
  const pinta = (t, ens, vivo) => {
    const f = vista, m = grabando ? grabando.m : musica, desde = t >= p.inicio - 0.03 ? p.inicio : 0, tg = Math.max(t, desde), quieta = !vivo && !grabando && !(musica && musica.sonando);
    if (quieta) {
      // en pausa se muestra la línea ya completa, no a medio entrar
      const l = preparado(desde).lineas, k = Math.max(0, LT.buscar(l, Math.max(t, desde))), x = l[k];
      t = ens == null ? Math.max(t, x.t + (x.ws ? Math.min(Math.max(1.1, x.ws[x.ws.length - 1].i + 0.35), Math.max(0.3, x.fin - x.t - 0.05)) : Math.min(Math.max(1.1, x.voz * 0.85), (x.fin - x.t) * 0.9))) : Math.min(x.t + ens, x.fin - 0.02);
    }
    LT.cuadro(c, lienzo, LT.ultimoCuadro = { ...f, S: lienzo.width / f.W, t: Math.max(t, desde), p, listo: preparado(desde), foto, fotoId: 'f' + fotoId, video: grabando && grabando.cinta ? grabando.cinta.lienzo : videoActual(), junta: !!f.hueco, teles: !(grabando && grabando.pelicula), corre: !!m && m.sonando, fina: !!grabando, cintas: grabando && grabando.cintas || null, version, total: totalCancion(), nivel: m ? m.nivel() : 0, espectro: m && m.espectro ? m.espectro() : null, ritmo: ritmo(), rastro: !grabando, fijo: quieta && ens == null, quieta: quieta ? v => manos.esLa(v) : null, tramo: [p.inicio, hastaDonde()], tg, guardaPrimero: !!grabando });
    if (!grabando) manos.sigue();
  };
  /* Dónde va el video dentro de un campo de `an` por `al` pixeles. YouTube pide al menos 200 por 200. */
  const lugarVideo = (an, al) => {
    const m = an < 560 ? 8 : 16, forma = ytAlto ? 9 / 16 : 16 / 9;
    let w = ytAlto ? Math.min(al * 0.62, al - 2 * m) * forma : an < al * 1.15 ? an - 2 * m : Math.max(480, an * 0.5);
    w = lim(w, Math.min(200, an), an - (an > 240 ? 2 * m : 0));
    const h = lim(w / forma, Math.min(200, al), al), alto = al - h, lado = an - w;
    let x = lado / 2, y = alto / 2;
    // si alrededor no caben tarjetas, el video se corre y todo el espacio queda de un lado
    const nada = alto < 56 && lado < 110;
    if (!nada && y < (p.verTitulo || p.firma ? 164 : 110) && x < 170) { if (alto >= lado * 0.6) y = alto - (p.firma ? Math.min(alto * 0.3, Math.min(an, al) * 0.084) : 0); else if (y < 110) x = 0; }
    return { x, y, w, h, nada, chico: Math.max(y, alto - y) < 130 && Math.max(x, lado - x) < 170 };
  };
  let estirando = false;
  /* En Grabar se ve por encima, sin quedar en el video, más o menos dónde van los botones de la red. */
  const pintaRed = () => {
    const c = $('capa-red'), si = p.red && panel === 'grabar' && !grabando && !conYt() && p.formato === '9:16';
    c.toggleAttribute('hidden', !si);
    if (si) { c.style.width = lienzo.style.width; c.style.height = lienzo.style.height; }
  };
  const ajustar = () => {
    const r = $('escena').getBoundingClientRect(), yt = conYt();
    document.body.classList.toggle('con-yt', yt);
    document.body.classList.remove('aviso-abajo');
    $('yt').hidden = !yt || !!grabando;
    vista = LT.formatos[p.formato];
    if (r.width < 8 || r.height < 8) return;
    if (yt && !grabando) {
      const { width: an, height: al } = $('escena').getBoundingClientRect(), u = 1080 / Math.min(an, al), h = lugarVideo(an, al), s = $('yt').style;
      s.left = h.x + 'px'; s.top = h.y + 'px'; s.width = h.w + 'px'; s.height = h.h + 'px';
      // los avisos salen arriba del video y, si ahí no caben, abajo de todo: nunca encima de él
      document.body.classList.toggle('aviso-abajo', h.y < 116);
      vista = { W: an * u, H: al * u, hueco: { x: h.x * u, y: h.y * u, w: h.w * u, h: h.h * u, chico: h.chico, nada: h.nada } };
    }
    const f = vista, k = Math.min(r.width / f.W, r.height / f.H), dpr = Math.min(3, window.devicePixelRatio || 1);
    lienzo.style.width = Math.floor(f.W * k + 0.01) + 'px';
    lienzo.style.height = Math.floor(f.H * k + 0.01) + 'px';
    if (estirando) return;               // mientras se arrastra la barra solo se estira: se vuelve a dibujar al soltar
    const S = grabando ? p.calidad / 1080 : Math.min(1, Math.ceil(k * dpr * 50) / 50);
    const w = Math.round(f.W * S), h = Math.round(f.H * S);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    pintaRed();
    sucio = true;
    marcas();
  };

  /* ---------- Línea de tiempo ---------- */
  const barra = $('barra');
  const marcas = () => {
    const k = $('marcas'), r = k.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    k.width = r.width * dpr;
    k.height = r.height * dpr;
    const g = k.getContext('2d'), total = Math.max(1, totalCancion()), x = t => 6 + (r.width - 12) * lim(t / total), fin = Math.min(total, hastaDonde() || total), a = x(p.inicio), b = Math.max(a + 2, x(fin)), picos = musica && musica.ritmo && musica.ritmo.picos;
    g.scale(dpr, dpr);
    g.fillStyle = getComputedStyle($('todo').querySelector('.campo')).color;
    if (picos) {
      // la onda de la canción: lo que se va a grabar, marcado; lo demás, tenue
      const n = Math.floor((r.width - 12) / 3), m = picos.length / n;
      for (let j = 0; j < n; j++) {
        const px = 6 + j * 3;
        let v = 0;
        for (let q = Math.floor(j * m); q < Math.max(Math.floor(j * m) + 1, (j + 1) * m) && q < picos.length; q++) v = Math.max(v, picos[q]);
        const h = Math.max(2, v * 24);
        g.globalAlpha = px >= a - 1 && px < b ? 0.92 : 0.26;
        g.fillRect(px, 27 - h / 2, 2, h);
      }
    } else {
      g.globalAlpha = 0.2;
      g.fillRect(6, 25, r.width - 12, 6);
      g.globalAlpha = 1;
      g.fillRect(a, 25, b - a, 6);
    }
    g.globalAlpha = 1;
    for (const l of p.lineas) if (l.t != null && l.texto) g.fillRect(x(l.t + p.desfase) - 0.75, 41, 1.5, 4);
    // debajo de las líneas, una raya por cada vez que suena el coro
    if (totalCancion()) for (const q of preparado(0).hallados) g.fillRect(x(q.t0), 43, Math.max(2, x(q.t1) - x(q.t0)), 3);
    for (const q of [a, b]) g.fillRect(q - 1, 13, 2, 26);
    $('tope-a').style.left = a + 'px';
    $('tope-b').style.left = b + 'px';
    for (const [id, t] of [['tope-a', p.inicio], ['tope-b', fin]]) { const e = $(id); e.setAttribute('aria-valuemax', Math.round(total)); e.setAttribute('aria-valuemin', 0); e.setAttribute('aria-valuenow', Math.round(t)); e.setAttribute('aria-valuetext', LT.reloj(t)); }
  };
  /* Los dos topes se arrastran: el primero corre el pedazo completo y el segundo dice hasta dónde llega. */
  const ponFin = t => {
    const total = totalCancion() || 1e9;
    t = lim(t, p.inicio + 2, total);
    p.dura = t > total - 0.4 ? 0 : Math.max(2, Math.round((t - p.inicio) * 2) / 2);
    resumen();
    cambia({ sinMinis: true, sinMarcas: true, corrido: 'dura' });
  };
  for (const [id, pone] of [['tope-a', t => ponInicio(Math.round(t * 5) / 5, !conYt(), 'inicio')], ['tope-b', ponFin]]) {
    const e = $(id);
    let va = false, espera = 0, ultimaT = 0;
    const mide = ev => { const r = $('marcas').getBoundingClientRect(); return lim((ev.clientX - r.left - 6) / (r.width - 12)) * totalCancion(); };
    e.addEventListener('pointerdown', ev => { if (grabando || !totalCancion()) return; ev.preventDefault(); e.setPointerCapture(ev.pointerId); va = true; e.classList.add('moviendo'); });
    e.addEventListener('pointermove', ev => { if (!va) return; ultimaT = mide(ev); if (!espera) espera = requestAnimationFrame(() => { espera = 0; pone(ultimaT); aviso((id === 'tope-a' ? 'Empieza en ' : 'Termina en ') + escribeMinuto(id === 'tope-a' ? p.inicio : hastaDonde()), 1400); }); });
    for (const que of ['pointerup', 'pointercancel']) e.addEventListener(que, () => { if (!va) return; va = false; e.classList.remove('moviendo'); if (id === 'tope-a' && conYt()) saltar(p.inicio); });
    e.addEventListener('keydown', ev => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key]; if (!d) return; ev.preventDefault(); ev.stopPropagation(); pone((id === 'tope-a' ? p.inicio : hastaDonde()) + d * (ev.shiftKey ? 5 : 1)); });
  }
  const pintaTiempo = t => {
    const total = totalCancion();
    barra.max = Math.max(1, total);
    if (!arrastrando) barra.value = t;
    barra.setAttribute('aria-valuetext', LT.reloj(t));
    $('hora').textContent = LT.reloj(t);
    $('total').textContent = LT.reloj(total);
  };
  let arrastrando = false;
  barra.addEventListener('input', () => { arrastrando = true; saltar(+barra.value); });
  barra.addEventListener('change', () => { arrastrando = false; });
  const saltar = t => { if (cuenta) paraCuenta(); musica.ir(t); ensayo = 0; sucio = true; if (!grabando) pintaTiempo(t); };

  /* 1:05, 65 o 1:05.5 */
  const leeMinuto = s => {
    const m = String(s).trim().replace(',', '.').match(/^(?:(\d+)[:.](?=\d{2}(?:\.|$)))?(\d+(?:\.\d+)?)$/);
    return m ? (+(m[1] || 0)) * 60 + (+m[2]) : null;
  };
  const escribeMinuto = t => { const d = Math.round((t % 1) * 10) / 10; return LT.reloj(t) + (d > 0 && d < 1 ? String(d).slice(1) : ''); };
  const ponInicio = (t, mueve = true, corrido = '') => {
    const total = totalCancion();
    p.inicio = Math.max(0, total ? Math.min(t, Math.max(0, total - 1)) : t);
    p.inicio = Math.round(p.inicio * 10) / 10;
    $('inicio').value = escribeMinuto(p.inicio);
    if (mueve) saltar(p.inicio);
    cambia({ sinMinis: true, corrido });
    resumen();
  };
  $('inicio').addEventListener('change', ev => {
    const t = leeMinuto(ev.target.value);
    if (t == null) { ev.target.value = escribeMinuto(p.inicio); return aviso('Escribe el minuto así: 1:05'); }
    ponInicio(t);
  });
  $('inicio').addEventListener('keydown', ev => { if (ev.key === 'Enter') ev.target.blur(); });
  $('aqui').onclick = () => { ponInicio(musica.tiempo, false); aviso('La canción empezará en ' + escribeMinuto(p.inicio)); };
  $('volver').onclick = () => saltar(p.inicio);

  /* ---------- Reproducir ---------- */
  const botonPlay = () => {
    const s = (musica && musica.sonando) || cuenta;
    $('play').setAttribute('aria-label', s ? 'Pausar' : 'Reproducir');
    $('play').querySelector('use').setAttribute('href', s ? '#i-pausa' : '#i-play');
    despierta(!!s || !!grabando || !!espera);
  };
  /* Que la pantalla del celular no se apague mientras corre la letra. */
  let vela = null, quiereVela = false;
  const despierta = async v => {
    quiereVela = v;
    try {
      if (v && !vela && navigator.wakeLock && !document.hidden) {
        vela = await navigator.wakeLock.request('screen');
        vela.addEventListener('release', () => { vela = null; });
        if (!quiereVela) vela.release();
      } else if (!v && vela) await vela.release();
    } catch { vela = null; }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && quiereVela) despierta(true); });
  const paraCuenta = () => { clearTimeout(cuenta); cuenta = null; $('conteo').hidden = true; botonPlay(); };
  const tocar = async () => {
    if (grabando) return;
    if (cuenta) return paraCuenta();
    if (espera) dejaEspera();
    if (musica.sonando) { musica.pausar(); return botonPlay(); }
    pausaPedida = 0;
    LT.album.bendice(p);
    if (totalCancion() && musica.tiempo >= totalCancion() - 0.15) musica.ir(p.inicio);
    if (fuente === 'spotify') {
      const paso = n => {
        if (!n) { paraCuenta(); musica.reproducir(); return botonPlay(); }
        $('conteo').textContent = n;
        $('conteo').hidden = false;
        cuenta = setTimeout(() => paso(n - 1), 1000);
      };
      paso(3);
      return botonPlay();
    }
    try { await musica.reproducir(); } catch (e) { if (e && e.name !== 'AbortError') aviso('El navegador no dejó sonar la canción. Toca reproducir otra vez.'); }
    botonPlay();
  };
  $('play').onclick = tocar;
  addEventListener('keydown', ev => {
    if (ev.code !== 'Space' || ev.target.closest('input,textarea,select,button,a,summary,[contenteditable]')) return;
    ev.preventDefault();
    marcando ? golpe() : tocar();
  });
  /* Con una tarjeta elegida, las flechas la mueven y + y − le cambian el tamaño. Ctrl+Z deshace. */
  addEventListener('keydown', ev => {
    const escribe = ev.target.closest('textarea,select,[contenteditable],input:not([type=range]):not([type=checkbox])');
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && /^[zy]$/i.test(ev.key) && !escribe) { ev.preventDefault(); /y/i.test(ev.key) || ev.shiftKey ? viaja(adelante, atras) : viaja(atras, adelante); return; }
    if (escribe || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest('[role=tablist],input')) return;
    if (manos.tecla(ev)) ev.preventDefault();
  });
  const enGrande = g => {
    document.body.classList.toggle('en-grande', g);
    $('grande').setAttribute('aria-label', g ? 'Volver a los controles' : 'Ver en grande');
    $('grande').title = g ? 'Volver a los controles' : 'Ver en grande';
    $('grande').querySelector('use').setAttribute('href', g ? '#i-chico' : '#i-grande');
    ajustar();
  };
  $('grande').onclick = () => enGrande(!document.body.classList.contains('en-grande'));
  /* En el celular, la barra de arriba de las secciones se arrastra: hacia abajo crece el video y hacia arriba crecen los controles. Un toque la baja y otro la sube. */
  const tira = { min: 64, alto: 0, baja: false }, raiz = document.documentElement;
  const ponAlto = (px, guardar) => {
    const H = innerHeight, v = px == null ? null : Math.max(tira.min, Math.min(H * 0.74, px));
    tira.baja = v != null && v < 118;
    if (tira.baja && guardar) raiz.style.setProperty('--alto', tira.min + 'px'); else if (v == null) raiz.style.removeProperty('--alto'); else raiz.style.setProperty('--alto', Math.round(v) + 'px');
    $('tirador').setAttribute('aria-expanded', !tira.baja);
    $('tirador').setAttribute('aria-label', tira.baja ? 'Mostrar los controles' : 'Agrandar el video');
    if (guardar) try { v == null || tira.baja ? localStorage.removeItem('letrero:alto') : localStorage.setItem('letrero:alto', (v / H).toFixed(3)); } catch { /* da igual */ }
  };
  try { const v = +localStorage.getItem('letrero:alto'); if (v > 0.2 && v < 0.75) ponAlto(v * innerHeight); } catch { /* queda como viene */ }
  $('tirador').onpointerdown = ev => {
    const y0 = ev.clientY, h0 = document.querySelector('.mesa').getBoundingClientRect().height;
    let movio = false;
    $('tirador').setPointerCapture(ev.pointerId);
    $('tirador').onpointermove = e => { if (!movio && Math.abs(e.clientY - y0) < 5) return; movio = estirando = true; ponAlto(h0 - (e.clientY - y0)); };
    $('tirador').onpointerup = $('tirador').onpointercancel = e => {
      $('tirador').onpointermove = $('tirador').onpointerup = $('tirador').onpointercancel = null;
      estirando = false;
      if (movio) { ponAlto(h0 - (e.clientY - y0), true); tira.seco = performance.now(); }
      ajustar();
    };
  };
  $('tirador').onclick = () => { if (tira.seco && performance.now() - tira.seco < 400) return; ponAlto(tira.baja ? null : tira.min, true); };

  /* ---------- Canción ---------- */
  const ponMusica = async (m, pos = 0) => {
    if (cuenta) paraCuenta();
    if (musica && musica !== m) musica.cerrar();
    musica = m;
    const mia = ++vuelta;
    m.aviso = ev => { if (ev === 'pause') guarda(); if (ev === 'ended' && !grabando) saltarAlInicio(); if (musica === m && !ev) { preparados = {}; marcas(); } sucio = true; botonPlay(); };
    m.falla = e => aviso(e.message, 9000);
    await m.lista;
    if (mia !== vuelta) return false;
    if (pos) m.ir(pos);
    cambia();
    pintaTiempo(pos);
    resumen();
    notaSonido();
    pintaRitmo();
    botonPlay();
    return true;
  };
  const saltarAlInicio = () => { musica.pausar(); setTimeout(() => { if (!musica.sonando) { musica.ir(p.inicio); pintaTiempo(p.inicio); sucio = true; botonPlay(); } }, 250); };

  /* Una canción nueva: se limpia lo anterior y se busca letra y carátula si se puede. */
  const cancionNueva = async d => {
    const mia = vuelta, conVideo = !!musica.video;
    esMuestra = false;
    const propias = letraSuelta && p.lineas.length ? p.lineas : [];
    letraSuelta = false;
    Object.assign(p, { titulo: d.titulo || p.titulo && propias.length && p.titulo || '', artista: d.artista || propias.length && p.artista || '', lineas: propias, desfase: 0, inicio: 0, pulso: null, gConteoEn: -1 });
    cambiando = false;
    olvidaPasos();
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    $('inicio').value = '0:00';
    $('resultados').replaceChildren();
    marcada = elegida = -1;
    if (conVideo) { p.fotos = []; quitaFoto(); p.fondo = 'foto'; pintaFondo(); } else if (d.caratula) await ponFoto(d.caratula); else quitaFoto();
    if (d.letra && !propias.length) {
      const l = LT.leerLetra(d.letra, p.artista);
      if (l.lineas.length > 2) { p.lineas = l.lineas; aviso('Tu archivo ya traía la letra.'); }
    }
    cambia();
    pintaLetra();
    $('q-letra').value = [p.titulo, p.artista].filter(Boolean).join(' ');
    if (enClaude || !p.titulo) {
      if (p.lineas.length) cuadraSola(); else { irA('letra'); aviso(enClaude ? (puedeOir() ? 'Falta la letra: pégala aquí. No importa si no trae tiempos: la cuadro oyendo tu canción.' : 'Falta la letra: pégala aquí.') : 'Escribe el nombre de la canción para buscar la letra, o pégala.', 9000); }
      return;
    }
    let dicho = {};
    if (!p.lineas.length) dicho = await buscaSola(mia) || {};
    if (mia !== vuelta) return;
    if (p.lineas.length) cuadraSola(dicho);
    if (!foto && !videoActual()) caratulaSola(mia);
  };
  const buscaSola = async mia => {
    aviso('Buscando la letra…', 20000);
    try {
      const total = fuente === 'spotify' ? 0 : totalCancion(), r = await LT.buscarLetra(p.titulo, p.artista, total);
      if (mia !== vuelta) return;
      pintaResultados(r);
      // de otro artista solo si dura lo mismo: hay muchas canciones con el mismo nombre
      const oye = puedeOir(), sirve = x => x.suya || (total && Math.abs(x.dura - total) < 2.5), buena = r.find(x => x.conTiempo && sirve(x)) || (oye && r.find(sirve));
      if (buena) {
        usaResultado(buena, false);
        const puse = `Puse la letra de «${buena.titulo}», de ${buena.artista}.`;
        const otra = total && buena.dura && Math.abs(total - buena.dura) > 3;
        if (oye) return { antes: puse, dura: otra ? buena.dura : 0 };                 // los tiempos los pone oyendo la canción
        aviso(puse + ' ' + (otra ? `Es de la versión de ${LT.reloj(buena.dura)} y ${fuente === 'youtube' ? 'tu video' : 'tu canción'} dura ${LT.reloj(total)}: toca «Aquí empieza a cantar» justo cuando entre la voz. Es solo la primera vez.` : 'Si no es esa, elige otra en Letra.'), otra ? 14000 : 9000);
      } else {
        irA('letra');
        aviso(!r.length ? 'No encontré la letra. Prueba escribiendo solo el título, o pégala' + (oye ? ', aunque no traiga tiempos: la cuadro oyendo tu canción.' : '.') : r.some(x => x.conTiempo) ? 'Encontré varias con ese nombre. Toca la tuya.' : 'Encontré la letra, pero sin tiempos. Elígela y márcalos.', 8000);
      }
    } catch (e) { if (mia === vuelta) { irA('letra'); aviso(red(e)); } }
    return null;
  };
  const caratulaSola = async mia => { try { const b = await LT.buscarCaratula(p.titulo, p.artista, () => mia === vuelta && !foto && !videoActual()); if (mia === vuelta && !foto && !videoActual()) await ponFoto(b); } catch { /* sin carátula: queda el fondo del estilo */ } };
  const red = e => (e instanceof TypeError ? 'No hay conexión con el buscador. Revisa tu internet.' : e.message);

  const ponFuente = v => {
    fuente = v;
    pulsa($('fuente'), v);
    document.querySelectorAll('[data-fuente]').forEach(x => { x.hidden = x.dataset.fuente !== v; });
    if (v !== 'youtube') enGrande(false);
    notaSonido();
    ajustar();
  };
  $('fuente').onclick = ev => {
    const v = ev.target.dataset.v;
    if (!v || v === fuente) return;
    if (musica) musica.pausar();
    if (v === 'spotify') {
      const pos = musica.tiempo, sabe = !esMuestra && !(musica instanceof LT.Reloj) && totalCancion(), t = sabe || leeMinuto($('sp-dura').value) || 210;
      if (sabe) $('sp-dura').value = LT.reloj(sabe);        // ya se sabe cuánto dura
      ponMusica(new LT.Reloj(esMuestra ? LT.demo.dura : t), Math.min(pos, t)); }
    else if (v === 'archivo' && !(musica instanceof LT.Archivo)) { if (esMuestra) ponMuestra(false); else { ponMusica(new LT.Reloj(totalCancion() || 210)); $('nombre-audio').textContent = 'Elige el archivo de tu canción para oírla.'; } }
    ponFuente(v);
    guarda();
  };
  const ponAudio = async f => {
    if (!f) return;
    if (!/^(audio|video)\//.test(f.type) && !/\.(mp3|m4a|mp4|mov|m4v|mkv|flac|wav|ogg|oga|aac|opus|webm)$/i.test(f.name)) return aviso('Ese archivo no es una canción ni un video. Prueba con un MP3, M4A o MP4.');
    const m = new LT.Archivo(URL.createObjectURL(f), /^video\//.test(f.type) || /\.(mp4|mov|m4v|webm|mkv)$/i.test(f.name));
    try { await m.lista; } catch (e) { m.cerrar(); return aviso(e.message, 8000); }
    ponFuente('archivo');
    // lo que llegó en un link trae la letra, pero no la canción: si es la misma, por el nombre o por lo que dura, se sigue con lo que había
    const llega = musica instanceof LT.Reloj && !esMuestra && !letraSuelta && !p.nombreMismo && p.lineas.some(l => l.texto) && (f.name === nombreAudio || Math.abs(m.total - musica.total) < 2.5);
    if (llega) p.nombreMismo = f.name + f.size;
    const mia = p.nombreMismo === f.name + f.size;
    cambiando = !mia;
    if (!await ponMusica(m)) return;
    analiza(m, f);
    nombreAudio = f.name;
    $('nombre-audio').textContent = f.name + ', ' + LT.reloj(m.total);
    if (f.size < 2e8) LT.metelo('cancion', { id: 'actual', nombre: f.name, blob: f, cuando: Date.now() }).catch(() => {});      // queda guardada aquí: al volver no hay que elegirla otra vez
    if (m.video && (!mia || !suyas().length)) { p.fotos = []; p.fondo = 'foto'; pintaFondo(); cambia(); }
    if (llega) return cuadraSola({ antes: 'Aquí sigue tu letra, con tus estilos.' });
    if (mia && p.lineas.length) return afina();    // la misma canción de antes: se conserva todo lo hecho
    p.nombreMismo = f.name + f.size;
    const vez = vuelta, sabida = ponCuadrada('archivo:' + p.nombreMismo), d = await LT.leerArchivo(f);
    if (!sabida) return cancionNueva(d);
    afina();
    if (m.video) { p.fondo = 'foto'; pintaFondo(); cambia(); } else if (d.caratula) await ponFoto(d.caratula); else if (!enClaude) caratulaSola(vez);
  };
  $('f-audio').onchange = ev => { ponAudio(ev.target.files[0]); ev.target.value = ''; };
  for (const ev of ['dragenter', 'dragover', 'dragleave', 'drop']) addEventListener(ev, e => {
    if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return;
    e.preventDefault();
    $('soltar').classList.toggle('encima', ev === 'dragenter' || ev === 'dragover');
    if (ev !== 'drop') return;
    const fs = [...e.dataTransfer.files], f = fs[0];
    if (!f) return;
    if (LT.album.esImagen(f) || (fs.length > 1 && fs.every(x => LT.album.esImagen(x) || LT.album.esVideo(x)))) sumaFotos(fs); else if (/\.(lrc|srt|vtt|txt)$/i.test(f.name)) f.text().then(usaTexto); else ponAudio(f);
  });

  const cargaYt = async (pos = 0) => {
    const d = LT.idYouTube($('yt-link').value);
    if (!d) return aviso('Pega el link de un video de YouTube, por ejemplo https://youtu.be/…');
    if (location.protocol === 'file:') return aviso('YouTube solo funciona si abres el programa con su iniciador. Lee LEEME.txt.', 9000);
    aviso('Cargando el video…', 20000);
    ytAlto = d.alto;
    cambiando = p.ytMismo !== d.id;
    const m = new LT.YouTube(d.id, $('yt-caja')), carga = ponMusica(m, pos);
    ajustar();
    try { if (!await carga) return; } catch (e) { aviso(e.message, 9000); ponMusica(new LT.Reloj(210)); return ajustar(); }
    $('aviso').hidden = true;
    ajustar();
    const otro = p.ytMismo !== d.id;
    if (otro && ponCuadrada(d.id)) {
      p.ytMismo = d.id;
      if (d.t) ponInicio(d.t);
      caratulaSola(vuelta);
    } else if (otro || !p.lineas.length) {
      p.ytMismo = d.id;
      await cancionNueva(await m.datos());
      if (musica !== m) return;
      if (d.t && otro) ponInicio(d.t);
    } else if (!foto && p.fondo === 'estilo') caratulaSola(vuelta);   // la vez pasada no se alcanzó a encontrar
    // en el celular, el video y la letra pasan a ocupar toda la pantalla
    if (musica === m && matchMedia('(max-width:699px)').matches && p.lineas.some(l => l.t != null)) enGrande(true);
  };
  $('form-yt').onsubmit = ev => { ev.preventDefault(); document.activeElement && document.activeElement.blur(); cargaYt(); };
  $('sp-link').oninput = () => {
    const m = $('sp-link').value.trim().match(/^(?:https:\/\/open\.spotify\.com\/(?:intl-[\w-]+\/)?track\/|spotify:track:)([A-Za-z0-9]{10,30})/);
    $('sp-abrir').hidden = !m;
    if (m) $('sp-abrir').href = 'https://open.spotify.com/track/' + m[1];
    guarda();
  };
  $('sp-dura').onchange = ev => {
    const t = leeMinuto(ev.target.value);
    if (!t || t < 5) { ev.target.value = LT.reloj(totalCancion() || 210); return aviso('Escribe la duración así: 3:30'); }
    if (fuente === 'spotify') { musica.total = t; cambia({ sinMinis: true }); pintaTiempo(musica.tiempo); resumen(); }
  };
  for (const id of ['titulo', 'artista']) $(id).onchange = async ev => {
    p[id] = ev.target.value.trim();
    cambia();
    $('q-letra').value = [p.titulo, p.artista].filter(Boolean).join(' ');
    // con Spotify no hay archivo ni video que diga qué suena: lo dicen estos dos campos
    if (fuente === 'spotify' && !enClaude && p.titulo && p.artista) {
      const mia = ++vuelta;
      if (esMuestra) { esMuestra = false; p.lineas = []; p.desfase = 0; p.inicio = 0; $('inicio').value = '0:00'; pintaLetra(); cambia(); }
      if (!p.lineas.length) await buscaSola(mia);
      if (mia === vuelta && !foto) caratulaSola(mia);
    } else if (esMuestra && fuente === 'spotify') { esMuestra = false; p.lineas = []; pintaLetra(); cambia(); }
  };

  /* ---------- Fondo: la carátula, o las fotos y los videos de la persona ---------- */
  const ponFoto = async blob => {
    let img;
    try { img = await createImageBitmap(blob); } catch { return; }
    const k = Math.min(1, 1400 / Math.max(img.width, img.height)), cv = LT.lienzo(img.width * k, img.height * k);
    const g = cv.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, cv.width, cv.height);
    foto = cv;
    fotoId++;
    p.fondo = 'foto';
    const m = Math.min(1, 640 / Math.max(cv.width, cv.height)), ch = LT.lienzo(cv.width * m, cv.height * m);
    ch.getContext('2d').drawImage(cv, 0, 0, ch.width, ch.height);
    fotoDatos = ch.toDataURL('image/jpeg', 0.82);
    guardaFoto();
    pintaFondo();
    cambia();
  };
  const quitaFoto = () => { foto = null; fotoDatos = ''; if (p.fondo === 'foto' && !suyas().length) p.fondo = 'estilo'; guardaFoto(); pintaFondo(); };
  const pintaFondo = () => {
    // mezclados, cada tarjeta es de un estilo distinto: no hay un fondo «del estilo»
    const juntos = p.juntos && p.estilos.length > 1, v = juntos && p.fondo === 'estilo' ? 'color' : p.fondo;
    $('fondo').querySelector('[data-v=estilo]').hidden = juntos;
    pulsa($('fondo'), v);
    pulsa($('tonos'), p.color);
    $('tonos').hidden = v !== 'color';
    $('zona-foto').hidden = v !== 'foto';
    const sueltas = v !== 'estilo' || conYt() || p.estilos.every(x => LT.estilos[x].suelto);
    $('zona-titulo').hidden = $('zona-oscuro').hidden = !sueltas;
    $('zona-borroso').hidden = !sueltas || v === 'color' || conYt();      // alrededor de YouTube la imagen ya va difuminada
    $('borroso').value = p.borroso;
    $('oscuro').value = p.oscuro;
    $('nota-mano').hidden = !sueltas;
    document.querySelectorAll('#enfoca,#coro').forEach(x => { x.closest('label').hidden = !sueltas; });
    if (panel === 'fondo') pintaCoro();
    $('zona-entrada').hidden = !sueltas;       // los que tienen escena propia ya traen su entrada
    document.querySelectorAll('[data-ir=anima]').forEach(b => { b.hidden = !sueltas; });
    pintaAlbum();
    const m = $('foto-mini'), im = suyas().length ? null : videoActual() || foto, w = im && (im.videoWidth || im.width), h = im && (im.videoHeight || im.height);
    m.hidden = !im;
    if (im) { const g = m.getContext('2d'), r = Math.max(144 / w, 144 / h); g.drawImage(im, (144 - w * r) / 2, (144 - h * r) / 2, w * r, h * r); }
  };
  LT.colores.forEach((x, k) => {
    const b = document.createElement('button'), i = document.createElement('i');
    b.type = 'button';
    b.dataset.v = k;
    i.style.background = `radial-gradient(circle,${x.t[1]},${x.t[0]} 60%,${x.t[2]})`;
    b.append(i, x.nombre);
    b.onclick = () => { p.color = k; p.fondo = 'color'; pintaFondo(); cambia(); };
    $('tonos').append(b);
  });
  $('borroso').oninput = ev => { p.borroso = +ev.target.value; cambia({ sinMinis: true, corrido: 'borroso' }); };
  $('oscuro').oninput = ev => { p.oscuro = +ev.target.value; cambia({ sinMinis: true, corrido: 'oscuro' }); };
  $('firma').oninput = ev => { p.firma = ev.target.value.trim(); cambia({ sinMinis: true, corrido: 'firma' }); };
  $('ver-titulo').onchange = ev => { p.verTitulo = ev.target.checked; cambia({ sinMinis: true }); };
  $('atras').onclick = () => viaja(atras, adelante);
  $('adelante').onclick = () => viaja(adelante, atras);
  $('enfoca').onchange = ev => { p.enfoca = ev.target.checked; cambia({ sinMinis: true }); };
  $('coro').onchange = ev => { p.coro = ev.target.checked; cambia({ sinMinis: true }); pintaCoro(); };
  /* Cuántas veces vuelve el coro en esta letra. */
  const pintaCoro = () => {
    $('enfoca').checked = p.enfoca !== false;
    $('coro').checked = p.coro !== false;
    const n = p.coro !== false && p.lineas.length ? LT.preparar(p, 0, totalCancion()).coros.length : 0;
    $('nota-coro').textContent = p.coro === false ? 'Sale más grande y con otro color de fondo.' : n ? `Lo encontré ${n} ${n > 1 ? 'veces' : 'vez'}: sale más grande y con otro color de fondo.` : 'En esta letra no encontré uno que se repita.';
  };
  $('fondo').onclick = ev => { const v = ev.target.dataset.v; if (!v) return; p.fondo = v; pintaFondo(); cambia(); };
  /* ---------- Las fotos y los videos de la persona ---------- */
  let fotoElegida = '', albumDe = '';
  const idFoto = x => x.split('~')[0], pideFotos = () => $('f-foto').click(), varias = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const planFotos = () => { const l = suyas(); return l.length ? LT.album.plan(l, preparado(p.inicio), ritmo(), totalCancion(), [p.inicio, hastaDonde()], p, conYt()) : null; };
  /* Muestra lo que se acaba de cambiar: el pedazo donde entra el coro, sin sonido. */
  const ensayaFotos = () => { if (!suyas().length) return; const P = partesDe(), fin = hastaDonde(), c = P && P.coros.find(x => x.t0 > p.inicio + 3 && x.t0 < fin - 2); ensayaDesde(c ? Math.max(p.inicio, c.t0 - 3.5) : p.inicio, Math.min(8, fin - p.inicio)); };
  const sumaFotos = async archivos => {
    if (grabando || !archivos.length) return;
    const l = archivos.filter(f => LT.album.esImagen(f) || LT.album.esVideo(f)), caben = LT.album.tope - p.fotos.length;
    if (!l.length) return aviso('Elige fotos o videos: JPG, PNG, HEIC o MP4.');
    if (caben <= 0) return aviso(`Caben hasta ${LT.album.tope}. Quita alguna para agregar otra.`);
    const van = l.slice(0, caben), primera = !suyas().length, dice = (k, n) => aviso(n > 1 ? `Abriendo ${k} de ${n}…` : 'Abriendo…', 60000);
    dice(1, van.length);
    const r = await LT.album.agrega(van, dice), sin = r.malas ? ` ${varias(r.malas, 'no se pudo abrir', 'no se pudieron abrir')}${r.heic ? ': en este navegador no abre el formato HEIC, pásalas a JPG' : ''}.` : '';
    if (!r.ids.length) return aviso(r.heic ? 'Este navegador no abre fotos HEIC. Pásalas a JPG, o agrégalas desde el iPhone.' : 'No pude abrir ese archivo. Prueba con JPG, PNG o MP4.', 7000);
    p.fotos = [...p.fotos, ...r.ids];
    p.fondo = 'foto';
    if (primera) { p.borroso = 0; p.oscuro = Math.min(p.oscuro, 0.25); }      // son para verlas
    fotoElegida = '';
    pintaFondo();
    cambia();
    const n = suyas().length, q = planFotos(), video = suyas()[0].m.tipo === 'video';
    aviso((n === 1 ? (video ? 'Listo: tu video va detrás de la letra.' : 'Listo: tu foto va detrás de la letra. Si agregas más, cambian con la canción.') : `Listo: ${n} en tu video.` + (q && q.modo === 'musica' ? ' Cambian con la canción, y en el coro más rápido.' : '')) + sin, 7000);
    ensayaFotos();
  };
  $('f-foto').onchange = ev => { const l = [...ev.target.files]; ev.target.value = ''; sumaFotos(l); };
  $('mis-fotos').onclick = () => { if (!suyas().length) return pideFotos(); irA('fondo'); $('p-fondo').scrollTop = 0; };
  const chipsDe = (caja, lista, campo) => { for (const [v, n] of lista) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = n; b.onclick = () => { p[campo] = v; pintaFondo(); cambia({ sinMinis: true }); ensayaFotos(); }; caja.append(b); } };
  chipsDe($('album-paso'), LT.pasosAlbum, 'fotosPaso');
  chipsDe($('album-tono'), LT.tonosAlbum, 'fotosTono');
  const pintaAlbum = () => {
    const l = suyas(), n = l.length, uno = n === 1 ? l[0].m.tipo : '', clave = p.fotos.join() + LT.album.version + fotoElegida;
    $('mis-fotos').textContent = n ? 'Cambiar mis fotos y videos' : 'Ponerle mis fotos o videos';
    $('album').classList.toggle('vacio', !n);
    $('zona-ideas').classList.toggle('con-fotos', !!n);
    if (clave !== albumDe) {
      albumDe = clave;
      if (!l.some(x => x.m.id === fotoElegida)) fotoElegida = '';
      const mas = document.createElement('button'), va = $('album').scrollLeft;
      mas.type = 'button';
      mas.className = 'mas';
      mas.innerHTML = n ? '<i aria-hidden="true">+</i><span>Agregar</span>' : '<strong>Agregar fotos o videos</strong><span>Elige varias: cambian con la canción. No salen de tu equipo.</span>';
      mas.onclick = pideFotos;
      $('album').replaceChildren(mas, ...l.map((x, k) => {
        const b = document.createElement('button'), cv = LT.lienzo(132, 132), t = document.createElement('b');
        b.type = 'button';
        LT.cubre(cv.getContext('2d'), x.m.chico, 132, 132);
        t.textContent = x.m.tipo === 'video' ? LT.reloj(Math.max(1, x.m.dura)) : k + 1;
        b.setAttribute('aria-label', `${x.m.tipo === 'video' ? 'Video' : 'Foto'} ${k + 1} de ${n}`);
        b.setAttribute('aria-pressed', x.m.id === fotoElegida);
        b.append(cv, t);
        b.onclick = () => {
          fotoElegida = fotoElegida === x.m.id ? '' : x.m.id;
          pintaAlbum();
          const q = planFotos(), y = q && fotoElegida && q.tomas.find(y => y.m === x.m && y.t1 > p.inicio + 0.2);
          if (y && !musica.sonando) saltar(Math.max(y.t0, p.inicio) + Math.min(0.9, (y.t1 - y.t0) * 0.6));
        };
        return b;
      }));
      $('album').scrollLeft = va;
    }
    const x = l.find(x => x.m.id === fotoElegida), f = LT.formatos[p.formato], forma = x && (x.m.w / x.m.h) / (f.W / f.H), entera = x && (x.llena == null ? forma < 0.6 || forma > 1.55 : !x.llena), k = l.indexOf(x);
    $('album-una').hidden = !x;
    if (x) {
      const de = q => $('album-una').querySelector(`[data-a=${q}]`);
      de('antes').disabled = k < 1;
      de('despues').disabled = k > n - 2;
      de('antes').hidden = de('despues').hidden = n < 2;
      de('llena').textContent = entera ? 'Llenar la pantalla' : 'Verla completa';
      de('llena').hidden = Math.abs(forma - 1) < 0.04;
    }
    $('album-cuando').hidden = n < 2 && uno !== 'video';
    const cuando = $('album-cuando').querySelector('.seg');
    if (cuando.dataset.de !== (uno || 'varias')) { cuando.dataset.de = uno || 'varias'; cuando.replaceChildren(...(uno ? [['', 'De corrido'], ['musica', 'Con cortes']] : [['', 'Con la canción'], ['linea', 'Cada línea'], ['lento', 'Despacio']]).map(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = t; return b; })); }
    pulsa(cuando, uno === 'video' ? (p.fotosCon ? 'musica' : '') : p.fotosCon === 'musica' ? '' : p.fotosCon);
    $('album-como').hidden = n < 2 && !(uno === 'video' && p.fotosCon);
    pulsa($('album-paso'), p.fotosPaso);
    $('album-color').hidden = !n && !foto;
    pulsa($('album-tono'), p.fotosTono);
    $('album-todas').hidden = n < 2;
    $('zona-caratula').hidden = !!n || (enClaude && !foto && !videoActual());
    const q = n > 1 && planFotos(), largo = Math.round(hastaDonde() - p.inicio), pesados = l.filter(x => x.m.suelta).length;
    $('nota-album').textContent = [q ? (q.salen >= n ? `Salen las ${n} en tu pedazo de ${largo < 100 ? largo + ' segundos' : LT.reloj(largo)}, con ${varias(q.cambios, 'cambio', 'cambios')}.` : `Alcanzan a salir ${q.salen} de ${n}. Para que salgan todas, alarga el pedazo en Grabar${p.fotosCon === 'linea' ? ' o elige «Con la canción»' : ''}.`) : '', pesados ? `${varias(pesados, 'no quedó guardado', 'no quedaron guardados')} en este navegador: si cierras la página, hay que elegirlos otra vez.` : '', n && conYt() ? 'Alrededor de YouTube salen difuminadas; en el video que grabes, completas.' : ''].filter(Boolean).join(' ');
    $('nota-album').hidden = !$('nota-album').textContent;
  };
  $('album-cuando').onclick = ev => { const v = ev.target.dataset.v; if (v == null) return; p.fotosCon = v; pintaFondo(); cambia({ sinMinis: true }); ensayaFotos(); };
  $('album-una').onclick = ev => {
    const q = ev.target.dataset.a, k = p.fotos.findIndex(x => idFoto(x) === fotoElegida), l = p.fotos.slice();
    if (!q || k < 0) return;
    if (q === 'antes' || q === 'despues') { const j = k + (q === 'antes' ? -1 : 1); if (j < 0 || j >= l.length) return; [l[k], l[j]] = [l[j], l[k]]; }
    if (q === 'llena') l[k] = idFoto(l[k]) + (ev.target.textContent === 'Llenar la pantalla' ? '~1' : '~0');
    if (q === 'quita') l.splice(k, 1);
    p.fotos = l;
    if (!l.length && !foto && !videoActual()) p.fondo = 'color';
    pintaFondo();
    cambia();
    const e = $('album').querySelector('[aria-pressed=true]');
    if (e) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  $('revolver').onclick = () => { const l = p.fotos.slice(); for (let k = l.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } p.fotos = l; pintaFondo(); cambia(); ensayaFotos(); };
  $('quitar-fotos').onclick = () => { p.fotos = []; if (!foto && !videoActual()) p.fondo = 'color'; pintaFondo(); cambia(); aviso('Quité todas. Con la flecha de «Deshacer» vuelven.', 6000); };
  $('buscar-caratula').onclick = async () => {
    if (!p.titulo || esMuestra) return aviso('Primero escribe el título y el artista en Canción.');
    aviso('Buscando la carátula…', 45000);
    try { await ponFoto(await LT.buscarCaratula(p.titulo, p.artista)); aviso('Listo, la carátula quedó de fondo.'); } catch (e) { aviso(red(e), 6000); }
  };

  /* ---------- Letra ---------- */
  const pintaResultados = lista => $('resultados').replaceChildren(...lista.map(x => {
    const li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('strong'), a = document.createElement('span'), e = document.createElement('em');
    b.type = 'button';
    t.textContent = x.titulo;
    a.textContent = x.artista + (x.dura ? ', ' + LT.reloj(x.dura) : '');
    e.textContent = x.conTiempo ? 'Con tiempos' : 'Sin tiempos';
    b.append(t, a, e);
    b.onclick = () => usaResultado(x, true);
    li.append(b);
    return li;
  }));
  /* Lo que se le arregló a una letra para que se pueda leer, dicho en corto. */
  const arreglada = l => (l.repetidas ? ' Escribí completo lo que se repite.' : '') + (l.pegadas > 1 && l.mayusculas ? ' Separé las frases que venían pegadas y bajé las mayúsculas.' : l.pegadas > 1 ? ' Separé las frases que venían pegadas.' : l.mayusculas ? ' Venía toda en mayúsculas: la pasé a normal.' : '');
  const usaResultado = (x, dicho) => {
    const l = LT.leerLetra(x.letra, x.artista);
    p.lineas = l.lineas;
    p.desfase = 0;
    if (!p.titulo || esMuestra) p.titulo = x.titulo;
    if (!p.artista || esMuestra) p.artista = x.artista;
    esMuestra = false;
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    if (fuente === 'spotify' && x.dura) { musica.total = x.dura; $('sp-dura').value = LT.reloj(x.dura); }
    cambia();
    pintaLetra();
    pintaTiempo(musica.tiempo);
    resumen();
    if (!dicho) return;
    if (puedeOir()) return cuadraSola({ antes: 'Letra lista.' + arreglada(l), dura: l.conTiempo && x.dura && Math.abs(totalCancion() - x.dura) > 3 ? x.dura : 0 });
    const d = x.dura && totalCancion() && fuente !== 'spotify' ? totalCancion() - x.dura : 0;
    aviso(!l.conTiempo ? 'Esta letra no trae tiempos: márcalos abajo.' : Math.abs(d) > 3 ? `Esta letra es de la versión de ${LT.reloj(x.dura)} y ${fuente === 'youtube' ? 'tu video' : 'tu canción'} dura ${LT.reloj(totalCancion())}. Si va corrida, toca «Aquí empieza a cantar» justo cuando entre la voz.` : 'Letra lista.' + arreglada(l), 8000);
  };
  $('form-letra').onsubmit = async ev => {
    ev.preventDefault();
    const q = $('q-letra').value.trim();
    if (!q) return aviso('Escribe el nombre de la canción y del artista.');
    aviso('Buscando…', 20000);
    const total = esMuestra || fuente === 'spotify' ? 0 : totalCancion(), misma = !esMuestra && q === [p.titulo, p.artista].filter(Boolean).join(' ');
    try { const r = await (misma ? LT.buscarLetra(p.titulo, p.artista, total) : LT.buscarLetra(q, '', total)); pintaResultados(r); r.length ? ($('aviso').hidden = true) : aviso('No encontré esa letra. Prueba solo con el título, o pégala.'); } catch (e) { aviso(red(e), 6000); }
  };
  const usaTexto = s => {
    const l = LT.leerLetra(s, p.artista);
    if (!l.lineas.length) return aviso('Pega primero la letra.');
    p.lineas = l.lineas;
    p.desfase = 0;
    letraSuelta = esMuestra || !(musica instanceof LT.Archivo || musica instanceof LT.YouTube);
    if (esMuestra) {
      p.titulo = l.titulo;
      p.artista = l.artista;
      esMuestra = false;
      if (musica.deMuestra) { ponMusica(new LT.Reloj(210)); $('nombre-audio').textContent = 'Falta elegir el archivo de tu canción.'; }
    } else { p.titulo = p.titulo || l.titulo; p.artista = p.artista || l.artista; }
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    alargaReloj();
    $('pegar').open = false;
    $('t-letra-texto').value = '';
    marcada = elegida = -1;
    cambia();
    pintaLetra();
    irA('letra');
    if (puedeOir()) return cuadraSola({ antes: 'Letra lista.' + arreglada(l) });
    aviso((l.conTiempo ? 'Letra lista, con sus tiempos.' : musica instanceof LT.Reloj && fuente === 'archivo' ? 'Letra lista. Elige el archivo de tu canción y la cuadro sola.' : 'Letra lista. Falta marcar los tiempos.') + arreglada(l), 8000);
  };
  /* Sin archivo ni video no se sabe cuánto dura: al menos hasta la última línea. */
  const alargaReloj = () => {
    if (!(musica instanceof LT.Reloj)) return;
    const ult = Math.max(0, ...p.lineas.map(l => l.t || 0));
    musica.total = Math.max(leeMinuto($('sp-dura').value) || 210, Math.ceil(ult + 6));
    $('sp-dura').value = LT.reloj(musica.total);
    resumen();
  };
  $('usar-letra').onclick = () => usaTexto($('t-letra-texto').value);
  $('f-letra').onchange = async ev => { const f = ev.target.files[0]; ev.target.value = ''; if (f) usaTexto(await f.text()); };

  const pintaLetra = () => {
    const hay = p.lineas.some(l => l.texto), sin = hay && !p.lineas.some(l => l.t != null);
    $('sin-tiempos').hidden = !sin;
    pintaOido();
    revisaIdeas();
    $('con-lineas').hidden = !hay || sin;
    $('pegar').open = !hay;
    $('desfase').textContent = (p.desfase > 0 ? '+' : p.desfase < 0 ? '−' : '') + String(Math.abs(Math.round(p.desfase * 10) / 10)).replace('.', ',') + ' s';
    const cajaLineas = $('lineas');
    if ($('una').parentNode !== $('con-lineas')) { $('una').hidden = true; $('con-lineas').append($('una')); }      // la lista se vuelve a armar: los botones no se van con ella
    if (sin || !hay) return cajaLineas.replaceChildren();
    cajaLineas.replaceChildren(...p.lineas.map((l, k) => ({ l, k })).filter(x => x.l.texto).map(({ l, k }) => {
      const li = document.createElement('li'), ir = document.createElement('button'), t = document.createElement('input'), e = document.createElement('label'), s = document.createElement('select');
      li.dataset.k = k;
      ir.type = 'button';
      ir.className = 'ir';
      ir.textContent = l.t == null ? '–' : LT.reloj(l.t + p.desfase);
      ir.setAttribute('aria-label', 'Ir a la línea ' + l.texto);
      ir.onclick = () => {
        elige(k);
        if (l.t == null) return;
        saltar(l.t + p.desfase);
        // con Spotify, tocar la línea que se está oyendo pone la letra al día
        if (fuente === 'spotify' && !musica.sonando) { musica.reproducir(); botonPlay(); }
      };
      t.type = 'text';
      t.value = l.texto;
      t.setAttribute('aria-label', 'Texto de la línea');
      t.onfocus = () => elige(k);
      t.onchange = () => { l.texto = t.value.trim(); delete l.w; cambia(); if (!l.texto) pintaLetra(); else { muestraDib(d, l); pintaSegun(); } if (musica.oido) afina(); };
      e.className = 'elige';
      e.title = 'Estilo de esta línea';
      s.setAttribute('aria-label', 'Estilo de la línea ' + l.texto);
      s.add(new Option('El que le toque', '', false, !l.estilo));
      for (const [grupo, ids] of LT.gruposEstilo) { const g = document.createElement('optgroup'); g.label = grupo; ids.forEach(id => g.append(new Option(LT.estilos[id].nombre, id, false, l.estilo === id))); s.append(g); }
      s.onchange = () => { l.estilo = s.value; muestraElige(e, l); cambia({ sinMinis: true }); };
      e.append(s);
      muestraElige(e, l);
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'dib';
      d.setAttribute('aria-expanded', 'false');
      d.onclick = () => abreDibujos(li, d, l, k);
      muestraDib(d, l);
      li.append(ir, t, d, e);
      return li;
    }));
    editor.de = null;
    marca(marcada);
    pintaSegun();
    elige(p.lineas[elegida] && p.lineas[elegida].texto ? elegida : -1);
  };
  /* ---------- El emoji y el fondo de cada línea ---------- */
  const muestraDib = (d, l) => {
    const q = LT.dibujosDe(l.texto, l.dib), tema = q && q.temas[0];
    d.textContent = q ? q.iconos[0].x : l.dib === 'no' ? '–' : '+';
    d.classList.toggle('vacio', !q);
    d.classList.toggle('mio', !!l.dib);
    d.setAttribute('aria-label', `Dibujo de «${l.texto}»: ` + (q ? (tema ? tema.nombre : q.iconos[0].x) + (l.dib ? ', elegido por ti' : ', automático') : l.dib ? 'nada' : 'ninguno'));
  };
  const editor = document.createElement('div');
  editor.className = 'dibujos';
  editor.innerHTML = '<div class="fila"><button class="b" type="button" data-v="">Automático</button><button class="b" type="button" data-v="no">Nada</button><input type="text" autocomplete="off" autocapitalize="off" maxlength="40" placeholder="Emoji o palabra" aria-label="Escribe un emoji o una palabra"></div><div class="paleta" role="group" aria-label="Dibujos"></div>';
  LT.gruposTema.forEach(([, lista]) => lista.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = '#' + x.id; b.textContent = x.emojis[0]; b.title = x.nombre; b.setAttribute('aria-label', x.nombre); editor.lastChild.append(b); }));
  const ponDib = v => {
    const { l, d } = editor.de;
    if (v) l.dib = v; else delete l.dib;
    muestraDib(d, l);
    marcaDib();
    cambia({ sinMinis: true });
    pintaSegun();
    if (!musica.sonando && l.t != null) { saltar(l.t + p.desfase); ensaya(); }
  };
  const marcaDib = () => { const v = (editor.de && editor.de.l.dib) || ''; editor.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  editor.onclick = ev => { const b = ev.target.closest('button'); if (b) { editor.querySelector('input').value = ''; ponDib(b.dataset.v); } };
  const escrito = editor.querySelector('input');
  escrito.oninput = () => { if (LT.esEmoji(escrito.value)) ponDib(escrito.value.trim()); };
  escrito.onchange = () => {
    const v = escrito.value.trim();
    if (!v || LT.esEmoji(v)) return;
    const l = LT.temasDe(v);
    if (!l.length) return aviso('No conozco esa palabra. Escribe un emoji de tu teclado o elige uno de la lista.', 6000);
    ponDib('#' + l[l.length - 1].id);
  };
  escrito.onkeydown = ev => { if (ev.key === 'Enter') escrito.blur(); };
  const abreDibujos = (li, d, l, k) => {
    document.querySelectorAll('.dib[aria-expanded=true]').forEach(x => x.setAttribute('aria-expanded', 'false'));
    if (editor.de && editor.de.l === l) { editor.remove(); editor.de = null; return; }
    const caja = $('p-letra'), antes = d.getBoundingClientRect().top;
    editor.de = { l, d };
    d.setAttribute('aria-expanded', 'true');
    escrito.value = l.dib && l.dib[0] !== '#' && l.dib !== 'no' ? l.dib : '';
    li.append(editor);
    caja.scrollTop += d.getBoundingClientRect().top - antes;       // si había otro abierto arriba, esta línea no se mueve del dedo
    marcaDib();
    const b = editor.querySelector('.paleta [aria-pressed=true]');
    if (b) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 100;
    elige(k);
    if (!p.segun) { p.segun = 'todo'; cambia({ sinMinis: true }); pintaSegun(); }
    if (!musica.sonando && l.t != null) { saltar(l.t + p.desfase); ensaya(); }
  };
  const pintaSegun = () => {
    pulsa($('segun'), p.segun);
    const con = p.lineas.filter(l => l.texto), lista = con.map(l => LT.dibujosDe(l.texto, l.dib)).filter(Boolean), n = $('nota-segun'), s = document.createElement('span');
    n.textContent = !con.length ? 'Cuando pongas la letra, sale un dibujo si dice palabras como amanecer, lluvia, fuego o luna.' : !lista.length ? 'Esta letra no dice palabras que yo reconozca. Ponle los dibujos a mano.' : `Hay dibujo para ${lista.length} de ${con.length} líneas de tu letra.`;
    s.className = 'emo';
    s.textContent = [...new Set(lista.map(x => x.iconos[0].x))].slice(0, 16).join('');
    if (lista.length) n.append(s);
    $('ir-dibujos').hidden = !con.length;
  };
  $('segun').onclick = ev => { const v = ev.target.dataset.v; if (v == null) return; p.segun = v; pintaSegun(); cambia({ sinMinis: true }); ensaya(); };
  $('ir-dibujos').onclick = () => { irA('letra'); $('lineas').scrollIntoView({ block: 'start' }); aviso('Toca una línea y después su emoji, o el + si no tiene.', 6000); };

  const muestraElige = (e, l) => {
    const viejo = e.querySelector('canvas,span');
    e.classList.toggle('mio', !!l.estilo);
    if (viejo) viejo.remove();
    const m = l.estilo && minis[l.estilo];
    let v;
    if (m) { if (pendientes.has(l.estilo) || !paraMinis) pintaMini(l.estilo); v = LT.lienzo(80, 88); const o = m.cv, r = Math.max(80 / o.width, 88 / o.height); v.getContext('2d').drawImage(o, (80 - o.width * r) / 2, (88 - o.height * r) / 2, o.width * r, o.height * r); }
    else { v = document.createElement('span'); v.textContent = '…'; v.setAttribute('aria-hidden', 'true'); }
    e.prepend(v);
  };
  const marca = k => {
    marcada = k;
    document.querySelectorAll('#lineas li').forEach(li => li.classList.toggle('ahora', +li.dataset.k === k));
  };
  /* La línea que la persona eligió para cuadrar. Sigue elegida aunque la canción avance. */
  const elige = k => {
    elegida = k;
    document.querySelectorAll('#lineas li').forEach(li => li.classList.toggle('elegida', +li.dataset.k === k));
    // los botones para cuadrarla salen debajo de la línea elegida, donde está el dedo
    const l = p.lineas[k], li = document.querySelector(`#lineas li[data-k="${k}"]`), u = $('una'), va = !!(li && l && l.t != null);
    u.hidden = !va;
    if (va && u.parentNode !== li) { const e = li.querySelector('.dibujos'); e ? li.insertBefore(u, e) : li.append(u); } else if (!va && u.parentNode !== $('con-lineas')) $('con-lineas').append(u);
    $('calzar').textContent = puedeOir() ? 'Suena justo ahora' : 'Suena justo ahora: mover toda la letra';
  };
  const mueveLetra = d => { p.desfase = Math.round((p.desfase + d) * 100) / 100; cambia({ sinMinis: true }); const m = marcada, y = $('p-letra').scrollTop; pintaLetra(); marca(m); $('p-letra').scrollTop = y; };
  document.querySelectorAll('.ajuste,.correr').forEach(x => { x.onclick = ev => { const d = +ev.target.dataset.mover; if (d) mueveLetra(d); }; });
  /* ---------- La letra se cuadra sola ----------
     Con un archivo tuyo, la página oye la voz y le pone los tiempos a la letra, palabra por palabra. De YouTube y Spotify no llega el sonido. */
  const puedeOir = () => musica instanceof LT.Archivo && !musica.deMuestra && !!musica.archivo && !musica.sordo;
  /* El sonido completo pesa: se abre una vez, sirve para el ritmo y para la voz, y se suelta. */
  const abierto = m => {
    clearTimeout(m.relojSonido);
    m.relojSonido = setTimeout(() => { m.sonido = null; }, 30000);
    return m.sonido || (m.sonido = LT.abreSonido(m.archivo, 22050));
  };
  let cargaOido = null;
  const traeOido = () => (LT.oido ? Promise.resolve() : cargaOido || (cargaOido = new Promise((bien, mal) => {
    const s = document.createElement('script');
    s.src = document.querySelector('script[src*="js/app.js"]').src.replace('app.js', 'oido.js');
    s.onload = bien;
    s.onerror = () => { cargaOido = null; s.remove(); mal(new Error('No pude cargar lo que hace falta para oír la canción. Revisa tu internet.')); };
    document.head.append(s);
  })));
  const oye = m => m.oido || (m.oyendo = m.oyendo || (async () => {
    try {
      await traeOido();
      const r = await LT.escucha(await abierto(m), () => musica === m && !m.callate, v => { m.va = v; pintaVa(); });
      if (r) m.oido = r;
      return r;
    } finally { m.oyendo = null; m.callate = false; clearTimeout(m.relojSonido); m.sonido = null; }
  })());
  let trabajo = null;           // lo que se está cuadrando ahora: { antes, m }
  const pintaVa = () => {
    if (!trabajo || trabajo.m !== musica) return;
    const v = Math.round((musica.va || 0) * 100);
    $('oyendo-v').value = v;
    $('oyendo-t').textContent = `Oyendo tu canción para cuadrar la letra: ${v} %`;
    if (!trabajo.callado && trabajo.dicho !== v) { trabajo.dicho = v; aviso(`${trabajo.antes ? trabajo.antes + ' ' : ''}La estoy cuadrando con tu canción… ${v} %`, 20000); }
  };
  const pintaOido = () => {
    const oye = puedeOir(), va = !!trabajo && trabajo.m === musica, hay = p.lineas.some(l => l.texto), con = p.lineas.some(l => l.t != null);
    $('oyendo').hidden = !va;
    $('cuadra-sola').hidden = !oye || va;
    $('nota-sin').textContent = va ? 'Esta letra no trae tiempos: se los estoy poniendo.' : musica && musica.noCalza ? 'No la pude cuadrar sola: casi no se oye la voz, o esta letra es de otra canción. Revísala, o márcala mientras suena.' : oye ? 'Esta letra no trae tiempos. La cuadro oyendo tu canción, o los marcas tú mientras suena.' : 'Esta letra no trae tiempos. Márcalos mientras suena la canción, o repártelos parejo y corrige después.' + (fuente === 'archivo' ? '' : ' Con el archivo de la canción, se cuadra sola.');
    $('marcar').classList.toggle('fuerte', !oye || !!(musica && musica.noCalza));
    $('nota-oida').textContent = oye && p.lineas.some(l => l.w) ? 'La cuadré oyendo tu canción. ¿Una línea va corrida? Toca su tiempo y, justo cuando la oigas, «Suena justo ahora»: acomodo también las de al lado.' : '¿Va corrida? Toca el tiempo de una línea y, justo cuando la oigas, «Suena justo ahora».';
    $('otra-vez').hidden = !(oye && con) || va;
  };
  const paraOido = () => { if (musica && musica.oyendo) musica.callate = true; trabajo = null; pintaOido(); };
  $('oyendo-no').onclick = () => { paraOido(); $('aviso').hidden = true; };
  const deAhora = () => p.lineas.map(l => ({ texto: l.texto, t: l.t == null ? null : l.t + p.desfase, fija: l.fija }));
  const ponOido = (lineas, r) => {
    lineas.forEach((l, k) => { const q = r[k]; if (q.t != null) l.t = q.t; if (q.w) l.w = q.w; else delete l.w; });
    p.desfase = 0;
    cambia({ sinMinis: true });
    const m = marcada, e = elegida, y = $('p-letra').scrollTop;
    pintaLetra();
    marca(m);
    if (e >= 0) elige(e);
    $('p-letra').scrollTop = y;
  };
  /* Oye la canción y cuadra toda la letra. Devuelve si pudo. */
  const cuadraSola = async (o = {}) => {
    const m = musica, mio = { m, antes: o.antes || '', callado: o.callado };
    if (!puedeOir() || marcando || !p.lineas.some(l => l.texto)) { if (o.antes) aviso(o.antes, 6000); return false; }
    trabajo = mio;
    m.noCalza = false;
    const lineas = p.lineas, sigue = () => trabajo === mio && musica === m && p.lineas === lineas;
    pintaOido();
    pintaVa();
    try {
      const oido = await oye(m);
      if (!sigue()) return false;
      if (!oido) throw new Error(m.total < 3 ? 'La canción es muy corta.' : '');
      const con = lineas.some(l => l.t != null), r = LT.cuadra(oido, o.denuevo ? deAhora().map(l => ({ ...l, t: l.fija ? l.t : null })) : deAhora(), o.cerca ? { cerca: o.cerca, corre: false } : {});
      trabajo = null;
      const mal = !r || r.nota < (r.venia ? -0.85 : -0.72);
      if (mal) {
        if (!con) m.noCalza = true;
        pintaOido();
        if (!o.callado) aviso(con ? (o.antes || 'La letra quedó como venía.') + (o.dura ? ` Es de la versión de ${LT.reloj(o.dura)} y tu canción dura ${LT.reloj(m.total)}: toca «Aquí empieza a cantar» justo cuando entre la voz.` : ' Casi no se oye la voz, así que dejé los tiempos que traía. Si va corrida, toca «Aquí empieza a cantar» justo cuando entre.') : 'No la pude cuadrar sola: casi no se oye la voz, o esa letra es de otra canción. Revísala, o márcala tocando.', 11000);
        return false;
      }
      ponOido(lineas, r.lineas);
      const c = Math.abs(r.corrio);
      if (!o.callado) aviso((o.antes ? o.antes + ' ' : '') + (r.venia && c > 0.4 ? `Iba corrida ${String(Math.round(c * 10) / 10).replace('.', ',')} segundos: ya la cuadré con tu canción.` : 'Ya la cuadré con tu canción, palabra por palabra.') + (r.nota < -0.5 && !r.venia ? ' En partes casi no se oye la voz: revísala.' : o.antes && /^Puse/.test(o.antes) ? ' Si no es esa, elige otra en Letra.' : ''), 9000);
      return true;
    } catch (e) {
      if (!sigue()) return false;
      trabajo = null;
      m.sordo = m.sordo || !m.oido && !/internet/.test(e.message);       // si el sonido no se deja abrir, no se insiste
      pintaOido();
      if (!o.callado) aviso((o.antes ? o.antes + ' ' : '') + (/internet/.test(e.message) ? e.message : lineas.some(l => l.t != null) ? '' : 'No pude oír esa canción aquí: marca los tiempos tocando.'), 8000);
      return false;
    }
  };
  /* La letra ya tiene tiempos buenos: solo se afina cada línea cerca de donde está. */
  const afina = async (cerca = 0.45) => (puedeOir() && p.lineas.some(l => l.t != null) && p.lineas.some(l => l.texto && l.t != null && !l.w) || cerca > 0.5 ? cuadraSola({ callado: true, cerca }) : false);
  /* «Esta línea suena justo ahora»: esa queda clavada y las de al lado se vuelven a buscar. */
  const clavaAqui = async (k, t) => {
    const m = musica, lineas = p.lineas, l = lineas[k], antes = l.t + p.desfase;
    if (!m.oido) aviso('Oyendo tu canción para acomodar las demás…', 20000);
    let r = null;
    try { const oido = await oye(m); if (musica !== m || p.lineas !== lineas) return; r = oido && LT.clava(oido, deAhora(), k, t); } catch { r = null; }
    if (!r) { p.desfase = 0; mueveLetra(t - l.t); return aviso('Listo: toda la letra se movió con esa línea.'); }
    l.fija = true;
    const otras = deAhora().filter((x, j) => j !== k && x.texto && r.lineas[j].t != null && Math.abs(r.lineas[j].t - x.t) > 0.3).length;
    ponOido(lineas, r.lineas);
    aviso('Listo: esa línea quedó en ' + escribeMinuto(Math.max(0, r.lineas[k].t)) + (otras ? ` y acomodé ${otras} más.` : '.') + (Math.abs(antes - t) < 0.3 ? ' Ya iba casi en su punto.' : ''), 6000);
  };
  $('cuadra-sola').onclick = () => cuadraSola();
  $('otra-vez').onclick = () => cuadraSola({ denuevo: true });
  /* Si el video trae una entrada más larga, basta con decir cuándo suena la primera línea. */
  document.querySelectorAll('[data-empieza]').forEach(b => { b.onclick = () => {
    const l = p.lineas.find(x => x.texto && x.t != null);
    if (!l) return aviso('Primero pon la letra.');
    const t = musica.tiempo - (musica.sonando ? 0.2 : 0);     // lo que uno tarda en reaccionar
    p.desfase = 0;
    mueveLetra(t - l.t);
    if (puedeOir()) { l.fija = true; aviso('Listo: la primera línea quedó en ' + escribeMinuto(Math.max(0, t)) + '. Acomodo las demás oyendo tu canción…', 20000); return afina(1.1).then(ya => aviso(ya ? 'Listo: acomodé toda la letra desde esa línea.' : 'Listo: moví toda la letra. Si falta un poquito, usa −0,5 y +0,5.', 6000)); }
    aviso('Listo: la primera línea quedó en ' + escribeMinuto(Math.max(0, t)) + '. Si falta un poquito, usa −0,5 y +0,5.');
  }; });
  /* Un pelo antes o después, solo esa línea. */
  $('una').onclick = ev => {
    const d = +ev.target.dataset.una, l = p.lineas[elegida];
    if (!d || !l || l.t == null) return;
    l.t = Math.max(0, Math.round((l.t + d) * 100) / 100);
    l.fija = true;
    cambia({ sinMinis: true, corrido: 'una' + elegida });
    const b = document.querySelector(`#lineas li[data-k="${elegida}"] .ir`), t = l.t + p.desfase;
    if (b) b.textContent = LT.reloj(t);
    if (!musica.sonando) { saltar(t); ensaya(); } else aviso(`Esa línea sale en ${escribeMinuto(Math.max(0, t))}.`, 2500);
  };
  $('calzar').onclick = () => {
    const l = p.lineas[elegida];
    if (!l || l.t == null) return;
    if (puedeOir()) return clavaAqui(elegida, musica.tiempo - (musica.sonando ? 0.2 : 0));
    p.desfase = 0;
    mueveLetra(musica.tiempo - l.t);
    aviso('Listo: toda la letra se movió con esa línea.');
  };
  $('repartir').onclick = () => {
    paraOido();
    const total = totalCancion() || p.lineas.length * 3;
    p.lineas = LT.repartir(p.lineas.map(({ w, fija, ...l }) => l), p.inicio + Math.min(4, total * 0.05), Math.max(p.inicio + 5, total * 0.95));
    cambia();
    pintaLetra();
    aviso('Tiempos repartidos. Para que calce exacto, usa «Marcar tiempos tocando».', 6000);
  };
  const guardaArchivo = async (nombre, dato) => {
    if (enClaude) {
      const d = await window.claude.use('downloads');
      if (!d) return aviso('Desde aquí no se pueden guardar archivos. Abre la página en tu navegador.', 7000);
      try { await d.save({ filename: nombre, data: dato }); aviso('Guardado.'); } catch (e) {
        const cod = e && e.code;
        if (cod === 'declined') return;
        aviso(cod === 'too_large' ? 'El video pesa demasiado para guardarlo desde la app. Graba menos segundos o usa 720p.' : cod === 'rate_limited' ? 'Ya hay una descarga esperando. Intenta en un momento.' : 'No se pudo guardar aquí. Abre la página en el navegador de tu computador.', 8000);
      }
      return;
    }
    const a = document.createElement('a'), u = URL.createObjectURL(dato instanceof Blob ? dato : new Blob([dato], { type: 'text/plain;charset=utf-8' }));
    a.href = u;
    a.download = nombre;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  };
  const nombreArchivo = () => (p.titulo || 'letra').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w ]+/g, ' ').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 50) || 'letra';
  $('bajar-letra').onclick = () => guardaArchivo(nombreArchivo() + (enClaude ? '.txt' : '.lrc'), LT.escribirLetra(p));

  /* Marcar tiempos tocando al ritmo */
  const pintaMarcador = () => {
    const { lista, k } = marcando;
    $('marcador-cuenta').textContent = `Línea ${Math.min(k + 1, lista.length)} de ${lista.length}`;
    $('marcador-linea').textContent = k < lista.length ? lista[k].texto : 'Ya están todas';
    $('deshacer').disabled = !k;
  };
  const empiezaMarcar = async () => {
    if (esMuestra === false && musica instanceof LT.Reloj && fuente === 'archivo') { irA('cancion'); return aviso('Primero elige el archivo de tu canción.'); }
    paraOido();
    const lista = p.lineas.filter(l => l.texto).map(({ w, fija, ...l }) => ({ ...l, t: null }));
    marcando = { lista, k: 0, antes: p.lineas, desfase: p.desfase };
    p.lineas = lista;
    p.desfase = 0;
    $('zona-letra').hidden = true;
    $('marcador').hidden = false;
    cambia({ sinMinis: true });
    pintaMarcador();
    musica.pausar();
    musica.ir(p.inicio);
    $('golpe').focus();
    if (!musica.sonando) tocar();
  };
  const golpe = () => {
    const m = marcando;
    if (!m || m.k >= m.lista.length || cuenta) return;
    m.lista[m.k].t = Math.max(0, Math.round((musica.tiempo - 0.08) * 100) / 100);
    m.k++;
    cambia({ sinMinis: true });
    pintaMarcador();
    if (m.k >= m.lista.length) terminaMarcar();
  };
  const terminaMarcar = () => {
    const m = marcando;
    marcando = null;
    $('zona-letra').hidden = false;
    $('marcador').hidden = true;
    if (!m.k) { p.lineas = m.antes; p.desfase = m.desfase; } else aviso(m.k < m.lista.length ? `Quedaron ${m.k} de ${m.lista.length} líneas con tiempo; las demás no saldrán.` : 'Todas las líneas tienen su tiempo.', 6000);
    cambia();
    pintaLetra();
    if (m.k >= m.lista.length) afina(0.7);        // el dedo siempre llega un poco tarde: se afina con lo que se oye
  };
  $('marcar').onclick = $('remarcar').onclick = empiezaMarcar;
  $('golpe').addEventListener('pointerdown', ev => { ev.preventDefault(); golpe(); });
  $('golpe').addEventListener('click', ev => { if (ev.detail === 0) golpe(); });
  $('deshacer').onclick = () => { const m = marcando; if (!m.k) return; m.k--; const t = m.lista[m.k].t; m.lista[m.k].t = null; saltar(Math.max(0, t - 2)); cambia({ sinMinis: true }); pintaMarcador(); };
  $('terminar').onclick = terminaMarcar;

  /* ---------- Estilos ---------- */
  const pulsa = (grupo, v) => grupo.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v) === String(v)));
  /* Solo se dibuja lo que está a la vista: son muchas muestras para un celular. */
  const aLaVista = new Set(), ojo = new IntersectionObserver(l => l.forEach(x => {
    if (!x.isIntersecting) return aLaVista.delete(x.target);
    aLaVista.add(x.target);
    if (x.target.alVerse) x.target.alVerse();
  }), { rootMargin: '140px' });
  const titulillo = (caja, texto) => { const h = document.createElement('span'); h.className = 'titulillo'; h.textContent = texto; caja.append(h); };
  const muestra = (caja, nombre, lado, alTocar) => {
    const b = document.createElement('button'), cv = LT.lienzo(lado, lado), n = document.createElement('span');
    b.type = 'button';
    b.className = 'mini';
    n.textContent = nombre;
    b.append(cv, n);
    b.onclick = alTocar;
    caja.append(b);
    ojo.observe(b);
    return { b, cv };
  };
  /* Número de turno sobre lo elegido. */
  const numera = (b, k, varios) => { let n = b.querySelector('b'); if (k >= 0 && varios) { if (!n) { n = document.createElement('b'); b.append(n); } n.textContent = k + 1; } else if (n) n.remove(); };

  const minis = {}, pendientes = new Set();
  /* Combinaciones listas: estilos, letra, efectos y transiciones que van bien juntos. Lo de la persona queda guardado. */
  const minisCo = {}, CAMPOS_CO = ['estilos', 'letras', 'efectos', 'entran', 'salen', 'mueven'];
  /* Las que guarda la persona llevan además cómo salen, el tamaño y lo demás que escogió. */
  const CAMPOS_MIA = [...CAMPOS_CO, 'pal', 'color', 'fondo', 'unico', 'juntos', 'cada', 'caso', 'tamano', 'ajusta', 'lugar', 'fuerza', 'modoEfectos', 'segun', 'baila', 'enfoca', 'coro', 'dirige', 'borroso', 'oscuro', 'fotosCon', 'fotosPaso', 'fotosTono', ...Object.keys(LT.sinGanchos)];
  let mias = [];
  try { mias = (JSON.parse(localStorage.getItem('letrero:mias')) || []).filter(x => x && x.id && Array.isArray(x.estilos)); } catch { /* sin permiso para leer */ }
  const guardaMias = () => { try { localStorage.setItem('letrero:mias', JSON.stringify(mias)); return true; } catch { return false; } };
  const copia = x => JSON.parse(JSON.stringify(x)), combosTodos = () => [...mias, ...LT.combos];
  const losGanchos = () => JSON.stringify(Object.fromEntries(Object.keys(LT.sinGanchos).map(k => [k, p[k]])));
  let deCombo = '', ganchosAntes = null;
  const ponCombo = x => {
    const b = minisCo[x.id].b, antes = b.getBoundingClientRect().top;
    recuerdaLoMio();
    if (x.mia) {
      for (const k of CAMPOS_MIA) if (x[k] !== undefined && !((k === 'gEntrada' || k === 'gCierre') && p[k])) p[k] = copia(x[k]);
      p.estilos = p.estilos.filter(i => LT.estilos[i]);
      if (!p.estilos.length) p.estilos = LT.estilosMezcla.slice();
      p.letras = p.letras.filter(i => LT.letras.some(l => l.id === i));
      if (p.fondo === 'foto' && !imagenDe()) p.fondo = 'color';
      deCombo = '';
    } else {
      Object.assign(p, { unico: false, juntos: true, modoEfectos: 'juntos', caso: '', color: x.color, pal: { ...x.pal } });
      for (const k of CAMPOS_CO) p[k] = x[k].slice();
      // sus ganchos, sin tocar las frases que ya escribió la persona; los de la combinación anterior se van con ella
      if (deCombo && deCombo === losGanchos()) Object.assign(p, ganchosAntes);
      ganchosAntes = JSON.parse(losGanchos());
      const g = typeof x.ganchos === 'function' ? x.ganchos(new Date()) : x.ganchos || {};
      for (const k in g) if (!((k === 'gEntrada' || k === 'gCierre') && p[k])) p[k] = g[k];
      deCombo = x.ganchos ? losGanchos() : '';
    }
    refresca();
    $('p-estilos').scrollTop += b.getBoundingClientRect().top - antes;      // aparece «Volver a lo que tenía» arriba: la fila no se mueve del dedo
    ensaya();
  };
  const sumaMia = document.createElement('button');
  sumaMia.type = 'button';
  sumaMia.className = 'suma-mia';
  sumaMia.innerHTML = '<i aria-hidden="true">+</i><span>Guardar la mía</span>';
  sumaMia.onclick = () => {
    if (mias.length >= 24) return aviso('Ya tienes 24 guardadas. Quita alguna para guardar otra.');
    const n = Math.max(0, ...mias.map(x => +(x.nombre.match(/\d+$/) || [0])[0])) + 1, x = { id: 'mia' + Date.now().toString(36), nombre: 'Mía ' + n, mia: true, ...copia(Object.fromEntries(CAMPOS_MIA.map(k => [k, p[k]]))) };
    mias.unshift(x);
    if (!guardaMias()) { mias.shift(); return aviso('Este navegador no deja guardar aquí.'); }
    ponMia(x, true);
    pintaEstilos();
    aviso(`Guardé «${x.nombre}» con tus estilos, letras, efectos y transiciones.`);
  };
  const ponMia = (x, primera) => {
    const d = document.createElement('div'), q = document.createElement('button');
    d.className = 'mia';
    minisCo[x.id] = muestra(d, x.nombre, 232, () => ponCombo(x));
    q.type = 'button';
    q.className = 'quita';
    q.textContent = '×';
    q.setAttribute('aria-label', 'Quitar la combinación ' + x.nombre);
    q.onclick = () => { ojo.unobserve(minisCo[x.id].b); delete minisCo[x.id]; mias = mias.filter(y => y !== x); guardaMias(); d.remove(); };
    d.append(q);
    primera ? sumaMia.after(d) : $('tira-combos').append(d);
    pendientes.add('c:' + x.id);
  };
  $('tira-combos').append(sumaMia);
  mias.forEach(x => ponMia(x));
  for (const x of LT.combos) minisCo[x.id] = muestra($('tira-combos'), x.nombre, 232, () => ponCombo(x));
  const pintaCombo = x => {
    const { cv } = minisCo[x.id], f = LT.formatos['1:1'], { lineas, q } = paraMinis, tres = lineas.slice(-3).map((l, k) => ({ ...l, t: k * 3 })), z = { ...q, ...x, lineas: tres, juntos: true, fondo: 'color', tamano: 1.15, verTitulo: false, efectos: x.efectos.filter(id => LT.efectos[id].clase !== 'camara' && !/^c(difumina|franja|tinta|negro|luz)$/.test(id)), entran: [], salen: [], mueven: [] };
    pendientes.delete('c:' + x.id);
    LT.cuadro(cv.getContext('2d'), cv, { ...f, S: cv.width / f.W, t: tres.length * 3 - 0.6, p: z, listo: LT.preparar(z, 0, tres.length * 3 + 1), version: 'c' + mini + x.id, total: 60 });
    LT.pideFuentes(LT.fuentesDe(z)).then(nueva => { if (nueva) llegoFuente(); });
  };
  let minisPendientes = true;
  const modoEstilos = () => (p.unico ? 'uno' : p.estilos.length === LT.ordenEstilos.length ? 'todos' : 'varios');
  for (const [grupo, ids] of LT.gruposEstilo) {
    titulillo($('rejilla-estilos'), grupo);
    for (const id of ids) minis[id] = muestra($('rejilla-estilos'), LT.estilos[id].nombre, 232, () => {
      activo = id;
      if (p.unico) p.estilos = [id];
      else if (modoEstilos() !== 'todos') { if (p.estilos.includes(id)) { if (p.estilos.length > 1) p.estilos = p.estilos.filter(x => x !== id); } else p.estilos = [...p.estilos, id]; }
      pintaEstilos();
      cambia({ sinMinis: true });
    });
  }
  const pintaEstilos = () => {
    pulsa($('modo-estilos'), modoEstilos());
    $('juntos').hidden = p.estilos.length < 2;
    pulsa($('juntos'), p.juntos ? 'si' : 'no');
    $('cada').hidden = p.estilos.length < 2 || p.juntos;
    pulsa($('cada'), p.cada);
    const igual = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);
    combosTodos().forEach(x => minisCo[x.id].b.setAttribute('aria-pressed', p.juntos && igual(p.estilos, x.estilos) && igual(p.efectos, x.efectos) && igual(p.entran, x.entran)));
    LT.ordenEstilos.forEach(id => { const k = p.estilos.indexOf(id); minis[id].b.setAttribute('aria-pressed', k >= 0); numera(minis[id].b, k, p.estilos.length > 1); });
    if (!p.estilos.includes(activo)) activo = p.estilos[p.estilos.length - 1];
    pintaColores();
    pulsa($('lugar'), p.lugar);
    pintaFondo();
  };
  let coloresDe = '';
  const pintaColores = () => {
    const id = activo, nombre = LT.estilos[id].nombre;
    if (coloresDe !== id) {
      coloresDe = id;
      $('rotulo-colores').textContent = 'Colores de ' + nombre.charAt(0).toLowerCase() + nombre.slice(1);
      $('colores').replaceChildren(...LT.estilos[id].paletas.map((q, k) => {
        const b = document.createElement('button'), i = document.createElement('i'), a = LT.dosColores[id] ? LT.dosColores[id](q) : tonos(q);
        b.type = 'button';
        b.dataset.v = k;
        i.style.background = `linear-gradient(135deg,${a[0]} 50%,${a[1]} 50%)`;
        b.append(i, q.nombre);
        b.onclick = () => { p.pal[id] = k; pintaColores(); cambia({ sinMinis: true }); pendientes.add(id); };
        return b;
      }));
    }
    pulsa($('colores'), p.pal[id] || 0);
    ponColores();
  };
  /* Los colores salen justo debajo de la fila del estilo que se tocó, sin que la fila se mueva del dedo. */
  const ponColores = () => {
    const z = $('zona-colores'), b = minis[activo].b, caja = $('p-estilos');
    if (caja.hidden || !b.offsetParent) return;
    const antes = b.getBoundingClientRect().top;
    z.hidden = true;
    let ult = b;
    for (let s = b.nextElementSibling; s; s = s.nextElementSibling) { if (s === z) continue; if (!s.classList.contains('mini') || Math.abs(s.offsetTop - b.offsetTop) > 4) break; ult = s; }
    if (ult.nextElementSibling !== z) ult.after(z);
    z.hidden = false;
    const d = b.getBoundingClientRect().top - antes;
    if (Math.abs(d) > 1) caja.scrollTop += d;
  };
  const tonos = q => [q.cielo && Array.isArray(q.cielo) ? q.barra[0] : q.pared || q.mesa && (Array.isArray(q.mesa) ? q.fondo : q.mesa) || q.tablero || q.telon && q.telon[1] || q.pares && q.pares[0][0] || q.cielo || q.fondo || q.borde || q.tinta,
    q.cuerpo || q.notas && q.notas[0] || q.usuario || q.mio || q.formas && q.formas[2] || q.papel || q.papeles && q.papeles[2][0] || q.canta || q.tubos && q.tubos[0] || q.luces && q.luces[0] || q.pares && q.pares[1][0]];
  $('modo-estilos').onclick = ev => {
    const v = ev.target.dataset.v;
    if (!v) return;
    p.unico = v === 'uno';
    if (v === 'uno') p.estilos = [activo];
    else if (v === 'todos') p.estilos = LT.ordenEstilos.slice();
    else if (p.estilos.length === LT.ordenEstilos.length || p.estilos.length < 2) p.estilos = [...new Set([activo, ...LT.estilosMezcla])].slice(0, 8);
    pintaEstilos();
    cambia({ sinMinis: true });
  };
  $('juntos').onclick = ev => { const v = ev.target.dataset.v; if (v) { p.juntos = v === 'si'; pintaEstilos(); cambia({ sinMinis: true }); } };
  $('cada').onclick = ev => { const v = +ev.target.dataset.v; if (v) { p.cada = v; pintaEstilos(); cambia({ sinMinis: true }); } };
  $('lugar').onclick = ev => { const v = ev.target.dataset.v; if (v) { p.lugar = v; pintaEstilos(); cambia(); } };

  /* Muestras: cada estilo dibujado con la línea que está sonando */
  let mini = 0, paraMinis = null;
  const preparaMinis = () => {
    const t = musica ? musica.tiempo : 0, con = p.lineas.filter(l => l.t != null && l.texto);
    let k = 0;
    con.forEach((l, j) => { if (l.t + p.desfase <= t + 0.05) k = j; });
    const lineas = (con.length ? con.slice(Math.max(0, k - 3), k + 1) : [{ texto: p.titulo || 'Tu canción' }]).map((l, j) => ({ texto: l.texto, t: j * 3 }));
    mini++;
    paraMinis = { lineas, q: { ...p, lineas, desfase: 0, inicio: 0, efectos: [], segun: '', entran: [], salen: [], mueven: [], tamano: Math.min(1.3, p.tamano * 1.12), cada: 1 } };
  };
  /* Cada muestra de estilo lleva una foto distinta de las que puso la persona. */
  const caraMini = id => { const l = suyas(), x = l.length && l[LT.ordenEstilos.indexOf(id) % l.length].m; return x ? { foto: x.chico, fotoId: 'a' + x.id, video: null } : { foto, fotoId: 'f' + fotoId, video: videoActual() }; };
  const pintaMini = id => {
    if (!paraMinis) preparaMinis();
    const { cv } = minis[id], f = LT.formatos['1:1'], { lineas, q } = paraMinis, z = { ...q, pal: p.pal, estilos: [id] };
    pendientes.delete(id);
    LT.cuadro(cv.getContext('2d'), cv, { ...f, S: cv.width / f.W, t: lineas.length * 3 - 0.75, p: z, listo: LT.preparar(z, 0, lineas.length * 3 + 1), ...caraMini(id), version: 'm' + mini + '|' + (p.pal[id] || 0), total: 60, mini: true });
    // si le falta un tipo de letra, se vuelve a dibujar cuando llegue
    LT.pideFuentes(LT.estilos[id].fuentes || []).then(nueva => { if (nueva) llegoFuente(); });
  };
  /* Unas pocas por cuadro, para que tocar un botón nunca se sienta trabado. */
  const avanzaMinis = () => {
    if (minisPendientes) { minisPendientes = false; preparaMinis(); LT.ordenEstilos.forEach(id => pendientes.add(id)); combosTodos().forEach(x => pendientes.add('c:' + x.id)); }
    if (!pendientes.size) return;
    const hasta = performance.now() + 9;
    for (const x of combosTodos()) { if (!pendientes.has('c:' + x.id) || !aLaVista.has(minisCo[x.id].b)) continue; pintaCombo(x); if (performance.now() > hasta) return; }
    for (const id of LT.ordenEstilos) { if (!pendientes.has(id) || !aLaVista.has(minis[id].b)) continue; pintaMini(id); if (performance.now() > hasta) break; }
  };

  /* Una combinación al azar, para descubrir lo que hay. Lo de la persona queda guardado. */
  let antesDeSorpresa = null;
  const COSAS = CAMPOS_MIA;
  const recuerdaLoMio = () => { if (!antesDeSorpresa) antesDeSorpresa = JSON.parse(JSON.stringify(Object.fromEntries(COSAS.map(k => [k, p[k]])))); $('volver-mio').hidden = false; };
  const refresca = () => { activo = p.estilos[0]; pintaEstilos(); pintaFuentes(); pintaEfectos(); pintaGanchos(); cambia(); };
  $('sorpresa').onclick = () => {
    const uno = l => l[Math.floor(Math.random() * l.length)], baraja = l => l.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), suerte = x => Math.random() < x;
    recuerdaLoMio();
    const grupos = Object.fromEntries(LT.gruposEfecto);
    p.estilos = baraja([...new Set([...LT.gruposEstilo.map(x => uno(x[1])), ...baraja(LT.ordenEstilos).slice(0, 3)])]);
    p.pal = Object.fromEntries(LT.ordenEstilos.map(id => [id, Math.floor(Math.random() * LT.estilos[id].paletas.length)]));
    p.letras = suerte(0.55) ? [] : baraja(LT.letras.map(x => x.id)).slice(0, 4);
    p.efectos = [uno(grupos['Con la música']), uno(grupos['Cae y flota']), ...(suerte(0.5) ? [uno(grupos['Cambio de pantalla'])] : []), ...(suerte(0.45) ? [uno(grupos.Luces)] : []), ...(suerte(0.35) ? [uno(grupos['Cámara y pantalla'])] : []), ...(suerte(0.22) ? [uno(grupos['La letra de fondo'])] : [])];
    Object.assign(p, { unico: false, juntos: true, modoEfectos: 'juntos', caso: '', entran: suerte(0.35) ? [] : baraja(Object.keys(LT.entradas)).slice(0, 4), salen: suerte(0.35) ? [] : baraja(Object.keys(LT.salidas)).slice(0, 4), mueven: suerte(0.55) ? [] : [uno(Object.keys(LT.movimientos))], color: Math.floor(Math.random() * LT.colores.length) });
    refresca();
    ensaya();
  };
  $('volver-mio').onclick = () => { if (antesDeSorpresa) Object.assign(p, antesDeSorpresa); antesDeSorpresa = null; $('volver-mio').hidden = true; refresca(); };

  /* ---------- Videos ya armados ----------
     Seis ideas completas, según de qué habla la letra y qué tan rápida es. Se ven en movimiento, con la canción, la letra y la imagen de la persona. */
  const usadas = new Map();
  let ideas = [], ideasDe = '', ideasViejas = true, relojIdeas = 0, cualIdea = 0;
  const imagenDe = () => !!(suyas().length || foto || (videoActual() && !conYt()));
  /* Qué pedazo se muestra: cómo entra el coro. Si no hay, el comienzo de la letra. */
  const trozoIdea = () => {
    const P = partesDe(), x = P && (P.coros.find(c => c.t0 > 5) || P.coros[0]), l = p.lineas.find(l => l.texto && l.t != null), t = Math.max(0, x ? x.t0 - 2.8 : l ? l.t + p.desfase - 0.4 : 0);
    return { a: t, dura: Math.max(4, Math.min(7.4, (totalCancion() || 1e9) - t)) };
  };
  const armaIdeas = () => {
    const { a, dura } = trozoIdea(), im = imagenDe(), total = totalCancion();
    ideasViejas = false;
    for (const i of ideas) {
      i.a = a; i.dura = dura; i.v = 'i' + (++relojIdeas); i.quieta = false;
      i.q = { ...p, ...LT.armaIdea(i.x, im, i.x.vuelta, suyas().length), verTitulo: false, firma: '' };
      i.listo = LT.preparar(i.q, a, total);
      LT.pideFuentes(LT.fuentesDe(i.q)).then(nueva => { if (nueva) llegoFuente(); });
    }
  };
  const proponIdeas = () => {
    const f = LT.formatos[p.formato], r = ritmo(), ancho = f.W > f.H * 1.2;
    ideas.forEach(i => ojo.unobserve(i.b));
    $('ideas').replaceChildren();
    $('ideas').classList.toggle('ancho', ancho);
    $('ideas').style.setProperty('--forma', `${f.W}/${f.H}`);
    ideas = LT.propone({ animo: LT.animoDe(p.lineas), bpm: r ? r.bpm : 0, usadas, fotos: suyas().length }).map((x, k) => {
      const i = muestra($('ideas'), x.nombre, 8, () => ponIdea(i)), w = ancho ? 380 : 252;
      i.cv.width = w;
      i.cv.height = Math.round(w * f.H / f.W);
      return Object.assign(i, { x, fase: k * 1.9 });
    });
    armaIdeas();
    marcaIdeas();
  };
  /* Las ideas son de esta canción: si cambia la letra o la forma del video, se vuelven a hacer. */
  const revisaIdeas = () => {
    const hay = p.lineas.some(l => l.texto && l.t != null), clave = hay ? [p.titulo, p.lineas.length, p.lineas[0].texto, p.formato, LT.animoDe(p.lineas), Math.min(2, suyas().length)].join('|') : '';
    $('zona-ideas').hidden = !hay;
    document.querySelectorAll('.saltos button').forEach(b => { if (b.textContent === 'Ideas') b.hidden = !hay; });
    document.querySelectorAll('.a-ideas').forEach(b => { b.hidden = !hay || esMuestra; });
    if (!hay || panel !== 'estilos') return;
    const P = partesDe(), coro = !!(P && P.coros.length);
    $('nota-ideas').textContent = (coro ? 'Así entra tu coro en cada uno.' : 'Así se ve tu letra en cada uno.') + ' Toca el que te guste y después cámbiale lo que quieras.';
    $('idea-coro').hidden = !preparado(0).hallados.length;
    if (ideasDe !== clave) { ideasDe = clave; usadas.clear(); proponIdeas(); } else if (ideasViejas) armaIdeas();
  };
  const marcaIdeas = () => ideas.forEach(i => i.b.setAttribute('aria-pressed', i.x.estilos.join() === p.estilos.join() && i.q.efectos.join() === p.efectos.join() && i.q.lugar === p.lugar && i.q.fondo === p.fondo));
  const ponIdea = i => {
    recuerdaLoMio();
    const frases = { gEntrada: p.gEntrada, gCierre: p.gCierre }, antesConteo = p.gConteo, b = i.b, antes = b.getBoundingClientRect().top;
    Object.assign(p, LT.armaIdea(i.x, imagenDe(), i.x.vuelta, suyas().length), frases);
    deCombo = '';
    if (p.gConteo && p.gConteo !== antesConteo) acomodaConteo();
    refresca();
    marcaIdeas();
    $('p-estilos').scrollTop += b.getBoundingClientRect().top - antes;
    ensayaDesde(i.a, i.dura);
  };
  $('mas-ideas').onclick = () => { proponIdeas(); };
  document.querySelectorAll('.a-ideas').forEach(b => { b.onclick = () => { irA('estilos'); $('p-estilos').scrollTop = 0; }; });
  /* Se dibuja una por vuelta, y menos seguido si al equipo le cuesta. Si nadie toca nada en un minuto, descansan. */
  let proximaIdea = 0, ultimaMano = 0;
  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(ev, () => { ultimaMano = performance.now(); }, { passive: true, capture: true });
  const animaIdeas = ya => {
    if (!ideas.length || ya < proximaIdea || ya - ultimaMano > 60000) return;
    if (ideasViejas) { if (ya < proximaIdea + 250) return; revisaIdeas(); }
    const v = ideas.filter(i => i.listo && aLaVista.has(i.b) && !i.quieta);
    if (!v.length) return;
    const i = v[cualIdea++ % v.length], f = LT.formatos[p.formato], t0 = performance.now(), t = i.a + (quieto.matches ? Math.min(4.4, i.dura - 0.5) : (ya / 1000 + i.fase) % i.dura);
    i.quieta = quieto.matches && LT.fuentesListas !== false;
    LT.cuadro(i.cv.getContext('2d'), i.cv, { ...f, S: i.cv.width / f.W, t, tg: t, p: i.q, listo: i.listo, foto, fotoId: 'f' + fotoId, video: conYt() ? null : videoActual(), version: i.v, total: totalCancion(), nivel: 0, ritmo: ritmo(), rastro: false, fijo: false, tramo: [i.a, i.a + i.dura] });
    const costo = performance.now() - t0;
    proximaIdea = ya + (musica.sonando ? 45 : 0) + costo * 1.6;
  };

  /* ---------- Fuentes ---------- */
  const llegoFuente = () => { LT.olvidar(); LT.olvidarAcomodos(); LT.olvidarMezcla(); cambia(); };
  const chips = {}, regla = LT.lienzo(1, 1).getContext('2d');
  /* El título de la canción, en corto, para ver cómo se vería con cada tipo. */
  const ejemplo = () => { let r = ''; for (const w of (p.titulo || 'Tu canción').replace(/\s*[([].*$/, '').split(/\s+/)) { if (r && (r + ' ' + w).length > 19) break; r = r ? r + ' ' + w : w; } r = r.replace(/\s+[^\s?!]{1,2}$/, '').slice(0, 20); if (r === r.toUpperCase()) r = r.toLowerCase().replace(/\p{L}/u, x => x.toUpperCase()); return r || 'Tu canción'; };
  const ponChip = x => {
    const b = document.createElement('button'), s = document.createElement('span'), n = document.createElement('small');
    b.type = 'button';
    n.textContent = x.nombre;
    b.append(s, n);
    const chip = chips[x.id] = { b, s, lista: false, cabe: () => {
      const an = b.clientWidth - 24;
      if (an < 40) return;
      regla.font = LT.tipo(25, x.id, x.peso);
      const w = regla.measureText(ejemplo()).width;
      s.style.font = LT.tipo(Math.max(13, Math.min(25, 25 * an / (w * 1.04))), x.id, x.peso);
      s.style.lineHeight = '34px';
    } };
    // cada tipo se baja cuando su muestra aparece en pantalla
    b.alVerse = () => { b.alVerse = null; s.style.opacity = 0; LT.pideFuentes([x.id]).then(() => { chip.lista = true; chip.cabe(); s.style.opacity = ''; }); };
    b.onclick = () => { p.letras = p.letras.includes(x.id) ? p.letras.filter(y => y !== x.id) : [...p.letras, x.id]; modoMias = true; pintaFuentes(); cambia(); };
    if (x.grupo === 'propia') {
      const d = document.createElement('div'), q = document.createElement('button');
      d.className = 'propia';
      q.type = 'button';
      q.className = 'quita';
      q.textContent = '×';
      q.setAttribute('aria-label', 'Quitar la fuente ' + x.nombre);
      q.onclick = () => { LT.quitaLetra(x.id); delete chips[x.id]; ojo.unobserve(b); d.remove(); p.letras = p.letras.filter(y => y !== x.id); baul(o => o.delete(x.id)).catch(() => {}); pintaFuentes(); cambia(); };
      d.append(b, q);
      $('fuentes').append(d);
    } else $('fuentes').append(b);
    ojo.observe(b);
  };
  for (const [grupo, nombre] of LT.gruposLetra) {
    titulillo($('fuentes'), nombre);
    if (grupo === 'propia') $('fuentes').append($('suma-fuente'));
    LT.letras.filter(l => l.grupo === grupo).forEach(ponChip);
  }
  /* Las fuentes que trae la persona quedan guardadas solo en este navegador. */
  const baul = hacer => LT.baul('fuentes', hacer);
  $('f-fuente').onchange = async ev => {
    const l = [...ev.target.files], bien = [];
    ev.target.value = '';
    for (const [k, f] of l.entries()) {
      const nombre = f.name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim().slice(0, 28) || 'Mi fuente', x = { id: 'mia' + Date.now().toString(36) + k, nombre, datos: null };
      try { if (f.size > 16e6) throw 0; x.datos = await f.arrayBuffer(); ponChip(await LT.agregaLetra(x)); } catch { continue; }
      bien.push(x);
      p.letras = [...p.letras, x.id];
      baul(o => o.put(x)).catch(() => {});
    }
    if (!bien.length) return l.length && aviso('Ese archivo no es una fuente que el navegador pueda usar. Prueba con un .ttf o un .otf.', 6000);
    modoMias = true;
    pintaFuentes();
    cambia();
    aviso(bien.length > 1 ? `Agregué ${bien.length} fuentes. Quedan guardadas en este navegador.` : `Agregué «${bien[0].nombre}». Queda guardada en este navegador.`);
  };
  let modoMias = false;
  const pintaFuentes = () => {
    const n = p.letras.length, todas = n === LT.letras.length;
    pulsa($('modo-fuentes'), todas ? 'todas' : n || modoMias ? 'mias' : 'estilo');
    $('nota-fuentes').textContent = todas ? `Los ${n} se turnan, uno en cada línea. Toca uno para quitarlo.` : n > 1 ? `Elegiste ${n}: se turnan, uno en cada línea.` : n ? 'Toda la letra sale con el que elegiste. Toca otro para sumarlo.' : modoMias ? 'Toca uno o varios.' : 'Cada estilo usa los suyos. Toca uno o varios para cambiarlos.';
    for (const x of LT.letras) { const c = chips[x.id], k = p.letras.indexOf(x.id); if (c.s.textContent !== ejemplo()) { c.s.textContent = ejemplo(); if (c.lista) c.cabe(); } c.b.setAttribute('aria-pressed', k >= 0); numera(c.b, k, n > 1); }
    pulsa($('caso'), p.caso);
    $('tamano').value = p.tamano;
    $('ajusta').checked = p.ajusta;
  };
  $('modo-fuentes').onclick = ev => { const v = ev.target.dataset.v; if (!v) return; modoMias = v === 'mias'; if (v !== 'mias' || p.letras.length === LT.letras.length) p.letras = v === 'todas' ? LT.letras.map(x => x.id) : []; pintaFuentes(); cambia(); };
  $('caso').onclick = ev => { const v = ev.target.dataset.v; if (v != null) { p.caso = v; pintaFuentes(); cambia(); } };
  $('tamano').oninput = ev => { p.tamano = +ev.target.value; cambia({ corrido: 'tamano' }); };
  $('ajusta').onchange = ev => { p.ajusta = ev.target.checked; cambia(); };

  /* ---------- Efectos ---------- */
  const minisEf = {};
  for (const [grupo, ids] of LT.gruposEfecto) {
    titulillo($('rejilla-efectos'), grupo);
    for (const id of ids) minisEf[id] = muestra($('rejilla-efectos'), LT.efectos[id].nombre, 200, () => { p.efectos = p.efectos.includes(id) ? p.efectos.filter(x => x !== id) : [...p.efectos, id]; pintaEfectos(); cambia({ sinMinis: true }); ensaya(); });
  }
  /* Entrada, salida y movimiento de cada línea: ninguna, una, varias (se turnan) o todas. */
  const ANIMA = [['entran', LT.entradas, 'La de cada estilo', 'Todas'], ['salen', LT.salidas, 'La de siempre', 'Todas'], ['mueven', LT.movimientos, 'Quieta', 'Todos']], minisAn = {};
  for (const [campo, tabla, nada, todas] of ANIMA) {
    const ids = Object.keys(tabla), m = minisAn[campo] = {};
    for (const [id, nombre] of [['', nada], ['todas', todas], ...ids.map(id => [id, tabla[id].nombre])]) m[id] = muestra($('tira-' + campo), nombre, 200, () => {
      const l = p[campo], todo = l.length === ids.length;
      p[campo] = id === '' ? [] : id === 'todas' ? (todo ? [] : ids.slice()) : todo ? [id] : l.includes(id) ? l.filter(x => x !== id) : [...l, id];
      pintaEfectos();
      cambia({ sinMinis: true });
      ensaya();
    });
  }
  const pintaEfectos = () => {
    LT.ordenEfectos.forEach(id => minisEf[id].b.setAttribute('aria-pressed', p.efectos.includes(id)));
    for (const [campo, tabla] of ANIMA) { const l = p[campo], todo = l.length === Object.keys(tabla).length; for (const id in minisAn[campo]) { const { b } = minisAn[campo][id], k = l.indexOf(id); b.setAttribute('aria-pressed', id === '' ? !l.length : id === 'todas' ? todo : !todo && k >= 0); numera(b, todo ? -1 : k, l.length > 1); } }
    $('ef-modo').hidden = p.efectos.length < 2;
    pulsa($('ef-modo'), p.modoEfectos);
    $('fuerza').value = p.fuerza;
    $('ef-todos').disabled = p.efectos.length === LT.ordenEfectos.length;
    $('ef-ninguno').disabled = !p.efectos.length;
  };
  // todos a la vez no dejan ver la letra: se van turnando
  $('ef-todos').onclick = () => { p.efectos = LT.ordenEfectos.slice(); p.modoEfectos = 'turnos'; pintaEfectos(); cambia({ sinMinis: true }); aviso('Van todos por turnos, uno en cada línea.'); };
  $('ef-ninguno').onclick = () => { p.efectos = []; pintaEfectos(); cambia({ sinMinis: true }); };
  $('ef-modo').onclick = ev => { const v = ev.target.dataset.v; if (v) { p.modoEfectos = v; pintaEfectos(); cambia({ sinMinis: true }); } };
  $('fuerza').oninput = ev => { p.fuerza = +ev.target.value; cambia({ sinMinis: true, corrido: 'fuerza' }); };
  const animaEfectos = t => {
    const W = 1080, base = (g, S, j) => { g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = ['#2B0A3D', '#0B3A5B', '#7A1230'][j % 3]; g.fillRect(0, 0, W, W); }, lala = g => { g.fillStyle = '#fff'; g.font = LT.tipo(30 * U, 'titan'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('la la', W / 2, W / 2); };
    LT.ordenEfectos.forEach((id, j) => {
      const { b, cv } = minisEf[id];
      if (!aLaVista.has(b)) return;
      const g = cv.getContext('2d'), S = cv.width / W, efe = LT.efectos[id], tt = t + j * 0.37, s = tt % 1.9, n = Math.floor(tt / 1.9);
      const e = { W, H: W, S, t: tt + 4, nivel: 0, texto: 'la la la', mini: true, golpes: [{ s, n }, { s: s + 1.9, n: n - 1 }], corte: { s, falta: 1.9 - s, n } };
      base(g, S, j);
      const dibuja = () => { if (!efe.dibuja) return; g.save(); efe.dibuja(g, e, p.fuerza, cv); g.restore(); };
      if (efe.clase === 'detras') dibuja();
      g.save();
      if (efe.clase === 'camara') { const m = efe.mueve(e, p.fuerza * 1.7); g.translate(W / 2 + m.x, W / 2 + m.y); g.rotate(m.g); g.scale(m.z, m.z); g.translate(-W / 2, -W / 2); }
      lala(g);
      g.restore();
      if (efe.clase !== 'detras') dibuja();
    });
    // una tarjetita que entra, se va o se mueve
    const tarjetita = g => { g.fillStyle = '#fff'; LT.caja(g, -36 * U, -21 * U, 72 * U, 42 * U, 5 * U); g.fill(); g.fillStyle = '#16151c'; g.font = LT.tipo(24 * U, 'titan'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('la la', 0, 1.5 * U); };
    for (const [campo, tabla] of ANIMA) {
      const ids = Object.keys(tabla);
      Object.keys(minisAn[campo]).forEach((id, j) => {
        const { b, cv } = minisAn[campo][id];
        if (!aLaVista.has(b)) return;
        const g = cv.getContext('2d'), S = cv.width / W, saliendo = campo === 'salen', mueve = campo === 'mueven', dura = mueve ? 2.6 : saliendo ? 2.3 : 1.9, tt = t + j * 0.31, s = tt % dura, n = Math.floor(tt / dura), q = tabla[id === 'todas' ? ids[n % ids.length] : id];
        const m = { w: 72 * U, h: 42 * U, W, H: W, x: W / 2, y: W / 2, esc: S, lado: n % 2 ? 1 : -1, n: n % 50, s, dur: 2.2 };
        base(g, S, j + 1);
        g.save();
        g.translate(W / 2, W / 2);
        if (mueve) { const v = q ? q.da({ nivel: 0 }, tt, 1, m) : {}; g.translate((v.x || 0) * 2, (v.y || 0) * 2.4); g.rotate((v.g || 0) * 1.6); g.transform(v.zx == null ? 1 : v.zx, v.sesgo || 0, 0, v.zy == null ? 1 : v.zy, 0, 0); tarjetita(g); } else if (saliendo) {
          if (q) { if (s < 0.7) tarjetita(g); else LT.conTransicion(g, q, s - 0.7, m, tarjetita, true); } else { const k = LT.sale((s - 0.7) / 0.35); g.globalAlpha = s < 0.7 ? 1 : 1 - k; const z = s < 0.7 ? 1 : 1 - 0.12 * k; g.scale(z, z); if (g.globalAlpha > 0.01) tarjetita(g); }
        } else LT.conTransicion(g, q, s, m, tarjetita);
        g.restore();
      });
    }
  };

  /* ---------- Ritmo ---------- */
  let compasMio = null, claveMia = '', toques = [];
  /* El compás que se sigue: el que marcó la persona o el que se encontró en su archivo. */
  const ritmo = () => {
    if (p.pulso) {
      const k = `${p.pulso.bpm}|${p.pulso.t0}|${Math.round(totalCancion())}`;
      if (k !== claveMia) { claveMia = k; compasMio = LT.compasParejo(p.pulso.bpm, p.pulso.t0, totalCancion()); }
      return compasMio;
    }
    const r = musica && musica.ritmo;
    return r && r.golpes.length ? r : null;
  };
  const analiza = async (m, blob) => {
    m.archivo = blob;
    // abrir el sonido completo gasta memoria: en el celular, solo canciones de tamaño normal
    const chico = blob.size < (conDedo ? 40e6 : 260e6) ? blob : ((await LT.soloSonido(blob).catch(() => null)) || {}).blob;
    if (!chico || chico.size > 60e6 || m.total > 900) { m.sordo = true; pintaOido(); return pintaRitmo(); }
    m.buscando = true;
    pintaRitmo();
    try {
      const s = await abierto(m);
      // hay archivos que no dicen cuánto duran, o lo dicen mal: ya abierto se sabe de verdad
      if (Math.abs((m.total || 0) - s.duration) > 0.4) { m.midio = true; m.total = s.duration; if (musica === m) { resumen(); m.aviso(); } }
      m.ritmo = await LT.analizaRitmo(s, () => musica === m);
    } catch { m.ritmo = null; }
    m.buscando = false;
    if (musica !== m) return;
    sucio = true;
    marcas();
    pintaRitmo();
  };
  const pintaRitmo = () => {
    const r = ritmo(), m = musica, suya = !!p.pulso;
    pulsa($('baila'), p.baila);
    $('nota-ritmo').textContent = !p.baila ? 'Todo va a su propio paso, sin seguir la canción.' : suya ? `Va a ${Math.round(p.pulso.bpm)} golpes por minuto, como lo marcaste.` : r ? `Tu canción va a ${Math.round(r.bpm)} golpes por minuto. Las tarjetas, el fondo y los efectos la siguen.` : m && m.buscando ? 'Buscando el ritmo de tu canción…' : m instanceof LT.Archivo ? 'No encontré un ritmo parejo. Si quieres, márcalo tú.' : `${fuente === 'youtube' ? 'De YouTube no se puede sacar el ritmo solo.' : 'La canción suena en otra app.'} Dale play y toca este botón al compás, unas 8 veces.`;
    $('compas').parentNode.hidden = !p.baila;
    $('compas').classList.toggle('fuerte', !r && !(m && m.buscando));
    $('compas').textContent = toques.length ? `Sigue tocando: ${toques.length}` : r ? 'Marcarlo yo' : 'Marcar el ritmo tocando aquí';
    $('sin-compas').hidden = !suya;
    pintaDirige();
  };
  /* ---------- Qué pasa en cada parte ---------- */
  const partesDe = () => (p.lineas.some(l => l.texto && l.t != null) ? LT.partes(preparado(0), ritmo(), totalCancion()) : null);
  const pintaDirige = () => {
    const P = partesDe(), n = P ? P.coros.length : 0, m = P ? P.pausas.length : 0, si = p.dirige !== false, coros = n === 1 ? 'el coro' : `el coro ${n} veces`;
    $('dirige').checked = si;
    $('nota-dirige').textContent = !P ? 'Cuando pongas la letra, busco dónde está el coro y qué partes no tienen letra.' : (P.porLetra ? `Encontré ${coros}` : n ? `Encontré ${n} ${n > 1 ? 'partes' : 'parte'} donde la canción sube` : 'No encontré un coro que se repita') + (m ? ` y ${m} ${m > 1 ? 'partes' : 'parte'} sin letra` : '') + (si ? '. Antes del coro la imagen pierde el color; con el coro vuelve de golpe, la pantalla se despeja y todo pega más.' + (m ? ' Cuando nadie canta, sale la carátula con el sonido alrededor.' : '') : '.');
    $('ver-dirige').hidden = !si || !n;
    $('ver-pausa').hidden = !si || !m || conYt();
  };
  const oyeDesde = t => { if (grabando || cuenta || marcando) return; saltar(Math.max(0, t)); if (!musica.sonando) tocar(); };
  $('dirige').onchange = ev => { p.dirige = ev.target.checked; pintaDirige(); cambia({ sinMinis: true }); };
  let cualParte = 0;
  $('ver-dirige').onclick = () => { const P = partesDe(); if (!P || !P.coros.length) return; oyeDesde(P.coros[cualParte++ % P.coros.length].t0 - 4.5); };
  $('ver-pausa').onclick = () => { const P = partesDe(); if (P && P.pausas.length) oyeDesde(P.pausas[0].t0 - 2); };
  $('baila').onclick = ev => { const v = ev.target.dataset.v; if (v == null) return; p.baila = +v; pintaRitmo(); cambia({ sinMinis: true }); };
  let relojToques;
  const tocaCompas = () => {
    if (cuenta || grabando) return;
    if (!musica.sonando) { toques = []; tocar(); return aviso('Ahora toca el botón con cada golpe de la canción.', 6000); }
    const t = musica.tiempo, u = toques[toques.length - 1];
    if (toques.length && (t - u > 2.4 || t <= u)) toques = [];
    toques.push(t);
    const r = toques.length >= 6 ? LT.compasDeToques(toques.slice(-24)) : null;
    if (r) { p.pulso = r; cambia({ sinMinis: true }); }
    pintaRitmo();
    clearTimeout(relojToques);
    relojToques = setTimeout(() => { if (toques.length && toques.length < 6) aviso('Faltaron golpes. Toca al menos 6 seguidos, parejos con la canción.', 6000); else if (toques.length) aviso(`Listo: ${Math.round(p.pulso.bpm)} golpes por minuto.`); toques = []; pintaRitmo(); }, 2600);
  };
  $('compas').addEventListener('pointerdown', ev => { ev.preventDefault(); tocaCompas(); });
  $('compas').addEventListener('click', ev => { if (ev.detail === 0) tocaCompas(); });
  $('sin-compas').onclick = () => { p.pulso = null; pintaRitmo(); cambia({ sinMinis: true }); };

  /* ---------- Ganchos ---------- */
  /* Lo que hay ahora mismo: cuándo sale cada cosa en el pedazo elegido. */
  const planAhora = mas => { const l = preparado(p.inicio); return { l, g: LT.planGanchos({ ...p, ...mas }, { ...l, gan: null }, [p.inicio, hastaDonde()], p.baila ? ritmo() : null) }; };
  const veEntrada = () => ensayaDesde(p.inicio, p.gTiempo + 0.6), veCierre = () => { const { g } = planAhora(); if (g && g.cierre) ensayaDesde(g.cierre.t0 - 0.3, g.fin - g.cierre.t0 + 0.28); }, veCoro = () => { const { g } = planAhora({ gGolpe: true, gCuenta: true }); if (g && g.golpes.length) { const a = p.gCuenta && g.cuentas.length ? g.cuentas[0].ts[0].t - 0.2 : g.golpes[0] - 0.5; ensayaDesde(Math.max(p.inicio, a), g.golpes[0] - Math.max(p.inicio, a) + (p.gGolpe ? 2.3 : 0.6)); } };
  const minisFo = {}, corta = s => { let r = ''; for (const w of s.split(/\s+/)) { if (r && (r + ' ' + w).length > 16) break; r = r ? r + ' ' + w : w; } return r.replace(/\s+\S{1,2}$/, ''); };
  for (const [id, x] of Object.entries(LT.formasGancho)) minisFo[id] = muestra($('tira-forma'), x.nombre, 232, () => { p.gForma = id; if (!p.gEntrada.trim() && !p.gCierre.trim()) p.gEntrada = LT.ideasGancho(p).entrada[0]; pintaGanchos(); cambia({ sinMinis: true }); veEntrada(); });
  const pintaFormas = () => { const t = corta(p.gEntrada.trim() || LT.ideasGancho(p).entrada[0]); for (const id in minisFo) LT.muestraFrase(minisFo[id].cv, id, t); };
  const pintaIdeas = (caja, lista, campo, ver) => caja.replaceChildren(...lista.map(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.setAttribute('aria-pressed', p[campo] === x); b.onclick = () => { p[campo] = p[campo] === x ? '' : x; pintaGanchos(); cambia({ sinMinis: true }); if (p[campo]) ver(); }; return b; }));
  /* ---------- La cuenta regresiva ---------- */
  const ceroDe = () => { const { g } = planAhora(); return g && g.conteo; };
  const veConteo = () => { const q = ceroDe(); if (q) ensayaDesde(Math.max(p.inicio, q.cero - q.paso * 3.1), q.paso * 3.1 + 4); };
  /* Corre el comienzo para que alcancen a salir todos los números antes del cero. */
  const acomodaConteo = () => {
    const q = ceroDe(), largo = LT.pasoConteo(p.baila ? ritmo() : null) * p.gConteo + 0.5, hay = preparado(0).hallados, total = totalCancion();
    if (!p.gConteo || (q && q.ts.length >= p.gConteo)) return false;
    const cero = p.gConteoEn >= 0 ? p.gConteoEn : (hay.find(x => x.t0 >= largo) || hay[hay.length - 1] || {}).t0;
    if (cero == null) return false;                      // sin coro: el cero cae después de contar, desde donde empieza
    const t = Math.max(0, cero - largo);
    if (p.dura && t + p.dura < Math.min(total, cero + 6)) p.dura = Math.min(60, Math.ceil(Math.min(total, cero + 8) - t));
    if (Math.abs(t - p.inicio) < 0.05) return false;
    ponInicio(t);
    return true;
  };
  const pintaConteo = (id, pon) => {
    const q = p.gConteo && musica ? ceroDe() : null, deAno = LT.finDeAno();
    pulsa($('g-conteo'), p.gConteo);
    $('mas-conteo').hidden = !p.gConteo;
    pon($('g-conteo-fin'), p.gConteoFin);
    $('g-conteo-fin').placeholder = id.conteo[0];
    $('rotulo-conteo').textContent = deAno ? 'Cuenta regresiva de Año Nuevo' : 'Cuenta regresiva';
    $('nota-conteo').textContent = !p.gConteo ? 'Números enormes detrás de la letra, al paso de la canción. El cero cae justo en el coro.' : !q ? 'En este pedazo no cabe la cuenta. Alárgalo en Grabar.' : `Llega a cero en ${LT.reloj(q.cero)}.` + (q.ts.length < p.gConteo ? ` Alcanza a contar desde ${q.ts[0].n}, porque ese momento llega pronto.` : '');
    $('zona-hora').hidden = !(musica instanceof LT.Archivo);
    $('nota-hora').textContent = 'Tu canción empieza sola, a tiempo para que el cero caiga a esa hora. Deja esta página abierta y con volumen.' + (enClaude ? ' Dentro de Claude la pantalla se puede apagar sola: para usarla en vivo es mejor la página completa.' : '');
  };
  if (LT.finDeAno()) $('p-ganchos').insertBefore($('zona-conteo'), $('p-ganchos').children[1]);
  const cambiaConteo = () => { const corrio = acomodaConteo(); pintaGanchos(); cambia({ sinMinis: true }); resumen(); if (corrio) aviso(`Moví el comienzo a ${escribeMinuto(p.inicio)} para que alcance la cuenta.`, 5000); veConteo(); };
  $('g-conteo').onclick = ev => { const v = ev.target.dataset.v; if (v == null) return; p.gConteo = +v; if (p.gConteo && !p.gConteoFin.trim()) p.gConteoFin = LT.ideasGancho(p).conteo[0]; p.gConteo ? cambiaConteo() : (pintaGanchos(), cambia({ sinMinis: true })); };
  $('g-conteo-aqui').onclick = () => { if (musica.tiempo < 1.5) return aviso('Primero mueve la línea de tiempo al momento donde quieres que llegue a cero.', 6000); p.gConteoEn = Math.round(musica.tiempo * 100) / 100; cambiaConteo(); };
  $('g-conteo-coro').onclick = () => { if (!preparado(0).hallados.length) return aviso('En esta letra no encontré un coro que se repita. Mueve la línea de tiempo y usa «Que llegue a cero aquí».', 7000); p.gConteoEn = -1; cambiaConteo(); };
  /* En vivo: la canción empieza sola para que el cero caiga a la hora que se elija, por ejemplo a las doce de la noche. */
  let espera = null;
  const dejaEspera = () => { if (!espera) return; clearInterval(espera.reloj); espera = null; $('espera').hidden = true; botonPlay(); };
  $('espera-no').onclick = () => { dejaEspera(); musica.pausar(); enGrande(false); };
  $('esperar-hora').onclick = async () => {
    const q = ceroDe(), m = musica, [h, min] = ($('g-hora').value || '00:00').split(':').map(Number), meta = new Date(), hora = d => d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    if (!q || !(m instanceof LT.Archivo)) return;
    meta.setHours(h, min, 0, 0);
    if (meta - Date.now() < 1500) meta.setDate(meta.getDate() + 1);
    // el celular solo deja sonar después de un toque: se usa este para dejar la canción lista
    m.a.muted = true;
    try { await m.reproducir(); } catch { /* se intenta otra vez a la hora */ }
    m.pausar();
    m.a.muted = false;
    const sale = meta.getTime() - q.cero * 1000;
    m.ir(Math.max(0, q.cero - (meta - Date.now()) / 1000));
    enGrande(true);
    espera = { reloj: 0, meta };
    $('espera').hidden = false;
    $('espera-m').textContent = `El cero cae a las ${hora(meta).replace(':00', '')}`.replace(/\.?$/, '. ') + 'Deja la pantalla prendida.';
    despierta(true);
    const mira = async () => {
      const falta = (sale - Date.now()) / 1000;
      if (musica !== m || grabando) return dejaEspera();
      if (falta > 0) { const s = Math.ceil(falta), hh = Math.floor(s / 3600); $('espera-n').textContent = (hh ? hh + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); return; }
      dejaEspera();
      const va = () => q.cero - (meta - Date.now()) / 1000;
      m.ir(Math.max(0, va() + 0.05));
      try { await m.reproducir(); } catch { return aviso('Toca reproducir: el navegador no dejó empezar sola la canción.', 9000); }
      botonPlay();
      // un segundo después se revisa si va a tiempo y, si no, se corrige una sola vez
      setTimeout(() => { const d = m.tiempo - va(); if (m.sonando && Math.abs(d) > 0.07) m.ir(va() + 0.06); }, 1200);
    };
    espera.reloj = setInterval(mira, 100);
    mira();
  };
  const pintaGanchos = () => {
    const id = LT.ideasGancho(p), pon = (i, v) => { if (document.activeElement !== i || i.value.trim() !== v) i.value = v; };
    pon($('g-entrada'), p.gEntrada);
    pon($('g-cierre'), p.gCierre);
    pon($('g-firma'), p.firma);
    $('g-entrada').placeholder = id.entrada[0];
    $('g-cierre').placeholder = id.cierre[0];
    $('g-cuenta').checked = p.gCuenta;
    $('g-golpe').checked = p.gGolpe;
    $('g-repite').checked = p.gRepite;
    pulsa($('g-tiempo'), p.gTiempo);
    pintaConteo(id, pon);
    pulsa($('g-barra'), p.gBarra);
    for (const x in minisFo) minisFo[x].b.setAttribute('aria-pressed', x === p.gForma && !!(p.gEntrada.trim() || p.gCierre.trim()));
    $('nota-forma').hidden = p.gForma !== 'portada' || !p.gEntrada.trim();
    $('g-ninguno').hidden = !LT.hayGanchos(p);
    $('nota-ganchos').textContent = LT.hayGanchos(p) ? 'Toca reproducir para verlos en tu pedazo. Aquí abajo cambias o quitas cada uno.' : 'Detalles para que quien vea tu video se quede hasta el final. Salen solo en el pedazo que grabas.';
    if (panel !== 'ganchos' || !musica) return;
    pintaIdeas($('ideas-entrada'), id.entrada, 'gEntrada', veEntrada);
    pintaIdeas($('ideas-cierre'), id.cierre, 'gCierre', veCierre);
    pintaIdeas($('ideas-conteo'), id.conteo, 'gConteoFin', veConteo);
    pintaFormas();
    LT.pideFuentes(Object.values(LT.formasGancho).flatMap(x => x.fuentes)).then(nueva => { if (nueva) pintaFormas(); });
    const { l } = planAhora(), fin = hastaDonde(), todos = preparado(0).hallados, van = l.hallados.filter(x => x.t0 > p.inicio - 0.3 && x.t0 < fin - 1);
    $('g-coro').hidden = !todos.length;
    $('nota-golpe').textContent = !todos.length ? 'En esta letra no encontré un coro que se repita, así que no hay qué avisar.' : van.length ? `En tu pedazo el coro llega en ${van.map(x => LT.reloj(x.t0)).join(' y ')}.` : 'El coro queda por fuera del pedazo que vas a grabar.';
    $('nota-repite').textContent = 'El final se funde con el comienzo' + (ritmo() && p.dura ? ' y el pedazo termina a tiempo con la canción.' : ', para que lo vean dos veces.');
  };
  $('g-todos').onclick = () => {
    const id = LT.ideasGancho(p);
    Object.assign(p, { gEntrada: p.gEntrada.trim() || id.entrada[0], gCuenta: true, gGolpe: true, gBarra: p.gBarra || 'linea', gCierre: p.gCierre.trim() || id.cierre[0], gRepite: true });
    pintaGanchos();
    cambia({ sinMinis: true });
    resumen();
    veEntrada();
  };
  $('g-ninguno').onclick = () => { Object.assign(p, LT.sinGanchos, { gForma: p.gForma, gTiempo: p.gTiempo }); pintaGanchos(); cambia({ sinMinis: true }); resumen(); };
  /* Mientras se escribe, la pantalla se queda en el momento de esa frase. */
  for (const [id, campo, ver] of [['g-entrada', 'gEntrada', veEntrada], ['g-cierre', 'gCierre', veCierre], ['g-conteo-fin', 'gConteoFin', () => veConteo()]]) {
    const i = $(id), mira = () => { if (musica.sonando) return; const { g } = planAhora(); if (campo === 'gEntrada') saltar(p.inicio); else if (campo === 'gConteoFin') { if (g && g.conteo) saltar(g.conteo.cero + 0.4); } else if (g && g.cierre) saltar(g.cierre.t0 + 0.05); };
    i.addEventListener('input', () => { p[campo] = i.value.replace(/\s+/g, ' ').replace(/^ /, ''); mira(); pintaGanchos(); cambia({ sinMinis: true, corrido: campo }); });
    i.addEventListener('focus', () => { if (p[campo].trim()) mira(); });
    i.addEventListener('change', () => { p[campo] = i.value = i.value.trim(); if (p[campo]) ver(); });
    i.addEventListener('keydown', ev => { if (ev.key === 'Enter') i.blur(); });
  }
  $('g-firma').oninput = ev => { p.firma = ev.target.value.trim(); $('firma').value = p.firma; cambia({ sinMinis: true, corrido: 'firma' }); };
  $('g-tiempo').onclick = ev => { const v = +ev.target.dataset.v; if (!v) return; p.gTiempo = v; pintaGanchos(); cambia({ sinMinis: true }); veEntrada(); };
  $('g-barra').onclick = ev => { const v = ev.target.dataset.v; if (v == null) return; p.gBarra = v; pintaGanchos(); cambia({ sinMinis: true }); };
  $('g-cuenta').onchange = ev => { p.gCuenta = ev.target.checked; pintaGanchos(); cambia({ sinMinis: true }); if (p.gCuenta) veCoro(); };
  $('g-golpe').onchange = ev => { p.gGolpe = ev.target.checked; pintaGanchos(); cambia({ sinMinis: true }); if (p.gGolpe) veCoro(); };
  $('g-repite').onchange = ev => { p.gRepite = ev.target.checked; pintaGanchos(); cambia({ sinMinis: true }); resumen(); if (p.gRepite) { const f = hastaDonde(); if (f > p.inicio + 5) ensayaDesde(f - 1.6, 1.58); } };
  /* Mueve el comienzo para que el coro llegue pronto. Al tocarlo otra vez prueba con el siguiente. */
  let cualCoro = -1;
  $('g-coro').onclick = $('idea-coro').onclick = () => {
    const total = totalCancion(), l = preparado(0), n = l.hallados.length, picos = musica && musica.ritmo && musica.ritmo.picos;
    if (!n || !total) return;
    // primero el que suena más fuerte
    const fuerza = x => { if (!picos) return 0; const a = Math.floor(x.t0 / total * picos.length), b = Math.max(a + 1, Math.floor(x.t1 / total * picos.length)); let s = 0; for (let k = a; k < b && k < picos.length; k++) s += picos[k]; return s / (b - a); };
    if (cualCoro < 0) cualCoro = l.hallados.reduce((m, x, k) => (fuerza(x) > fuerza(l.hallados[m]) * 1.12 ? k : m), 0); else cualCoro = (cualCoro + 1) % n;
    const x = l.hallados[cualCoro % n], r = ritmo(); let paso = r ? 60 / r.bpm : 0.75; while (paso < 0.46) paso *= 2;
    // que alcancen la frase de entrada y el 3, 2, 1
    const antes = Math.max(3.4, 3 * paso + 0.4 + (p.gEntrada.trim() ? p.gTiempo : 0.4)), linea = l.lineas.filter(q => !q.intro && q.t <= x.t0 - antes + 0.12 && q.t > x.t0 - antes - 5).pop(), t = Math.max(0, linea ? linea.t - 0.12 : x.t0 - antes);
    if (p.dura && t + p.dura < Math.min(total, x.t1 + 0.6)) p.dura = Math.min(60, Math.ceil(Math.min(total, x.t1 + 1) - t));
    ponInicio(t);
    pintaGanchos();
    aviso(`Empieza en ${escribeMinuto(p.inicio)}, y el coro llega en ${LT.reloj(x.t0)}.` + (n > 1 ? ' Toca otra vez para probar con otro.' : ''), 6000);
  };

  /* ---------- Las tarjetas, con la mano ---------- */
  let pausaPedida = 0;       // YouTube tarda un momento en parar
  const listaDisenos = $('tarjeta-estilo');
  for (const [grupo, ids] of LT.gruposEstilo) { const g = document.createElement('optgroup'); g.label = grupo; ids.forEach(id => g.append(new Option(LT.estilos[id].nombre, id))); listaDisenos.append(g); }
  const manos = new LT.Manos({
    lienzo, escena: $('escena'), marco: $('agarre'), guias: [$('guia-v'), $('guia-h')],
    puede: () => !grabando && !cuenta && !marcando && !!(LT.enPantalla && LT.enPantalla.length),
    vista: () => vista,
    lineas: () => preparado(musica.tiempo >= p.inicio - 0.03 ? p.inicio : 0).lineas,
    sonando: () => musica.sonando && performance.now() - pausaPedida > 1500,
    pausa: () => { pausaPedida = performance.now(); musica.pausar(); botonPlay(); sucio = true; },
    toca: () => { if (!grabando) tocar(); },
    libre: () => p.lugar !== 'centro' && p.lugar !== 'abajo',
    suelta: () => { p.lugar = 'libre'; version++; preparados = {}; pinta(musica.tiempo); pintaEstilos(); aviso('Pasé la letra a «En cualquier lugar» para que la puedas mover.', 5000); },
    listo: () => { cambia({ sinMinis: true }); pintaTarjeta(); },
    dibuja: () => { sucio = true; },
    edita: () => editaTarjeta(),
    // tocar la frase del comienzo o la del final lleva a cambiarla
    frase: q => { const f = LT.fraseEn; return !grabando && !cuenta && f && Math.abs(q.x - f.x) < f.w / 2 + 2 * U && Math.abs(q.y - f.y) < f.h / 2 + 2 * U ? f.cual : null; },
    cambiaFrase: cual => { if (musica.sonando) { pausaPedida = performance.now(); musica.pausar(); botonPlay(); } manos.elige(null); enGrande(false); irA('ganchos'); const i = $('g-' + cual); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); },
    elegida: v => { document.body.classList.toggle('con-tarjeta', !!v); $('tarjeta').hidden = !v; sucio = true; if (v) { listaDisenos.value = v.id; pintaTarjeta(); } }
  });
  const pintaTarjeta = () => { $('tarjeta').querySelector('[data-t=auto]').hidden = !manos.tieneMano(); };
  const cambiaDiseno = id => {
    const de = manos.sel && manos.sel.de;
    if (!de) return;
    de.estilo = id;
    listaDisenos.value = id;
    cambia({ sinMinis: true });
    const li = $('lineas').querySelector(`li[data-k="${p.lineas.indexOf(de)}"]`);
    if (li) { li.querySelector('select').value = id; muestraElige(li.querySelector('.elige'), de); }
  };
  listaDisenos.onchange = () => cambiaDiseno(listaDisenos.value);
  const editaTarjeta = () => {
    const k = manos.sel ? p.lineas.indexOf(manos.sel.de) : -1, li = k >= 0 && $('lineas').querySelector(`li[data-k="${k}"]`);
    if (!li) return;
    enGrande(false);
    irA('letra');
    elige(k);
    li.scrollIntoView({ block: 'center' });
    li.querySelector('input').focus({ preventScroll: true });
  };
  $('tarjeta').onclick = ev => {
    const v = ev.target.dataset.t, l = LT.ordenEstilos;
    if (v === 'antes' || v === 'despues') cambiaDiseno(l[(l.indexOf(listaDisenos.value) + (v === 'antes' ? -1 : 1) + l.length) % l.length]);
    else if (v === 'menos' || v === 'mas') manos.escala(v === 'mas' ? 1.12 : 1 / 1.12);
    else if (v === 'editar') editaTarjeta();
    else if (v === 'auto') manos.olvida();
  };

  /* ---------- Grabar ---------- */
  /* Cuadro por cuadro si se puede: con un video detrás no, porque ese hay que verlo correr. */
  const medidaVideo = () => { const f = LT.formatos[p.formato]; return [Math.round(f.W * p.calidad / 1080), Math.round(f.H * p.calidad / 1080)]; };
  const sirvePelicula = async () => {
    if (peliculaFalla || (musica instanceof LT.Archivo && (!musica.archivo || musica.total > (conDedo ? 330 : 660)))) return false;
    // los videos que van detrás tienen que poderse leer cuadro por cuadro
    if (p.fondo === 'foto' && !(suyas().length ? await LT.album.sirveCinta(p) : !videoActual() || (musica.archivo && await LT.leeCinta(musica.archivo)))) return false;
    return LT.puedePelicula(...medidaVideo(), musica instanceof LT.Archivo);
  };
  const notaSonido = async () => {
    notaVieja();
    const m = musica;
    if (!m || !(m instanceof LT.Archivo) || !await sirvePelicula() || musica !== m) return;
    $('nota-audio').textContent = 'El video se arma cuadro por cuadro, con el sonido de tu archivo: sale sin tirones y puedes seguir en otra pestaña mientras tanto.';
  };
  const notaVieja = () => { $('nota-audio').textContent = !LT.puedeGrabar() ? 'Este navegador no puede grabar video. Abre la página en Chrome, Edge o Safari.' : musica instanceof LT.Archivo ? 'Se graba solo el cuadro de la letra, con el sonido de tu archivo. No cambies de pestaña mientras graba.' : fuente === 'archivo' ? 'El video saldrá sin sonido, porque falta elegir el archivo de tu canción.' : 'El video sale sin sonido, porque la canción no se puede grabar desde ' + (fuente === 'youtube' ? 'YouTube' : 'Spotify') + '. Agrégasela después en TikTok, Instagram o tu editor, desde el minuto que elegiste.'; };
  /* Hasta dónde llega el pedazo. Si se va a repetir y se sabe el ritmo, termina en compases enteros para que el golpe siga parejo. */
  const hastaDonde = () => {
    const total = totalCancion(), fin = p.dura ? Math.min(total || 1e9, p.inicio + p.dura) : total, r = p.gRepite && p.dura && fin < total - 0.05 ? ritmo() : null;
    if (!r || r.golpes.length < 9) return fin;
    const g = r.golpes, k = g.findIndex(x => x >= p.inicio - 0.06), per = 60 / r.bpm, n = Math.max(1, Math.round((fin - p.inicio) / per / 4)) * 4;
    if (k < 0) return fin;
    for (const m of [n, n - 4]) { const t = p.inicio + (k + m < g.length ? g[k + m] - g[k] : m * per); if (m > 0 && t <= total + 0.01) return t; }
    return fin;
  };
  const resumen = () => {
    pulsa($('formato'), p.formato);
    $('zona-red').hidden = p.formato !== '9:16';
    $('red').checked = !!p.red;
    // un diseño que llena la pantalla trae su propio acomodo
    $('nota-red').textContent = 'Deja libre lo que tapan sus botones: a la derecha, abajo y arriba.' + (p.red && !LT.esMezcla(p, imagenDe()) ? ' Con este diseño, que llena toda la pantalla, solo se corren las frases.' : '');
    pulsa($('dura'), p.dura);
    pulsa($('calidad'), p.calidad);
    const largo = Math.round(hastaDonde() - p.inicio);
    $('resumen').textContent = `${largo < 100 ? largo + ' segundos' : LT.reloj(largo) + ' minutos'}, del ${escribeMinuto(p.inicio)} al ${LT.reloj(Math.round(hastaDonde()))}. Arrastra las dos pestañas de la línea de tiempo para cambiarlo.`;
    marcas();
  };
  $('formato').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; p.formato = b.dataset.v; resumen(); cambia({ sinMinis: true }); ajustar(); };
  $('dura').onclick = ev => { if (ev.target.dataset.v == null) return; p.dura = +ev.target.dataset.v; resumen(); guarda(); };
  $('red').onchange = ev => { p.red = ev.target.checked; resumen(); cambia({ sinMinis: true }); ajustar(); };
  $('calidad').onclick = ev => { if (!ev.target.dataset.v) return; p.calidad = +ev.target.dataset.v; resumen(); guarda(); };
  /* Antes de entregarlo se abre: si este navegador no lo puede leer, se graba de la otra forma. */
  const seAbre = (blob, dura) => new Promise(listo => {
    const v = document.createElement('video'), url = URL.createObjectURL(blob), fin = r => { clearTimeout(reloj); v.removeAttribute('src'); URL.revokeObjectURL(url); listo(r); }, reloj = setTimeout(() => fin(true), 5000);
    v.muted = v.playsInline = true;
    v.preload = 'metadata';
    v.onloadedmetadata = () => fin(v.videoWidth > 0 && Math.abs(v.duration - dura) < 0.6);
    v.onerror = () => fin(false);
    v.src = url;
    v.load();
  });
  let peliculaFalla = false;
  /* Devuelve si se encargó del video (lo terminó o lo pararon). Si algo no se puede, sigue la grabación de siempre. */
  const porCuadros = async (desde, hasta) => {
    $('grabar').disabled = true;
    let sonido = null;
    try {
      if (!await sirvePelicula()) return false;
      if (musica instanceof LT.Archivo) { aviso('Preparando el sonido…', 20000); sonido = await LT.abreSonido(musica.archivo, 48000); $('aviso').hidden = true; }
    } catch { return false; } finally { $('grabar').disabled = false; }
    const oido = sonido && new LT.Oido(sonido), mide = { tiempo: desde, sonando: true, nivel: () => (oido ? LT.nivelDe(oido.buf, mide) : 0), espectro: () => (oido ? LT.espectroDe(oido.buf) : null), pausar() {}, cerrar() {} }, dice = v => { $('grabando-t').textContent = `Armando el video: ${Math.floor(v * 100)} %`; };
    manos.elige(null);
    const yo = grabando = { m: mide, desde, hasta, conSonido: false, pelicula: true };
    $('resultado').hidden = true;
    $('grabando').hidden = false;
    $('grabar').disabled = true;
    dice(0);
    ajustar();
    despierta(true);
    musica.pausar();
    try {
      // lo que va detrás: las fotos se esperan en grande y los videos se leen cuadro por cuadro
      const q = p.fondo === 'foto' && suyas().length ? planFotos() : null;
      if (q && q.tomas.some(x => x.m.tipo === 'video')) yo.cintas = new LT.album.Cintas();
      if (p.fondo === 'foto' && !q && videoActual()) yo.cinta = new LT.Cinta(musica.archivo, await LT.leeCinta(musica.archivo));
      const uno = async t => {
        if (oido) oido.mide(t);
        if (yo.cintas) await yo.cintas.pon(q, t);
        if (yo.cinta) await yo.cinta.cuadro(t);
        LT.album.faltan.clear();
        pinta(t);
        for (let k = 0; k < 3 && LT.album.faltan.size; k++) { await LT.album.espera(); LT.cuadroNuevo(); pinta(t); }
      };
      if (oido) for (let k = 8; k > 0; k--) { oido.mide(desde - k / 30); mide.nivel(); }
      const r = await LT.hazPelicula({ lienzo, desde, hasta, fps: 30, sonido, seguido: p.gRepite, avance: dice, sigue: () => grabando === yo && !yo.alto, pinta: uno });
      if (r && !await seAbre(r.video, hasta - desde)) throw new Error('no se abre');
      if (r) muestraVideo(r); else { cierraGrabacion(); aviso('Paré el video.'); }
      return true;
    } catch (e) { LT.fallaPelicula = String(e && e.message || e); peliculaFalla = true; cierraGrabacion(); return false; } finally { if (yo.cintas) yo.cintas.cierra(); if (yo.cinta) yo.cinta.cierra(); }
  };
  const grabar = async () => {
    if (grabando) return;
    const desde = p.inicio, hasta = hastaDonde();
    if (hasta - desde < 1) return aviso('El video quedaría vacío. Elige un minuto de inicio antes del final.');
    if (cuenta) paraCuenta();
    musica.pausar();
    if (await LT.pideFuentes(LT.fuentesDe(p))) llegoFuente();
    if (await porCuadros(desde, hasta)) return;
    if (!LT.puedeGrabar()) return aviso('Este navegador no puede grabar video. Ábrelo en Chrome, Edge o Safari.', 7000);
    const conSonido = musica instanceof LT.Archivo, m = conSonido ? musica : new LT.Reloj(hasta + 1);
    if (conSonido) m.conecta();
    m.ir(desde);
    grabando = { m, desde, hasta, conSonido };
    $('resultado').hidden = true;
    $('grabando').hidden = false;
    $('grabar').disabled = true;
    ajustar();
    pinta(desde);
    despierta(true);
    try {
      const g = grabando.g = new LT.Grabadora(lienzo, conSonido ? m.pistas() : []);
      g.empezar();
      await m.reproducir();
      const r = await g.fin;
      muestraVideo(r);
    } catch (e) {
      cierraGrabacion();
      aviso('No se pudo grabar: ' + (e && e.message ? e.message : 'el navegador lo impidió') + '. Prueba con 720p.', 8000);
    }
  };
  const cierraGrabacion = () => {
    if (!grabando) return;
    grabando.m.pausar();
    if (!grabando.conSonido) grabando.m.cerrar();
    grabando = null;
    LT.olvidaPrimero();
    LT.album.cierraGrandes();
    $('grabando').hidden = true;
    $('grabar').disabled = false;
    ajustar();
    botonPlay();
  };
  const paraGrabacion = () => { if (grabando && grabando.pelicula) { grabando.alto = true; return; } if (!grabando || !grabando.g || grabando.fin) return; grabando.fin = true; grabando.m.pausar(); grabando.g.parar(); };
  const muestraVideo = r => {
    cierraGrabacion();
    musica.ir(p.inicio);
    if (videoListo) URL.revokeObjectURL(videoListo.url);
    videoListo = { ...r, url: URL.createObjectURL(r.video) };
    $('video').src = videoListo.url;
    // en el celular, la hoja de compartir lo manda a Fotos, TikTok, Instagram o WhatsApp
    const f = new File([r.video], `${nombreArchivo()}.${r.ext}`, { type: r.video.type });
    const puede = !enClaude && navigator.canShare && matchMedia('(pointer:coarse)').matches && navigator.canShare({ files: [f] });
    $('compartir').hidden = !puede;
    $('guardar').classList.toggle('fuerte', !puede);
    $('compartir').onclick = async () => { try { await navigator.share({ files: [f] }); } catch (e) { if (e && e.name !== 'AbortError') aviso('No se pudo compartir. Usa «Guardar video».'); } };
    $('resultado').hidden = false;
    irA('grabar');
    $('resultado').scrollIntoView({ block: 'nearest' });
    aviso('Video listo. Míralo y guárdalo.');
  };
  /* La portada: lo que se ve ahora, en grande. */
  $('portada').onclick = async () => {
    if (grabando || cuenta) return;
    const f = LT.formatos[p.formato], cv = LT.lienzo(1080 * f.W / Math.min(f.W, f.H), 1080 * f.H / Math.min(f.W, f.H)), g = cv.getContext('2d');
    const dibuja = () => LT.cuadro(g, cv, { ...LT.ultimoCuadro, ...f, S: cv.width / f.W, hueco: null, junta: false, video: conYt() ? null : videoActual(), rastro: false, quieta: null, guardaPrimero: false, fina: true });
    LT.album.faltan.clear();
    dibuja();
    if (await LT.album.espera()) dibuja();
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.93));
    cv.width = cv.height = 1;
    if (!b) return aviso('Este navegador no pudo hacer la imagen.');
    const n = nombreArchivo() + '-portada.jpg', x = new File([b], n, { type: 'image/jpeg' });
    if (!enClaude && conDedo && navigator.canShare && navigator.canShare({ files: [x] })) try { return await navigator.share({ files: [x] }); } catch (e) { if (e && e.name === 'AbortError') return; }
    guardaArchivo(n, b);
  };
  $('grabar').onclick = grabar;
  $('parar').onclick = paraGrabacion;
  $('guardar').onclick = () => videoListo && guardaArchivo(`${nombreArchivo()}.${videoListo.ext}`, videoListo.video);
  $('ir-grabar').onclick = () => { enGrande(false); irA('grabar'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && grabando && !grabando.pelicula) { paraGrabacion(); aviso('La grabación paró porque la página dejó de verse.', 7000); } });

  /* ---------- Seguir en otro equipo ---------- */
  /* Todo lo hecho viaja dentro del link, después del #: no pasa por ningún servidor. */
  const PAGINA = 'https://ssamuelvvargas-ctrl.github.io/letrero/';
  const enLink = b => btoa(b.reduce((s, x) => s + String.fromCharCode(x), '')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), deLink = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
  const pasa = async (b, flujo) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(flujo)).arrayBuffer());
  const armaLink = async () => {
    const lineas = p.lineas.map(l => { const r = { t: l.t, texto: l.texto }; for (const k of ['estilo', 'dib', 'mano']) if (l[k]) r[k] = l[k]; if (l.fija) r.fija = 1; return r; }), n = LT.proyectoNuevo(), suyo = { lineas };
    for (const k in n) if (k !== 'lineas' && JSON.stringify(p[k]) !== JSON.stringify(n[k])) suyo[k] = p[k];
    suyo.letras = p.letras.filter(id => !/^mia/.test(id));       // las fuentes propias están solo en este navegador
    if (suyo.fondo === 'foto') delete suyo.fondo;
    delete suyo.fotos;                                          // las fotos están solo en este navegador
    const d = new TextEncoder().encode(JSON.stringify({ v: 4, p: suyo, fuente, yt: $('yt-link').value, sp: $('sp-link').value, spDura: $('sp-dura').value, total: Math.round(totalCancion() * 10) / 10, nombreAudio, muestra: esMuestra ? 1 : 0 }));
    return PAGINA + (typeof CompressionStream !== 'undefined' ? '#d=' + enLink(await pasa(d, new CompressionStream('deflate-raw'))) : '#j=' + enLink(d));
  };
  /* Lo que llega en un link se revisa campo por campo: solo entra lo que la página conoce. */
  const abreLink = async h => {
    const m = String(h || '').match(/^#([dj])=([\w-]{8,60000})$/);
    if (!m) return null;
    let b = deLink(m[2]);
    if (m[1] === 'd') b = await pasa(b, new DecompressionStream('deflate-raw'));
    const e = JSON.parse(new TextDecoder().decode(b)), n = LT.proyectoNuevo(), q = e.p || {}, r = {}, num = (x, a, z) => (typeof x === 'number' && isFinite(x) ? lim(x, a, z) : undefined), texto = (x, l) => (typeof x === 'string' ? x.slice(0, l) : '');
    for (const k in n) if (k in q && k !== 'lineas' && typeof q[k] === typeof n[k] && Array.isArray(q[k]) === Array.isArray(n[k])) r[k] = typeof q[k] === 'string' ? q[k].slice(0, 200) : typeof q[k] === 'number' ? num(q[k], 0, 1e5) || 0 : Array.isArray(q[k]) ? q[k].filter(x => typeof x === 'string').slice(0, 120) : k === 'pal' ? Object.fromEntries(Object.entries(q.pal).filter(([id, x]) => LT.estilos[id] && Number.isInteger(x) && x >= 0 && x < 9)) : q[k];
    if (typeof q.desfase === 'number') r.desfase = num(q.desfase, -600, 600) || 0;
    r.pulso = q.pulso && num(q.pulso.bpm, 30, 300) && num(q.pulso.t0, -5, 1e4) != null ? { bpm: q.pulso.bpm, t0: q.pulso.t0 } : null;
    r.lineas = (Array.isArray(q.lineas) ? q.lineas : []).slice(0, 900).map(l => {
      const x = { t: num(l.t, 0, 36000) ?? null, texto: texto(l.texto, 400) };
      if (LT.estilos[l.estilo]) x.estilo = l.estilo;
      if (l.dib) x.dib = texto(l.dib, 40);
      if (l.fija) x.fija = true;
      if (Array.isArray(l.mano)) x.mano = l.mano.slice(0, 6).map(v => (v ? Object.fromEntries([['x', 0, 1], ['y', 0, 1], ['z', 0.3, 4], ['g', -4, 4]].map(([k, a, z]) => [k, num(v[k], a, z)]).filter(y => y[1] !== undefined)) : null));
      return x;
    });
    r.fotos = [];
    r.gConteo = [3, 5, 10].includes(q.gConteo) ? q.gConteo : 0;
    r.gConteoEn = num(q.gConteoEn, -1, 36000) ?? -1;
    r.verTitulo = r.verTitulo !== false;
    if (!LT.formasGancho[r.gForma]) delete r.gForma;
    if (!['', 'linea', 'partes', 'borde'].includes(r.gBarra)) delete r.gBarra;
    for (const k of ['gEntrada', 'gCierre', 'gConteoFin']) if (k in r) r[k] = r[k].slice(0, 60);
    for (const [k, a, z] of [['tamano', 0.7, 1.3], ['fuerza', 0.4, 1.6], ['cada', 1, 8], ['baila', 0, 2], ['color', 0, LT.colores.length - 1], ['borroso', 0, 1], ['oscuro', 0, 1], ['gTiempo', 2, 4]]) if (k in r) r[k] = Number.isInteger(n[k]) && k !== 'tamano' && k !== 'fuerza' && k !== 'borroso' && k !== 'oscuro' ? Math.round(lim(r[k], a, z)) : lim(r[k], a, z);
    if (r.calidad !== 1080) r.calidad = 720;
    return { v: 4, p: r, fuente: ['archivo', 'youtube', 'spotify'].includes(e.fuente) ? e.fuente : 'archivo', yt: texto(e.yt, 200), sp: texto(e.sp, 300), spDura: texto(e.spDura, 8), total: num(e.total, 1, 36000) || 210, nombreAudio: texto(e.nombreAudio, 160), esMuestra: !!e.muestra };
  };
  const conDedo = matchMedia('(pointer:coarse)').matches, comparte = !enClaude && conDedo && !!navigator.share;
  $('llevar').textContent = comparte ? 'Enviar link' : 'Copiar link';
  const pintaLlevar = () => {
    $('nota-llevar').textContent = 'El link lleva tu letra, tus estilos y tus cambios' + (fuente === 'archivo' ? '. La canción y la imagen de fondo las eliges allá.' : ', y también tu canción.');
    $('link-llevar').hidden = true;
    if (enClaude) armaLink().catch(() => PAGINA).then(x => document.querySelectorAll('[data-pagina]').forEach(a => { a.href = x; }));
  };
  $('llevar').onclick = async () => {
    let x;
    try { x = await armaLink(); } catch { return aviso('No pude armar el link en este navegador.'); }
    if (comparte) try { return await navigator.share({ title: 'Letrero: ' + (p.titulo || 'mi canción'), url: x }); } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(x); aviso('Link copiado. Ábrelo en tu otro equipo.', 6000); } catch {
      const i = $('link-llevar');
      i.hidden = false;
      i.value = x;
      i.focus();
      i.select();
      let ya = false;
      try { ya = document.execCommand('copy'); } catch { /* se copia a mano */ }
      aviso(ya ? 'Link copiado. Ábrelo en tu otro equipo.' : 'Copia el link de abajo y ábrelo en tu otro equipo.', 6000);
    }
  };

  /* ---------- Secciones ---------- */
  const tiras = [...document.querySelectorAll('[role=tab]')];
  const irA = v => {
    if (listo && panel !== v && $('aviso').textContent.startsWith('Nuevo:')) $('aviso').hidden = true;
    panel = v;
    pintaRed();
    if (v === 'fondo') pintaFondo();
    tiras.forEach(b => { const s = b.id === 't-' + v; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; $('p-' + b.id.slice(2)).hidden = !s; });
    if (v === 'estilos') { minisPendientes = true; ponColores(); revisaIdeas(); }
    if (tira.baja) ponAlto(null, true);
    if (v === 'fondo') pintaCoro();
    if (v === 'cancion' || v === 'letra') pintaLlevar();
    if (v === 'efectos') pintaRitmo();
    if (BUSCA[v]) filtra(v);
    if (v === 'ganchos') pintaGanchos();
    guarda();
  };
  /* ---------- Buscar y ver solo lo elegido ---------- */
  const puesto = b => b.getAttribute('aria-pressed') === 'true', otros = LT.otrosNombres, texto4 = (...x) => ' ' + LT.simple(x.filter(Boolean).join(' ')).replace(/[^a-z0-9ñ]+/g, ' ');
  const BUSCA = {
    estilos: () => [...LT.gruposEstilo.flatMap(([g, ids]) => ids.map(id => [minis[id].b, texto4(LT.estilos[id].nombre, g, otros.estilos[id])])), ...combosTodos().map(x => [minisCo[x.id].b, texto4(x.nombre, 'combinacion lista'), true])],
    efectos: () => [...LT.gruposEfecto.flatMap(([g, ids]) => ids.map(id => [minisEf[id].b, texto4(LT.efectos[id].nombre, g, otros.efectos[id])])), ...ANIMA.flatMap(([campo, tabla]) => Object.keys(minisAn[campo]).map(id => [minisAn[campo][id].b, texto4(tabla[id] ? tabla[id].nombre : '', { entran: 'entrada transicion', salen: 'salida transicion', mueven: 'movimiento' }[campo]), !id]))],
    fuentes: () => LT.letras.filter(x => chips[x.id]).map(x => [chips[x.id].b, texto4(x.nombre, (LT.gruposLetra.find(g => g[0] === x.grupo) || [])[1], otros.letras[x.id])])
  };
  const cuantos = v => { const solo = $('p-' + v).querySelector('.saltos .solo'), n = BUSCA[v]().filter(([b, , aparte]) => !aparte && puesto(b)).length; solo.textContent = `Elegidos ${n}`; solo.hidden = !n && !puesto(solo); };
  const filtra = v => {
    const hoja = $('p-' + v), caja = hoja.querySelector('.saltos'), campo = caja.querySelector('input'), solo = caja.querySelector('.solo'), q = campo.value.trim(), s = puesto(solo), activo = !!q || s, todos = BUSCA[v]();
    cuantos(v);
    hoja.classList.toggle('filtrando', activo);
    let hay = 0;
    for (const [b, t, aparte] of todos) { const si = !activo || ((!s || (puesto(b) && !aparte)) && (!q || LT.casa(t, q))), d = b.closest('.mia,.propia') || b; d.classList.toggle('fuera', !si); if (activo && si) hay++; }
    // lo que no es un resultado se aparta mientras se busca: los títulos de grupos vacíos y los demás controles
    hoja.querySelectorAll('.sin-nada').forEach(x => x.classList.remove('sin-nada'));
    if (activo) {
      for (const x of hoja.children) if (x !== caja && !x.classList.contains('sin-hallar') && !todos.some(([b]) => x.contains(b) && !(b.closest('.mia,.propia') || b).classList.contains('fuera'))) x.classList.add('sin-nada');
      hoja.querySelectorAll('.suma-mia,.suma,.zona-colores').forEach(x => x.classList.add('sin-nada'));
      for (const h of hoja.querySelectorAll('.titulillo')) { let x = h.nextElementSibling, ve = false; while (x && !x.classList.contains('titulillo')) { if (x.matches('.tira,.rejilla') ? x.querySelector('.mini:not(.fuera)') && ![...x.querySelectorAll('.mini')].every(m => (m.closest('.mia') || m).classList.contains('fuera')) : !x.classList.contains('fuera') && !x.classList.contains('sin-nada')) ve = true; x = x.nextElementSibling; } if (!ve) h.classList.add('sin-nada'); }
    }
    let nada = hoja.querySelector('.sin-hallar');
    if (!nada) { nada = document.createElement('p'); nada.className = 'sin-hallar'; nada.setAttribute('role', 'status'); caja.after(nada); }
    nada.hidden = !activo || hay > 0;
    nada.textContent = !activo || hay ? '' : q ? `No encontré «${q}». Prueba con otra palabra, como ${{ estilos: 'papel, celular o neón', efectos: 'lluvia, luces o cine', fuentes: 'cursiva, gruesa o retro' }[v]}.` : 'Todavía no has elegido ninguno.';
  };
  for (const v in BUSCA) {
    const hoja = $('p-' + v), campo = hoja.querySelector('.saltos input'), solo = hoja.querySelector('.saltos .solo'), ve = () => { filtra(v); hoja.scrollTop = 0; };
    campo.oninput = ve;
    campo.onkeydown = ev => { if (ev.key === 'Enter') campo.blur(); if (ev.key === 'Escape') { campo.value = ''; ve(); } };
    solo.onclick = () => { solo.setAttribute('aria-pressed', !puesto(solo)); ve(); };
  }

  /* Botones para saltar de grupo en grupo dentro de una sección larga. */
  document.querySelectorAll('.saltos').forEach(caja => {
    const hoja = caja.closest('[role=tabpanel]'), donde = h => h.getBoundingClientRect().top - hoja.getBoundingClientRect().top - caja.offsetHeight;
    const lista = [...hoja.querySelectorAll('.titulillo')].map(h => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = h.dataset.corto || h.textContent;
      if (h.closest('#zona-entrada')) b.dataset.ir = 'anima';
      b.onclick = () => hoja.scrollTo({ top: hoja.scrollTop + donde(h) - 4, behavior: quieto.matches ? 'auto' : 'smooth' });
      caja.append(b);
      return [h, b];
    });
    // con el mouse, la rueda corre la fila de lado
    caja.addEventListener('wheel', ev => { const d = ev.deltaY, max = caja.scrollWidth - caja.clientWidth; if (Math.abs(d) <= Math.abs(ev.deltaX) || max < 2 || (d > 0 ? caja.scrollLeft >= max - 1 : caja.scrollLeft <= 0)) return; caja.scrollLeft += d; ev.preventDefault(); }, { passive: false });
    let actual = null;
    const cual = () => {
      const alto = hoja.scrollTop + hoja.clientHeight >= hoja.scrollHeight - 2;
      let k = null;
      for (const x of lista) if (x[0].offsetParent && (donde(x[0]) < 24 || (alto && x === lista[lista.length - 1]))) k = x[1];
      if (k === actual) return;
      if (actual) actual.removeAttribute('aria-current');
      actual = k;
      if (!k) return;
      k.setAttribute('aria-current', 'true');
      const d = k.offsetLeft - caja.offsetLeft;
      if (d < caja.scrollLeft + 10 || d + k.offsetWidth > caja.scrollLeft + caja.clientWidth - 10) caja.scrollTo({ left: d - 40, behavior: 'smooth' });
    };
    hoja.addEventListener('scroll', cual, { passive: true });
  });
  tiras.forEach((b, k) => {
    b.onclick = () => irA(b.id.slice(2));
    b.onkeydown = ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0; if (d) { const o = tiras[(k + d + tiras.length) % tiras.length]; o.click(); o.focus(); } };
  });

  /* ---------- Ciclo ---------- */
  let ultimoEf = 0, ultimaLinea = -2;
  const ciclo = ya => {
    requestAnimationFrame(ciclo);
    if (!musica || (grabando && grabando.pelicula)) return;
    LT.cuadroNuevo();
    const m = grabando ? grabando.m : musica, t = m.tiempo;
    LT.album.faltan.clear();
    LT.album.descansa();
    if (grabando) {
      pinta(Math.min(t, grabando.hasta));
      const txt = `${LT.reloj(t - grabando.desde)} de ${LT.reloj(grabando.hasta - grabando.desde)}`;
      if ($('grabando-t').textContent !== txt) $('grabando-t').textContent = txt;
      if (t >= grabando.hasta - 0.02 || (grabando.conSonido && m.a.ended)) paraGrabacion();
      return;
    }
    const ens = ensayo ? (ya - ensayo) / 1000 : 9;
    if (ens < ensayoDura && !m.sonando) { ensayoDe == null ? pinta(t, Math.max(0, ens)) : pinta(ensayoDe + Math.max(0, ens), null, true); sucio = true; } else if (m.sonando || sucio) {
      sucio = false;
      ensayo = 0;
      // para ver cómo queda la vuelta, el pedazo se repite mientras se está en Ganchos o en Grabar
      if (m.sonando && p.gRepite && (panel === 'ganchos' || panel === 'grabar') && musica instanceof LT.Archivo && t >= hastaDonde() && t < hastaDonde() + 0.4) { musica.ir(p.inicio); return; }
      pinta(t);
      pintaTiempo(t);
      if (panel === 'letra' && m.sonando && !marcando) {
        let k = -1;
        p.lineas.forEach((l, j) => { if (l.texto && l.t != null && l.t + p.desfase <= t + 0.02) k = j; });
        if (k !== ultimaLinea) { ultimaLinea = k; if (!document.activeElement || document.activeElement.type !== 'text') marca(k); }
      }
    }
    if (panel === 'estilos') { avanzaMinis(); animaIdeas(ya); }
    if (panel === 'efectos' && ya - ultimoEf > 62 && (!quieto.matches || !ultimoEf)) { ultimoEf = ya; animaEfectos(ya / 1000); }
  };

  /* ---------- Arranque ---------- */
  const ponMuestra = async conLetra => {
    const m = new LT.Archivo(await rutaMuestra());
    m.deMuestra = true;
    esMuestra = true;
    nombreAudio = '';
    if (conLetra) {
      const l = LT.leerLetra(LT.demo.letra);
      Object.assign(p, { titulo: LT.demo.titulo, artista: LT.demo.artista, lineas: l.lineas, desfase: 0, inicio: 0, nombreMismo: '', ytMismo: '' });
      $('titulo').value = p.titulo;
      $('artista').value = p.artista;
      pintaLetra();
    }
    $('nombre-audio').textContent = 'Suena una canción de muestra, hecha para probar.';
    ponFuente('archivo');
    try { await ponMusica(m, conLetra ? 21.7 : 0); if (sonidoDemo) analiza(m, sonidoDemo); } catch { ponMusica(new LT.Reloj(LT.demo.dura), 21.7); }
  };
  let rutaDemo, sonidoDemo = null;
  const rutaMuestra = async () => {
    if (rutaDemo) return rutaDemo;
    if (location.protocol !== 'file:') try { const r = await fetch(LT.demo.audio); if (r.ok) { const b = sonidoDemo = await r.blob(); return URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); } } catch { /* se usa la ruta directa */ }
    return (rutaDemo = LT.demo.audio);
  };
  const arranca = async d => {
    if (enClaude) {
      $('fuente').querySelector('[data-v=youtube]').remove();
      $('nota-youtube').hidden = false;
      $('form-letra').hidden = true;
      $('nota-buscar').hidden = false;
      $('buscar-caratula').hidden = true;
    }
    try { for (const f of await Promise.race([baul(o => o.getAll()), new Promise((si, no) => setTimeout(no, 1500))])) ponChip(await LT.agregaLetra(f)); } catch { /* sin fuentes propias */ }
    let e = d && d.p ? d : null, deAntes = null, llego = false, roto = false;
    if (!e) try { e = JSON.parse(localStorage.getItem('letrero:1')); } catch { e = null; }
    // viene de otro equipo: se abre lo del link, y lo que había aquí se puede recuperar con «Deshacer»
    try {
      const x = await abreLink(location.hash);
      if (x) { deAntes = e && e.p && !e.esMuestra && e.p.lineas.length ? { ...LT.proyectoNuevo(), ...e.p } : null; e = x; llego = true; history.replaceState(null, '', location.pathname + location.search); }
    } catch { roto = true; setTimeout(() => aviso('Ese link llegó incompleto. Vuelve a copiarlo en el otro equipo.', 8000), 900); }
    if (e && e.p) {
      p = { ...LT.proyectoNuevo(), ...e.p };
      // lo guardado antes de que existiera la mezcla pasa a la pantalla nueva
      if ((e.v || 1) < 2) {
        const n = LT.proyectoNuevo();
        Object.assign(p, { juntos: true, unico: false, efectos: [...new Set([...n.efectos, ...p.efectos.filter(x => x !== 'confeti')])] });
        if (p.estilos.length < 2) p.estilos = n.estilos;
      }
      if ((e.v || 1) < 3) {
        // antes había un solo tipo de letra a la vez, y la mezcla del comienzo no traía los estilos nuevos
        if (p.letra) p.letras = [p.letra];
        if (p.estilos.join() === 'marco,clasica,brillo,ventana,notas,karaoke,terminal,chat') p.estilos = LT.estilosMezcla.slice();
      }
      if ((e.v || 1) < 4) {
        // las letras guardadas antes traían varias frases pegadas y todo en mayúsculas
        const l = LT.arreglaLetra(p.lineas, p.artista, e.total);
        if (l.pegadas || l.mayusculas) { p.lineas = l.lineas; setTimeout(() => aviso('Arreglé tu letra para que se lea.' + arreglada(l), 9000), 1200); }
      }
      delete p.letra;
      p.letras = (p.letras || []).filter(id => LT.letras.some(x => x.id === id));
      // antes se elegía una sola entrada; ahora pueden ser varias, y también salidas y movimientos
      if (p.entrada) p.entran = p.entrada === 'varias' ? Object.keys(LT.entradas) : [p.entrada];
      delete p.entrada;
      for (const [campo, tabla] of ANIMA) p[campo] = (Array.isArray(p[campo]) ? p[campo] : []).filter(x => tabla[x]);
      p.estilos = p.estilos.filter(x => LT.estilos[x]);
      if (!p.estilos.length) p.estilos = LT.estilosMezcla.slice();
      p.efectos = p.efectos.filter(x => LT.efectos[x]);
      if (!LT.formatos[p.formato]) p.formato = '9:16';
      activo = LT.estilos[e.activo] ? e.activo : p.estilos[0];
      $('yt-link').value = e.yt || '';
      $('sp-link').value = e.sp || '';
      $('sp-link').oninput();
      $('sp-dura').value = e.spDura || '3:30';
      if (p.fondo === 'foto') try { const s = localStorage.getItem('letrero:foto'); if (s) await ponFoto(await (await fetch(s)).blob()); } catch { p.fondo = 'estilo'; }
      p.fotos = (Array.isArray(p.fotos) ? p.fotos : []).filter(x => typeof x === 'string' && /^\w+(~[01])?$/.test(x)).slice(0, LT.album.tope);
      if (p.fotos.length) LT.album.abre(p).then(() => { p.fotos = p.fotos.filter(x => LT.album.banco.has(x.split('~')[0])); }, () => { /* no se pudo leer ahora: la lista se conserva para la próxima */ }).then(() => { if (p.fondo === 'foto' && !p.fotos.length && !foto && !videoActual()) p.fondo = 'estilo'; pintaFondo(); cambia(); olvidaPasos(); });
      if (p.fondo === 'foto' && !foto && !p.fotos.length) p.fondo = 'estilo';
    }
    if (e && e.p && !e.esMuestra) {
      esMuestra = false;
      const f = enClaude && e.fuente === 'youtube' ? 'archivo' : e.fuente || 'archivo';
      nombreAudio = e.nombreAudio || '';
      $('nombre-audio').textContent = nombreAudio ? `Vuelve a elegir «${nombreAudio}» para oírla. Tu letra y tus estilos siguen aquí.` : 'Falta elegir el archivo de tu canción.';
      await ponMusica(new LT.Reloj(e.total || 210), lim(e.pos || p.inicio, 0, e.total || 210));
      ponFuente(f);
      // la canción quedó guardada en este navegador: sigue ahí, sin volver a elegirla
      if (f === 'archivo' && nombreAudio) LT.sacalo('cancion', 'actual').then(async x => {
        if (!x || x.nombre !== nombreAudio || !(musica instanceof LT.Reloj) || fuente !== 'archivo') return;
        const m = new LT.Archivo(URL.createObjectURL(x.blob), /^video\//.test(x.blob.type) || /\.(mp4|mov|m4v|webm|mkv)$/i.test(x.nombre)), pos = musica.tiempo;
        try { await m.lista; } catch { return m.cerrar(); }
        if (musica instanceof LT.Archivo || musica.sonando || !await ponMusica(m, pos)) return;
        analiza(m, x.blob);
        $('nombre-audio').textContent = x.nombre + ', ' + LT.reloj(m.total);
        if (m.video && e.p.fondo === 'foto' && !suyas().length && !p.fotos.length) { p.fondo = 'foto'; pintaFondo(); cambia(); olvidaPasos(); }
      }).catch(() => {});
    } else await ponMuestra(!e || !e.p || !p.lineas.length);
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    $('inicio').value = escribeMinuto(p.inicio);
    $('firma').value = p.firma;
    $('ver-titulo').checked = p.verTitulo;
    $('q-letra').value = esMuestra ? '' : [p.titulo, p.artista].filter(Boolean).join(' ');
    pintaEstilos();
    pintaFuentes();
    pintaEfectos();
    pintaFondo();
    pintaLetra();
    pintaSegun();
    pintaRitmo();
    pintaGanchos();
    resumen();
    notaSonido();
    irA(e && e.panel && $('p-' + e.panel) ? e.panel : 'estilos');
    ajustar();
    requestAnimationFrame(ciclo);
    listo = true;
    olvidaPasos();
    if (deAntes) { atras.push(JSON.stringify(deAntes)); pintaPasos(); }
    if (llego) { guarda(); setTimeout(() => aviso('Listo: aquí está lo que traías.' + (fuente === 'archivo' && !esMuestra ? ' Elige el archivo de tu canción en Canción.' : '') + (deAntes ? ' Con «Deshacer» vuelves a lo que tenías aquí.' : ''), 9000), 900); }
    try { if (!llego && !roto && !localStorage.getItem('letrero:mano')) { localStorage.setItem('letrero:mano', '1'); setTimeout(() => { if ($('aviso').hidden && panel === 'estilos' && LT.enPantalla && LT.enPantalla.length && !musica.sonando) aviso('Nuevo: toca una tarjeta para moverla, agrandarla o cambiarle el diseño.', 9000); }, 1600); } } catch { /* sin permiso para guardar */ }
    const ro = new ResizeObserver(() => { ajustar(); ponColores(); });
    ro.observe($('escena'));
    if (!esMuestra && fuente === 'youtube' && location.protocol !== 'file:' && LT.idYouTube($('yt-link').value)) cargaYt(e.pos || p.inicio);
    Promise.all(LT.archivosFuente.map(([w, f]) => document.fonts.load(`${w} 40px "${f}"`, 'áñA'))).catch(() => {}).then(() => { llegoFuente(); pintaLetra(); });
  };
  LT.prueba = { estado, saltar: t => saltar(t), get p() { return p; }, get musica() { return musica; }, get vista() { return vista; }, get foto() { return foto; }, get video() { return videoListo; } };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ ...estado(), foto: undefined }));
  if (hot && hot.ready) hot.ready(arranca); else arranca((hot && hot.data) || {});
})();
