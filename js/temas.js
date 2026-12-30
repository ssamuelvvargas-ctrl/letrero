'use strict';
/* Letrero: de qué habla cada línea. Si la letra dice «amanecer» sale su emoji y un amanecer detrás.
   Cada renglón de la tabla:  emojis | escena | cómo se mueve el emoji | peso | nombre | palabras
     - un asterisco al final vale por cualquier terminación (amanec* = amanecer, amaneció…)
     - con peso 1 sale solo el emoji, para que el fondo no cambie a cada rato
     - la escena es un efecto (paisajes.js, efectos.js) o una hecha con los emojis: flota, cruza, estampa */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, azar, sale, suave, rebote, pieza, pon, lienzo, degradado } = LT;
  const TAU = Math.PI * 2;

  const TABLA = `
# Cielo y clima
🌅|amanecer|sube|3|Amanecer|amanec*,alba,albas,aurora,auroras,buenos dias,nuevo dia,sale el sol,salga el sol,salio el sol,saldra el sol,sunrise,dawn,amanhecer
🌇|atardecer|mece|3|Atardecer|atardec*,ocaso*,crepusculo*,puesta de sol,puestas de sol,cae el sol,cayo el sol,sunset,sunsets,por do sol
☀️ 🌞|sol|gira|3|Sol|sol,soles,solecito,solazo,rayo de sol,rayos de sol,rayito de sol,luz del sol,solead*,verano,veranos,sun,sunny,sunshine,sunlight,summer
🌧️ ☔|lluvia|mece|3|Lluvia|lluvia,lluvias,lluvios*,llov*,lluev*,aguacero*,chubasco*,diluvio*,mojad*,mojar*,mojan*,moja,mojas,mojo,gota,gotas,gotera*,paraguas,rain,rains,rainy,raining,raindrop*,umbrella,chuva*,chovendo
⛈️ ⚡|tormenta|tiembla|3|Tormenta|tormenta,tormentas,trueno*,relampag*,tempestad*,rayo,rayos,huracan*,ciclon*,tornado*,storm*,thunder*,lightning,hurricane*
❄️ ☃️|nieve|gira|3|Nieve|nieve,nevado,nevada,nevados,nevando,nieva,copos,invierno*,polo norte,snow*,winter*,neve
🥶 🧊|nieve|tiembla|2|Frío|frio,fria,frios,frias,friito,frialdad,hielo*,helada,heladas,congel*,escalofrio*,cold,freezing,frozen,ice,icy
🌬️ 🍃|viento|mece|2|Viento|viento*,brisa*,ventarron*,sopla,soplo,soplar,soplando,wind,winds,windy,breeze,vento
☁️ ⛅|nubes|flota|2|Nubes|nube,nubes,nublad*,cloud*,nuvem,nuvens
☁️ 🕊️|nubes|flota|2|Cielo|cielo,cielos,paraiso*,sky,skies,heaven*,paradise,ceu
🌈|arcoiris|mece|3|Arcoíris|arcoiris,arco iris,rainbow*
🌙 🌕|luna|mece|3|Luna|luna,lunas,lunita,moon,moonlight,lua,luar
🌙 🌃|luna|mece|2|Noche|noche,noches,nochecita,anoche,medianoche,madrugada*,oscuridad,night,nights,tonight,midnight,darkness,noite*
⭐ 🌟|fugaces|gira|3|Estrellas|estrella,estrellas,estrellita*,lucero*,constelacion*,cielo estrellado,noche estrellada,star,stars,starlight,estrela*
🌠|fugaces|flota|3|Estrella fugaz|estrella fugaz,estrellas fugaces,pide un deseo,pido un deseo,pedir un deseo,shooting star*
🪐 🚀|espacio|mece|3|Espacio|universo*,galaxia*,cosmos,cosmic*,planeta*,marte,venus,espacial,astronauta*,cohete*,nave espacial,ovni*,extraterrestre*,marcian*,saturno,jupiter,galaxy,universe,planet*,rocket*,outer space
🔥|llamas|tiembla|3|Fuego|fuego*,fogata*,llamarada*,en llamas,candela,candelas,incendi*,arde,arden,arder,ardiendo,ardiente*,quema,quemas,queman,quemar*,quemando,quemo,quemame,encend*,enciend*,prende,prendo,prendid*,prendio,fire,fires,burn*,flame*,fogo
🥵 🔥|llamas|tiembla|2|Calor|calor,calores,calorcito,caliente*,calent*,sudor*,sudar,sudando,sudad*,suda,sudo,heat,sweat*,hot
💨|humo|flota|2|Humo|humo,humareda*,niebla*,neblina*,fumar*,fuma,fumo,fumando,smoke*,smoking,fog,foggy
✨ 💡|brillos|gira|2|Luz|luz,luces,lucecita*,ilumin*,alumbr*,resplandor*,destell*,brilla,brillas,brillan,brillar*,brillando,brillo,luciernaga*,light,lights,shine*,shining,glow*,sparkl*
# Naturaleza
🌊|mar|mece|3|Mar|mar,mares,ola,olas,oleaje*,marea,mareas,oceano*,sumerg*,bucear*,nadar*,nadando,nado,ocean*,waves,swim*
🏖️ 🏝️|mar|mece|3|Playa|playa,playas,playit*,arena,orilla,orillas,palmera*,isla,islas,islita*,malecon*,caribe,vacacion*,beach*,island*,praia*
💧 💦|burbujas|salta|2|Agua|agua,aguas,rio,rios,cascada*,manantial*,sed,sediento*,laguna*,lago,lagos,piscina*,water,river*,lake*,pool
⛵ ⚓|mar|mece|3|Barco|barco,barcos,barquito*,velero*,bote,botes,naveg*,marinero*,capitan,ancla,anclas,boat*,ship,ships,sail*,barca*
🌹 🌸 🌺|petalos|mece|3|Flores|flor,flores,florecita*,floreci*,florece*,rosa,rosas,rosal*,clavel*,jardin,jardines,primavera*,petalo*,orquidea*,tulipan*,margaritas,flower*,rose,roses,blossom*
🌻|petalos|gira|3|Girasol|girasol*,sunflower*
🍂 🍁|hojas|mece|3|Otoño|otoño*,hoja,hojas,hojarasca,hojas secas,autumn,leaves
🌳 🌴|hojas|mece|2|Árboles|arbol,arboles,arbolito*,bosque*,selva*,raiz,raices,ramas,forest*,tree,trees,jungle*
⛰️ 🏔️|montanas|mece|3|Montaña|montaña*,cordillera*,cerro,cerros,cumbre*,cima,cimas,mountain*
🌋|llamas|tiembla|3|Volcán|volcan*,lava,erupcion*,volcano*
🌎 🌍|espacio|gira|1|Mundo|mundo,mundos,planeta tierra,globo terraqueo,world,mundo entero
🏜️ 🌵|sol|mece|3|Desierto|desierto*,oasis,cactus,desert,deserts
🌑|luna|gira|3|Eclipse|eclipse*
⚡|rayos|tiembla|2|Electricidad|electric*,electriz*,chispa*,voltaje
# Amor y ánimo
❤️ 💖 💘|corazones|late|2|Amor|amor,amores,amorcito*,amar,amarte,amarme,amarnos,amarla,amarlo,amame,amado,amada,amandote,amandonos,te amo,te ame,te amare,te quiero,te quise,te adoro,adorarte,cariño*,love,loves,loved,lovers,lovely,amour,saudade*
❤️ 💓|corazones|late|3|Corazón|corazon*,latido*,late,laten,latiendo,palpit*,heart,hearts,heartbeat*,coracao,coracoes
😍 🥰|corazones|late|3|Enamorado|enamor*,flechazo*,cupido*,crush
💔|gotas|tiembla|3|Corazón roto|corazon roto,corazon partido,corazon partio,corazones rotos,me partiste,me rompiste,rompiste,rompieron,roto,rota,rotos,rotas,herida,heridas,herido,herirme,lastim*,dolor*,duele*,dolio,me duele,heartbreak*,broken,pain
💋 😘|estampa|salta|3|Beso|beso,besos,besit*,besote*,besar*,besame*,besa,besas,besan,besando*,bese,beses,besaste,besaron,kiss*,beijo*,beijar,beija
🤗|corazones|mece|2|Abrazo|abrazo,abrazos,abraza*,abracit*,abrace,hug,hugs,hugging,abraco*
🥰|corazones|late|1|Cariño|baby,babe,bebecit*,mi cielo,mi vida,mi reina,mi rey,mi amor,sweetheart,darling
😢 😭|gotas|tiembla|3|Llorar|llor*,lagrima*,llanto*,sollo*,cry,cries,crying,cried,tears,teardrop*,chorar,chorando
😔 🥀|gotas|mece|2|Tristeza|triste,tristes,tristeza*,tristement*,melancol*,sufr*,soledad,sad,sadness,lonely
😄 🥳|confeti|salta|3|Felicidad|feliz,felices,felicidad*,alegr*,contento,contenta,happy,happiness,joy
😊 😁|brillos|salta|2|Sonrisa|sonrisa*,sonri,sonrie*,sonreir*,sonriendo,sonrio,risa,risas,reir*,riendo*,rie,ries,rien,rei,me rio,carcajada*,smile*,smiling,laugh*,sorriso*
😍 ✨|brillos|late|1|Belleza|bella,bellas,bello,hermosa,hermosas,hermoso,hermosura,linda,lindas,lindo,preciosa,preciosas,precioso,preciosura,bonita,bonitas,bonito,guapa,guapas,guapo,belleza*,beautiful,pretty,gorgeous
🤪 😜|flota|gira|1|Locura|loco,loca,locos,locas,loquito*,loquita*,locura*,enloquec*,crazy,insane,louco,louca
👀|flota|mece|1|Mirada|ojo,ojos,ojitos,ojazos,mirada*,mirar*,mirame*,miras,mirando*,eyes,olhar,olhos
👄|flota|late|1|Labios|boca,bocas,boquita*,labio,labios,lips
😱 😨|flota|tiembla|2|Miedo|miedo*,susto*,asust*,terror*,pesadilla*,scared,scary,fear,afraid,nightmare*,medo
😡|llamas|tiembla|2|Rabia|rabia*,enoj*,furia*,furios*,odio,odios,odiar*,odiarte,te odio,angry,anger,hate
🤥|flota|mece|1|Mentira|mentira*,mentir*,mentiros*,miente,mientes,mienten,miento,mintio,mintiendo,lie,lies,liar,lying
🤫|flota|mece|1|Silencio|silencio*,secreto,secretos,callad*,callar,callate,calla,quiet,silence,secret,secrets
💭 🤔|nubes|flota|1|Pensar|pienso,piensas,piensa,piensen,pensar*,pensando*,pensamiento*,pense,thinking,thoughts
💭|nubes|flota|1|Recuerdos|recuerdo,recuerdos,recuerda*,recordar*,recordando*,nostalgi*,memorias,remember,memories
😴 💤|luna|mece|2|Sueños|sueño,sueños,sueña,sueñas,sueñan,sueñe,soñar*,soñando*,soñe,soñaba*,soñador*,dormir*,dormid*,durmiendo*,duerme*,duermo,duermes,duerma,insomnio*,dream,dreams,dreaming,sleep,sleeping,sonho*,sonhar
😇 👼|nubes|flota|2|Ángel|angel,angeles,angelit*,angelical*,angels,anjo,anjos
😈 👿|llamas|tiembla|3|Diablo|diabl*,demoni*,infierno*,satanas,lucifer,devil*,demon,demons,hell,inferno
👻|humo|flota|2|Fantasma|fantasma*,ghost,ghosts
💀|humo|tiembla|2|Calavera|calavera*,esqueleto*,skull*,skeleton*
🎃 🦇|luna|mece|3|Halloween|halloween,calabaza*,murcielago*,bats
🧛|luna|mece|3|Vampiro|vampir*
🧟|humo|mece|3|Zombi|zombi*
👹|humo|tiembla|2|Monstruo|monstruo*,monster*
🤖|brillos|tiembla|3|Robot|robot*
🤡 🎪|fiesta|gira|2|Payaso|payaso*,circo*,clown*,circus
🧪|humo|tiembla|2|Veneno|veneno*,toxic*,poison*
✨ 🔮|brillos|gira|2|Magia|magia*,magica,magicas,magico,magicos,hechizo*,embruj*,bruja,brujas,brujo,brujeria,magic,magical,spell
👑|brillos|salta|3|Corona|corona,coronas,coronad*,rey,reyes,reina*,princesa*,principe*,king,kings,queen,queens,princess,crown
💪|flota|late|1|Fuerza|fuerte,fuertes,fuerza,fuerzas,strong,strength,stronger
🍀|flota|gira|2|Suerte|suerte*,suertud*,trebol*,afortunad*,lucky,luck
♾️|espacio|gira|2|Infinito|infinito*,infinita*,para siempre,por siempre,infinity,forever
☮️ 🕊️|nubes|flota|2|Paz|paz,peace
🤝|flota|mece|1|Amistad|amigo*,amiga*,amistad*,friend*,parcero*
🧠|flota|late|1|Mente|mente,cabeza,cerebro,mind,brain
🤒|llamas|tiembla|2|Fiebre|fiebre*,fever*
🩹|flota|mece|2|Curar|cura,curar*,curame,remedio*,medicina*,doctor,doctora,hospital*,heal,healing
🏃|cruza|salta|2|Correr|correr*,corro,corre,corres,corriendo,corri,run,running,runaway
🤸|flota|gira|2|Saltar|salta,saltar*,saltando,brinca,brincar*,brincando,brinco,jump,jumping
🙌 👏|flota|salta|2|Manos arriba|manos arriba,manos al aire,las palmas,aplaus*,aplaud*,hands up,clap*
💯|flota|late|1|Cien|cien,al cien,al 100,100,hundred
👋|flota|mece|1|Saludo|adios,chao,me voy,te vas,te fuiste,se fue,despedi*,hasta luego,hasta nunca,hola,goodbye,bye,hello
🙏|nubes|flota|2|Fe|rezo,reza,rezar*,rezando,rezandole,oracion*,orar,bendic*,bendit*,bendig*,dios mio,gracias a dios,milagro*,pray*,blessed,amen,miracle*
# Fiesta y música
💃 🕺|disco|salta|3|Baile|bail*,danza,danzas,danzar*,danzando,perreo*,perrea*,perrear*,reggaeton*,reguet*,salsa,bachata*,cumbia*,merengue*,vallenato*,mambo*,dembow,dance*,dancing,dançar,dancar
🎉 🥳|fiesta|salta|3|Fiesta|fiesta*,fiestero*,rumba*,rumbe*,parranda*,farra*,carnaval*,discotec*,la disco,pachanga*,party*,partying,festa*,club
🎆 🎇|fuegos|gira|3|Celebrar|fuegos artificiales,año nuevo,celebr*,fireworks,pirotecnia
🎵 🎶|musica|salta|2|Música|musica*,cancion*,melodia*,ritmo*,canta,cantas,cantan,cantar*,cantando*,cante,cantame,canto,coro,coros,serenata*,music,musical,song,songs,sing,singing,melody,rhythm,cancoes
🎸|musica|mece|3|Guitarra|guitarra*,guitar,guitars,rockanrol,rock and roll,requinto*
🎹|musica|mece|3|Piano|piano,pianos,teclado
🥁|musica|tiembla|3|Tambor|tambor*,bongo*,timbal*,drum,drums
🎺 🎷|musica|mece|3|Trompeta|trompeta*,saxofon*,saxo,trombon*,trumpet*,mariachi*
🎻|musica|mece|3|Violín|violin*
🎤|musica|mece|3|Micrófono|microfono*,karaoke,microphone,mic
📻|musica|tiembla|2|Radio|radio,radios
🔊|musica|tiembla|2|Parlante|parlante*,bocina*,altavoz,volumen,sube el volumen,speaker,speakers,bass
🎧|musica|mece|2|DJ|dj,audifono*,headphones
🍻 🥂|burbujas|mece|2|Brindis|cerveza*,birra*,trago,tragos,brind*,borrach*,emborrach*,copa,copas,botella*,champan*,champaña*,tequila*,ron,whisky*,whiskey,vodka,aguardiente*,guaro,vino tinto,copa de vino,licor*,beer*,wine,drunk,drink*,bottle*,champagne,cachaca
☕|humo|mece|2|Café|cafe,cafecito*,cafetal*,coffee
🎈|globitos|flota|3|Globo|globo,globos,balloon*
🎂 🎈|globitos|salta|3|Cumpleaños|cumpleaños,cumple,torta,pastel,piñata*,birthday*
🎁|confeti|salta|2|Regalo|regalo,regalos,regalar*,gift,gifts,present
🎄 🎅|nieve|mece|3|Navidad|navidad*,navideñ*,nochebuena,villancico*,papa noel,santa claus,christmas,xmas
🏆|confeti|salta|3|Ganar|campeon*,trofeo*,victoria*,triunf*,medalla*,ganamos,gane,champion*,winner*,winning
# Cosas
💵 💰 🤑|billetes|salta|3|Dinero|dinero*,billete*,plata,platica,cash,millon*,dolar*,euros,pesos,moneda*,fortuna,fajo*,money,dollar*,rich,dinheiro,chavos
🪙 ✨|brillos|gira|2|Oro|oro,oros,dorado,dorada,dorados,doradas,tesoro*,gold,golden,treasure*
💎|brillos|gira|3|Diamante|diamante*,joya,joyas,brillantes,cristal,cristales,rubi*,esmeralda*,diamond*,jewel*
💍|brillos|gira|3|Boda|anillo*,boda,bodas,casarme,casarnos,casarte,casados,casada,casado,casamiento,matrimoni*,altar,ring,rings,wedding,marry
📱 📞|flota|tiembla|2|Teléfono|telefono*,celular*,llamada*,llamame,te llamo,te llame,me llamas,me llamaste,me llamabas,llamarte,llamarme,textea*,texteo,mensaje*,chat,chats,chatear*,whatsapp,contesta*,contestas,phone*,call me,called me,texting
💌 ✉️|flota|mece|2|Carta|carta,cartas,cartita*,letters
📸|estampa|salta|3|Foto|foto,fotos,fotico*,fotografia*,camara*,retrato*,selfie*,instagram,photo*,camera*,picture,pictures
⏰ ⌛|reloj|tiembla|2|Reloj|reloj*,hora,horas,minuto*,segundo,segundos,tic tac,eternidad,clock*,hours,minutes,seconds
⏳|reloj|mece|1|Tiempo|tiempo,tiempos
🔑 🔒|flota|mece|2|Llave|llave,llaves,candado*,cerradura*,key,keys,locked
🚪|flota|mece|1|Puerta|puerta,puertas,door,doors
🏠|flota|salta|1|Casa|casa,casas,casita*,hogar*,home,house
🛏️|luna|mece|1|Cama|cama,camas,sabana,sabanas,almohada*,colchon*,cobija*,bed,pillow*
✍️ 📖|flota|mece|1|Escribir|escrib*,poema*,poesia*,poeta*,verso*,cuaderno*,lapiz,libro,libros,cuento,cuentos,novela*,write,writing,poem*,book,books
🎬 🍿|flota|mece|2|Película|pelicula*,cine,cines,telenovela*,netflix,movie*,film,films,cinema
🎮|flota|tiembla|2|Videojuego|videojuego*,nintendo,playstation,game over,gamer
🎯 🎲|flota|gira|1|Juego|juego,juegos,jugar*,jugando,juegas,jugaste,game,games
🧸|flota|mece|2|Juguete|peluche*,juguete*,muñeca,muñecas,toy,toys,doll,dolls
🧲|flota|tiembla|2|Imán|iman,imanes,magnet*
🪞|brillos|mece|2|Espejo|espejo*,mirror*,reflejo*
🪟|flota|mece|1|Ventana|ventana,ventanas,window,windows
🕯️|brasas|tiembla|2|Vela|vela,velas,velita*,candle*
🎲 🃏|flota|gira|2|Apuesta|apuesta*,apuesto,apostar*,casino*,dados,ruleta*,gamble,dice,casino
💣 💥|estampa|tiembla|3|Explosión|bomba,bombas,explot*,explosi*,dinamita*,boom,bum,bomb,bombs,explode*
🥊|estampa|tiembla|3|Boxeo|boxeo,boxeador*,nocaut,knockout,knock out,pelea,peleas
⚽|cruza|gira|3|Fútbol|futbol*,gol,goles,golazo*,balon,balones,cancha*,estadio*,soccer,football
💄 💅|flota|mece|2|Maquillaje|labial,pintalabios,maquill*,uñas,lipstick,makeup
👠 👗|flota|mece|2|Vestido|vestido,vestidos,vestidito*,tacon,tacones,falda,faldas,minifalda*,heels,dress
👟|cruza|salta|2|Tenis|zapato*,zapatilla*,sneaker*,shoes
😎 🕶️|sol|mece|2|Gafas|gafas,lentes,sunglasses
🤠|flota|mece|2|Vaquero|sombrero*,vaquer*,cowboy*,cowgirl*,ranchero*
# Viajes y lugares
🚗 🏎️|cruza|tiembla|3|Carro|carro,carros,carrito*,auto,autos,coche*,volante,manej*,conduc*,carretera*,autopista*,gasolina,lamborghini,ferrari,taxi*,car,cars,drive,driving,highway,road,roads
🏍️|cruza|tiembla|3|Moto|moto,motos,motora*,motociclet*,motorcycle*
🚲|cruza|mece|3|Bicicleta|bicicleta*,bici,bicis,bicycle*
🚂|cruza|tiembla|3|Tren|tren,trenes,vagon*,estacion del tren,train,trains
✈️ 🧳|cruza|flota|3|Avión|avion,aviones,avioneta*,aeropuerto*,aterriz*,despeg*,maleta*,viaje,viajes,viajar*,viajando,viajo,viajemos,pasaporte*,plane,planes,airplane*,airport*,travel*,jet
🕊️ 🦅|nubes|flota|2|Volar|volar*,vuela,vuelas,vuelan,vuelo,vuelos,volando,vuele,volamos,alas,fly,flying,flies,wings,voar,voando
🌆 🏙️|ciudad|mece|2|Ciudad|ciudad*,calle,calles,callejon*,barrio*,avenida*,edificio*,semaforo*,rascacielo*,esquina,esquinas,city,cities,street,streets,downtown
🌉|ciudad|mece|2|Puente|puente*,bridge*
🗺️ 🧭|flota|mece|2|Camino|camino,caminos,sendero*,rumbo,destino,destinos,mapa,mapas,brujula*,journey,path
🇨🇴|flota|mece|3|Colombia|colombia*,bogota,medellin,barranquilla,cartagena,parce,paisa,paisas
🇵🇷|flota|mece|3|Puerto Rico|puerto rico,borinquen*,boricua*,san juan
🇲🇽|flota|mece|3|México|mexico,mexican*
🇩🇴|flota|mece|3|Dominicana|dominican*,santo domingo,quisqueya*
🇻🇪|flota|mece|3|Venezuela|venezuel*,caracas
🇦🇷|flota|mece|3|Argentina|argentin*,buenos aires
🇨🇺|flota|mece|3|Cuba|cuba,cuban*,habana
🇪🇸|flota|mece|3|España|españa,español*,madrid,barcelona,sevilla
🇵🇦|flota|mece|3|Panamá|panama,panameñ*
🇧🇷|flota|mece|3|Brasil|brasil*,rio de janeiro,sao paulo,brazil*
🗼|ciudad|mece|3|París|paris,torre eiffel
🗽|ciudad|mece|3|Nueva York|nueva york,new york,manhattan,nuyorican*
# Animales
🦋|mariposas|aletea|3|Mariposa|mariposa*,butterfl*,borboleta*
🕊️ 🐦|nubes|flota|2|Pájaro|pajaro*,pajarit*,paloma*,ave,aves,golondrina*,gaviota*,canario*,colibri*,ruiseñor*,bird,birds,dove*
🦅|nubes|flota|3|Águila|aguila*,condor*,halcon*,eagle*
🐶|cruza|salta|2|Perro|perro,perros,perrit*,cachorr*,dog,dogs,puppy
🐱|flota|mece|2|Gato|gato,gata,gatos,gatas,gatit*,cat,cats,kitty,kitten*
🦁|flota|tiembla|3|León|leon,leona,leones,leonas,lion*
🐯|flota|tiembla|3|Tigre|tigre,tigres,tigresa*,tiger*,pantera*,jaguar*
🐺|luna|mece|3|Lobo|lobo,loba,lobos,lobas,aullar,aullando,aullido*,wolf,wolves
🐎|cruza|salta|3|Caballo|caballo,caballos,caballito*,yegua*,potro*,galop*,horse,horses
🐍|flota|mece|3|Serpiente|serpiente*,culebra*,cobra,cobras,vibora*,snake*
🐝|flota|tiembla|3|Abeja|abeja*,abejit*,colmena*,bee,bees
🐟 🐠|burbujas|mece|3|Pez|pez,peces,pececit*,pescad*,pescar,acuario*,fish,fishes
🐬|mar|salta|3|Delfín|delfin*,dolphin*
🐳|mar|mece|3|Ballena|ballena*,whale*
🦈|mar|mece|3|Tiburón|tiburon*,shark*
🧜‍♀️|mar|mece|3|Sirena|sirena*,mermaid*
🐂|cruza|salta|3|Toro|toro,toros,torero*,buey*
🐓|flota|salta|3|Gallo|gallo,gallos,gallito*,gallina*,pollito*,rooster*
🐵|flota|salta|3|Mono|mono,monos,monito*,monkey*
🐻|flota|mece|3|Oso|oso,osos,osito*,teddy bear,bears
🐰|cruza|salta|3|Conejo|conejo*,conejit*,bunny,rabbit*
🐭|cruza|tiembla|3|Ratón|raton,ratones,ratoncit*,mouse
🐢|cruza|mece|3|Tortuga|tortuga*,turtle*
🦆|cruza|mece|3|Pato|patito*,duck,ducks
🦉|luna|mece|3|Búho|buho*,lechuza*,owl,owls
🕷️ 🕸️|flota|mece|3|Araña|araña*,telaraña*,spider*
🐉|llamas|mece|3|Dragón|dragon,dragones,dragons
🦄|arcoiris|salta|3|Unicornio|unicornio*,unicorn*
🦖|cruza|salta|3|Dinosaurio|dinosaurio*,dinosaur*
# Comida y bebida
🍯|flota|mece|3|Miel|miel,mieles,honey
🍬 🍭|flota|gira|2|Dulce|dulce,dulces,dulcit*,dulzura*,caramelo*,azucar*,bombon*,chupeta*,candy,sugar,sweet
🍫|flota|mece|3|Chocolate|chocolate*,cacao
🍦|flota|mece|3|Helado|helado,helados,heladito*,ice cream,paleta,paletas
🍓|flota|mece|3|Fresa|fresa*,strawberr*
🍒|flota|mece|3|Cereza|cereza*,cherry,cherries
🥭|flota|mece|3|Mango|mango,mangos,maracuya*
🍎|flota|mece|3|Manzana|manzana*,apple,apples
🍋|flota|mece|3|Limón|limon*,lemon*
🍉|flota|mece|3|Sandía|sandia*,patilla,watermelon*
🥥 🍍|mar|mece|3|Coco|coco,cocos,piña,piñas,coconut*,pineapple*
🍌|flota|mece|3|Banano|banano*,banana*,platano*
🍇|flota|mece|3|Uvas|uva,uvas,viñedo*,grapes
🌶️|llamas|tiembla|3|Picante|picante*,chile,chiles,aji,jalapeño*,spicy,pepper
🍕|flota|gira|3|Pizza|pizza*
🍞 🍽️|flota|mece|2|Pan|pan,panes,hambre,cena,cenar,desayuno*,almuerzo*,bread,hungry,dinner
`;

  /* ---------- Leer la tabla ---------- */
  const plano = s => String(s || '').toLowerCase().normalize('NFD').replace(/n\u0303/g, 'ñ').replace(/[\u0300-\u036f]/g, '');
  // frases que llevan una de esas palabras pero hablan de otra cosa
  const IGNORA = ['todo el mundo', 'dado que', 'too late', 'so late', 'late night', 'late at night', 'late tonight', 'running late', 'it s late', 'por si las moscas', 'de la noche a la mañana', 'a mi manera', 'can t bear'];
  const temas = [], porId = new Map(), exactas = new Map(), prefijos = new Map(), frases = [], porEmoji = new Map(), limpio = x => x.replace(/\uFE0F/g, '');
  LT.gruposTema = [];
  for (const r of TABLA.trim().split('\n')) {
    if (r[0] === '#') { LT.gruposTema.push([r.slice(2), []]); continue; }
    const [emojis, escena, mueve, peso, nombre, palabras] = r.split('|'), id = plano(nombre).replace(/[^a-zñ]+/g, '-');
    const tema = { id, nombre, emojis: emojis.split(' '), escena, mueve, peso: +peso };
    temas.push(tema);
    porId.set(id, tema);
    LT.gruposTema[LT.gruposTema.length - 1][1].push(tema);
    tema.emojis.forEach(x => { if (!porEmoji.has(limpio(x))) porEmoji.set(limpio(x), tema); });
    for (const w of palabras.split(',')) {
      if (w.includes(' ')) frases.push([w.replace('*', ''), tema]);
      else if (w.endsWith('*')) { const p = w.slice(0, -1), k = p.slice(0, 3); if (!prefijos.has(k)) prefijos.set(k, []); prefijos.get(k).push([p, tema]); } else if (!exactas.has(w)) exactas.set(w, tema);
    }
  }
  IGNORA.forEach(f => frases.push([f, null]));
  frases.sort((a, b) => b[0].length - a[0].length);
  prefijos.forEach(l => l.sort((a, b) => b[0].length - a[0].length));
  LT.temas = temas;
  LT.temaPorId = id => porId.get(id);

  /* Qué temas nombra un texto, en el orden en que aparecen. */
  const leidos = new Map();
  LT.temasDe = texto => {
    if (leidos.has(texto)) return leidos.get(texto);
    let s = ' ' + plano(texto).replace(/[^a-zñ0-9]+/g, ' ').trim() + ' ';
    const r = [];
    for (const [f, tema] of frases) { const i = s.indexOf(' ' + f + ' '); if (i >= 0) { if (tema) r.push([i, tema]); s = s.slice(0, i + 1) + '-'.repeat(f.length) + s.slice(i + 1 + f.length); } }
    for (const m of s.matchAll(/[a-zñ0-9]+/g)) {
      const w = m[0], e = exactas.get(w) || ((prefijos.get(w.slice(0, 3)) || []).find(x => w.startsWith(x[0])) || [])[1];
      if (e) r.push([m.index, e]);
    }
    const vistos = new Set(), lista = r.sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(x => !vistos.has(x.id) && vistos.add(x.id));
    leidos.set(texto, lista);
    return lista;
  };

  const partes = s => (typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : Array.from(s)).filter(x => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(x));
  LT.esEmoji = s => partes(s).length > 0;
  // la misma línea saca siempre el mismo emoji, aunque el tema tenga varios
  const cual = (tema, texto) => { let h = 0; for (const x of plano(texto)) h = (h * 31 + x.charCodeAt(0)) % 9973; const l = tema.emojis.filter(LT.hayEmoji); return (l.length ? l : tema.emojis)[Math.floor(azar(h, 601) * (l.length || tema.emojis.length))]; };
  const deTema = (tema, texto) => ({ temas: [tema], iconos: [{ x: cual(tema, texto), mueve: tema.mueve }], escena: tema.peso > 1 ? tema.escena : '', emojis: tema.emojis });
  /* Lo que sale con una línea. `dib` es lo que eligió la persona: 'no', '#lluvia' o un emoji; vacío es automático. */
  LT.dibujosDe = (texto, dib) => {
    if (dib === 'no') return null;
    if (dib && dib[0] === '#') { const t = porId.get(dib.slice(1)); if (t) return { ...deTema(t, texto), escena: t.escena }; }
    if (dib) {
      const l = partes(dib).slice(0, 3), t = l.length && porEmoji.get(limpio(l[0]));
      if (l.length) return { temas: t ? [t] : [], iconos: l.slice(0, 2).map(x => ({ x, mueve: (porEmoji.get(limpio(x)) || {}).mueve || 'mece' })), escena: t ? t.escena : 'flota', emojis: l };
    }
    const l = LT.temasDe(texto);
    if (!l.length) return null;
    // manda el tema de más peso; entre iguales, el último que se nombra
    const a = l.reduce((x, y) => (y.peso >= x.peso ? y : x)), b = l.find(x => x !== a && x.peso > 1 && x.emojis[0] !== a.emojis[0]), r = deTema(a, texto);
    if (b) { r.temas.push(b); r.iconos.push({ x: cual(b, texto), mueve: b.mueve }); }
    return r;
  };

  /* Le pone a cada línea ya preparada sus emojis y arma los tramos de cada escena. */
  LT.ponTemas = (lineas, segun) => {
    const escenas = [];
    if (!segun) return escenas;
    for (const l of lineas) {
      const d = LT.dibujosDe(l.texto, l.dib);
      if (!d) continue;
      if (segun !== 'fondo') l.iconos = d.iconos;
      if (segun === 'emojis' || !d.escena) continue;
      const u = escenas[escenas.length - 1], t0 = Math.max(0, l.t - 0.12), clave = d.escena + (CON_EMOJI[d.escena] ? d.emojis.join() : '');
      if (u && t0 < u.t1 + 2.2 && u.clave === clave) { u.t1 = Math.max(u.t1, l.fin, l.t + 4.6); continue; }
      if (u) u.t1 = Math.min(u.t1, t0 + 0.6);
      escenas.push({ id: d.escena, clave, emojis: d.emojis, t0, t1: Math.max(l.fin, l.t + 4.6), n: l.n + 1 });
    }
    return escenas;
  };

  /* ---------- Emojis ---------- */
  const FUENTE = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif', medidas = new Map();
  /* Cada sistema los dibuja distinto y no todos están en todos: se mide uno y, si sale en blanco y negro o vacío, no se usa. */
  const medir = x => {
    if (medidas.has(x)) return medidas.get(x);
    const N = 96, k = lienzo(N * 1.6, N * 1.6), q = k.getContext('2d', { willReadFrequently: true });
    q.font = `${N}px ${FUENTE}`; q.textAlign = 'center'; q.textBaseline = 'middle';
    q.fillText(x, k.width / 2, k.height / 2);
    const d = q.getImageData(0, 0, k.width, k.height).data;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, color = 0;
    for (let y = 0; y < k.height; y += 2) for (let a = 0; a < k.width; a += 2) { const i = (y * k.width + a) * 4; if (d[i + 3] < 40) continue; if (a < x0) x0 = a; if (a > x1) x1 = a; if (y < y0) y0 = y; if (y > y1) y1 = y; if (Math.max(d[i], d[i + 1], d[i + 2]) > 60) color++; }
    const w = x1 - x0, h = y1 - y0, r = x1 < 0 || color < 12 || w > N * 1.45 ? null : { z: N / Math.max(w, h), dx: ((x0 + x1) / 2 - k.width / 2) / N, dy: ((y0 + y1) / 2 - k.height / 2) / N };
    medidas.set(x, r);
    return r;
  };
  LT.hayEmoji = x => !!medir(x);
  const estampa = (x, px, lado) => { const m = medir(x), k = lienzo(lado, lado), q = k.getContext('2d'), f = px * m.z; q.font = `${f}px ${FUENTE}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(x, lado / 2 - m.dx * f, lado / 2 - m.dy * f); return k; };
  /* Un emoji de tamaño d, suelto o como calcomanía con borde blanco. */
  const emoji = LT.emoji = (S, x, d, borde) => {
    if (!medir(x)) return null;
    d = Math.round(d / U) * U;
    return pieza(`emoji${x}|${Math.round(d)}|${borde ? 1 : 0}`, S, d * 1.3, d * 1.3, (g, a) => {
      const lado = Math.ceil(a * S), k = estampa(x, d * S * (borde ? 0.94 : 1), lado);
      if (borde) {
        const m = lienzo(lado, lado), q = m.getContext('2d'), r = d * S * 0.055;
        for (let j = 0; j < 20; j++) q.drawImage(k, Math.cos(j / 20 * TAU) * r, Math.sin(j / 20 * TAU) * r);
        q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, lado, lado);
        g.save(); g.shadowColor = 'rgba(0,0,0,.42)'; g.shadowBlur = d * S * 0.09; g.shadowOffsetY = d * S * 0.045; g.drawImage(m, 0, 0, a, a); g.restore();
        g.drawImage(m, 0, 0, a, a);
      }
      g.drawImage(k, 0, 0, a, a);
    });
  };
  /* El emoji de la línea: entra con un brinco y se mueve mientras la cantan. */
  LT.pintaIcono = (c, e, ic, x, y, d, s, viva, giro = 0, late = 1) => {
    const p = emoji(e.S, ic.x, d, true);
    if (!p || s < 0.06) return;
    const { t } = e, f = viva ? 1 : 0, z = Math.max(0.001, rebote(lim((s - 0.06) / 0.42))) * late;
    let dy = 0, dx = 0, g = giro, zx = z, zy = z;
    if (ic.mueve === 'late') { const k = 1 + 0.15 * f * Math.max(0, Math.sin(t * 7)) ** 2; zx *= k; zy *= k; }
    if (ic.mueve === 'gira') g += Math.sin(t * 1.9) * 0.42 * f;
    if (ic.mueve === 'mece') g += Math.sin(t * 3.1) * 0.17 * f;
    if (ic.mueve === 'salta') { const k = Math.abs(Math.sin(t * 5.2)); dy = -k * d * 0.17 * f; zy *= 1 - (1 - k) * 0.1 * f; zx *= 1 + (1 - k) * 0.08 * f; }
    if (ic.mueve === 'flota') { dy = Math.sin(t * 2.4) * d * 0.09 * f; g += Math.sin(t * 1.6) * 0.08 * f; }
    if (ic.mueve === 'tiembla') { dx = Math.sin(t * 41) * d * 0.022 * f; g += Math.sin(t * 33) * 0.055 * f; }
    if (ic.mueve === 'aletea') zx *= 1 - 0.34 * f * (0.5 + 0.5 * Math.sin(t * 12));
    if (ic.mueve === 'sube') dy = (1 - sale(lim(s / 1.5))) * d * 0.45 + Math.sin(t * 2.2) * d * 0.04 * f;
    c.save();
    c.translate(x + dx, y + dy);
    c.rotate(g);
    c.scale(zx, zy);
    pon(c, p, 0, 0);
    c.restore();
  };

  /* ---------- Escenas ---------- */
  const ef = LT.efectos, CON_EMOJI = { flota: 1, cruza: 1, estampa: 1 };
  const tinte = (c, e, ...paradas) => { c.fillStyle = degradado(c, 0, 0, 0, e.H, ...paradas); c.fillRect(0, 0, e.W, e.H); };
  const escenas = {
    lluvia(c, e, z) {
      const p = LT.nube(e.S, '#C9D4E6', '#8C9BB8');
      tinte(c, e, 'rgba(38,62,110,.66)', 'rgba(60,110,160,.34)');
      ef.lluvia.dibuja(c, e, z * 1.15);
      for (let k = 0; k < 6; k++) pon(c, p, ((azar(k, 611) + e.t * 0.012) % 1) * (e.W + 46 * U) - 23 * U, (4 + azar(k, 612) * 6) * U, 0, 0.85 + azar(k, 613) * 0.5, 0.96);
    },
    nieve(c, e, z) {
      const { W, H, t } = e, q = sale(lim(e.desde / 2.2)), m = (e.hueco ? 0.05 : 0.085) * H;
      tinte(c, e, 'rgba(46,92,170,.62)', 'rgba(170,206,244,.46)');
      for (const [y, f, sem, color] of [[0.55, 6, 1, '#C9DDF5'], [1, 8, 3.4, '#F4F9FF']]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, H + 2); for (let k = 0; k <= 36; k++) { const u = k / 36; c.lineTo(u * W, H - m * q * (1.35 - y * 0.55) - m * 0.24 * Math.sin(u * f + sem)); } c.lineTo(W, H + 2); c.fill(); }
      ef.nieve.dibuja(c, e, z * 1.2);
      void t;
    },
    corazones(c, e, z) { tinte(c, e, 'rgba(255,60,120,.34)', 'rgba(190,20,90,.3)'); ef.corazones.dibuja(c, e, z * 1.2); },
    petalos(c, e, z) { tinte(c, e, 'rgba(255,150,196,.34)', 'rgba(255,196,220,.18)'); ef.petalos.dibuja(c, e, z * 1.5); },
    brillos(c, e, z) { tinte(c, e, 'rgba(255,190,60,.3)', 'rgba(255,120,60,.16)'); ef.brillos.dibuja(c, e, z * 1.35); },
    fugaces(c, e, z) { tinte(c, e, 'rgba(8,10,54,.82)', 'rgba(34,24,96,.56)'); ef.fugaces.dibuja(c, e, z * 1.3); },
    disco(c, e, z) { tinte(c, e, 'rgba(26,8,60,.62)', 'rgba(70,10,90,.44)'); ef.luces.dibuja(c, e, z * 0.8); ef.disco.dibuja(c, e, z * 1.2); },
    fiesta(c, e, z) { tinte(c, e, 'rgba(60,10,90,.42)', 'rgba(150,20,90,.26)'); ef.luces.dibuja(c, e, z * 0.6); ef.globitos.dibuja(c, e, z * 0.7); ef.confeti.dibuja(c, e, z * 1.3); },
    burbujas(c, e, z) { tinte(c, e, 'rgba(30,150,220,.36)', 'rgba(10,80,160,.42)'); ef.burbujas.dibuja(c, e, z * 1.3); },
    humo(c, e, z) { tinte(c, e, 'rgba(120,130,150,.26)', 'rgba(200,205,215,.2)'); ef.humo.dibuja(c, { ...e, t: e.t * 1.6 }, z * 1.3); },
    flota(c, e, z, a) {
      const N = Math.round(14 * z), l = a.emojis;
      for (let k = 0; k < N; k++) {
        const r = azar(k, a.n, 621), d = (7.5 + azar(k, 622) * 7) * U, alto = e.H + d * 2, y = e.H + d - (azar(k, a.n, 623) * alto + e.desde * (0.05 + r * 0.05) * 1920) % alto, x = ((k + 0.5) / N * 0.98 + (azar(k, a.n, 624) - 0.5) * 0.1) * e.W + Math.sin(e.t * (0.9 + r) + k) * 4 * U, p = emoji(e.S, l[k % l.length], d);
        if (p) pon(c, p, x, y, Math.sin(e.t * (1.1 + r) + k * 2) * 0.32, 1, 0.92);
      }
    },
    estampa(c, e, z, a) {
      const cada = 0.34 / z, l = a.emojis, u = e.hueco;
      if (l[0] === '📸' && e.desde < 0.6) { c.fillStyle = `rgba(255,255,255,${(0.5 * Math.exp(-e.desde * 6)).toFixed(3)})`; c.fillRect(0, 0, e.W, e.H); }
      for (let k = Math.max(0, Math.floor((e.desde - 2) / cada)); k <= e.desde / cada; k++) {
        const s = e.desde - k * cada, d = (11 + azar(k, a.n, 631) * 9) * U; let x = azar(k, a.n, 632) * e.W, y = azar(k, a.n, 633) * e.H;
        if (u && x > u.x - d / 2 && x < u.x + u.w + d / 2 && y > u.y - d / 2 && y < u.y + u.h + d / 2) y = azar(k, a.n, 634) > 0.5 ? u.y * azar(k, 635) : u.y + u.h + (e.H - u.y - u.h) * azar(k, 636);
        const p = emoji(e.S, l[k % l.length], d); if (p) pon(c, p, x, y, (azar(k, a.n, 637) - 0.5) * 1.1, Math.max(0.01, rebote(lim(s / 0.3))), lim((2 - s) / 0.6) * 0.95);
      }
    },
    cruza(c, e, z, a) {
      const { W, H } = e, u = e.hueco, sube = /✈|🚀/.test(a.emojis[0]), grande = 25 * U * (u ? 0.84 : 1), clave = `${W}x${H}|${e.version}|${e.linea}`;
      // pasa por las dos franjas donde menos tarjetas lo tapan
      if (a.clave2 !== clave) {
        a.clave2 = clave;
        const sitios = [], tapa = e.ocupa ? e.ocupa(e.linea) : [];
        for (let y = grande * 0.6 + 7 * U; y < H - grande * 0.5; y += 4 * U) {
          if (u && y > u.y - grande * 0.35 && y < u.y + u.h + grande * 0.35) continue;
          sitios.push([tapa.reduce((s, q) => s + Math.max(0, Math.min(y + grande * 0.4, q.y + q.h / 2) - Math.max(y - grande * 0.4, q.y - q.h / 2)) * q.w, 0) + azar(a.n, Math.round(y), 644) * U * U, y]);
        }
        sitios.sort((x, y) => x[0] - y[0]);
        const uno = sitios.length ? sitios[0][1] : H * 0.8, dos = (sitios.find(x => Math.abs(x[1] - uno) > grande * 0.9) || [0, uno])[1];
        a.carriles = [uno, dos];
      }
      for (let k = 0; k < 4; k++) {
        const dura = 2.5 + azar(k, a.n, 641) * 0.9, s = e.desde - k * 1.15; if (s < 0) continue;
        const q = (s % (dura + 0.8)) / dura; if (q > 1) continue;
        const d = Math.round(grande / U * (k % 2 ? 0.66 : 1)) * U, alto = a.carriles[k % 2], p = emoji(e.S, a.emojis[k % 2 && !sube ? a.emojis.length - 1 : 0], d); if (!p) continue;
        // casi todos los emojis que ruedan o corren miran a la izquierda; el avión sube hacia la derecha
        const x = sube ? mezcla(-d, W + d, q) : mezcla(W + d, -d, q), y = sube ? alto + H * 0.12 - q * H * 0.24 : alto - Math.abs(Math.sin(s * 9)) * d * 0.05;
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineCap = 'round';
        for (let j = 0; j < 4; j++) { const l = (10 + azar(j, k, 642) * 14) * U, yy = y + (j - 1.5) * d * 0.17, x1 = sube ? x - d * 0.55 : x + d * 0.55; c.lineWidth = (0.3 + azar(j, k, 643) * 0.4) * U; c.globalAlpha = 0.7; c.beginPath(); c.moveTo(x1, yy + (sube ? d * 0.12 : 0)); c.lineTo(x1 + (sube ? -l : l), yy + (sube ? d * 0.12 + l * H * 0.24 / W : 0)); c.stroke(); }
        c.globalAlpha = 1;
        pon(c, p, x, y, sube ? 0 : Math.sin(s * 11) * 0.03, 1);
      }
    }
  };

  /* Mientras dibuja `f`, todo lo que pinte `c` queda multiplicado por `k`: así cualquier efecto entra y sale suave. */
  const ALFA = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha');
  const conAlfa = (c, k, f) => {
    if (k >= 0.999 || !ALFA || !ALFA.set) return f();
    ALFA.set.call(c, ALFA.get.call(c) * k);
    Object.defineProperty(c, 'globalAlpha', { configurable: true, get() { return ALFA.get.call(this) / k; }, set(v) { ALFA.set.call(this, v * k); } });
    try { f(); } finally { delete c.globalAlpha; }
  };
  LT.pintaEscenas = (c, base, lista, t, z, cv) => {
    for (const a of lista) {
      if (t < a.t0 || t > a.t1) continue;
      const k = suave(lim((t - a.t0) / 0.5)) * suave(lim((a.t1 - t) / 0.75)), desde = t - a.t0, f = escenas[a.id] || (ef[a.id] && ef[a.id].dibuja);
      if (!f || k < 0.004) continue;
      c.save();
      conAlfa(c, k, () => f(c, { ...base, t, desde, linea: a.n - 1, golpes: [{ s: desde, n: a.n }] }, Math.max(0.7, Math.min(1.25, z)), escenas[a.id] ? a : cv));
      c.restore();
    }
  };
})();
