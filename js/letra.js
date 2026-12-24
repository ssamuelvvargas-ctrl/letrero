'use strict';
/* Letrero: arregla la letra para que se pueda leer.
   Quita las marcas de los subtítulos, separa las frases que vienen pegadas, baja las mayúsculas corridas
   y parte en dos lo que quedaría muy apretado en la pantalla. */
(() => {
  const LT = Letrero;
  const NOTA = /[\u2669-\u266F\u{1D100}-\u{1D1FF}\u{1F3B5}\u{1F3B6}\u{1F3BC}]+/u;
  // [Música], [Coro], [Verso 1: Fulano]… y lo mismo entre paréntesis si no dice nada más
  const RUIDO = /\[(?:m[úu]sica|music|aplausos|applause|cheering|laughter|risas|instrumental|intro|outro|coro|chorus|pre-?coro|pre-?chorus|verse|verso|estribillo|puente|bridge|hook)\b[^\]]{0,60}\]|\((?:m[úu]sica|music|aplausos|applause|instrumental|coro|chorus|estribillo)(?:\s+(?:x?\d+|de fondo|alegre|suave|playing))?\)/gi;
  const ENTIDAD = { amp: '&', quot: '"', apos: "'", '#39': "'", '#x27': "'", nbsp: ' ', lt: '<', gt: '>' };
  const limpia = s => String(s || '').replace(/<[^>]+>|\{\\?[^}]*\}/g, '').replace(/&(amp|quot|apos|nbsp|lt|gt|#39|#x27);/gi, (_, x) => ENTIDAD[x.toLowerCase()]).replace(RUIDO, ' ').replace(/[\u00A0\u200B]/g, ' ');
  const separa = s => limpia(s).split(NOTA).map(x => x.replace(/^[\s*#>~•·|/\\–—-]+|[\s*#~•·|/\\]+$/g, '').replace(/\s+/g, ' ')).filter(x => /[\p{L}\p{N}]/u.test(x));

  /* ---------- Mayúsculas ---------- */
  const mayusculas = s => { const a = (s.match(/\p{Lu}/gu) || []).length, b = (s.match(/\p{Ll}/gu) || []).length; return a > 3 && a > (a + b) * 0.78; };
  LT.enMayusculas = mayusculas;
  // lo que se escribe con mayúscula aunque vaya en medio de la línea
  const PROPIOS = new Map('Dios,Jesús,Cristo,María,Medellín,Bogotá,Cali,Barranquilla,Cartagena,Pereira,Manizales,Bucaramanga,Envigado,Colombia,Venezuela,Caracas,Ecuador,Quito,Guayaquil,Perú,Lima,Chile,Santiago,Argentina,Uruguay,Paraguay,Bolivia,Brasil,Panamá,México,Monterrey,Guadalajara,Tijuana,Cuba,Habana,Miami,España,Madrid,Barcelona,Sevilla,Francia,París,Italia,Roma,Londres,Tokio,Japón,Europa,África,América,York,Ibiza,Dubái,Orlando,California,Texas,Hollywood,Instagram,Facebook,WhatsApp,TikTok,YouTube,Netflix,Spotify,Uber,God,Jesus,Mexico,London,Paris,Tokyo,Spain,English'.split(',').map(x => [x.toLocaleLowerCase('es'), x]));
  const COMUNES = new Set('para,como,todo,toda,nada,amor,vida,loco,loca,solo,sola,luna,noche,bebe,bebé,baby,love,girl,boys,black,blue,rosa,cielo,fuego,grupo,banda,sonora,orquesta,featuring,official,music,records,with,feat'.split(','));
  /* «QUE NADIE MÁS ABRIÓ» → «Que nadie más abrió». `quien` son los artistas: sus nombres quedan bien escritos. */
  LT.aFrase = (s, quien = '') => {
    const suyos = new Map((String(quien).match(/[\p{L}]{4,}/gu) || []).map(x => [x.toLocaleLowerCase('es'), x === x.toLocaleUpperCase('es') ? x[0] + x.slice(1).toLocaleLowerCase('es') : x]).filter(x => !COMUNES.has(x[0])));
    return s.toLocaleLowerCase('es').replace(/[\p{L}\p{M}]+(?:['’][\p{L}]+)*/gu, x => PROPIOS.get(x) || suyos.get(x) || (/^i(?:['’](?:m|ll|d|ve))?$/.test(x) ? 'I' + x.slice(1) : x))
      .replace(/((?:^|[.?!…]\s+)[^\p{L}\p{N}]*)(\p{Ll})/gu, (_, a, b) => a + b.toLocaleUpperCase('es'));
  };

  /* ---------- Tiempos ---------- */
  const silabas = s => (s.match(/[aeiouáéíóúüy]+/gi) || [1]).length + 1.6;
  /* Cuándo empieza cada pedazo de una línea que va de `t` a `tope`, según lo que se demora en cantarse.
     `ritmo` son los segundos por sílaba de esa canción: sirve cuando después de la línea viene un silencio largo. */
  LT.reparteLinea = (piezas, t, tope, ritmo = 0.24) => {
    const peso = piezas.map(silabas), suma = peso.reduce((a, b) => a + b, 0), calcula = suma * ritmo, hay = tope > t ? tope - t : calcula, usa = hay > calcula * 1.6 ? calcula * 1.05 : hay * 0.97;
    let x = 0;
    return piezas.map((_, k) => { const v = t + usa * x / suma; x += peso[k]; return Math.round(v * 100) / 100; });
  };

  /* Deja una línea por frase. Devuelve las líneas y qué tuvo que arreglar. */
  LT.arreglaLetra = (lineas, quien = '', total = 0) => {
    const con = (lineas || []).map(l => ({ l, piezas: separa(l.texto) })), alto = mayusculas(con.map(x => x.piezas.join(' ')).join(' ')), r = [];
    let pegadas = 0;
    // qué tan rápido canta: se saca de las demás líneas de la misma canción
    const tope = k => { const s = con.slice(k + 1).find(x => x.l.t != null && x.l.t > con[k].l.t); return s ? s.l.t : 0; }, ritmos = con.map((x, k) => (x.l.t != null && x.piezas.length && tope(k) ? (tope(k) - x.l.t) / x.piezas.reduce((a, y) => a + silabas(y), 0) : 0)).filter(x => x > 0.08 && x < 0.6).sort((a, b) => a - b), ritmo = ritmos.length > 1 ? Math.max(0.13, Math.min(0.38, ritmos[Math.floor(ritmos.length * 0.4)])) : 0.24;
    con.forEach(({ l, piezas }, k) => {
      if (!piezas.length) { if (l.t != null) r.push({ ...l, texto: '' }); return; }
      const ts = l.t == null ? null : piezas.length > 1 ? LT.reparteLinea(piezas, l.t, tope(k) || total, ritmo) : [l.t];
      if (piezas.length > 1) pegadas++;
      piezas.forEach((x, j) => {
        const n = { ...l, t: ts ? ts[j] : null, texto: alto ? LT.aFrase(x, quien) : x };
        if (j && n.dib && n.dib !== 'no') delete n.dib;
        r.push(n);
      });
    });
    return { lineas: r, pegadas, mayusculas: alto };
  };

  /* ---------- Frases largas ---------- */
  // antes de estas se puede respirar; después de las otras, nunca
  const ANTES = new Set('y,e,o,u,ni,pero,que,porque,pues,cuando,si,como,con,para,por,de,en,sin,hasta,desde,donde,aunque,mientras,entonces,menos,sino,según,sobre,entre,ya,and,but,or,so,that,when,if,with,for,to,in,on,cause,because,while,then,where,like'.split(','));
  const PEGA = new Set('el,la,los,las,un,una,unos,unas,mi,mis,tu,tus,su,sus,de,del,al,a,en,con,por,para,sin,y,e,o,que,se,me,te,le,nos,lo,no,muy,más,menos,tan,si,sobre,entre,bajo,hacia,cada,este,esta,ese,esa,esos,esas,todo,toda,the,my,your,his,her,our,their,of,to,in,on,at,for,with,and,or,is,are,was,i,you,we,they,he,she,it,not,so,very'.split(','));
  const sola = x => x.toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]/gu, '');
  /* Corta una frase en pedazos de `max` letras o menos, por donde suena natural. */
  LT.partirFrase = (texto, max) => {
    const p = String(texto).split(/\s+/).filter(Boolean), largo = (a, b) => { let n = b - a; for (let k = a; k < b; k++) n += p[k].length; return n - 1; }, todo = largo(0, p.length);
    if (todo <= max || p.length < 4) return [p.join(' ')];
    let mejor = null;
    for (let n = Math.ceil(todo / max); n <= Math.min(p.length, Math.ceil(todo / max) + 1); n++) {
      const ideal = todo / n, costo = Array.from({ length: n + 1 }, () => Array(p.length + 1).fill(Infinity)), de = costo.map(x => x.slice());
      costo[0][0] = 0;
      for (let q = 1; q <= n; q++) for (let b = q; b <= p.length; b++) for (let a = q - 1; a < b; a++) {
        if (costo[q - 1][a] === Infinity) continue;
        const l = largo(a, b), fin = b === p.length;
        let v = ((l - ideal) / ideal) ** 2 * 3 + Math.max(0, l - max) * 0.9;
        if (!fin) { v += /[,;:.!?…]["”»)]*$/.test(p[b - 1]) ? -0.75 : 0; if (PEGA.has(sola(p[b - 1])) && !/[,;:.!?…]$/.test(p[b - 1])) v += 1.1; if (ANTES.has(sola(p[b]))) v -= 0.3; else if (/^[¿¡"“«(]*\p{Lu}/u.test(p[b]) && !/^[¿¡"“«(]*\p{Lu}{2}/u.test(p[b])) v -= 0.25; }
        if (b - a < 2) v += 0.6;
        if (costo[q - 1][a] + v < costo[q][b]) { costo[q][b] = costo[q - 1][a] + v; de[q][b] = a; }
      }
      const nota = costo[n][p.length] + n * 0.22;
      if (!mejor || nota < mejor.nota) { const r = []; for (let q = n, b = p.length; q > 0; q--) { const a = de[q][b]; r.unshift(p.slice(a, b).join(' ')); b = a; } mejor = { nota, r }; }
    }
    return mejor.r;
  };
})();
