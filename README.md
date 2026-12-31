# Letrero de canciones

La letra de tus canciones en ventanas, notas adhesivas, terminal, neón y más. Funciona en el navegador del celular y del computador, sin instalar nada.

## Cómo se usa

1. **Canción:** pega un link de YouTube, elige una canción o un video tuyo, o usa Spotify con cuenta regresiva.
2. **Letra:** se busca sola en [LRCLIB](https://lrclib.net), o la pegas aunque no traiga tiempos. Con tu archivo, la página oye la voz y la cuadra palabra por palabra, dentro de tu equipo. También puedes marcar los tiempos tocando.
3. **Videos armados:** seis ideas completas para tu canción, según de qué habla la letra y qué tan rápida es. Se ven en movimiento, con tu canción y tu imagen; tocas una y le cambias lo que quieras.
4. **Estilos, fuentes y efectos:** 65 estilos, 100 tipos de letra (o los tuyos) y 120 efectos. Uno, varios o todos, mezclados en la misma pantalla o por turnos, y 18 combinaciones listas, con un buscador en cada sección.
5. **Transiciones:** 30 formas de entrar y 24 de salir (difuminado, fundido, disuelve, se quema…), 11 movimientos y 15 cambios de pantalla.
6. **Dibujos según la letra:** si una línea dice «amanecer», sale su emoji y un amanecer detrás; si dice «lluvia», llueve. Se pueden cambiar o quitar línea por línea.
7. **Tus fotos y videos detrás:** eliges varias a la vez y cambian con la canción, más rápido en el coro. Se ordenan, se muestran completas o llenando la pantalla, y pueden ir en blanco y negro hasta que llegue el coro. También salen dentro de las tarjetas que llevan imagen. La letra va en cualquier lugar, en el centro o abajo.
8. **Con la mano:** toca una tarjeta en la pantalla para moverla, agrandarla, girarla o cambiarle el diseño.
9. **Con la canción:** los versos van tranquilos, antes del coro la imagen pierde el color y con el coro vuelve de golpe; cuando nadie canta, sale la carátula girando con el sonido alrededor.
10. **Con el ritmo:** la página encuentra el ritmo de tu archivo (con YouTube o Spotify se marca tocando) y las tarjetas, el fondo y los efectos lo siguen. La línea que suena va adelante y el coro sale más grande y con otro color.
11. **Ganchos:** una frase desde el primer cuadro, el aviso del coro con 3, 2, 1, un golpe cuando llega, barra de avance, frase de despedida con tu usuario y un final que se funde con el comienzo para que el video se repita sin corte. La cuenta regresiva va del 10 al 1 y su cero cae en el coro; en vivo, la canción empieza sola para que caiga a las 12 en punto o a la hora que elijas.
12. **Grabar:** video vertical, cuadrado u horizontal, y una imagen de portada. El pedazo se elige arrastrando las dos pestañas de la línea de tiempo. Donde el navegador lo permite, se arma cuadro por cuadro, sin tirones, también con tus videos detrás. Una opción deja libre lo que tapan los botones de TikTok, Reels y Shorts.
13. **Seguir en otro equipo:** un link lleva la letra, los estilos y los cambios.

La letra se arregla sola para que se lea: separa las frases que vienen pegadas en los subtítulos, quita las marcas ♪, baja las mayúsculas corridas, parte las líneas largas y agranda lo que quedaría muy chico.

El video sale con sonido solo si usas tu propio archivo. Con YouTube, la letra sale alrededor del video, porque YouTube no permite poner nada encima de él.

## Qué datos usa

Tus canciones, fotos y videos no salen de tu equipo: quedan guardados en el navegador para que al volver sigan ahí, y se borran con los datos del sitio. El link para seguir en otro equipo guarda todo después del `#`, así que no pasa por ningún servidor. La página solo se conecta a YouTube, a LRCLIB para las letras, y a MusicBrainz y Cover Art Archive para las carátulas.

## Archivos

- `index.html`, `css/` y `js/`: la página. No necesita compilarse.
- `js/escucha.js` y `js/oido.js`: la red pequeña que oye la voz. Se entrenó con [JamendoLyrics](https://huggingface.co/datasets/jamendolyrics/jamendolyrics), un banco abierto de canciones y letras; aquí no van ni las canciones ni las letras.
- `fuentes/`: tipos de letra libres, con sus licencias en `fuentes/LICENCIAS.txt`.
- `audio/demo.mp3`: canción de muestra hecha para esta página.
