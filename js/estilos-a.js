'use strict';
/* Letrero: estilos de letra, primera parte.
   Cada estilo dibuja el cuadro completo a partir de `e`:
   e.W, e.H   tamaño del cuadro          e.lineas  líneas de este tramo
   e.i        línea que suena            e.s       segundos desde que empezó
   e.dur      cuánto dura                e.voz     cuánto tarda en cantarse
   e.pal      colores elegidos           e.letra() tipo de letra elegido      */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, sale, suave, rebote, azar, elige, caja, pieza, pon, capa, ponCapa, tipo } = LT;
  const estilos = LT.estilos = LT.estilos || {};
  const TAU = Math.PI * 2;

  const sombra = (g, S, color, difuso, dx = 0, dy = 0) => {
    g.shadowColor = color;
    g.shadowBlur = difuso * S;
    g.shadowOffsetX = dx * S;
    g.shadowOffsetY = dy * S;
  };
  const sinSombra = g => { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; };
  const renglones = (g, filas, x, y, tam, alt) => filas.forEach((f, k) => g.fillText(f, x, y + tam * alt * (k + 0.5)));
  LT.sombra = sombra;
  LT.sinSombra = sinSombra;

  /* ================= Ventana retro ================= */
  const iconoAviso = (g, tipoIcono, x, y, r) => {
    const colores = { info: ['#7DB6FF', '#1C5FD0'], pregunta: ['#7DB6FF', '#1C5FD0'], error: ['#FF9A86', '#D3301F'], alerta: ['#FFE27A', '#F2A900'] }[tipoIcono];
    g.save();
    g.translate(x, y);
    g.fillStyle = LT.degradado(g, -r, -r, r * 0.6, r, ...colores);
    if (tipoIcono === 'alerta') {
      g.beginPath();
      g.moveTo(0, -r);
      g.lineTo(r * 1.08, r * 0.86);
      g.lineTo(-r * 1.08, r * 0.86);
      g.closePath();
      g.lineJoin = 'round';
      g.lineWidth = r * 0.22;
      g.strokeStyle = colores[1];
      g.stroke();
      g.fill();
    } else {
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
    }
    g.fillStyle = g.strokeStyle = tipoIcono === 'alerta' ? '#3A2A00' : '#fff';
    g.lineCap = 'round';
    g.lineWidth = r * 0.24;
    if (tipoIcono === 'error') {
      g.beginPath();
      g.moveTo(-r * 0.36, -r * 0.36); g.lineTo(r * 0.36, r * 0.36);
      g.moveTo(r * 0.36, -r * 0.36); g.lineTo(-r * 0.36, r * 0.36);
      g.stroke();
    } else if (tipoIcono === 'pregunta') {
      g.beginPath();
      g.arc(0, -r * 0.24, r * 0.3, Math.PI * 1.05, Math.PI * 2.35);
      g.quadraticCurveTo(0, r * 0.05, 0, r * 0.24);
      g.stroke();
      g.beginPath(); g.arc(0, r * 0.58, r * 0.14, 0, TAU); g.fill();
    } else {
      const arriba = tipoIcono === 'info';
      g.beginPath();
      if (arriba) { g.moveTo(0, -r * 0.08); g.lineTo(0, r * 0.52); } else { g.moveTo(0, -r * 0.34); g.lineTo(0, r * 0.26); }
      g.stroke();
      g.beginPath(); g.arc(0, arriba ? -r * 0.48 : r * 0.58, r * 0.15, 0, TAU); g.fill();
    }
    g.restore();
  };

  const hacerVentana = (c, e, l) => {
    const P = e.pal, w = Math.min(76 * U, e.W - 20 * U), tb = 7 * U, ic = 11 * U, pad = 4 * U;
    const f = e.letra('istok', 400, l.n);
    const q = LT.cuadrar(c, l.texto, { ...f, ancho: w - pad * 3.4 - ic, alto: 32 * U, max: 7.2 * U * e.k, min: 3 * U, alt: 1.2, parejo: false });
    const h = tb + Math.max(ic, q.alto) + pad * 2 + 10 * U;
    const nombres = l.intro ? ['Reproducir'] : elige([['Aceptar'], ['Aceptar', 'Cancelar'], ['Sí', 'No'], ['Reintentar', 'Cancelar']], l.n, 5);
    const bw = 20 * U, bh = 6.4 * U, hueco = 2 * U;
    const bx = (w - nombres.length * bw - (nombres.length - 1) * hueco) / 2, by = h - bh - 3 * U;
    const p = pieza(`ven|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.42)', 3.4 * U, 0, 1.4 * U);
      g.fillStyle = P.barra[2];
      caja(g, 0, 0, w, h, [1.5 * U, 1.5 * U, 0.3 * U, 0.3 * U]);
      g.fill();
      sinSombra(g);
      g.fillStyle = LT.degradado(g, 0, 0, 0, tb, [0, P.barra[1]], [0.12, P.barra[0]], [0.55, P.barra[0]], [0.9, P.barra[1]], [1, P.barra[2]]);
      caja(g, 0, 0, w, tb, [1.5 * U, 1.5 * U, 0, 0]);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(1.4 * U, 0.35 * U, w - 2.8 * U, 0.3 * U);
      // botones de la barra
      const lado = 4.6 * U;
      for (let k = 0; k < 3; k++) {
        const x = w - (k + 1) * (lado + 0.7 * U) - 0.5 * U, y = (tb - lado) / 2 + 0.15 * U;
        g.fillStyle = k ? 'rgba(255,255,255,.26)' : P.cerrar;
        caja(g, x, y, lado, lado, 0.8 * U);
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,.85)';
        g.lineWidth = 0.22 * U;
        g.stroke();
        g.strokeStyle = '#fff';
        g.lineWidth = 0.55 * U;
        g.lineCap = 'square';
        const m = lado * 0.3;
        g.beginPath();
        if (!k) { g.moveTo(x + m, y + m); g.lineTo(x + lado - m, y + lado - m); g.moveTo(x + lado - m, y + m); g.lineTo(x + m, y + lado - m); }
        else if (k === 1) g.rect(x + m, y + m, lado - 2 * m, lado - 2 * m);
        else { g.moveTo(x + m, y + lado - m); g.lineTo(x + lado - m * 1.6, y + lado - m); }
        g.stroke();
      }
      g.fillStyle = '#fff';
      LT.nota(g, 3.6 * U, tb / 2 + 0.2 * U, 1.7 * U);
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.font = tipo(3.5 * U, 'istok', 700);
      g.shadowColor = 'rgba(0,0,0,.45)';
      g.shadowOffsetY = 0.25 * U * e.S;
      g.fillText(LT.recorta(g, e.titulo || 'Letrero', w - 27 * U), 6.6 * U, tb / 2 + 0.25 * U);
      sinSombra(g);
      // cuerpo
      g.fillStyle = P.cuerpo;
      g.fillRect(0.6 * U, tb, w - 1.2 * U, h - tb - 0.6 * U);
      const cuerpoAlto = h - tb - bh - 5 * U;
      iconoAviso(g, l.intro ? 'info' : elige(['alerta', 'info', 'error', 'pregunta'], l.n, 9), pad + ic / 2, tb + cuerpoAlto / 2 + 0.6 * U, ic * 0.46);
      g.fillStyle = P.tinta;
      g.font = tipo(q.tam, f.fam, f.peso);
      renglones(g, q.filas, pad * 1.9 + ic, tb + (cuerpoAlto - q.alto) / 2 + 0.6 * U, q.tam, q.alt);
      // botones
      nombres.forEach((t, k) => {
        const x = bx + k * (bw + hueco);
        g.fillStyle = LT.degradado(g, 0, by, 0, by + bh, '#FFFFFF', P.boton);
        caja(g, x, by, bw, bh, 0.7 * U);
        g.fill();
        g.strokeStyle = P.barra[2];
        g.lineWidth = 0.28 * U;
        g.stroke();
        if (!k) {
          g.strokeStyle = P.foco;
          g.lineWidth = 0.4 * U;
          caja(g, x + 0.45 * U, by + 0.45 * U, bw - 0.9 * U, bh - 0.9 * U, 0.5 * U);
          g.stroke();
        }
        g.fillStyle = P.tinta;
        g.textAlign = 'center';
        g.font = tipo(3.1 * U, 'istok', 400);
        g.fillText(t, x + bw / 2, by + bh / 2 + 0.2 * U);
      });
    }, 6 * U);
    return { p, w, h, tam: q.tam, boton: { x: bx, y: by, w: bw, h: bh } };
  };

  const cursor = (c, x, y, k) => {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.beginPath();
    [[0, 0], [0, 17], [4.1, 13.2], [6.9, 19.4], [9.8, 18.1], [7.1, 12.1], [12.4, 12]].forEach(([a, b]) => c.lineTo(a, b));
    c.closePath();
    c.fillStyle = '#fff';
    c.strokeStyle = '#000';
    c.lineWidth = 1.3;
    c.lineJoin = 'round';
    c.fill();
    c.stroke();
    c.restore();
  };

  estilos.ventana = {
    nombre: 'Ventana retro',
    paletas: [
      { nombre: 'Azul', cielo: ['#1F5FB8', '#86BDEB'], barra: ['#1257D2', '#4C93F5', '#0B3F9F'], cuerpo: '#F1EEE3', boton: '#E9E5D6', foco: '#F4B63F', cerrar: '#E2553A', tinta: '#111' },
      { nombre: 'Rosa', cielo: ['#C23A7A', '#FFC1D2'], barra: ['#D92F7F', '#FF7DB3', '#A11559'], cuerpo: '#FFF2F6', boton: '#FFDCE8', foco: '#7C5CFF', cerrar: '#5A2B8C', tinta: '#3B0B22' },
      { nombre: 'Verde', cielo: ['#2C6B4F', '#B7DDA5'], barra: ['#4E8B3A', '#95C46D', '#33632A'], cuerpo: '#F4F5E4', boton: '#E5EACB', foco: '#F09A2E', cerrar: '#C9502E', tinta: '#18230F' },
      { nombre: 'Gris', cielo: ['#3C4254', '#A9B1C2'], barra: ['#7C8499', '#BFC6D6', '#545B70'], cuerpo: '#ECEDF1', boton: '#D9DCE5', foco: '#4C93F5', cerrar: '#C6453A', tinta: '#15171C' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, dur } = e, pie = 8 * U;
      const lugar = (n, w, h) => {
        const q = LT.sitio(e, n, w, h, 3 * U, H - pie);
        // al centro se apilan corridas, para que se vean las de atrás
        if (!e.libre) { q.x += ((n % 7) - 3) * 1.7 * U; q.y += ((n % 9) - 4) * 4.6 * U; }
        return { x: lim(q.x - w / 2, 0, Math.max(0, W - w)), y: lim(q.y - h / 2, 0, Math.max(0, H - pie - h)) };
      };
      const arrastra = l => !l.intro && l.n % 5 === 3;
      const copia = (l, a, w, h, j) => ({
        x: lim(a.x + Math.sin(j * 0.36 + l.n) * j * 0.95 * U, 2 * U, W - w - 2 * U),
        y: lim(a.y + (l.n % 2 ? 1 : -1) * j * 1.7 * U, 3 * U, H - pie - h - 2 * U)
      });
      const COPIAS = 15;
      const cuantas = (l, seg, voz) => (arrastra(l) ? Math.floor(lim((seg - 0.3) / Math.max(0.6, voz * 0.7)) * COPIAS) : 0);
      const pinta = (g, l, n, seg, voz, dentro = 1) => {
        const v = hacerVentana(g, e, l), a = lugar(n, v.w, v.h), total = cuantas(l, seg, voz);
        let q = a;
        for (let j = 0; j <= total; j++) {
          q = copia(l, a, v.w, v.h, j);
          pon(g, v.p, q.x + v.w / 2, q.y + v.h / 2, 0, dentro, dentro < 1 ? 0.75 : 1);
        }
        return { ...v, x: q.x, y: q.y };
      };
      const fondo = capa('ventana-fondo', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = LT.degradado(g, 0, 0, 0, H, ...P.cielo);
          g.fillRect(0, 0, W, H);
          for (let k = 0; k < 4; k++) {
            g.fillStyle = `rgba(255,255,255,${0.07 + k * 0.03})`;
            g.beginPath();
            g.moveTo(0, H);
            for (let x = 0; x <= W; x += W / 24) g.lineTo(x, H * (0.5 + k * 0.12) + Math.sin(x / W * (3.2 + k) + k * 1.9) * H * 0.06);
            g.lineTo(W, H);
            g.fill();
          }
        });
        // iconos del escritorio
        ['Mis letras', 'recuerdos', 'Papelera'].forEach((t, k) => {
          const x = W - 10 * U, y = (9 + k * 17) * U;
          if (y > H - 26 * U) return;
          sombra(g, e.S, 'rgba(0,0,0,.35)', U, 0, 0.3 * U);
          if (k === 0) {
            g.fillStyle = '#E9B23C'; caja(g, x - 4.4 * U, y - 3.6 * U, 4 * U, 2 * U, 0.6 * U); g.fill();
            g.fillStyle = '#FFD368'; caja(g, x - 4.4 * U, y - 2.6 * U, 8.8 * U, 6.4 * U, 0.6 * U); g.fill();
          } else if (k === 1) {
            g.fillStyle = '#fff'; caja(g, x - 3.2 * U, y - 4 * U, 6.4 * U, 8 * U, 0.4 * U); g.fill();
            sinSombra(g); g.fillStyle = '#8DA2C4';
            for (let r = 0; r < 4; r++) g.fillRect(x - 2.2 * U, y - 2.4 * U + r * 1.5 * U, (r === 3 ? 2.6 : 4.4) * U, 0.45 * U);
          } else {
            g.fillStyle = 'rgba(255,255,255,.88)';
            g.beginPath(); g.moveTo(x - 3.4 * U, y - 3 * U); g.lineTo(x + 3.4 * U, y - 3 * U); g.lineTo(x + 2.6 * U, y + 4 * U); g.lineTo(x - 2.6 * U, y + 4 * U); g.fill();
            sinSombra(g); g.strokeStyle = '#6E86A8'; g.lineWidth = 0.4 * U; g.beginPath();
            for (const d of [-1.5, 0, 1.5]) { g.moveTo(x + d * U, y - 1.6 * U); g.lineTo(x + d * 0.8 * U, y + 2.8 * U); }
            g.stroke();
          }
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = tipo(2.7 * U, 'istok', 400);
          sombra(g, e.S, 'rgba(0,0,0,.8)', 0.6 * U, 0.2 * U, 0.2 * U);
          g.fillText(t, x, y + 6.6 * U);
          sinSombra(g);
        });
      });
      const desde = Math.max(0, i - 15);
      ponCapa(c, capa('ventana-pila', `${P.nombre}|${e.tramo}|${i}|${e.version}|${e.fotoId}`, e, g => {
        g.drawImage(fondo, 0, 0, W, H);
        for (let n = desde; n < i; n++) pinta(g, e.lineas[n], n, 99, 1);
      }), e);
      if (i < 0) return;
      const l = e.lineas[i], v = pinta(c, l, i, s, e.voz, mezcla(0.9, 1, sale(s / 0.11)));
      // el cursor va hacia el botón y hace clic
      const x1 = v.x + v.boton.x + v.boton.w * 0.62, y1 = v.y + v.boton.y + v.boton.h * 0.5;
      const x0 = W * (0.2 + 0.6 * azar(l.n, 1)), y0 = H * (0.35 + 0.4 * azar(l.n, 2)), k = suave((s - dur * 0.4) / (dur * 0.42));
      if (s > dur * 0.9) {
        c.fillStyle = 'rgba(0,0,0,.2)';
        caja(c, v.x + v.boton.x, v.y + v.boton.y, v.boton.w, v.boton.h, 0.7 * U);
        c.fill();
      }
      // barra de tareas
      c.fillStyle = LT.degradado(c, 0, H - pie, 0, H, [0, P.barra[1]], [0.14, P.barra[0]], [0.86, P.barra[0]], [1, P.barra[2]]);
      c.fillRect(0, H - pie, W, pie);
      c.fillStyle = 'rgba(255,255,255,.2)';
      caja(c, 1.2 * U, H - pie + U, 21 * U, pie - 2 * U, 3 * U);
      c.fill();
      c.fillStyle = '#fff';
      LT.nota(c, 5.2 * U, H - pie / 2, 2.1 * U);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.font = tipo(3.7 * U, 'istok', 700);
      c.fillText('Menú', 9 * U, H - pie / 2 + 0.2 * U);
      const hora = 15 * U, bt = 25 * U, caben = Math.max(1, Math.floor((W - hora - 27 * U) / (bt + U)));
      c.font = tipo(2.9 * U, 'istok', 400);
      e.lineas.slice(Math.max(0, i - caben + 1), i + 1).forEach((q, k2, a) => {
        const x = 24.5 * U + k2 * (bt + U), ult = k2 === a.length - 1;
        c.fillStyle = ult ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.16)';
        caja(c, x, H - pie + 1.1 * U, bt, pie - 2.2 * U, 0.7 * U);
        c.fill();
        c.fillStyle = '#fff';
        c.fillText(LT.recorta(c, q.texto, bt - 3 * U), x + 1.6 * U, H - pie / 2 + 0.2 * U);
      });
      c.fillStyle = 'rgba(255,255,255,.2)';
      c.fillRect(W - hora, H - pie, hora, pie);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = tipo(3.4 * U, 'istok', 400);
      c.fillText(LT.reloj(e.t), W - hora / 2, H - pie / 2 + 0.2 * U);
      cursor(c, mezcla(x0, x1, k), mezcla(y0, y1, k), 0.36 * U);
    }
  };

  /* ================= Notas adhesivas ================= */
  const textoNota = (c, e, l, q) => LT.cuadrar(c, l.texto, { ...e.letra('gochi', 400, l.n), ancho: q * 0.82, alto: q * 0.62, max: q * 0.19 * e.k, min: q * 0.05, alt: 1.04 });
  const hacerNota = (c, e, l, q) => {
    const P = e.pal, f = e.letra('gochi', 400, l.n), color = P.notas[(l.n + P.notas.length) % P.notas.length];
    return pieza(`nota|${P.nombre}|${l.n}|${l.texto}|${q.toFixed(0)}|${e.marca}`, e.S, q, q, g => {
      const doblez = q * 0.13;
      const hoja = () => {
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(q, 0);
        g.quadraticCurveTo(q * 0.992, q * 0.5, q, q - doblez);
        g.lineTo(q - doblez, q);
        g.quadraticCurveTo(q * 0.5, q * 0.985, q * 0.012, q);
        g.quadraticCurveTo(q * 0.004, q * 0.5, 0, 0);
        g.closePath();
      };
      sombra(g, e.S, 'rgba(20,10,0,.45)', q * 0.05, q * 0.008, q * 0.03);
      g.fillStyle = color;
      hoja();
      g.fill();
      sinSombra(g);
      g.save();
      hoja();
      g.clip();
      g.fillStyle = LT.degradado(g, 0, 0, q * 0.2, q, 'rgba(0,0,0,.07)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,.2)');
      g.fillRect(0, 0, q, q);
      g.fillStyle = 'rgba(0,0,0,.045)';
      g.fillRect(0, 0, q, q * 0.13);
      g.restore();
      // esquina doblada
      g.fillStyle = 'rgba(0,0,0,.16)';
      g.beginPath();
      g.moveTo(q, q - doblez);
      g.lineTo(q - doblez, q);
      g.lineTo(q - doblez * 0.86, q - doblez * 0.95);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.32)';
      g.beginPath();
      g.moveTo(q - doblez * 0.98, q - doblez * 0.12);
      g.lineTo(q - doblez * 0.86, q - doblez * 0.95);
      g.lineTo(q - doblez * 0.1, q - doblez * 0.98);
      g.fill();
      // texto
      const t = textoNota(g, e, l, q);
      g.fillStyle = P.tinta;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = tipo(t.tam, f.fam, f.peso);
      const y0 = q * 0.5 - t.alto / 2 + q * 0.01;
      t.filas.forEach((r, k) => {
        g.save();
        g.translate(q / 2 + (azar(l.n, k, 4) - 0.5) * q * 0.02, y0 + t.tam * t.alt * (k + 0.5));
        g.rotate((azar(l.n, k, 5) - 0.5) * 0.035);
        g.fillText(r, 0, 0);
        g.restore();
      });
      // garabato
      g.strokeStyle = g.fillStyle = P.marca;
      g.lineWidth = q * 0.013;
      g.lineCap = g.lineJoin = 'round';
      const gx = q * 0.17, gy = q * 0.86, d = l.n % 4;
      if (d === 0) { LT.corazon(g, gx, gy, q * 0.045); g.stroke(); }
      else if (d === 1) { LT.estrella(g, gx, gy, q * 0.055); g.stroke(); }
      else if (d === 2) LT.nota(g, gx, gy, q * 0.055);
      else {
        g.beginPath();
        const y = y0 + t.alto + q * 0.035;
        g.moveTo(q * 0.5 - t.ancho * 0.35, y);
        g.quadraticCurveTo(q * 0.5, y - q * 0.03, q * 0.5 + t.ancho * 0.36, y + q * 0.004);
        g.stroke();
      }
    }, q * 0.12);
  };

  estilos.notas = {
    nombre: 'Notas adhesivas',
    paletas: [
      { nombre: 'Corcho', pared: '#C08A52', tonos: ['#A8733E', '#D9A970', '#8F5E30', '#CE9A62'], grano: 1, notas: ['#FFE34D', '#FF9CC2', '#8CD6F7', '#B7E86B', '#FFB65C'], tinta: '#221B47', marca: '#D3213D' },
      { nombre: 'Pared azul', pared: '#2F63B5', tonos: ['#2B5CAA', '#366BBF'], notas: ['#FFF06B', '#FFFFFF', '#FFC34D', '#FF8FA3'], tinta: '#10214A', marca: '#D3213D' },
      { nombre: 'Nevera', pared: '#E4E8EA', tonos: ['#DDE2E5', '#EBEEF0'], notas: ['#FF7B6B', '#FFD84D', '#63C7B2', '#7FA8FF'], tinta: '#1C1C28', marca: '#FFFFFF' },
      { nombre: 'De noche', pared: '#2A2238', tonos: ['#30273F', '#241D31'], notas: ['#FF5FA2', '#FFE34D', '#5CE1E6', '#A78BFA'], tinta: '#1B1030', marca: '#FFFFFF' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s } = e, q = e.libre ? Math.min(W * 0.6, H * 0.52, 64 * U) : Math.min(W * 0.82, H * 0.7, 88 * U);
      const chica = Math.min(q * 0.56, Math.sqrt(W * H) * 0.3), cols = Math.max(2, Math.round(W / (chica * 0.86))), fils = Math.max(2, Math.round(H / (chica * 0.9)));
      const total = cols * fils, orden = [...Array(total).keys()].sort((a, b) => azar(a, 31) - azar(b, 31));
      const puesto = n => {
        const k = orden[n % total], v = Math.floor(n / total);
        return {
          x: ((k % cols) + 0.5) * W / cols + (azar(n, 41) - 0.5) * chica * 0.22,
          y: (Math.floor(k / cols) + 0.5) * H / fils + (azar(n, 42) - 0.5) * chica * 0.2,
          g: (azar(n, 43) - 0.5) * 0.3 + v * 0.02
        };
      };
      const suelta = n => ({ ...LT.sitio(e, n, q, q, U), g: (azar(n, 47) - 0.5) * 0.34 });
      const centro = n => ({ x: W / 2 + (azar(n, 44) - 0.5) * 3 * U, y: H / 2 + (azar(n, 45) - 0.5) * 4 * U, g: (azar(n, 46) - 0.5) * 0.14 });
      ponCapa(c, capa('notas-pared', `${P.nombre}|${e.tramo}|${i}|${e.version}|${e.fotoId}`, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.pared;
          g.fillRect(0, 0, W, H);
          LT.grano(g, 0, 0, W, H, P.grano ? 5200 : 900, P.tonos, P.grano ? 0.7 * U : 1.3 * U, 7);
          g.fillStyle = LT.degradado(g, 0, 0, W, H, 'rgba(255,255,255,.12)', 'rgba(0,0,0,.18)');
          g.fillRect(0, 0, W, H);
        });
        if (e.libre) for (let n = Math.max(0, i - 14); n < i; n++) { const a = suelta(n); pon(g, hacerNota(g, e, e.lineas[n], q), a.x, a.y, a.g); }
        else for (let n = Math.max(0, i - 1 - total); n < i - 1; n++) {
          const a = puesto(n);
          pon(g, hacerNota(g, e, e.lineas[n], q), a.x, a.y, a.g, chica / q);
        }
      }), e);
      if (i > 0 && !e.libre) {
        const a = centro(i - 1), b = puesto(i - 1), k = suave(s / 0.42);
        pon(c, hacerNota(c, e, e.lineas[i - 1], q), mezcla(a.x, b.x, k), mezcla(a.y, b.y, k), mezcla(a.g, b.g, k), mezcla(1, chica / q, k));
      }
      if (i < 0) return;
      const a = e.libre ? suelta(i) : centro(i), k = sale((s - 0.04) / 0.2), golpe = s > 0.2 ? Math.exp(-(s - 0.2) * 16) * 0.03 : 0;
      pon(c, hacerNota(c, e, e.lineas[i], q), a.x + (1 - k) * 12 * U, a.y - (1 - k) * 18 * U, a.g + (1 - k) * 0.35, mezcla(1.55, 1, k) - golpe, lim(s / 0.07));
    }
  };

  /* ================= Terminal Linux ================= */
  /* Reparte trozos [texto, color] en renglones de terminal; devuelve dónde quedó el cursor. */
  const tecleo = (c, filas, ancho, trozos) => {
    let fila = [], x = 0;
    for (const [texto, color] of trozos) {
      let junto = '';
      for (const ch of texto) {
        if (x + c.measureText(junto + ch).width > ancho) {
          // baja la palabra completa si cabe en el renglón que sigue
          const corte = junto.lastIndexOf(' '), resto = corte > 0 && junto.length - corte < 16 ? junto.slice(corte + 1) : '';
          fila.push([resto ? junto.slice(0, corte + 1) : junto, color, x]);
          filas.push(fila);
          fila = [];
          x = 0;
          junto = resto + ch;
        } else junto += ch;
      }
      if (junto) { fila.push([junto, color, x]); x += c.measureText(junto).width; }
    }
    filas.push(fila);
    return x;
  };
  const marcoTerminal = (g, e, P, x, y, w, h, tb) => {
    sombra(g, e.S, 'rgba(0,0,0,.5)', 3.4 * U, 0, 1.4 * U);
    g.fillStyle = P.barra;
    caja(g, x, y, w, h, 1.8 * U);
    g.fill();
    sinSombra(g);
    g.fillStyle = P.fondo;
    caja(g, x, y + tb, w, h - tb, [0, 0, 1.8 * U, 1.8 * U]);
    g.fill();
    g.fillStyle = P.texto;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = tipo(3.1 * U, 'mono', 400);
    g.fillText('yo@letrero: ~/música', x + w / 2, y + tb / 2);
    g.strokeStyle = P.tenue;
    g.lineWidth = 0.4 * U;
    for (let k = 0; k < 3; k++) {
      const bx = x + w - (3.6 + k * 4.4) * U, by = y + tb / 2, r = 0.95 * U;
      g.beginPath();
      if (!k) { g.moveTo(bx - r, by - r); g.lineTo(bx + r, by + r); g.moveTo(bx + r, by - r); g.lineTo(bx - r, by + r); }
      else if (k === 1) g.rect(bx - r, by - r, 2 * r, 2 * r);
      else { g.moveTo(bx - r, by + r); g.lineTo(bx + r, by + r); }
      g.stroke();
    }
  };
  /* Una terminal pequeña por línea, regadas por la pantalla. */
  const terminalSuelta = (c, e, l, n, seg, voz, centro) => {
    const P = e.pal, w = Math.min(82 * U, e.W - 8 * U), tb = 6.2 * U, f = e.letra('mono', 700, l.n), tam = 5.8 * U * e.k, alt = tam * Math.max(1.34, LT.altoDe(f.fam, f.peso) * 0.86), ancho = w - 6 * U;
    const texto = l.intro ? 'play ' + (e.titulo || l.texto) : l.texto, total = texto.length, orden = k => [['~', P.ruta], ['$ ', P.texto], [l.intro ? '' : 'echo ', P.texto], [(l.intro ? '' : '"') + texto.slice(0, k) + (k > total && !l.intro ? '"' : ''), P.letra]];
    c.font = tipo(tam, f.fam, f.peso);
    const todas = [];
    tecleo(c, todas, ancho, orden(total + 1));
    if (!l.intro) tecleo(c, todas, ancho, [[texto, P.texto]]);
    const h = tb + todas.length * alt + 4.4 * U;
    if (centro === 'medir') return { w, h, tam };
    const q = centro || LT.sitio(e, n, w, h, 2 * U), x = q.x - w / 2, y = q.y - h / 2;
    const k = Math.floor(lim(seg / Math.min(voz * 0.82, total * 0.075 + 0.25)) * (total + 1)), filas = [];
    c.save();
    const z = mezcla(0.92, 1, sale(seg / 0.1));
    c.translate(q.x, q.y); c.scale(z, z); c.translate(-q.x, -q.y);
    marcoTerminal(c, e, P, x, y, w, h, tb);
    c.font = tipo(tam, f.fam, f.peso);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const xc = tecleo(c, filas, ancho, orden(k));
    if (P.fosforo) { c.shadowColor = P.texto; c.shadowBlur = 1.1 * U * e.S; }
    const dibuja = () => filas.forEach((fila, r) => fila.forEach(([t, color, fx]) => { c.fillStyle = color; c.fillText(t, x + 3 * U + fx, y + tb + 2.2 * U + (r + 0.5) * alt); }));
    if (k > total) { if (!l.intro) tecleo(c, filas, ancho, [[texto, P.texto]]); dibuja(); } else {
      dibuja();
      c.fillStyle = P.texto;
      c.fillRect(x + 3 * U + xc + 0.2 * U, y + tb + 2.2 * U + (filas.length - 1) * alt + alt * 0.12, tam * 0.6, alt * 0.76);
    }
    sinSombra(c);
    if (P.fosforo) { c.fillStyle = 'rgba(0,0,0,.2)'; for (let yy = y + tb; yy < y + h - U; yy += 0.8 * U) c.fillRect(x, yy, w, 0.34 * U); }
    c.restore();
  };
  estilos.terminal = {
    nombre: 'Terminal Linux',
    paletas: [
      { nombre: 'Clásica', mesa: ['#0F4C5C', '#1C7C7D'], fondo: '#15181E', barra: '#2B303A', usuario: '#8AE234', ruta: '#6FB3FF', texto: '#E8EAED', letra: '#FFE066', tenue: '#7D8694' },
      { nombre: 'Verde', mesa: ['#04140A', '#0A2B16'], fondo: '#020A05', barra: '#0B2613', usuario: '#4CFF88', ruta: '#4CFF88', texto: '#4CFF88', letra: '#C9FFD9', tenue: '#1F8F47', fosforo: 1 },
      { nombre: 'Naranja', mesa: ['#2A1200', '#5A2B00'], fondo: '#160A00', barra: '#3A1D02', usuario: '#FFB347', ruta: '#FFB347', texto: '#FFB347', letra: '#FFE2B0', tenue: '#A3621A', fosforo: 1 },
      { nombre: 'Clara', mesa: ['#F25C54', '#F7B267'], fondo: '#FFFFFF', barra: '#E3E5E8', usuario: '#1E7F3C', ruta: '#1F5FC9', texto: '#20232A', letra: '#B5179E', tenue: '#8A9099' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, voz } = e, m = 3.6 * U, tb = 7 * U, f = e.letra('mono', 700), tam = 5.3 * U * e.k, alt = tam * Math.max(1.36, LT.altoDe(f.fam, f.peso) * 0.86);
      if (e.libre) {
        ponCapa(c, capa('terminal-suelta', `${P.nombre}|${e.tramo}|${i}|${e.version}|${e.fotoId}`, e, g => {
          LT.fondo(g, e, () => { g.fillStyle = LT.degradado(g, 0, 0, W, H, ...P.mesa); g.fillRect(0, 0, W, H); });
          for (let n = Math.max(0, i - 12); n < i; n++) terminalSuelta(g, e, e.lineas[n], n, 99, 1);
        }), e);
        if (i >= 0) terminalSuelta(c, e, e.lineas[i], i, s, voz);
        return;
      }
      ponCapa(c, capa('terminal-mesa', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => { g.fillStyle = LT.degradado(g, 0, 0, W, H, ...P.mesa); g.fillRect(0, 0, W, H); });
        marcoTerminal(g, e, P, m, m, W - 2 * m, H - 2 * m, tb);
      }), e);
      const x0 = m + 3 * U, ancho = W - 2 * x0, y0 = m + tb + 2.6 * U, caben = Math.floor((H - m - 2 * U - y0) / alt);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.font = tipo(tam, f.fam, f.peso);
      /* filas: lista de renglones; cada renglón es una lista de [texto, color] */
      const filas = [];
      const agrega = trozos => tecleo(c, filas, ancho, trozos);
      const pide = [['yo', P.usuario], [':', P.texto], ['~', P.ruta], ['$ ', P.texto]];
      let xCursor = 0, escribe = false;
      agrega([['Letrero 1.0 (tty1)', P.tenue]]);
      const primera = Math.max(0, i - 14);
      for (let n = primera; n <= i; n++) {
        const l = e.lineas[n], ahora = n === i;
        if (l.intro) {
          const cmd = 'play canción.mp3', k = ahora ? Math.floor(lim(s / 0.7) * cmd.length) : 99;
          xCursor = agrega([...pide, [cmd.slice(0, k), P.texto]]);
          if (k >= cmd.length) {
            agrega([['> ', P.tenue], [e.titulo || l.texto, P.letra]]);
            if (e.artista) agrega([['> ', P.tenue], [e.artista, P.texto]]);
            const p = ahora ? lim((s - 0.7) / Math.max(0.5, e.dur - 0.9)) : 1, largo = Math.max(6, Math.floor(ancho / c.measureText('0').width) - 7);
            agrega([['[', P.texto], ['#'.repeat(Math.round(p * largo)), P.usuario], ['-'.repeat(largo - Math.round(p * largo)), P.tenue], ['] ' + Math.round(p * 100) + '%', P.texto]]);
            xCursor = 0;
          } else escribe = true;
          continue;
        }
        const total = l.texto.length, tiempo = Math.min(voz * 0.82, total * 0.075 + 0.25);
        const k = ahora ? Math.floor(lim(s / tiempo) * (total + 1)) : total + 1;
        xCursor = agrega([...pide, ['echo ', P.texto], ['"' + l.texto.slice(0, k) + (k > total ? '"' : ''), P.letra]]);
        if (k > total) {
          agrega([[l.texto, ahora ? P.texto : P.tenue]]);
          agrega([]);
          if (ahora) xCursor = agrega(pide);
        } else escribe = true;
      }
      const ver = filas.slice(-caben);
      if (P.fosforo) { c.shadowColor = P.texto; c.shadowBlur = 1.1 * U * e.S; }
      ver.forEach((fila, r) => fila.forEach(([texto, color, x]) => { c.fillStyle = color; c.fillText(texto, x0 + x, y0 + (r + 0.5) * alt); }));
      sinSombra(c);
      if (escribe || (e.t * 1.8) % 1 < 0.55) {
        c.fillStyle = P.texto;
        const x = x0 + xCursor, w = tam * 0.6;
        c.fillRect(x + w > W - x0 + U ? x0 : x + 0.2 * U, y0 + (ver.length - 1) * alt + alt * 0.12, w, alt * 0.76);
      }
      if (P.fosforo) {
        c.fillStyle = 'rgba(0,0,0,.2)';
        for (let y = m + tb; y < H - m; y += 0.8 * U) c.fillRect(m, y, W - 2 * m, 0.34 * U);
      }
    }
  };

  /* ================= Chat ================= */
  const hacerGlobo = (c, e, l, mio) => {
    const P = e.pal, f = e.letra('figtree', 500, l.n), max = Math.min(e.W * 0.76, 86 * U), px = 3.4 * U, py = 2.3 * U;
    const q = LT.cuadrar(c, l.texto, { ...f, ancho: max - 2 * px, alto: 60 * U, max: 6 * U * e.k, min: 3 * U, alt: 1.22 });
    const w = Math.max(q.ancho + 2 * px, 24 * U), h = q.alto + 2 * py + 3.2 * U;
    const p = pieza(`globo|${P.nombre}|${mio}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.14)', 1.2 * U, 0, 0.35 * U);
      g.fillStyle = mio ? P.mio : P.suyo;
      caja(g, 0, 0, w, h, mio ? [4 * U, 4 * U, U, 4 * U] : [4 * U, 4 * U, 4 * U, U]);
      g.fill();
      sinSombra(g);
      g.fillStyle = mio ? P.tintaMio : P.tintaSuyo;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.font = tipo(q.tam, f.fam, f.peso);
      renglones(g, q.filas, px, py, q.tam, q.alt);
      g.globalAlpha = 0.72;
      g.font = tipo(2.6 * U, 'figtree', 500);
      g.textAlign = 'right';
      const hx = w - px + 0.4 * U - (mio ? 4.6 * U : 0), hy = h - 2.6 * U;
      g.fillText(LT.reloj(l.t), hx, hy);
      if (mio) {
        g.strokeStyle = P.tintaMio;
        g.lineWidth = 0.4 * U;
        g.lineCap = g.lineJoin = 'round';
        for (const d of [0, 1.3 * U]) {
          g.beginPath();
          g.moveTo(hx + 1.1 * U + d, hy);
          g.lineTo(hx + 1.9 * U + d, hy + 0.8 * U);
          g.lineTo(hx + 3.4 * U + d, hy - 1 * U);
          g.stroke();
        }
      }
    }, 3 * U);
    return { p, w, h, tam: q.tam };
  };

  estilos.chat = {
    nombre: 'Chat',
    paletas: [
      { nombre: 'Coral', fondo: '#DCEBEE', trama: '#CBDFE3', cabeza: '#FFFFFF', tintaCabeza: '#15262B', mio: '#FF5A4E', tintaMio: '#FFFFFF', suyo: '#FFFFFF', tintaSuyo: '#15262B', acento: '#FF5A4E' },
      { nombre: 'Noche', fondo: '#10151C', trama: '#18202A', cabeza: '#1B232E', tintaCabeza: '#F1F5FA', mio: '#2F6BFF', tintaMio: '#FFFFFF', suyo: '#28323F', tintaSuyo: '#F1F5FA', acento: '#2F6BFF' },
      { nombre: 'Limón', fondo: '#F6F7C8', trama: '#ECEEAE', cabeza: '#1E1E1E', tintaCabeza: '#F0FF5C', mio: '#1E1E1E', tintaMio: '#F0FF5C', suyo: '#FFFFFF', tintaSuyo: '#1E1E1E', acento: '#1E1E1E' },
      { nombre: 'Uva', fondo: '#E9E1FA', trama: '#DCD0F5', cabeza: '#5B2EBC', tintaCabeza: '#FFFFFF', mio: '#5B2EBC', tintaMio: '#FFFFFF', suyo: '#FFFFFF', tintaSuyo: '#2A1259', acento: '#5B2EBC' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, dur, lineas } = e, cab = 14 * U, pie = 12.5 * U, lado = 3.4 * U;
      const esMio = l => Math.floor((l.n + 1) / 2) % 2 === 1;
      const nombre = e.artista || e.titulo || 'Tu canción';
      ponCapa(c, capa('chat-fondo', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.fondo;
          g.fillRect(0, 0, W, H);
          g.fillStyle = g.strokeStyle = P.trama;
          g.lineWidth = 0.5 * U;
          for (let y = 0, k = 0; y < H; y += 11 * U, k++) for (let x = (k % 2) * 5.5 * U; x < W; x += 11 * U) {
            const d = Math.floor(azar(x, y) * 4);
            if (d === 0) LT.nota(g, x, y, 1.7 * U);
            else if (d === 1) { LT.corazon(g, x, y, 1.5 * U); g.fill(); }
            else if (d === 2) { g.beginPath(); g.arc(x, y, 1.2 * U, 0, TAU); g.stroke(); }
            else { LT.estrella(g, x, y, 1.7 * U); g.fill(); }
          }
        });
      }), e);
      const sigue = lineas[i + 1], falta = sigue ? sigue.t - e.t : 99;
      const escribiendo = sigue && dur > 1.2 && falta < 0.8 && falta > 0 ? sale((0.8 - falta) / 0.18) : 0;
      let y = H - pie - 2.4 * U;
      if (e.libre) {
        // globos regados entre el encabezado y la caja de escribir
        const zona = H - cab - pie, donde = (l, n, w, h) => { const q = LT.sitio(e, n, w, h, 2.4 * U, zona); return { x: q.x, y: q.y + cab, g: (azar(l.n + 2, 48) - 0.5) * 0.12 }; };
        for (let n = Math.max(0, i - 8); n <= i; n++) {
          const l = lineas[n], g = hacerGlobo(c, e, l, esMio(l)), q = donde(l, n, g.w, g.h), ahora = n === i;
          pon(c, g.p, q.x, q.y, q.g, ahora ? rebote(s / 0.28) : 1, ahora ? lim(s / 0.1) : lim(1 - (i - 7 - n + sale(s / 0.3))));
        }
        if (escribiendo) {
          const mio = esMio(sigue), g = hacerGlobo(c, e, sigue, mio), q = donde(sigue, i + 1, g.w, g.h);
          c.globalAlpha = escribiendo;
          c.fillStyle = mio ? P.mio : P.suyo;
          caja(c, q.x - 8.5 * U, q.y - 4.8 * U, 17 * U, 9.6 * U, 4 * U);
          c.fill();
          c.fillStyle = mio ? P.tintaMio : P.tintaSuyo;
          for (let k = 0; k < 3; k++) { c.globalAlpha = escribiendo * (0.35 + 0.65 * Math.max(0, Math.sin(e.t * 9 - k * 0.9))); c.beginPath(); c.arc(q.x + (k - 1) * 3.5 * U, q.y, 1.15 * U, 0, TAU); c.fill(); }
          c.globalAlpha = 1;
        }
      } else if (escribiendo) {
        const mio = esMio(sigue), w = 17 * U, h = 9.6 * U, x = mio ? W - lado - w : lado;
        c.save();
        c.globalAlpha = escribiendo;
        c.fillStyle = mio ? P.mio : P.suyo;
        caja(c, x, y - h, w, h, mio ? [4 * U, 4 * U, U, 4 * U] : [4 * U, 4 * U, 4 * U, U]);
        c.fill();
        c.fillStyle = mio ? P.tintaMio : P.tintaSuyo;
        for (let k = 0; k < 3; k++) {
          c.globalAlpha = escribiendo * (0.35 + 0.65 * Math.max(0, Math.sin(e.t * 9 - k * 0.9)));
          c.beginPath();
          c.arc(x + (5 + k * 3.5) * U, y - h / 2, 1.15 * U, 0, TAU);
          c.fill();
        }
        c.restore();
        y -= (h + 1.6 * U) * escribiendo;
      }
      if (!e.libre) for (let n = i; n >= 0 && y > cab; n--) {
        const l = lineas[n], mio = esMio(l), g = hacerGlobo(c, e, l, mio), ahora = n === i;
        const k = ahora ? sale(s / 0.2) : 1, z = ahora ? rebote(s / 0.28) : 1;
        const x = mio ? W - lado - g.w : lado, junto = n > 0 && esMio(lineas[n - 1]) === mio;
        c.save();
        c.translate(mio ? x + g.w : x, y);
        c.scale(z, z);
        pon(c, g.p, mio ? -g.w / 2 : g.w / 2, -g.h / 2, 0, 1, lim(k * 1.6));
        c.restore();
        y -= g.h * k + (junto ? 1.1 : 3) * U;
      }
      // encabezado
      c.fillStyle = P.cabeza;
      c.fillRect(0, 0, W, cab);
      c.fillStyle = 'rgba(0,0,0,.08)';
      c.fillRect(0, cab, W, 0.25 * U);
      c.strokeStyle = P.tintaCabeza;
      c.lineWidth = 0.75 * U;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(5.6 * U, cab / 2 - 2 * U); c.lineTo(3.6 * U, cab / 2); c.lineTo(5.6 * U, cab / 2 + 2 * U);
      c.stroke();
      c.fillStyle = P.acento === P.cabeza ? P.tintaCabeza : P.acento;
      c.beginPath();
      c.arc(14 * U, cab / 2, 4.5 * U, 0, TAU);
      c.fill();
      c.fillStyle = P.acento === P.cabeza ? P.cabeza : P.tintaMio;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = tipo(4.6 * U, 'figtree', 700);
      c.fillText(nombre.trim().charAt(0).toUpperCase(), 14 * U, cab / 2 + 0.3 * U);
      c.fillStyle = P.tintaCabeza;
      c.textAlign = 'left';
      c.font = tipo(4 * U, 'figtree', 700);
      c.fillText(LT.recorta(c, nombre, W - 26 * U), 21 * U, cab / 2 - 1.7 * U);
      c.globalAlpha = 0.7;
      c.font = tipo(3 * U, 'figtree', 500);
      c.fillText(escribiendo && !esMio(sigue) ? 'escribiendo…' : 'en línea', 21 * U, cab / 2 + 2.6 * U);
      c.globalAlpha = 1;
      // caja para escribir
      c.fillStyle = P.cabeza;
      c.fillRect(0, H - pie, W, pie);
      c.fillStyle = P.fondo;
      caja(c, 3 * U, H - pie + 2.2 * U, W - 17 * U, pie - 4.4 * U, 4 * U);
      c.fill();
      c.fillStyle = P.fondo === '#10151C' ? '#8B97A6' : '#6B7477';
      c.font = tipo(3.5 * U, 'figtree', 500);
      c.fillText('Mensaje', 6.4 * U, H - pie / 2 + 0.2 * U);
      c.fillStyle = P.acento === P.cabeza ? P.tintaCabeza : P.acento;
      c.beginPath();
      c.arc(W - 7.6 * U, H - pie / 2, 4 * U, 0, TAU);
      c.fill();
      c.fillStyle = P.acento === P.cabeza ? P.cabeza : P.tintaMio;
      c.beginPath();
      c.moveTo(W - 9.2 * U, H - pie / 2 - 1.9 * U); c.lineTo(W - 5.4 * U, H - pie / 2); c.lineTo(W - 9.2 * U, H - pie / 2 + 1.9 * U); c.lineTo(W - 8.4 * U, H - pie / 2);
      c.fill();
    }
  };

  /* ================= Avisos del celular ================= */
  const APPS = [
    { n: 'Mensajes', c: '#FF5A4E', g: 'globo' }, { n: 'Recordatorio', c: '#2B6BFF', g: 'campana' }, { n: 'Correo', c: '#F5A300', g: 'sobre' },
    { n: 'Buzón de voz', c: '#7A3FF2', g: 'voz' }, { n: 'Calendario', c: '#009A82', g: 'cal' }, { n: 'Alarma', c: '#E6007E', g: 'hora' }, { n: 'Diario', c: '#3A3F4B', g: 'nota' }
  ];
  const simbolo = (g, t, x, y, r) => {
    g.fillStyle = g.strokeStyle = '#fff';
    g.lineWidth = r * 0.24;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    if (t === 'globo') {
      caja(g, x - r, y - r * 0.8, r * 2, r * 1.35, r * 0.4); g.fill();
      g.beginPath(); g.moveTo(x - r * 0.5, y + r * 0.4); g.lineTo(x - r * 0.55, y + r * 1.05); g.lineTo(x + r * 0.15, y + r * 0.5); g.fill();
    } else if (t === 'campana') {
      g.moveTo(x - r * 0.95, y + r * 0.55); g.quadraticCurveTo(x - r * 0.6, y + r * 0.2, x - r * 0.62, y - r * 0.2);
      g.arc(x, y - r * 0.2, r * 0.62, Math.PI, 0); g.quadraticCurveTo(x + r * 0.6, y + r * 0.2, x + r * 0.95, y + r * 0.55); g.closePath(); g.fill();
      g.beginPath(); g.arc(x, y + r * 0.72, r * 0.25, 0, TAU); g.fill();
    } else if (t === 'sobre') {
      caja(g, x - r, y - r * 0.7, r * 2, r * 1.4, r * 0.2); g.stroke();
      g.beginPath(); g.moveTo(x - r * 0.9, y - r * 0.55); g.lineTo(x, y + r * 0.15); g.lineTo(x + r * 0.9, y - r * 0.55); g.stroke();
    } else if (t === 'voz') {
      g.arc(x - r * 0.52, y, r * 0.38, 0, TAU); g.stroke();
      g.beginPath(); g.arc(x + r * 0.52, y, r * 0.38, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(x - r * 0.52, y + r * 0.38); g.lineTo(x + r * 0.52, y + r * 0.38); g.stroke();
    } else if (t === 'cal') {
      caja(g, x - r * 0.85, y - r * 0.7, r * 1.7, r * 1.55, r * 0.2); g.stroke();
      g.beginPath(); g.moveTo(x - r * 0.8, y - r * 0.2); g.lineTo(x + r * 0.8, y - r * 0.2); g.moveTo(x - r * 0.4, y - r); g.lineTo(x - r * 0.4, y - r * 0.6); g.moveTo(x + r * 0.4, y - r); g.lineTo(x + r * 0.4, y - r * 0.6); g.stroke();
    } else if (t === 'hora') {
      g.arc(x, y, r * 0.85, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(x, y - r * 0.45); g.lineTo(x, y); g.lineTo(x + r * 0.35, y + r * 0.2); g.stroke();
    } else LT.nota(g, x, y, r * 0.95);
  };
  const hacerAviso = (c, e, l, w) => {
    const P = e.pal, f = e.letra('figtree', 700, l.n), ic = 10 * U, pad = 3.2 * U, app = APPS[(l.n + 7) % APPS.length];
    const q = LT.cuadrar(c, l.texto, { ...f, ancho: w - pad * 2 - ic - 2.6 * U, alto: 34 * U, max: 5.7 * U * e.k, min: 3 * U, alt: 1.16, parejo: false });
    const h = Math.max(ic + pad * 2, q.alto + 5.6 * U + pad * 2 - 0.6 * U);
    const p = pieza(`aviso|${P.nombre}|${l.n}|${l.texto}|${w.toFixed(0)}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.28)', 2.6 * U, 0, 0.9 * U);
      g.fillStyle = P.tarjeta;
      caja(g, 0, 0, w, h, 4.4 * U);
      g.fill();
      sinSombra(g);
      g.fillStyle = app.c;
      caja(g, pad, pad, ic, ic, 2.5 * U);
      g.fill();
      simbolo(g, app.g, pad + ic / 2, pad + ic / 2, ic * 0.27);
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillStyle = P.suave;
      g.font = tipo(3.2 * U, 'figtree', 700);
      g.fillText(l.intro ? 'Suena ahora' : app.n, pad + ic + 2.6 * U, pad + 1.9 * U);
      g.fillStyle = P.tinta;
      g.font = tipo(q.tam, f.fam, f.peso);
      renglones(g, q.filas, pad + ic + 2.6 * U, pad + 4.8 * U, q.tam, q.alt);
    }, 5 * U);
    return { p, w, h, tam: q.tam };
  };

  estilos.avisos = {
    nombre: 'Avisos del celular',
    paletas: [
      { nombre: 'Atardecer', cielo: '#F2643D', formas: ['#FFB25B', '#C93A5B', '#6E2560'], tarjeta: '#FFF8F3', tinta: '#23131A', suave: '#8C6A6F', hora: '#FFFFFF' },
      { nombre: 'Mar', cielo: '#0C7C9C', formas: ['#35C2C1', '#0A5B8A', '#062F55'], tarjeta: '#F3FBFC', tinta: '#0A2233', suave: '#5C7C8A', hora: '#FFFFFF' },
      { nombre: 'Medianoche', cielo: '#1B1D3A', formas: ['#3A2F78', '#7B3FA0', '#0F1024'], tarjeta: '#2C2E4A', tinta: '#FFFFFF', suave: '#A9ABCB', hora: '#FFFFFF' },
      { nombre: 'Chicle', cielo: '#FF9EC7', formas: ['#FFD6E8', '#FF6FAE', '#FFE66D'], tarjeta: '#FFFFFF', tinta: '#4A0D2C', suave: '#A8638A', hora: '#4A0D2C' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, lineas } = e, ancha = W > H * 1.2, baja = !ancha && H < W * 1.2;
      const tiembla = i >= 0 && s < 0.32 ? Math.sin(s * 95) * (1 - s / 0.32) * 0.55 * U : 0;
      c.save();
      c.translate(tiembla, 0);
      c.drawImage(capa('avisos-fondo', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.cielo;
          g.fillRect(0, 0, W, H);
          const R = Math.max(W, H);
          [[0.95, 0.12, 0.34, 0], [0.05, 0.92, 0.5, 2], [0.85, 0.86, 0.3, 1]].forEach(([x, y, r, k]) => {
            g.fillStyle = P.formas[k];
            g.beginPath();
            g.arc(W * x, H * y, R * r, 0, TAU);
            g.fill();
          });
        });
        if (e.foto) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, W, H); }
      }), -U, -U, W + 2 * U, H + 2 * U);
      // hora
      const xh = ancha ? W * 0.23 : W / 2, yh = ancha ? H * 0.46 : baja ? 17 * U : 28 * U, th = (ancha ? 27 : baja ? 17 : 27) * U;
      c.fillStyle = e.foto ? '#fff' : P.hora;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = tipo(3.9 * U, 'figtree', 700);
      c.fillText(LT.recorta(c, [e.titulo, e.artista].filter(Boolean).join(', ') || 'Letrero', ancha ? W * 0.38 : W - 14 * U), xh, yh - th * 0.62);
      c.font = tipo(th, 'figtree', 700);
      c.fillText(LT.reloj(e.t), xh, yh);
      // tarjetas: la nueva entra arriba y empuja a las demás
      const w = e.libre ? Math.min(80 * U, W - 8 * U) : ancha ? W * 0.5 : W - 8 * U, x = ancha ? W * 0.72 : W / 2;
      let y = ancha ? 6 * U : yh + th * 0.62;
      if (e.libre) for (let n = Math.max(0, i - 9); n <= i; n++) {
        const l = lineas[n], a = hacerAviso(c, e, l, w), q = LT.sitio(e, n, a.w, a.h, 2.6 * U), ahora = n === i;
        pon(c, a.p, q.x, q.y, (azar(l.n + 2, 49) - 0.5) * 0.13, ahora ? mezcla(0.7, 1, rebote(s / 0.32)) : 1, ahora ? lim(s / 0.1) : lim(1 - (i - 8 - n + sale(s / 0.3))));
      } else for (let n = i; n >= 0 && y < H + 10 * U; n--) {
        const l = lineas[n], a = hacerAviso(c, e, l, w), ahora = n === i, k = ahora ? sale(s / 0.26) : 1, z = ahora ? mezcla(0.82, 1, rebote(s / 0.34)) : 1;
        pon(c, a.p, x, y + a.h / 2 - (1 - k) * 9 * U, 0, z, ahora ? lim(s / 0.12) : lim((H - y) / (16 * U)));
        // hace cuánto llegó
        c.globalAlpha = ahora ? lim(s / 0.12) : lim((H - y) / (16 * U)) * 0.9;
        c.fillStyle = P.suave;
        c.textAlign = 'right';
        c.font = tipo(3 * U, 'figtree', 500);
        const hace = Math.floor(e.t - l.t);
        c.fillText(ahora || hace < 1 ? 'ahora' : hace < 60 ? `hace ${hace} s` : `hace ${Math.floor(hace / 60)} min`, x + w / 2 - 3.6 * U, y + 5.1 * U - (1 - k) * 9 * U);
        c.globalAlpha = 1;
        y += (a.h + 2 * U) * k;
      }
      c.restore();
    }
  };

  /* ================= Recibo ================= */
  /* Un tiquete por línea, regados por la pantalla. */
  const hacerTiquete = (c, e, l) => {
    const P = e.pal, f = e.letra('caja', 400, l.n), w = Math.min(68 * U, e.W - 10 * U), pad = 3.8 * U, texto = LT.may(l.texto, f);
    const q = LT.cuadrar(c, texto, { ...f, ancho: w - 2 * pad, alto: 40 * U, max: 8 * U * e.k, min: 3.4 * U, alt: 1.16, parejo: false });
    const y0 = 9.4 * U, h = y0 + q.alto + 10.5 * U;
    const p = pieza(`tiq|${P.nombre}|${l.n}|${l.texto}|${e.marca}`, e.S, w, h, g => {
      sombra(g, e.S, 'rgba(0,0,0,.38)', 2.2 * U, 0.5 * U, 1.1 * U);
      g.fillStyle = P.papel;
      g.beginPath();
      const n = 20, d = 1.3 * U;
      g.moveTo(0, 0);
      for (let k = 0; k < n; k++) { g.lineTo((k + 0.5) * w / n, -d); g.lineTo((k + 1) * w / n, 0); }
      g.lineTo(w, h);
      for (let k = n; k > 0; k--) { g.lineTo((k - 0.5) * w / n, h + d); g.lineTo((k - 1) * w / n, h); }
      g.closePath();
      g.fill();
      sinSombra(g);
      g.fillStyle = P.tinta;
      g.textBaseline = 'middle';
      g.font = tipo(3.4 * U, 'caja', 400);
      g.textAlign = 'left'; g.fillText(LT.recorta(g, (e.titulo || 'Letrero').toLocaleUpperCase('es'), w - 2 * pad - 14 * U), pad, 4.4 * U);
      g.textAlign = 'right'; g.fillText(LT.reloj(l.t), w - pad, 4.4 * U);
      g.strokeStyle = P.tinta; g.lineWidth = 0.28 * U; g.setLineDash([1.4 * U, U]);
      g.beginPath(); g.moveTo(pad, 7.4 * U); g.lineTo(w - pad, 7.4 * U); g.stroke(); g.setLineDash([]);
      g.textAlign = 'left';
      g.font = tipo(q.tam, f.fam, f.peso);
      renglones(g, q.filas, pad, y0, q.tam, q.alt);
      let bx = pad;
      for (let k = 0; bx < w - pad - U; k++) { const a = (0.3 + azar(l.n + 3, k, 77) * 0.9) * U; g.fillRect(bx, h - 8 * U, a, 5.4 * U); bx += a + (0.3 + azar(l.n + 3, k, 78) * 0.7) * U; }
    }, 5 * U);
    return { p, w, h, q, y0, pad };
  };

  estilos.recibo = {
    nombre: 'Recibo',
    paletas: [
      { nombre: 'Tomate', mesa: '#E23D28', sombra: '#B92C1A', papel: '#FCFCF8', tinta: '#26262B', marcador: '#FFF04D' },
      { nombre: 'Azul', mesa: '#2450E0', sombra: '#1A3BAD', papel: '#FCFCF8', tinta: '#26262B', marcador: '#9DF5D6' },
      { nombre: 'Mostaza', mesa: '#F2B213', sombra: '#CF930A', papel: '#FFFFFF', tinta: '#2B2210', marcador: '#FFB3D1' },
      { nombre: 'Carbón', mesa: '#23252B', sombra: '#15161A', papel: '#F4F1E8', tinta: '#1C1C1C', marcador: '#FFD23F' }
    ],
    dibuja(c, e) {
      const P = e.pal, { W, H, i, s, voz, lineas } = e, w = Math.min(86 * U, W - 9 * U), x = (W - w) / 2, pad = 4.4 * U, ranura = H - 13 * U;
      const f = e.letra('caja', 400), tam = 6 * U * e.k, alt = tam * Math.max(1.2, LT.altoDe(f.fam, f.peso) * 0.86);
      c.drawImage(capa('recibo-mesa', P.nombre + e.fotoId, e, g => {
        LT.fondo(g, e, () => {
          g.fillStyle = P.mesa;
          g.fillRect(0, 0, W, H);
          g.fillStyle = P.sombra;
          g.beginPath(); g.moveTo(x + w, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(x + w * 0.4, H); g.fill();
        });
      }), 0, 0, W, H);
      if (e.libre) {
        const donde = (n, g) => ({ ...LT.sitio(e, n, g.w, g.h, 2.6 * U), g: (azar(n, 50) - 0.5) * 0.3 });
        c.drawImage(capa('recibo-pila', `${P.nombre}|${e.tramo}|${i}|${e.version}|${e.fotoId}`, e, g => {
          g.drawImage(capa('recibo-mesa', P.nombre + e.fotoId, e, () => {}), 0, 0, W, H);
          for (let n = Math.max(0, i - 14); n < i; n++) { const t = hacerTiquete(g, e, lineas[n]), q = donde(n, t); pon(g, t.p, q.x, q.y, q.g); }
        }), 0, 0, W, H);
        if (i < 0) return;
        const t = hacerTiquete(c, e, lineas[i]), q = donde(i, t), k = Math.floor(sale(s / 0.36) * 14) / 14, B = 5 * U;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(q.g);
        c.beginPath();
        c.rect(-t.w / 2 - B, -t.h / 2 - B, t.w + 2 * B, (t.h + 2 * B) * k);
        c.clip();
        pon(c, t.p, 0, 0);
        // resaltador que sigue la voz
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = P.marcador;
        c.font = tipo(t.q.tam, f.fam, f.peso);
        t.q.filas.forEach((r, j) => {
          const p = lim(lim((s - 0.25) / Math.max(0.4, voz - 0.25)) * t.q.filas.length - j);
          if (p > 0) c.fillRect(-t.w / 2 + t.pad - 0.7 * U, -t.h / 2 + t.y0 + t.q.tam * (t.q.alt * (j + 0.5) - 0.5), (c.measureText(r).width + 1.4 * U) * p, t.q.tam);
        });
        c.restore();
        return;
      }
      const filas = [];
      const pone = (alto, dibuja, dato) => filas.push({ alto, dibuja, ...dato });
      const centro = (texto, t2, peso = 400, fam = f.fam) => pone(t2 * 1.3, y => { c.font = tipo(t2, fam, peso); c.textAlign = 'center'; c.fillText(texto, W / 2, y + t2 * 0.65); });
      const raya = () => pone(3 * U, y => {
        c.strokeStyle = P.tinta; c.lineWidth = 0.3 * U; c.setLineDash([1.4 * U, U]);
        c.beginPath(); c.moveTo(x + pad, y + 1.5 * U); c.lineTo(x + w - pad, y + 1.5 * U); c.stroke(); c.setLineDash([]);
      });
      c.textBaseline = 'middle';
      pone(6 * U, () => {});
      const T = LT.cuadrar(c, (e.titulo || 'Tu canción').toLocaleUpperCase('es'), { fam: f.fam, peso: f.peso, ancho: w - 2 * pad, alto: 26 * U, max: 10 * U, min: 5 * U, alt: 1.05 });
      T.filas.forEach(r => centro(r, T.tam * 0.98));
      if (e.artista) centro(e.artista, 4.4 * U);
      centro('CAJA 01   TURNO DE NOCHE', 3.3 * U);
      raya();
      let impreso = 0;
      const versos = lineas.filter(l => !l.intro);
      for (let n = 0; n <= i; n++) {
        const l = lineas[n];
        if (l.intro) continue;
        const ahora = n === i;
        c.font = tipo(tam, f.fam, f.peso);
        const g = LT.partir(c, LT.may(l.texto, f), w - 2 * pad - 13 * U);
        const antes = filas.reduce((a, r) => a + r.alto, 0);
        g.forEach((r, k) => pone(alt, y => {
          c.font = tipo(tam, f.fam, f.peso);
          const ancho = c.measureText(r).width;
          if (ahora) {
            // resaltador que sigue la voz
            const p = lim((s - 0.25) / Math.max(0.4, voz - 0.25)) * g.length - k;
            if (p > 0) {
              c.fillStyle = P.marcador;
              c.fillRect(x + pad - 0.7 * U, y + alt * 0.1, (ancho + 1.4 * U) * lim(p), alt * 0.82);
            }
          }
          c.fillStyle = P.tinta;
          c.textAlign = 'left';
          c.fillText(r, x + pad, y + alt * 0.54);
          if (k === g.length - 1) {
            c.textAlign = 'right';
            c.font = tipo(4.4 * U, f.fam, f.peso);
            c.fillText(LT.reloj(l.t), x + w - pad, y + alt * 0.56);
          }
        }));
        pone(1.3 * U, () => {});
        if (ahora) impreso = antes + (filas.reduce((a, r) => a + r.alto, 0) - antes) * Math.floor(sale(s / 0.42) * 14) / 14;
      }
      const ultimo = i === lineas.length - 1 && e.final;
      if (ultimo) {
        const antes = filas.reduce((a, r) => a + r.alto, 0);
        raya();
        pone(8.4 * U, y => {
          c.fillStyle = P.tinta; c.font = tipo(6.4 * U, f.fam, f.peso); c.textAlign = 'left'; c.fillText('TOTAL', x + pad, y + 4.2 * U);
          c.textAlign = 'right'; c.fillText(versos.length + ' VERSOS', x + w - pad, y + 4.2 * U);
        });
        pone(13 * U, y => {
          c.fillStyle = P.tinta;
          let bx = x + pad;
          for (let k = 0; bx < x + w - pad - U; k++) { const a = (0.3 + azar(k, 77) * 0.9) * U; c.fillRect(bx, y + 1.5 * U, a, 10 * U); bx += a + (0.3 + azar(k, 78) * 0.7) * U; }
        });
        centro('GRACIAS POR ESCUCHAR', 4 * U);
        pone(5 * U, () => {});
        const todo = filas.reduce((a, r) => a + r.alto, 0);
        impreso = mezcla(antes, todo, Math.floor(lim((s - e.dur * 0.55) / Math.max(0.6, e.dur * 0.4)) * 22) / 22);
      }
      const total = filas.reduce((a, r) => a + r.alto, 0);
      if (i < 0 || lineas[i].intro) impreso = total * Math.floor(lim(s / 0.9) * 20) / 20;
      const techo = ranura - impreso;
      // papel
      c.save();
      c.beginPath();
      c.rect(0, 0, W, ranura);
      c.clip();
      const arriba = Math.max(techo, -4 * U);
      c.shadowColor = 'rgba(0,0,0,.35)';
      c.shadowBlur = 2.4 * U * e.S;
      c.shadowOffsetX = 0.8 * U * e.S;
      c.fillStyle = P.papel;
      c.beginPath();
      c.moveTo(x, ranura + 2 * U);
      c.lineTo(x, arriba);
      if (techo > -4 * U) for (let k = 0, n = 26; k < n; k++) { c.lineTo(x + (k + 0.5) * w / n, arriba - 1.5 * U); c.lineTo(x + (k + 1) * w / n, arriba); } else c.lineTo(x + w, arriba);
      c.lineTo(x + w, ranura + 2 * U);
      c.fill();
      sinSombra(c);
      c.fillStyle = LT.degradado(c, x, 0, x + w, 0, [0, 'rgba(0,0,0,.09)'], [0.06, 'rgba(0,0,0,0)'], [0.94, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.11)']);
      c.fillRect(x, arriba, w, ranura - arriba);
      let y = techo;
      for (const r of filas) {
        if (y + r.alto > -2 * U && y < ranura) { c.fillStyle = P.tinta; r.dibuja(y); }
        y += r.alto;
      }
      c.restore();
      // impresora
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.fillRect(x - 1.4 * U, ranura - 1.1 * U, w + 2.8 * U, 1.8 * U);
      c.fillStyle = LT.degradado(c, 0, ranura, 0, H, '#3E424C', '#23262D');
      caja(c, 2 * U, ranura, W - 4 * U, 16 * U, [2.4 * U, 2.4 * U, 0, 0]);
      c.fill();
      c.fillStyle = '#0D0E11';
      caja(c, x - 1.4 * U, ranura + 0.7 * U, w + 2.8 * U, 1.5 * U, 0.7 * U);
      c.fill();
      c.fillStyle = s < 0.42 && Math.floor(s * 22) % 2 ? '#1F5C34' : '#4CFF88';
      c.beginPath();
      c.arc(W - 9 * U, ranura + 7.4 * U, 0.95 * U, 0, TAU);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.16)';
      caja(c, 8 * U, ranura + 6 * U, 15 * U, 2.8 * U, 1.4 * U);
      c.fill();
    }
  };

  /* Las piezas de cada estilo, para poner varias en una misma pantalla. */
  LT.hacer = { ventana: hacerVentana, nota: hacerNota, textoNota, terminal: terminalSuelta, globo: hacerGlobo, aviso: hacerAviso, tiquete: hacerTiquete };
})();
