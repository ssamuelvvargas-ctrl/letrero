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
  const estado = () => ({ v: 1, p, fuente, esMuestra, nombreAudio, activo, panel, yt: $('yt-link').value, sp: $('sp-link').value, spDura: $('sp-dura').value, total: totalCancion(), pos: musica ? musica.tiempo : 0 });
  let relojGuardar;
  const guarda = () => {
    clearTimeout(relojGuardar);
    relojGuardar = setTimeout(() => { try { localStorage.setItem('letrero:1', JSON.stringify(estado())); } catch { /* sin espacio o sin permiso */ } }, 400);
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
    guarda();
  };
  const preparado = desde => preparados[desde] || (preparados[desde] = LT.preparar(p, desde, totalCancion()));
  const pinta = t => {
    const f = LT.formatos[p.formato], desde = t >= p.inicio - 0.03 ? p.inicio : 0, quieta = !grabando && !(musica && musica.sonando);
    if (quieta) {
      // en pausa se muestra la línea ya completa, no a medio entrar
      const l = preparado(desde).lineas, k = Math.max(0, LT.buscar(l, Math.max(t, desde))), x = l[k];
      t = Math.max(t, x.t + Math.min(1.1, (x.fin - x.t) * 0.6));
    }
    LT.cuadro(c, lienzo, { ...f, S: lienzo.width / f.W, t: Math.max(t, desde), p, listo: preparado(desde), foto, fotoId: 'f' + fotoId, version, total: totalCancion(), nivel: grabando ? grabando.m.nivel() : musica ? musica.nivel() : 0 });
  };
  const ajustar = () => {
    const f = LT.formatos[p.formato], r = $('escena').getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return;
    const k = Math.min(r.width / f.W, r.height / f.H), dpr = Math.min(3, window.devicePixelRatio || 1);
    lienzo.style.width = Math.floor(f.W * k) + 'px';
    lienzo.style.height = Math.floor(f.H * k) + 'px';
    const S = grabando ? p.calidad / 1080 : Math.min(1, Math.ceil(k * dpr * 50) / 50);
    const w = Math.round(f.W * S), h = Math.round(f.H * S);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    document.body.classList.toggle('parado', f.H >= f.W);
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
    const g = k.getContext('2d'), total = Math.max(1, totalCancion()), x = t => 6 + (r.width - 12) * lim(t / total), tinta = getComputedStyle($('todo').querySelector('.campo')).color;
    g.scale(dpr, dpr);
    g.fillStyle = tinta;
    g.globalAlpha = 0.2;
    g.fillRect(6, 13, r.width - 12, 6);
    const fin = p.dura ? Math.min(total, p.inicio + p.dura) : total;
    g.globalAlpha = 1;
    g.fillRect(x(p.inicio), 13, Math.max(2, x(fin) - x(p.inicio)), 6);
    for (const l of p.lineas) if (l.t != null && l.texto) g.fillRect(x(l.t + p.desfase) - 0.75, 22, 1.5, 5);
    g.beginPath();
    g.moveTo(x(p.inicio) - 5, 2); g.lineTo(x(p.inicio) + 5, 2); g.lineTo(x(p.inicio), 10);
    g.fill();
  };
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
  const saltar = t => { if (cuenta) paraCuenta(); musica.ir(t); sucio = true; if (!grabando) pintaTiempo(t); };

  /* 1:05, 65 o 1:05.5 */
  const leeMinuto = s => {
    const m = String(s).trim().replace(',', '.').match(/^(?:(\d+)[:.](?=\d{2}(?:\.|$)))?(\d+(?:\.\d+)?)$/);
    return m ? (+(m[1] || 0)) * 60 + (+m[2]) : null;
  };
  const escribeMinuto = t => { const d = Math.round((t % 1) * 10) / 10; return LT.reloj(t) + (d > 0 && d < 1 ? String(d).slice(1) : ''); };
  const ponInicio = (t, mueve = true) => {
    const total = totalCancion();
    p.inicio = Math.max(0, total ? Math.min(t, Math.max(0, total - 1)) : t);
    p.inicio = Math.round(p.inicio * 10) / 10;
    $('inicio').value = escribeMinuto(p.inicio);
    if (mueve) saltar(p.inicio);
    cambia({ sinMinis: true });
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
    despierta(!!s || !!grabando);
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
    if (musica.sonando) { musica.pausar(); return botonPlay(); }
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
  lienzo.addEventListener('click', () => { if (!grabando) tocar(); });
  addEventListener('keydown', ev => {
    if (ev.code !== 'Space' || ev.target.closest('input,textarea,select,button,a,summary,[contenteditable]')) return;
    ev.preventDefault();
    marcando ? golpe() : tocar();
  });
  $('grande').onclick = () => {
    const g = document.body.classList.toggle('en-grande');
    $('grande').setAttribute('aria-label', g ? 'Volver a los controles' : 'Ver en grande');
    $('grande').title = g ? 'Volver a los controles' : 'Ver en grande';
    $('grande').querySelector('use').setAttribute('href', g ? '#i-chico' : '#i-grande');
    ajustar();
  };

  /* ---------- Canción ---------- */
  const ponMusica = async (m, pos = 0) => {
    if (cuenta) paraCuenta();
    if (musica && musica !== m) musica.cerrar();
    musica = m;
    const mia = ++vuelta;
    m.aviso = ev => { if (ev === 'ended' && !grabando) saltarAlInicio(); if (musica === m && !ev) { preparados = {}; marcas(); } sucio = true; botonPlay(); };
    m.falla = e => aviso(e.message, 9000);
    await m.lista;
    if (mia !== vuelta) return false;
    if (pos) m.ir(pos);
    cambia();
    pintaTiempo(pos);
    resumen();
    notaSonido();
    botonPlay();
    return true;
  };
  const saltarAlInicio = () => { musica.pausar(); setTimeout(() => { if (!musica.sonando) { musica.ir(p.inicio); pintaTiempo(p.inicio); sucio = true; botonPlay(); } }, 250); };

  /* Una canción nueva: se limpia lo anterior y se busca letra y carátula si se puede. */
  const cancionNueva = async d => {
    const mia = vuelta;
    esMuestra = false;
    const propias = letraSuelta && p.lineas.length ? p.lineas : [];
    letraSuelta = false;
    Object.assign(p, { titulo: d.titulo || p.titulo && propias.length && p.titulo || '', artista: d.artista || propias.length && p.artista || '', lineas: propias, desfase: 0, inicio: 0 });
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    $('inicio').value = '0:00';
    $('resultados').replaceChildren();
    marcada = elegida = -1;
    if (d.caratula) await ponFoto(d.caratula, true); else if (!d.dejaFoto) quitaFoto();
    if (d.letra && !propias.length) {
      const l = LT.leerLetra(d.letra);
      if (l.lineas.length > 2) { p.lineas = l.lineas; aviso('Tu archivo ya traía la letra.'); }
    }
    cambia();
    pintaLetra();
    $('q-letra').value = [p.titulo, p.artista].filter(Boolean).join(' ');
    if (enClaude || !p.titulo) { if (!p.lineas.length) irA('letra'); return; }
    if (!p.lineas.length) await buscaSola(mia);
    if (mia === vuelta && !foto) caratulaSola(mia);
  };
  const buscaSola = async mia => {
    aviso('Buscando la letra…', 20000);
    try {
      const r = await LT.buscarLetra([p.titulo, p.artista].filter(Boolean).join(' '), totalCancion());
      if (mia !== vuelta) return;
      pintaResultados(r);
      const buena = r.find(x => x.conTiempo);
      if (buena) { usaResultado(buena, false); aviso(`Puse la letra de «${buena.titulo}», de ${buena.artista}. Si no es esa, elige otra en Letra.`, 7000); } else {
        irA('letra');
        aviso(r.length ? 'Encontré la letra, pero sin tiempos. Elígela y márcalos.' : 'No encontré la letra. Pégala en Letra.', 7000);
      }
    } catch (e) { if (mia === vuelta) { irA('letra'); aviso(red(e)); } }
  };
  const caratulaSola = async mia => { try { const b = await LT.buscarCaratula(p.titulo, p.artista); if (mia === vuelta && !foto) await ponFoto(b, true); } catch { /* sin carátula: queda el fondo del estilo */ } };
  const red = e => (e instanceof TypeError ? 'No hay conexión con el buscador. Revisa tu internet.' : e.message);

  const ponFuente = v => {
    fuente = v;
    pulsa($('fuente'), v);
    document.querySelectorAll('[data-fuente]').forEach(x => { x.hidden = x.dataset.fuente !== v; });
    $('yt').hidden = v !== 'youtube' || !(musica instanceof LT.YouTube);
    document.body.classList.toggle('con-yt', !$('yt').hidden);
    notaSonido();
    ajustar();
  };
  $('fuente').onclick = ev => {
    const v = ev.target.dataset.v;
    if (!v || v === fuente) return;
    if (musica) musica.pausar();
    if (v === 'spotify') { const pos = musica.tiempo, t = leeMinuto($('sp-dura').value) || 210; ponMusica(new LT.Reloj(esMuestra ? LT.demo.dura : t), Math.min(pos, t)); }
    else if (v === 'archivo' && !(musica instanceof LT.Archivo)) { if (esMuestra) ponMuestra(false); else { ponMusica(new LT.Reloj(totalCancion() || 210)); $('nombre-audio').textContent = 'Elige el archivo de tu canción para oírla.'; } }
    ponFuente(v);
    guarda();
  };
  const ponAudio = async f => {
    if (!f) return;
    if (!/^(audio|video)\//.test(f.type) && !/\.(mp3|m4a|mp4|flac|wav|ogg|oga|aac|opus|webm)$/i.test(f.name)) return aviso('Ese archivo no es una canción. Prueba con un MP3, M4A o WAV.');
    const m = new LT.Archivo(URL.createObjectURL(f));
    try { await m.lista; } catch (e) { m.cerrar(); return aviso(e.message, 8000); }
    ponFuente('archivo');
    const mia = p.nombreMismo === f.name + f.size;
    if (!await ponMusica(m)) return;
    nombreAudio = f.name;
    $('nombre-audio').textContent = f.name + ', ' + LT.reloj(m.total);
    if (mia) return;                       // la misma canción de antes: se conserva todo lo hecho
    p.nombreMismo = f.name + f.size;
    await cancionNueva(await LT.leerArchivo(f));
  };
  $('f-audio').onchange = ev => { ponAudio(ev.target.files[0]); ev.target.value = ''; };
  for (const ev of ['dragenter', 'dragover', 'dragleave', 'drop']) addEventListener(ev, e => {
    if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return;
    e.preventDefault();
    $('soltar').classList.toggle('encima', ev === 'dragenter' || ev === 'dragover');
    if (ev !== 'drop') return;
    const f = e.dataTransfer.files[0];
    if (!f) return;
    if (/^image\//.test(f.type)) ponFoto(f); else if (/\.(lrc|srt|vtt|txt)$/i.test(f.name)) f.text().then(usaTexto); else ponAudio(f);
  });

  $('form-yt').onsubmit = async ev => {
    ev.preventDefault();
    const d = LT.idYouTube($('yt-link').value);
    if (!d) return aviso('Pega el link de un video de YouTube, por ejemplo https://youtu.be/…');
    if (location.protocol === 'file:') return aviso('YouTube solo funciona si abres el programa con su iniciador. Lee LEEME.txt.', 9000);
    aviso('Cargando el video…', 20000);
    $('yt').hidden = false;
    document.body.classList.add('con-yt');
    const m = new LT.YouTube(d.id, $('yt-caja'));
    try { if (!await ponMusica(m)) return; } catch (e) { aviso(e.message, 9000); $('yt').hidden = true; document.body.classList.remove('con-yt'); ponMusica(new LT.Reloj(210)); return ajustar(); }
    $('aviso').hidden = true;
    ajustar();
    if (p.ytMismo === d.id) return;
    p.ytMismo = d.id;
    await cancionNueva(await m.datos());
    if (d.t) ponInicio(d.t);
  };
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

  /* ---------- Fondo con carátula o foto ---------- */
  const ponFoto = async (blob, sola) => {
    let img;
    try { img = await createImageBitmap(blob); } catch { if (!sola) aviso('Esa imagen no se pudo abrir. Prueba con JPG o PNG.'); return; }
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
    if (sola) aviso('Puse la carátula de fondo. La cambias o la quitas en Estilos.');
  };
  const quitaFoto = () => { foto = null; fotoDatos = ''; if (p.fondo === 'foto') p.fondo = 'estilo'; guardaFoto(); pintaFondo(); };
  const pintaFondo = () => {
    pulsa($('fondo'), p.fondo);
    $('zona-foto').hidden = p.fondo !== 'foto';
    const m = $('foto-mini');
    m.hidden = !foto;
    if (foto) { const g = m.getContext('2d'), r = Math.max(144 / foto.width, 144 / foto.height); g.drawImage(foto, (144 - foto.width * r) / 2, (144 - foto.height * r) / 2, foto.width * r, foto.height * r); }
  };
  $('fondo').onclick = ev => { const v = ev.target.dataset.v; if (!v) return; p.fondo = v; pintaFondo(); cambia(); };
  $('f-foto').onchange = ev => { if (ev.target.files[0]) ponFoto(ev.target.files[0]); ev.target.value = ''; };
  $('buscar-caratula').onclick = async () => {
    if (!p.titulo || esMuestra) return aviso('Primero escribe el título y el artista en Canción.');
    aviso('Buscando la carátula…', 20000);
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
  const usaResultado = (x, dicho) => {
    const l = LT.leerLetra(x.letra);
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
    const d = x.dura && totalCancion() && fuente !== 'spotify' ? totalCancion() - x.dura : 0;
    aviso(!l.conTiempo ? 'Esta letra no trae tiempos: márcalos abajo.' : Math.abs(d) > 3 ? 'Esta letra es de una versión de ' + LT.reloj(x.dura) + '. Si va corrida, muévela con los botones de abajo.' : 'Letra lista.', 6000);
  };
  $('form-letra').onsubmit = async ev => {
    ev.preventDefault();
    const q = $('q-letra').value.trim();
    if (!q) return aviso('Escribe el nombre de la canción y del artista.');
    aviso('Buscando…', 20000);
    try { const r = await LT.buscarLetra(q, esMuestra ? 0 : totalCancion()); pintaResultados(r); r.length ? ($('aviso').hidden = true) : aviso('No encontré esa letra. Prueba solo con el título, o pégala.'); } catch (e) { aviso(red(e), 6000); }
  };
  const usaTexto = s => {
    const l = LT.leerLetra(s);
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
    aviso(l.conTiempo ? 'Letra lista, con sus tiempos.' : 'Letra lista. Falta marcar los tiempos.');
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

  const opcionesEstilo = () => [['', 'El que le toque'], ...LT.ordenEstilos.map(id => [id, LT.estilos[id].nombre])];
  const pintaLetra = () => {
    const hay = p.lineas.some(l => l.texto), sin = hay && !p.lineas.some(l => l.t != null);
    $('sin-tiempos').hidden = !sin;
    $('con-lineas').hidden = !hay || sin;
    $('pegar').open = !hay;
    $('desfase').textContent = (p.desfase > 0 ? '+' : p.desfase < 0 ? '−' : '') + String(Math.abs(Math.round(p.desfase * 10) / 10)).replace('.', ',') + ' s';
    const cajaLineas = $('lineas');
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
      t.onchange = () => { l.texto = t.value.trim(); cambia(); if (!l.texto) pintaLetra(); };
      e.className = 'elige';
      e.title = 'Estilo de esta línea';
      s.setAttribute('aria-label', 'Estilo de la línea ' + l.texto);
      opcionesEstilo().forEach(([v, n]) => s.add(new Option(n, v, false, (l.estilo || '') === v)));
      s.onchange = () => { l.estilo = s.value; muestraElige(e, l); cambia({ sinMinis: true }); };
      e.append(s);
      muestraElige(e, l);
      li.append(ir, t, e);
      return li;
    }));
    marca(marcada);
    elige(p.lineas[elegida] && p.lineas[elegida].texto ? elegida : -1);
  };
  const muestraElige = (e, l) => {
    const viejo = e.querySelector('canvas,span');
    if (viejo) viejo.remove();
    const m = l.estilo && minis[l.estilo];
    let v;
    if (m) { v = LT.lienzo(80, 88); const o = m.cv, r = Math.max(80 / o.width, 88 / o.height); v.getContext('2d').drawImage(o, (80 - o.width * r) / 2, (88 - o.height * r) / 2, o.width * r, o.height * r); }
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
    const l = p.lineas[k], corto = l && l.texto.length > 34 ? l.texto.slice(0, 32).trimEnd() + '…' : l && l.texto;
    $('calzar').textContent = l && l.t != null ? `«${corto}» suena justo ahora` : 'Toca una línea para cuadrar la letra con ella';
    $('calzar').disabled = !(l && l.t != null);
  };
  const mueveLetra = d => { p.desfase = Math.round((p.desfase + d) * 100) / 100; cambia({ sinMinis: true }); const m = marcada, y = $('p-letra').scrollTop; pintaLetra(); marca(m); $('p-letra').scrollTop = y; };
  document.querySelector('.ajuste').onclick = ev => { const d = +ev.target.dataset.mover; if (d) mueveLetra(d); };
  $('calzar').onclick = () => {
    const l = p.lineas[elegida];
    if (!l || l.t == null) return;
    p.desfase = 0;
    mueveLetra(musica.tiempo - l.t);
    aviso('Listo: toda la letra se movió con esa línea.');
  };
  $('repartir').onclick = () => {
    const total = totalCancion() || p.lineas.length * 3;
    p.lineas = LT.repartir(p.lineas, p.inicio + Math.min(4, total * 0.05), Math.max(p.inicio + 5, total * 0.95));
    cambia();
    pintaLetra();
    aviso('Tiempos repartidos. Para que calce exacto, usa «Volver a marcar tiempos».', 6000);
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
    const lista = p.lineas.filter(l => l.texto).map(l => ({ ...l, t: null }));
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
  };
  $('marcar').onclick = $('remarcar').onclick = empiezaMarcar;
  $('golpe').addEventListener('pointerdown', ev => { ev.preventDefault(); golpe(); });
  $('golpe').addEventListener('click', ev => { if (ev.detail === 0) golpe(); });
  $('deshacer').onclick = () => { const m = marcando; if (!m.k) return; m.k--; const t = m.lista[m.k].t; m.lista[m.k].t = null; saltar(Math.max(0, t - 2)); cambia({ sinMinis: true }); pintaMarcador(); };
  $('terminar').onclick = terminaMarcar;

  /* ---------- Estilos ---------- */
  const pulsa = (grupo, v) => grupo.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v) === String(v)));
  const minis = {};
  let minisPendientes = true;
  const modoEstilos = () => (p.unico ? 'uno' : p.estilos.length === LT.ordenEstilos.length ? 'todos' : 'varios');
  LT.ordenEstilos.forEach(id => {
    const b = document.createElement('button'), cv = LT.lienzo(232, 232), n = document.createElement('span');
    b.type = 'button';
    b.className = 'mini';
    n.textContent = LT.estilos[id].nombre;
    b.append(cv, n);
    b.onclick = () => {
      activo = id;
      if (p.unico) p.estilos = [id];
      else if (modoEstilos() !== 'todos') { if (p.estilos.includes(id)) { if (p.estilos.length > 1) p.estilos = p.estilos.filter(x => x !== id); } else p.estilos = [...p.estilos, id]; }
      pintaEstilos();
      cambia({ sinMinis: true });
    };
    minis[id] = { b, cv };
    $('rejilla-estilos').append(b);
  });
  const pintaEstilos = () => {
    const modo = modoEstilos();
    pulsa($('modo-estilos'), modo);
    $('cada').hidden = p.estilos.length < 2;
    pulsa($('cada'), p.cada);
    LT.ordenEstilos.forEach(id => {
      const { b } = minis[id], k = p.estilos.indexOf(id);
      b.setAttribute('aria-pressed', k >= 0);
      let n = b.querySelector('b');
      if (k >= 0 && p.estilos.length > 1) { if (!n) { n = document.createElement('b'); b.append(n); } n.textContent = k + 1; } else if (n) n.remove();
    });
    if (!p.estilos.includes(activo)) activo = p.estilos[p.estilos.length - 1];
    $('rotulo-colores').textContent = 'Colores de ' + LT.estilos[activo].nombre.charAt(0).toLowerCase() + LT.estilos[activo].nombre.slice(1);
    $('colores').replaceChildren(...LT.estilos[activo].paletas.map((q, k) => {
      const b = document.createElement('button'), i = document.createElement('i'), a = tonos(q);
      b.type = 'button';
      i.style.background = `linear-gradient(135deg,${a[0]} 50%,${a[1]} 50%)`;
      b.append(i, q.nombre);
      b.setAttribute('aria-pressed', (p.pal[activo] || 0) === k);
      b.onclick = () => { p.pal[activo] = k; pintaEstilos(); cambia(); };
      return b;
    }));
    pulsa($('lugar'), p.lugar);
    pulsa($('tipos'), p.letra);
    $('tamano').value = p.tamano;
  };
  const tonos = q => [q.cielo && Array.isArray(q.cielo) ? q.barra[0] : q.pared || q.mesa && (Array.isArray(q.mesa) ? q.fondo : q.mesa) || q.tablero || q.telon && q.telon[1] || q.pares && q.pares[0][0] || q.cielo || q.fondo,
    q.cuerpo || q.notas && q.notas[0] || q.usuario || q.mio || q.formas && q.formas[2] || q.papel || q.papeles && q.papeles[2][0] || q.canta || q.tubos && q.tubos[0] || q.luces && q.luces[0] || q.pares && q.pares[1][0]];
  $('modo-estilos').onclick = ev => {
    const v = ev.target.dataset.v;
    if (!v) return;
    p.unico = v === 'uno';
    if (v === 'uno') p.estilos = [activo];
    else if (v === 'todos') p.estilos = LT.ordenEstilos.slice();
    else if (p.estilos.length === LT.ordenEstilos.length) p.estilos = LT.ordenEstilos.slice(0, 3);
    else if (p.estilos.length < 2) { const k = LT.ordenEstilos.indexOf(activo); p.estilos = [activo, LT.ordenEstilos[(k + 1) % 12], LT.ordenEstilos[(k + 2) % 12]]; }
    pintaEstilos();
    cambia({ sinMinis: true });
  };
  $('cada').onclick = ev => { const v = +ev.target.dataset.v; if (v) { p.cada = v; pintaEstilos(); cambia({ sinMinis: true }); } };
  LT.letras.forEach(x => {
    const b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button';
    b.dataset.v = x.id;
    s.textContent = x.id ? 'Canción' : 'Variada';
    if (x.id) { s.style.fontFamily = LT.F[x.id]; s.style.fontWeight = x.peso; }
    b.append(s, x.nombre);
    b.onclick = () => { p.letra = x.id; pintaEstilos(); cambia(); };
    $('tipos').append(b);
  });
  $('lugar').onclick = ev => { const v = ev.target.dataset.v; if (v) { p.lugar = v; pintaEstilos(); cambia(); } };
  $('tamano').oninput = ev => { p.tamano = +ev.target.value; cambia(); };

  /* Muestras: cada estilo dibujado con la línea que está sonando */
  let mini = 0;
  const pintaMinis = () => {
    const f = LT.formatos['1:1'], t = musica ? musica.tiempo : 0, con = p.lineas.filter(l => l.t != null && l.texto);
    let k = 0;
    con.forEach((l, j) => { if (l.t + p.desfase <= t + 0.05) k = j; });
    const lineas = (con.length ? con.slice(Math.max(0, k - 3), k + 1) : [{ texto: p.titulo || 'Tu canción' }]).map((l, j) => ({ texto: l.texto, t: j * 3 }));
    const q = { ...p, lineas, desfase: 0, inicio: 0, efectos: [], tamano: Math.min(1.3, p.tamano * 1.12), cada: 1 };
    mini++;
    LT.ordenEstilos.forEach(id => {
      const { cv } = minis[id], z = { ...q, estilos: [id] }, S = cv.width / f.W;
      LT.cuadro(cv.getContext('2d'), cv, { ...f, S, t: lineas.length * 3 - 0.75, p: z, listo: LT.preparar(z, 0, lineas.length * 3 + 1), foto, fotoId: 'f' + fotoId, version: 'm' + mini, total: 60, mini: true });
    });
  };

  /* ---------- Efectos ---------- */
  const minisEf = {};
  LT.ordenEfectos.forEach(id => {
    const b = document.createElement('button'), cv = LT.lienzo(200, 200), n = document.createElement('span');
    b.type = 'button';
    b.className = 'mini';
    n.textContent = LT.efectos[id].nombre;
    b.append(cv, n);
    b.onclick = () => { p.efectos = p.efectos.includes(id) ? p.efectos.filter(x => x !== id) : [...p.efectos, id]; pintaEfectos(); cambia({ sinMinis: true }); };
    minisEf[id] = { b, cv };
    $('rejilla-efectos').append(b);
  });
  const pintaEfectos = () => {
    LT.ordenEfectos.forEach(id => minisEf[id].b.setAttribute('aria-pressed', p.efectos.includes(id)));
    $('ef-modo').hidden = p.efectos.length < 2;
    pulsa($('ef-modo'), p.modoEfectos);
    $('fuerza').value = p.fuerza;
    $('ef-todos').disabled = p.efectos.length === LT.ordenEfectos.length;
    $('ef-ninguno').disabled = !p.efectos.length;
  };
  $('ef-todos').onclick = () => { p.efectos = LT.ordenEfectos.slice(); pintaEfectos(); cambia({ sinMinis: true }); };
  $('ef-ninguno').onclick = () => { p.efectos = []; pintaEfectos(); cambia({ sinMinis: true }); };
  $('ef-modo').onclick = ev => { const v = ev.target.dataset.v; if (v) { p.modoEfectos = v; pintaEfectos(); cambia({ sinMinis: true }); } };
  $('fuerza').oninput = ev => { p.fuerza = +ev.target.value; cambia({ sinMinis: true }); };
  const animaEfectos = t => {
    LT.ordenEfectos.forEach((id, j) => {
      const { cv } = minisEf[id], g = cv.getContext('2d'), W = 1080, S = cv.width / W, ef = LT.efectos[id], tt = t + j * 0.37, s = tt % 1.9;
      const e = { W, H: W, S, t: tt + 4, nivel: 0, golpes: [{ s, n: Math.floor(tt / 1.9) }, { s: s + 1.9, n: Math.floor(tt / 1.9) - 1 }] };
      g.setTransform(S, 0, 0, S, 0, 0);
      g.fillStyle = ['#2B0A3D', '#0B3A5B', '#7A1230'][j % 3];
      g.fillRect(0, 0, W, W);
      g.save();
      if (ef.clase === 'camara') { const m = ef.mueve(e, p.fuerza * 1.7); g.translate(W / 2 + m.x, W / 2 + m.y); g.rotate(m.g); g.scale(m.z, m.z); g.translate(-W / 2, -W / 2); }
      g.fillStyle = '#fff';
      g.font = LT.tipo(30 * U, 'titan');
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('la la', W / 2, W / 2);
      g.restore();
      g.save();
      if (ef.dibuja) ef.dibuja(g, e, p.fuerza, cv);
      g.restore();
      g.globalAlpha = 1;
    });
  };

  /* ---------- Grabar ---------- */
  const notaSonido = () => { $('nota-audio').textContent = !LT.puedeGrabar() ? 'Este navegador no puede grabar video. Abre la página en Chrome, Edge o Safari.' : musica instanceof LT.Archivo ? 'Se graba solo el cuadro de la letra, con el sonido de tu archivo. No cambies de pestaña mientras graba.' : fuente === 'archivo' ? 'El video saldrá sin sonido, porque falta elegir el archivo de tu canción.' : 'El video sale sin sonido, porque la canción no se puede grabar desde ' + (fuente === 'youtube' ? 'YouTube' : 'Spotify') + '. Agrégasela después en TikTok, Instagram o tu editor, desde el minuto que elegiste.'; };
  const hastaDonde = () => { const total = totalCancion(); return p.dura ? Math.min(total || 1e9, p.inicio + p.dura) : total; };
  const resumen = () => {
    pulsa($('formato'), p.formato);
    pulsa($('dura'), p.dura);
    pulsa($('calidad'), p.calidad);
    $('resumen').textContent = `Va del minuto ${escribeMinuto(p.inicio)} al ${LT.reloj(Math.round(hastaDonde()))}.`;
    marcas();
  };
  $('formato').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; p.formato = b.dataset.v; resumen(); cambia({ sinMinis: true }); ajustar(); };
  $('dura').onclick = ev => { if (ev.target.dataset.v == null) return; p.dura = +ev.target.dataset.v; resumen(); guarda(); };
  $('calidad').onclick = ev => { if (!ev.target.dataset.v) return; p.calidad = +ev.target.dataset.v; resumen(); guarda(); };
  const grabar = async () => {
    if (grabando) return;
    if (!LT.puedeGrabar()) return aviso('Este navegador no puede grabar video. Ábrelo en Chrome, Edge o Safari.', 7000);
    const desde = p.inicio, hasta = hastaDonde();
    if (hasta - desde < 1) return aviso('El video quedaría vacío. Elige un minuto de inicio antes del final.');
    if (cuenta) paraCuenta();
    musica.pausar();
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
    $('grabando').hidden = true;
    $('grabar').disabled = false;
    ajustar();
    botonPlay();
  };
  const paraGrabacion = () => { if (!grabando || !grabando.g || grabando.fin) return; grabando.fin = true; grabando.m.pausar(); grabando.g.parar(); };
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
  $('grabar').onclick = grabar;
  $('parar').onclick = paraGrabacion;
  $('guardar').onclick = () => videoListo && guardaArchivo(`${nombreArchivo()}.${videoListo.ext}`, videoListo.video);
  $('ir-grabar').onclick = () => { if (document.body.classList.contains('en-grande')) $('grande').click(); irA('grabar'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && grabando) { paraGrabacion(); aviso('La grabación paró porque la página dejó de verse.', 7000); } });

  /* ---------- Secciones ---------- */
  const tiras = [...document.querySelectorAll('[role=tab]')];
  const irA = v => {
    panel = v;
    tiras.forEach(b => { const s = b.id === 't-' + v; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; $('p-' + b.id.slice(2)).hidden = !s; });
    if (v === 'estilos') minisPendientes = true;
    guarda();
  };
  tiras.forEach((b, k) => {
    b.onclick = () => irA(b.id.slice(2));
    b.onkeydown = ev => { const d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (d) { const o = tiras[(k + d + tiras.length) % tiras.length]; o.click(); o.focus(); } };
  });

  /* ---------- Ciclo ---------- */
  let ultimoEf = 0, ultimaLinea = -2;
  const ciclo = ya => {
    requestAnimationFrame(ciclo);
    if (!musica) return;
    const m = grabando ? grabando.m : musica, t = m.tiempo;
    if (grabando) {
      pinta(Math.min(t, grabando.hasta));
      const txt = `${LT.reloj(t - grabando.desde)} de ${LT.reloj(grabando.hasta - grabando.desde)}`;
      if ($('grabando-t').textContent !== txt) $('grabando-t').textContent = txt;
      if (t >= grabando.hasta - 0.02 || (grabando.conSonido && m.a.ended)) paraGrabacion();
      return;
    }
    if (m.sonando || sucio) {
      sucio = false;
      pinta(t);
      pintaTiempo(t);
      if (panel === 'letra' && m.sonando && !marcando) {
        let k = -1;
        p.lineas.forEach((l, j) => { if (l.texto && l.t != null && l.t + p.desfase <= t + 0.02) k = j; });
        if (k !== ultimaLinea) { ultimaLinea = k; if (!document.activeElement || document.activeElement.type !== 'text') marca(k); }
      }
    }
    if (panel === 'estilos' && minisPendientes) { minisPendientes = false; pintaMinis(); }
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
    try { await ponMusica(m, conLetra ? 21.7 : 0); } catch { ponMusica(new LT.Reloj(LT.demo.dura), 21.7); }
  };
  let rutaDemo;
  const rutaMuestra = async () => {
    if (rutaDemo) return rutaDemo;
    if (location.protocol !== 'file:') try { const r = await fetch(LT.demo.audio); if (r.ok) { const b = await r.blob(); return URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); } } catch { /* se usa la ruta directa */ }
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
    let e = d && d.p ? d : null;
    if (!e) try { e = JSON.parse(localStorage.getItem('letrero:1')); } catch { e = null; }
    if (e && e.p) {
      p = { ...LT.proyectoNuevo(), ...e.p };
      p.estilos = p.estilos.filter(x => LT.estilos[x]);
      if (!p.estilos.length) p.estilos = ['ventana'];
      p.efectos = p.efectos.filter(x => LT.efectos[x]);
      if (!LT.formatos[p.formato]) p.formato = '9:16';
      activo = LT.estilos[e.activo] ? e.activo : p.estilos[0];
      $('yt-link').value = e.yt || '';
      $('sp-link').value = e.sp || '';
      $('sp-link').oninput();
      $('sp-dura').value = e.spDura || '3:30';
      if (p.fondo === 'foto') try { const s = localStorage.getItem('letrero:foto'); if (s) await ponFoto(await (await fetch(s)).blob()); } catch { p.fondo = 'estilo'; }
      if (p.fondo === 'foto' && !foto) p.fondo = 'estilo';
    } else p.efectos = ['confeti'];
    if (e && e.p && !e.esMuestra) {
      esMuestra = false;
      const f = enClaude && e.fuente === 'youtube' ? 'archivo' : e.fuente || 'archivo';
      nombreAudio = e.nombreAudio || '';
      $('nombre-audio').textContent = nombreAudio ? `Vuelve a elegir «${nombreAudio}» para oírla. Tu letra y tus estilos siguen aquí.` : 'Falta elegir el archivo de tu canción.';
      await ponMusica(new LT.Reloj(e.total || 210), lim(e.pos || p.inicio, 0, e.total || 210));
      ponFuente(f);
    } else await ponMuestra(!e || !e.p || !p.lineas.length);
    $('titulo').value = p.titulo;
    $('artista').value = p.artista;
    $('inicio').value = escribeMinuto(p.inicio);
    $('q-letra').value = esMuestra ? '' : [p.titulo, p.artista].filter(Boolean).join(' ');
    pintaEstilos();
    pintaEfectos();
    pintaFondo();
    pintaLetra();
    resumen();
    notaSonido();
    irA(e && e.panel && $('p-' + e.panel) ? e.panel : 'estilos');
    ajustar();
    requestAnimationFrame(ciclo);
    const ro = new ResizeObserver(ajustar);
    ro.observe($('escena'));
    Promise.all(LT.archivosFuente.map(([w, f]) => document.fonts.load(`${w} 40px "${f}"`, 'áñA'))).catch(() => {}).then(() => { LT.olvidar(); LT.olvidarAcomodos(); cambia(); pintaMinis(); pintaLetra(); });
  };
  LT.prueba = { estado, saltar: t => saltar(t), get p() { return p; }, get musica() { return musica; }, get video() { return videoListo; } };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ ...estado(), foto: undefined }));
  if (hot && hot.ready) hot.ready(arranca); else arranca((hot && hot.data) || {});
})();
