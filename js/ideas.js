'use strict';
/* Letrero: ideas de video ya armadas. Cada una trae todo decidido: diseño, letra, efectos, fondo y cómo se mueve.
   Se proponen según de qué habla la letra y qué tan rápida es la canción, y se ven con la canción de la persona. */
(() => {
  const LT = Letrero;
  /* Todo lo que una idea decide. Lo que no diga, queda así: ninguna hereda cosas de la anterior. */
  LT.sinIdea = () => ({
    estilos: [], unico: false, juntos: true, cada: 4, pal: {}, letras: [], caso: '', efectos: [], modoEfectos: 'juntos', fuerza: 1, entran: [], salen: [], mueven: [],
    tamano: 1, ajusta: true, lugar: 'libre', fondo: 'color', color: 4, borroso: 0, oscuro: 0, fotosPaso: '', fotosTono: '', segun: 'todo', baila: 1, enfoca: true, coro: true, dirige: true, ...LT.sinGanchos
  });
  /* `va` dice para qué canciones sirve: amor, pena, fiesta y noche, y `todo` para cualquiera. `clase` es cómo ocupa la pantalla:
     centro (una frase a la vez), escena (el diseño llena todo) o mezcla (tarjetas regadas). `tapa` es qué tanto se difumina y se oscurece la imagen de fondo. */
  const IDEAS = [
    { id: 'palabra', nombre: 'Palabra por palabra', clase: 'centro', va: { todo: 3, fiesta: 3, noche: 1 }, estilos: ['palabra'], tamano: 1.12, tapa: [0.3, 0.3], color: 4, efectos: ['vineta', 'golpezoom'], gBarra: 'linea' },
    { id: 'salta', nombre: 'Salta con la voz', clase: 'centro', va: { todo: 3, fiesta: 3, amor: 1 }, estilos: ['salta'], tapa: [0.2, 0.25], color: 5, efectos: ['rebota', 'fuga'], gBarra: 'linea' },
    { id: 'cromado', nombre: 'Cromo y luces', clase: 'centro', va: { fiesta: 2, noche: 2, todo: 1 }, estilos: ['cromo'], tamano: 1.1, tapa: [0.35, 0.35], color: 5, efectos: ['malla', 'brillos', 'cluz'], entran: ['zoomdif'], salen: ['zoomdif'], mueven: ['late'] },
    { id: 'pelicula', nombre: 'Subtítulos de película', clase: 'centro', va: { pena: 3, amor: 2, noche: 2, todo: 1 }, estilos: ['sub'], letras: ['clara'], tamano: 1.1, tapa: [0, 0.2], color: 1, efectos: ['franjas', 'grano', 'acerca'], entran: ['funde'], salen: ['funde'] },
    { id: 'escribe', nombre: 'La está escribiendo', clase: 'centro', va: { pena: 3, amor: 2, noche: 1 }, estilos: ['escribe'], tapa: [0.4, 0.35], color: 1, efectos: ['lluvia', 'vineta'], entran: ['sube'], salen: ['difumina'] },
    { id: 'pagina', nombre: 'Página de un libro', clase: 'centro', va: { pena: 2, amor: 2, noche: 1 }, estilos: ['libro'], tapa: [0.4, 0.4], color: 2, efectos: ['velas', 'polvo'], entran: ['voltea'], salen: ['quema'] },
    { id: 'tablero', nombre: 'En el tablero', clase: 'centro', va: { pena: 1, todo: 1 }, estilos: ['tiza'], tapa: [0.3, 0.3], color: 0, efectos: ['polvo'], entran: ['desliza'], salen: ['polvo'] },
    { id: 'inflados', nombre: 'Letras de globo', clase: 'centro', va: { fiesta: 3, amor: 1 }, estilos: ['globos'], tapa: [0.25, 0.1], color: 7, efectos: ['confeti', 'globitos'], entran: ['rebote'], salen: ['explota'], mueven: ['brinca'] },
    { id: 'limpia', nombre: 'Limpia y grande', clase: 'centro', va: { amor: 2, noche: 1, todo: 2 }, estilos: ['brillo'], letras: ['fuerte'], tamano: 1.2, tapa: [0.15, 0.3], color: 1, efectos: ['fuga', 'cdifumina'], entran: ['difumina'], salen: ['difumina'] },
    { id: 'tocadiscos', nombre: 'En el tocadiscos', clase: 'centro', va: { noche: 2, amor: 2, pena: 1 }, estilos: ['vinilo'], tapa: [0.4, 0.3], color: 2, efectos: ['luciernagas', 'vineta'], entran: ['gira'], salen: ['encoge'] },

    { id: 'ventanas', nombre: 'Errores en la pantalla', clase: 'escena', va: { todo: 3, pena: 1, fiesta: 1 }, estilos: ['ventana'], efectos: ['glitch'] },
    { id: 'pegadas', nombre: 'Notas pegadas', clase: 'escena', va: { amor: 2, todo: 2, pena: 1 }, estilos: ['notas'], letras: ['tarea', 'rotulador'], efectos: ['vineta'] },
    { id: 'consola', nombre: 'Consola', clase: 'escena', va: { todo: 2, noche: 1 }, estilos: ['terminal'], efectos: ['vineta'] },
    { id: 'conversa', nombre: 'Conversación', clase: 'escena', va: { pena: 3, amor: 3, noche: 1 }, estilos: ['chat'], efectos: ['reacciones'] },
    { id: 'pared', nombre: 'Neón en la pared', clase: 'escena', va: { noche: 3, fiesta: 2, amor: 1 }, estilos: ['neon'], efectos: ['polvo', 'brillos'] },
    { id: 'plana', nombre: 'Primera plana', clase: 'escena', va: { todo: 2, pena: 1 }, estilos: ['periodico'], efectos: ['grano'] },
    { id: 'karaoke', nombre: 'Karaoke', clase: 'escena', va: { fiesta: 3, pena: 2, todo: 2 }, estilos: ['karaoke'], efectos: ['luces'], conFoto: true, tapa: [0.2, 0.25] },
    { id: 'gigante', nombre: 'Letra gigante', clase: 'escena', va: { fiesta: 3, todo: 3 }, estilos: ['gigante'], efectos: ['golpezoom'] },
    { id: 'luces', nombre: 'Letrero de luces', clase: 'escena', va: { fiesta: 2, noche: 1 }, estilos: ['led'], efectos: ['chispas'] },
    { id: 'avisan', nombre: 'Te llegó un mensaje', clase: 'escena', va: { pena: 2, amor: 2, noche: 1 }, estilos: ['avisos'], efectos: [] },
    { id: 'recorta', nombre: 'Letras recortadas', clase: 'escena', va: { todo: 2, fiesta: 1 }, estilos: ['recortes'], efectos: ['temblor'] },

    // la de fin de año solo sale en esos días
    { id: 'anio', nombre: 'Conteo de Año Nuevo', temporada: hoy => LT.finDeAno(hoy), clase: 'centro', va: { todo: 3, fiesta: 3 }, estilos: ['salta'], tapa: [0.25, 0.3], color: 5, lugar: 'abajo', efectos: ['serpentina', 'brillos'], ganchos: hoy => ({ gConteo: 10, gConteoFin: LT.ideasGancho({ lineas: [] }, hoy).conteo[0], gForma: 'cajas' }) },
    // con las fotos y los videos de la persona: ellas mandan y la letra acompaña
    { id: 'recuerdos', nombre: 'Recuerdos', conFotos: true, clase: 'centro', va: { amor: 3, pena: 3, todo: 2 }, estilos: ['sub'], letras: ['clara'], tamano: 1.12, lugar: 'abajo', tapa: [0, 0.08], fotosPaso: 'funde', fotosTono: 'calida', efectos: ['grano', 'cluz'], entran: ['funde'], salen: ['funde'] },
    { id: 'alritmo', nombre: 'Fotos al ritmo', conFotos: true, clase: 'centro', va: { fiesta: 4, todo: 3 }, estilos: ['palabra'], tamano: 1.15, tapa: [0, 0.18], efectos: ['golpezoom'], gBarra: 'linea' },
    { id: 'grises', nombre: 'Gris y, en el coro, color', conFotos: true, clase: 'centro', va: { pena: 4, noche: 3, amor: 2, todo: 2 }, estilos: ['brillo'], letras: ['fuerte'], tamano: 1.12, lugar: 'abajo', tapa: [0, 0.12], fotosTono: 'coro', efectos: ['grano', 'vineta'], entran: ['difumina'], salen: ['difumina'] },
    { id: 'pegadero', nombre: 'Álbum', conFotos: true, clase: 'mezcla', va: { amor: 4, todo: 2 }, estilos: ['instante', 'notas'], letras: ['caveat'], tapa: [0.55, 0.1], fotosPaso: 'funde', efectos: ['polvo'], entran: ['cae'], salen: ['vuela'] },

    { id: 'fotos', nombre: 'Fotos instantáneas', clase: 'mezcla', va: { amor: 3, pena: 1, noche: 1 }, estilos: ['instante'], pal: { instante: 0 }, letras: ['caveat'], color: 7, efectos: ['luciernagas'], entran: ['cae'], salen: ['vuela'], mueven: ['mece'] },
    { id: 'barrio', nombre: 'Pared de barrio', clase: 'mezcla', va: { fiesta: 2, noche: 2, todo: 1 }, estilos: ['grafiti', 'marco'], color: 4, efectos: ['ciudad', 'salpica'], entran: ['golpe'], salen: ['falla'] },
    { id: 'vinetas', nombre: 'Viñetas', clase: 'mezcla', va: { fiesta: 2, todo: 2 }, estilos: ['comic', 'cintas'], letras: ['comic'], color: 8, efectos: ['trama', 'velocidad'], entran: ['estira'], salen: ['explota'] },
    { id: 'cintas', nombre: 'Casete y cinta', clase: 'mezcla', va: { noche: 2, pena: 2 }, estilos: ['casete', 'tele', 'holo'], color: 5, efectos: ['vhs'], entran: ['falla'], salen: ['tiras'] }
  ];
  /* Para qué canciones van las combinaciones de siempre. */
  const COMBOS = { lean: { todo: 2, fiesta: 1 }, sabes: { todo: 1, fiesta: 1 }, concierto: { fiesta: 2, noche: 2 }, romantica: { amor: 4 }, fiesta: { fiesta: 4 }, perreo: { fiesta: 3, noche: 2 }, despecho: { pena: 4 }, tres: { pena: 3, noche: 3 }, playa: { fiesta: 1, amor: 1, todo: 1 }, compu: { todo: 2 }, celular: { amor: 1, pena: 1, todo: 1 }, papel: { todo: 2, amor: 1 }, retro: { noche: 2, fiesta: 1, todo: 1 }, cine: { pena: 1, noche: 2, todo: 1 }, calle: { noche: 2, fiesta: 1 }, dulce: { amor: 2, fiesta: 1 } };

  /* La configuración completa de una idea. `imagen` dice si hay una foto, una carátula o un video de fondo, y `propias`, cuántas puso la persona. */
  LT.armaIdea = (x, imagen, vuelta = 0, propias = 0) => {
    const q = LT.sinIdea(), { id, nombre, clase, va, tapa, conFoto, conFotos, temporada, ganchos, ...suyo } = x;
    Object.assign(q, JSON.parse(JSON.stringify(suyo)));
    q.pal = { ...suyo.pal };
    // la segunda vez que sale una idea, sale con otros colores
    q.estilos.forEach((e, k) => { if (q.pal[e] == null || vuelta) q.pal[e] = ((q.pal[e] || 0) + vuelta + (vuelta ? k : 0)) % LT.estilos[e].paletas.length; });
    if (clase === 'centro' && !suyo.lugar) q.lugar = 'centro';
    if (clase === 'escena') q.segun = 'fondo';           // el diseño llena la pantalla: un emoji encima taparía la letra
    q.unico = q.estilos.length === 1;
    if (clase === 'escena' && !(conFoto && imagen)) q.fondo = 'estilo';
    else if (imagen) {
      q.fondo = 'foto';
      [q.borroso, q.oscuro] = tapa || [0, 0.1];
      if (propias && !conFotos) { q.borroso = 0; q.oscuro = Math.min(q.oscuro, 0.2); }         // las fotos suyas son para verlas
    }
    const g = typeof ganchos === 'function' ? ganchos(new Date()) : ganchos || {};
    for (const k in g) if (k !== 'gEntrada' && k !== 'gCierre') q[k] = g[k];      // las frases las pone la persona
    return q;
  };
  const catalogo = () => [...IDEAS, ...LT.combos.filter(c => COMBOS[c.id]).map(c => ({ ...c, id: 'c-' + c.id, clase: 'mezcla', va: COMBOS[c.id] }))];
  /* Seis ideas para esta canción. `usadas` guarda cuántas veces ha salido cada una, para que «Ver otras» no repita. */
  LT.propone = ({ animo = '', bpm = 0, usadas = new Map(), fotos = 0 }) => {
    const nota = x => { const v = x.va, lenta = bpm && bpm < 88, rapida = bpm > 112; return (animo ? (v[animo] || 0) * 1.25 : 0) + (v.todo || 0) * (animo ? 0.55 : 1.1) + (rapida ? (v.fiesta || 0) * 0.3 : lenta ? ((v.pena || 0) + (v.amor || 0)) * 0.18 : 0) + Math.random() * 1.5 - (usadas.get(x.id) || 0) * 20; };
    const lista = catalogo().filter(x => (!x.conFotos || fotos) && (!x.temporada || x.temporada(new Date()))).map(x => ({ x, n: nota(x) + (usadas.get(x.id) ? 0 : x.temporada ? 15 : x.conFotos ? 9 : 0) })).sort((a, b) => b.n - a.n), r = [], toma = clase => { const k = lista.findIndex(q => q.x.clase === clase && !r.includes(q.x) && !r.some(y => y.estilos[0] === q.x.estilos[0])); if (k >= 0) r.push(lista.splice(k, 1)[0].x); };
    // con fotos suyas, las que llenan la pantalla con otra cosa quedan de últimas
    for (const clase of fotos ? ['centro', 'mezcla', 'centro', 'centro', 'mezcla', 'escena'] : ['mezcla', 'centro', 'escena', 'centro', 'escena', 'mezcla']) toma(clase);
    return r.map(x => { const v = usadas.get(x.id) || 0; usadas.set(x.id, v + 1); return { ...x, vuelta: v }; });
  };
})();
