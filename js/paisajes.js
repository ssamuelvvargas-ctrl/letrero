'use strict';
/* Letrero: paisajes que salen detrás de la letra. Sirven como efecto fijo y también como escena
   de una línea («como un amanecer»). `e.desde` dice hace cuántos segundos empezó la escena;
   si no viene, el paisaje ya está completo. `e.hueco` es donde va el video de YouTube. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, azar, sale, suave, rebote, pieza, pon, degradado, caja } = LT;
  const TAU = Math.PI * 2, ef = LT.efectos;
  const FIESTA = ['#FF4B4B', '#FF9A3D', '#FFE14D', '#4BD66B', '#3DA9FF', '#5B6BFF', '#B45CFF'];
  const seg = e => (e.desde != null ? e.desde : e.mini ? e.t % 5 : 60);

  /* Con un video en medio, el cielo va arriba de él y el suelo abajo. */
  const lugar = e => {
    const u = e.hueco, { H } = e;
    if (!u || u.nada) return { libre: true, cielo: H * 0.5, suelo: H * 0.5, banda: H * 0.5 };
    return { libre: false, cielo: Math.max(u.y, 12 * U), suelo: u.y + u.h, banda: Math.max(10 * U, H - u.y - u.h) };
  };
  /* De varios sitios, el que menos tapan las tarjetas que hay cuando empieza la escena. Como efecto fijo, siempre el primero. */
  const cruce = (a, b) => Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2)) * Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2));
  const despejado = LT.despejado = (e, sitios, w, h) => {
    if (e.linea == null || !e.ocupa) return sitios[0];
    const l = e.ocupa(e.linea);
    let mejor = sitios[0], nota = Infinity;
    for (const s of sitios) { const v = l.reduce((a, q) => a + cruce(q, { x: s[0], y: s[1], w, h }), 0); if (v < nota - w * h * 0.02) { nota = v; mejor = s; } }
    return mejor;
  };
  const halo = (c, x, y, r0, r1, ...paradas) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); paradas.forEach(([k, color]) => g.addColorStop(k, color)); c.fillStyle = g; c.fillRect(x - r1, y - r1, 2 * r1, 2 * r1); };
  const disco = (c, x, y, r, ...tonos) => { const g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.05, x, y, r); tonos.forEach((k, j) => g.addColorStop(j / (tonos.length - 1), k)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

  /* Una nube hecha de bolas, con la panza un poco más oscura. */
  const nube = LT.nube = (S, arriba = '#FFFFFF', abajo = '#D3E4F8') => pieza('nube' + arriba + abajo, Math.min(S, 0.8), 46 * U, 26 * U, (g, w) => {
    g.fillStyle = degradado(g, 0, 2 * U, 0, 24 * U, [0, arriba], [0.55, arriba], [1, abajo]);
    g.shadowColor = arriba; g.shadowBlur = 1.6 * U * Math.min(S, 0.8);
    g.beginPath();
    for (const [x, y, r] of [[8.5, 17, 6.2], [16, 11.5, 8], [25.5, 9.8, 9], [34, 13.5, 7.4], [39, 18, 5.4]]) { g.moveTo((x + r) * U, y * U); g.arc(x * U, y * U, r * U, 0, TAU); }
    g.fill();
    caja(g, 3 * U, 14 * U, w - 6 * U, 9.6 * U, 4.8 * U); g.fill();
  });
  const lomas = (c, W, H, capas) => capas.forEach(([y, alto, f, sem, color]) => {
    c.fillStyle = color;
    c.beginPath(); c.moveTo(0, H + 2);
    for (let k = 0; k <= 44; k++) { const u = k / 44, x = u * W; c.lineTo(x, y - alto * (0.5 + 0.5 * Math.sin(u * f + sem)) - alto * 0.28 * Math.sin(u * f * 2.3 + sem * 2)); }
    c.lineTo(W, H + 2); c.fill();
  });
  const paja = (c, x, y, r, ala) => { c.beginPath(); c.moveTo(x - r, y - r * ala); c.quadraticCurveTo(x - r * 0.45, y - r * (0.45 + ala * 0.5), x, y); c.quadraticCurveTo(x + r * 0.45, y - r * (0.45 + ala * 0.5), x + r, y - r * ala); c.stroke(); };

  ef.amanecer = {
    nombre: 'Amanecer', clase: 'detras',
    dibuja(c, e) {
      const { W, H, t } = e, q = suave(lim(seg(e) / 3.2)), L = lugar(e), hy = H - (L.libre ? H * 0.13 : Math.min(L.banda * 0.3, 14 * U));
      const R = Math.min(19 * U, W * 0.19, L.libre ? 1e4 : (hy - L.suelo) * 0.42), x = W / 2, y = mezcla(hy + R * 1.2, L.libre ? H * 0.655 : L.suelo + (hy - L.suelo) * 0.5, q), lejos = Math.hypot(W, H) * 0.62;
      c.globalAlpha = 0.45 + 0.55 * q;
      c.fillStyle = degradado(c, 0, 0, 0, hy, [0, 'rgba(62,38,120,.62)'], [0.42, 'rgba(226,78,116,.58)'], [0.78, 'rgba(255,142,62,.78)'], [1, 'rgba(255,218,130,.95)']);
      c.fillRect(0, 0, W, H);
      c.save();
      c.beginPath(); c.rect(0, 0, W, hy + (H - hy) * 0.32); c.clip();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = q;
      const g = c.createRadialGradient(x, y, R * 0.9, x, y, lejos);
      g.addColorStop(0, 'rgba(255,236,160,.42)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      c.fillStyle = g;
      c.beginPath();
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + t * 0.1, b = 0.1; c.moveTo(x, y); c.lineTo(x + Math.cos(a - b) * lejos, y + Math.sin(a - b) * lejos); c.lineTo(x + Math.cos(a + b) * lejos, y + Math.sin(a + b) * lejos); }
      c.fill();
      c.globalAlpha = 1;
      halo(c, x, y, R * 0.5, R * 3.2, [0, 'rgba(255,240,180,.8)'], [0.35, 'rgba(255,200,110,.35)'], [1, 'rgba(255,170,80,0)']);
      c.globalCompositeOperation = 'source-over';
      disco(c, x, y, R, '#FFFEF2', '#FFE89A', '#FFBE4A');
      c.restore();
      c.globalAlpha = 1;
      const m = H - hy;
      lomas(c, W, H, [[hy + m * 0.12, m * 0.34, 7, 0.6, '#A8456B'], [hy + m * 0.42, m * 0.36, 9, 2.4, '#6E2A5C'], [hy + m * 0.74, m * 0.3, 8, 4.4, '#381440']]);
      c.strokeStyle = 'rgba(60,20,60,.75)'; c.lineWidth = 0.42 * U; c.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const v = (azar(k, 401) + t * (0.02 + azar(k, 402) * 0.015)) % 1.2 - 0.1; c.globalAlpha = lim(q * 2 - 1) * 0.9; paja(c, v * W, (L.libre ? H * 0.42 : L.suelo + (hy - L.suelo) * 0.2) + azar(k, 403) * 14 * U - v * 8 * U, (1.3 + azar(k, 404)) * U, 0.5 + 0.45 * Math.sin(t * 6 + k * 2)); }
      c.globalAlpha = 1;
    }
  };

  ef.atardecer = {
    nombre: 'Atardecer', clase: 'detras',
    dibuja(c, e) {
      const { W, H, t } = e, q = suave(lim(seg(e) / 4.6)), L = lugar(e), hy = L.libre ? H * 0.74 : L.suelo + L.banda * 0.52, R = Math.min(20 * U, W * 0.2, L.libre ? 1e4 : L.banda * 0.36), x = W / 2, y = mezcla(hy - R * 1.55, hy + R * 0.3, q);
      c.fillStyle = degradado(c, 0, 0, 0, hy, [0, 'rgba(34,20,90,.76)'], [0.5, 'rgba(168,46,122,.66)'], [0.82, 'rgba(255,106,72,.82)'], [1, 'rgba(255,192,104,.95)']);
      c.fillRect(0, 0, W, hy + 1);
      c.save();
      c.beginPath(); c.rect(0, 0, W, hy); c.clip();
      c.globalCompositeOperation = 'lighter';
      halo(c, x, y, R * 0.6, R * 4, [0, 'rgba(255,190,110,.75)'], [0.4, 'rgba(255,110,80,.3)'], [1, 'rgba(255,80,90,0)']);
      c.globalCompositeOperation = 'source-over';
      const s = c.createLinearGradient(0, y - R, 0, y + R); s.addColorStop(0, '#FFF3BE'); s.addColorStop(0.5, '#FFA24A'); s.addColorStop(1, '#F23D6B');
      c.fillStyle = s; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      c.restore();
      c.fillStyle = degradado(c, 0, hy, 0, H, [0, '#C24A6A'], [0.35, '#6B2A72'], [1, '#1E1146']);
      c.fillRect(0, hy, W, H - hy);
      const N = 15, paso = (H - hy) / N;
      for (let k = 0; k < N; k++) {
        const w = R * (1.75 - k * 0.075) * (0.62 + 0.38 * Math.sin(t * 2.1 + k * 1.9)), yy = hy + (k + 0.35) * paso;
        c.globalAlpha = 0.75 * (1 - k / N * 0.75); c.fillStyle = k < 5 ? '#FFC879' : '#FF8E78';
        caja(c, x - w + Math.sin(t * 1.3 + k * 2.2) * 1.4 * U, yy, w * 2, paso * 0.34, paso * 0.17); c.fill();
      }
      c.globalAlpha = 0.5; c.fillStyle = '#fff';
      for (let k = 0; k < 16; k++) { const w = (2 + azar(k, 411) * 6) * U; c.globalAlpha = 0.28 * Math.max(0, Math.sin(t * (1 + azar(k, 412)) + k * 2)); caja(c, azar(k, 413) * W, hy + azar(k, 414) * (H - hy), w, 0.4 * U, 0.2 * U); c.fill(); }
      c.globalAlpha = 1;
    }
  };

  ef.sol = {
    nombre: 'Sol', clase: 'detras',
    dibuja(c, e) {
      const { W, H, t } = e, q = Math.max(0.01, rebote(lim(seg(e) / 0.8))), L = lugar(e), R = Math.min(10.5 * U, L.cielo * 0.27), y0 = L.libre ? R * 1.95 + 3 * U : L.cielo * 0.5, [x, y] = despejado(e, [[W - R * 1.75, y0], [R * 1.75, y0]], R * 3, R * 3), otro = x > W / 2 ? W * 0.06 : W * 0.94;
      c.fillStyle = 'rgba(255,190,60,.16)'; c.fillRect(0, 0, W, H);
      c.save();
      c.globalCompositeOperation = 'lighter';
      halo(c, x, y, R * 0.5, Math.max(W, H) * 0.85, [0, 'rgba(255,214,96,.8)'], [0.25, 'rgba(255,176,60,.34)'], [1, 'rgba(255,150,40,0)']);
      // destellos de lente, en línea desde el sol
      for (const [d, r, a] of [[0.24, 3.2, 0.2], [0.4, 1.6, 0.3], [0.56, 5.4, 0.13], [0.78, 2.4, 0.22], [0.92, 8, 0.1]]) { c.globalAlpha = a * (0.8 + 0.2 * Math.sin(t * 1.4 + d * 9)); c.fillStyle = d > 0.5 ? '#FFB15C' : '#FFF0B8'; c.beginPath(); c.arc(mezcla(x, otro, d), mezcla(y, H * 0.8, d), r * U, 0, TAU); c.fill(); }
      c.restore();
      c.save();
      c.translate(x, y); c.scale(q, q);
      c.save(); c.rotate(t * 0.32);
      c.fillStyle = '#FFD23F';
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, l = R * (k % 2 ? 1.5 : 1.78) * (1 + 0.04 * Math.sin(t * 5 + k)); c.beginPath(); c.moveTo(Math.cos(a - 0.17) * R * 1.12, Math.sin(a - 0.17) * R * 1.12); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.lineTo(Math.cos(a + 0.17) * R * 1.12, Math.sin(a + 0.17) * R * 1.12); c.fill(); }
      c.restore();
      disco(c, 0, 0, R, '#FFFBE0', '#FFE27A', '#FFC021');
      c.restore();
    }
  };

  ef.luna = {
    nombre: 'Noche con luna', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, q = suave(lim(seg(e) / 1.6)), L = lugar(e), R = Math.min(12.5 * U, L.cielo * 0.34), ya = L.libre ? R + 11 * U : L.cielo * 0.52, abajo = L.libre ? ya + 15 * U : L.suelo + L.banda * 0.5, [x, y1] = despejado(e, [[W * 0.24, ya], [W * 0.76, ya], [W * 0.5, ya], [W * 0.22, abajo], [W * 0.78, abajo]], R * 2.2, R * 2.2), y = y1 + (1 - q) * 9 * U;
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(5,9,42,.88)'], [0.6, 'rgba(13,22,76,.7)'], [1, 'rgba(24,20,66,.52)']); c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff';
      for (let k = 0; k < 90; k++) { const r = (0.13 + azar(k, 421) ** 3 * 0.42) * U; c.globalAlpha = 0.2 + 0.75 * Math.abs(Math.sin(t * (0.5 + azar(k, 422)) + k * 1.7)); c.beginPath(); c.arc(azar(k, 423) * W, azar(k, 424) * H * 0.92, r, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      c.save(); c.globalCompositeOperation = 'lighter';
      halo(c, x, y, R * 0.8, R * 4, [0, 'rgba(190,208,255,.55)'], [0.3, 'rgba(130,155,240,.22)'], [1, 'rgba(90,110,220,0)']);
      c.restore();
      disco(c, x, y, R, '#FFFFFF', '#F1F4FC', '#C3CDE8');
      c.fillStyle = 'rgba(146,160,200,.42)';
      for (const [a, b, r] of [[-0.36, -0.28, 0.2], [0.3, -0.42, 0.13], [0.12, 0.16, 0.26], [-0.42, 0.34, 0.12], [0.52, 0.26, 0.11], [-0.04, -0.62, 0.08], [0.2, 0.62, 0.12]]) { c.beginPath(); c.arc(x + a * R, y + b * R, r * R, 0, TAU); c.fill(); }
      const p = nube(S, '#8FA0D8', '#5566A8');
      for (let k = 0; k < 3; k++) pon(c, p, ((azar(k, 425) + t * (0.012 + k * 0.006)) % 1.5) * (W + 40 * U) - 30 * U, y + (k - 0.6) * R * 0.95, 0, 0.5 + azar(k, 426) * 0.35, 0.5);
    }
  };

  ef.mar = {
    nombre: 'Mar', clase: 'detras',
    dibuja(c, e) {
      const { W, H, t } = e, q = sale(lim(seg(e) / 1.6)), L = lugar(e), alto = L.libre ? H * 0.2 : L.banda * 0.5, y0 = H - alto * q;
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(40,170,220,.18)'], [1, 'rgba(0,60,120,.4)']); c.fillRect(0, 0, W, H);
      [['rgba(132,232,236,.62)', 2.3], ['rgba(44,178,214,.78)', 2], ['rgba(16,118,184,.88)', 1.7], ['rgba(8,66,132,.95)', 1.4]].forEach(([color, amp], j) => {
        const yy = y0 + j * alto * 0.21 + (1 - q) * j * 4 * U, dir = j % 2 ? -1 : 1, pts = [];
        for (let k = 0; k <= 40; k++) { const u = k / 40, f = W / (1080) * TAU; pts.push([u * W, yy + (Math.sin(u * f * (1.5 + j * 0.45) + t * (1.7 - j * 0.2) * dir + j * 2) + 0.45 * Math.sin(u * f * (3.4 + j) - t * 1.2 * dir + j)) * amp * U]); }
        c.fillStyle = color; c.beginPath(); c.moveTo(0, H + 2); pts.forEach(([a, b]) => c.lineTo(a, b)); c.lineTo(W, H + 2); c.fill();
        c.strokeStyle = `rgba(255,255,255,${[0.9, 0.6, 0.34, 0.2][j]})`; c.lineWidth = [0.7, 0.5, 0.36, 0.3][j] * U; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([a, b], k) => (k ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke();
      });
      c.fillStyle = '#fff';
      for (let k = 0; k < 20; k++) { c.globalAlpha = 0.6 * Math.max(0, Math.sin(t * (1.4 + azar(k, 431)) + k * 2.3)); const w = (1.4 + azar(k, 432) * 4) * U; caja(c, azar(k, 433) * W, y0 + alto * (0.2 + azar(k, 434) * 0.75), w, 0.38 * U, 0.19 * U); c.fill(); }
      c.globalAlpha = 1;
    }
  };

  ef.nubes = {
    nombre: 'Nubes', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, p = nube(S);
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(38,128,240,.72)'], [0.55, 'rgba(112,190,255,.5)'], [1, 'rgba(206,234,255,.36)']); c.fillRect(0, 0, W, H);
      for (let k = 0; k < 10; k++) { const cerca = k / 9, z = 0.45 + cerca * 0.85, v = 0.016 + cerca * 0.03; pon(c, p, ((azar(k, 441) + t * v) % 1) * (W + 62 * U * z) - 31 * U * z, H * ((k * 0.37 + azar(k, 442) * 0.12) % 1), 0, z, 0.62 + cerca * 0.34); }
    }
  };

  const hojaP = (S, color, borde) => pieza('hoja' + color, S, 9 * U, 9 * U, (g, a) => {
    g.translate(a / 2, a / 2); g.fillStyle = color;
    g.beginPath(); g.moveTo(0, -4 * U); g.bezierCurveTo(3.6 * U, -1.8 * U, 2.6 * U, 2.2 * U, 0, 3.4 * U); g.bezierCurveTo(-2.6 * U, 2.2 * U, -3.6 * U, -1.8 * U, 0, -4 * U); g.fill();
    g.strokeStyle = borde; g.lineWidth = 0.26 * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -3 * U); g.lineTo(0, 4.3 * U);
    for (const y of [-1.4, 0.1, 1.5]) { g.moveTo(0, (y + 0.8) * U); g.lineTo(1.6 * U, (y - 0.3) * U); g.moveTo(0, (y + 0.8) * U); g.lineTo(-1.6 * U, (y - 0.3) * U); }
    g.stroke();
  });
  const VERDES = [['#7CC95A', '#3E7F2A'], ['#B5D94C', '#6C8A1F'], ['#4FAE6B', '#1F6A3A']], SECAS = [['#E8792B', '#8E3B0C'], ['#D94A2B', '#7A1D10'], ['#F2B632', '#97650A'], ['#A5562A', '#5A2A10']];

  ef.viento = {
    nombre: 'Viento', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e;
      c.fillStyle = 'rgba(150,205,232,.2)'; c.fillRect(0, 0, W, H);
      c.save();
      c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let k = 0; k < 13; k++) {
        const per = 1.5 + azar(k, 451) * 1.1, f = t / per + azar(k, 452), v = Math.floor(f), u = f - v, y = H * (0.05 + azar(k, v, 453) * 0.9), x1 = W * (0.5 + azar(k, v, 454) * 0.42), r = (2.6 + azar(k, v, 455) * 3.4) * U, largo = x1 + 12 * U + r * 5, tira = (26 + azar(k, 456) * 22) * U;
        c.globalAlpha = 0.72 * Math.sin(u * Math.PI); c.lineWidth = (0.35 + azar(k, 457) * 0.4) * U;
        c.setLineDash([tira, largo * 3]); c.lineDashOffset = tira - u * (largo + tira);
        c.beginPath(); c.moveTo(-12 * U, y + 3 * U); c.bezierCurveTo(x1 * 0.35, y - 4 * U, x1 * 0.65, y + 4 * U, x1, y); c.arc(x1, y - r, r, Math.PI / 2, -Math.PI * 0.95, true); c.stroke();
      }
      c.restore();
      for (let k = 0; k < 17; k++) { const a = azar(k, 458), x = ((azar(k, 459) + t * (0.24 + a * 0.24)) % 1) * (W + 24 * U) - 12 * U, y = H * azar(k, 460) + Math.sin(t * (2 + a) + k) * 6 * U; pon(c, hojaP(S, ...VERDES[k % 3]), x, y, t * (3 + a * 3) + k, 0.45 + a * 0.5, 0.95); }
    }
  };

  ef.hojas = {
    nombre: 'Hojas de otoño', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, S, t } = e, N = Math.round(26 * z), alto = H + 14 * U;
      c.fillStyle = 'rgba(170,84,20,.2)'; c.fillRect(0, 0, W, H);
      for (let k = 0; k < N; k++) {
        const a = azar(k, 461), y = (azar(k, 462) * alto + t * (0.05 + a * 0.06) * 1920) % alto - 7 * U, x = azar(k, 463) * W + Math.sin(t * (0.9 + a) + k * 2) * 10 * U;
        c.save(); c.translate(x, y); c.rotate(Math.sin(t * (1.1 + a) + k) * 1.2 + k); c.scale(0.35 + 0.65 * Math.abs(Math.cos(t * (1.2 + a) + k)), 1);
        pon(c, hojaP(S, ...SECAS[k % 4]), 0, 0, 0, 0.7 + a * 0.75); c.restore();
      }
    }
  };

  ef.arcoiris = {
    nombre: 'Arcoíris', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, s = seg(e), q = suave(lim(s / 1.7)), L = lugar(e), R = Math.min(W * 0.47, L.libre ? H * 0.62 : 1e4), b = R * 0.058, x = W / 2, y = L.libre ? H * 0.5 + (W > H ? H * 0.28 : 0) : L.cielo + R - Math.min(R * 0.8, L.cielo * 0.84);
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(96,176,255,.42)'], [1, 'rgba(180,226,255,.14)']); c.fillRect(0, 0, W, H);
      c.lineWidth = b * 1.04;
      FIESTA.forEach((color, k) => { c.globalAlpha = 0.82; c.strokeStyle = color; c.beginPath(); c.arc(x, y, R - b * (k + 0.5), Math.PI, Math.PI + Math.PI * q); if (q > 0.001) c.stroke(); });
      c.globalAlpha = 0.22; c.strokeStyle = '#fff'; c.lineWidth = b * 0.8; c.beginPath(); c.arc(x, y, R - b * 0.5, Math.PI, Math.PI + Math.PI * q); if (q > 0.001) c.stroke();
      c.globalAlpha = 1;
      const p = nube(S), z1 = R / (50 * U), brinca = k => Math.max(0.01, rebote(lim(k)));
      if (L.libre || L.cielo > y) { pon(c, p, x - R + b * 3.5, y, 0, z1 * brinca(s / 0.5) * (1 + 0.02 * Math.sin(t * 2))); if (s > 1.45) pon(c, p, x + R - b * 3.5, y, 0, z1 * brinca((s - 1.45) / 0.5) * (1 + 0.02 * Math.sin(t * 2 + 2))); }
      const a = Math.PI + Math.PI * q;
      c.fillStyle = '#fff';
      for (let k = 0; k < 9; k++) { const f = (t * 1.3 + k / 9) % 1, r = (1.2 + azar(k, 471) * 2.2) * U * Math.sin(f * Math.PI), aa = q < 1 ? a : Math.PI * (1 + azar(k, Math.floor(t * 1.3 + k / 9), 472)); LT.estrella(c, x + Math.cos(aa) * (R - b * 7 * azar(k, 473)) + (azar(k, 474) - 0.5) * 8 * U, y + Math.sin(aa) * (R - b * 7 * azar(k, 473)) + (azar(k, 475) - 0.5) * 8 * U, r, 4, 0.14); c.fill(); }
    }
  };

  ef.llamas = {
    nombre: 'Llamas', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, L = lugar(e), alto = (L.libre ? Math.min(34 * U, H * 0.27) : L.banda * 0.78) * (0.35 + 0.65 * sale(lim(seg(e) / 0.9))) * Math.min(1.25, 0.7 + z * 0.3);
      c.fillStyle = degradado(c, 0, H, 0, H - alto * 2.6, [0, 'rgba(255,74,10,.72)'], [0.5, 'rgba(255,60,10,.28)'], [1, 'rgba(255,40,0,0)']); c.fillRect(0, 0, W, H);
      [[1, '#E8280A', '#FF5A1F', 8.6], [0.72, '#FF6A12', '#FFA02E', 7.2], [0.43, '#FFB02E', '#FFF0A0', 6]].forEach(([f, abajo, arriba, ancho], j) => {
        const N = Math.ceil(W / (ancho * U)) + 1, a = W / (N - 1), alza = k => { const r = azar(k, j, 481); return alto * f * (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * (5.4 + r * 3) + k * 2.1 + j)) * (0.45 + 0.55 * Math.abs(Math.sin(t * (2.1 + r) + k * 1.3)))); };
        c.fillStyle = degradado(c, 0, H, 0, H - alto * f, [0, arriba], [0.55, abajo], [1, abajo]);
        c.beginPath(); c.moveTo(-a, H + 2); c.lineTo(-a, H - alto * f * 0.2);
        for (let k = -1; k < N; k++) {
          const x = k * a, h = alza(k + 5), v = alto * f * (0.16 + 0.1 * Math.sin(t * 4 + k * 1.9 + j)), px = x + a * (0.5 + 0.34 * Math.sin(t * 3.1 + k * 1.7 + j));
          c.bezierCurveTo(x + a * 0.02, H - v - (h - v) * 0.42, px - a * 0.3, H - h * 0.66, px, H - h);
          c.bezierCurveTo(px + a * 0.08, H - h * 0.68, x + a * 1.02, H - v - (h - v) * 0.36, x + a, H - v);
        }
        c.lineTo(W + a, H + 2); c.fill();
      });
      ef.brasas.dibuja(c, { ...e, H: H - alto * 0.2 }, z * 0.8);
    }
  };

  ef.tormenta = {
    nombre: 'Tormenta', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, S, t } = e, s = seg(e), p = nube(S, '#77809C', '#3A4159');
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(12,16,38,.85)'], [1, 'rgba(16,22,52,.5)']); c.fillRect(0, 0, W, H);
      ef.rayos.dibuja(c, { ...e, golpes: [{ s, n: Math.floor((t - s) * 3) }] }, 0.75 * z);
      ef.lluvia.dibuja(c, e, z * 1.1);
      for (let k = 0; k < 7; k++) pon(c, p, ((azar(k, 491) + t * 0.012) % 1) * (W + 50 * U) - 25 * U, (3 + azar(k, 492) * 8) * U, 0, 1 + azar(k, 493) * 0.6, 0.94);
    }
  };

  ef.espacio = {
    nombre: 'Espacio', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, L = lugar(e), R = Math.hypot(W, H) * 0.56;
      c.fillStyle = 'rgba(8,5,36,.84)'; c.fillRect(0, 0, W, H);
      c.save(); c.globalCompositeOperation = 'lighter';
      halo(c, W * 0.2, H * 0.3, 0, R * 0.8, [0, 'rgba(150,40,200,.42)'], [1, 'rgba(90,20,160,0)']); halo(c, W * 0.85, H * 0.72, 0, R * 0.8, [0, 'rgba(20,120,220,.4)'], [1, 'rgba(10,60,160,0)']);
      c.restore();
      c.fillStyle = '#fff';
      for (let k = 0; k < 130; k++) { const a = azar(k, 501) * TAU, d = ((azar(k, 502) + t * (0.03 + azar(k, 503) * 0.05)) % 1) ** 1.5; c.globalAlpha = lim(d * 3) * (0.5 + 0.5 * azar(k, 504)); c.beginPath(); c.arc(W / 2 + Math.cos(a) * d * R, H / 2 + Math.sin(a) * d * R, (0.12 + d * 0.5 * azar(k, 505)) * U, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      const r1 = Math.min(9.5 * U, L.cielo * 0.24), ya = L.libre ? r1 + 13 * U : L.cielo * 0.5, [x1, y0] = despejado(e, [[W * 0.79, ya], [W * 0.21, ya], [W * 0.5, ya]], r1 * 3.6, r1 * 2.2), y1 = y0 + Math.sin(t * 0.7) * 1.2 * U, r2 = Math.min(6.5 * U, L.banda * 0.22), yb = L.libre ? H * 0.82 : L.suelo + L.banda * 0.5, [x2, y3] = despejado(e, [[W * 0.17, yb], [W * 0.83, yb], [W * 0.5, yb]], r2 * 2.2, r2 * 2.2), y2 = y3 + Math.sin(t * 0.9 + 2) * 1.2 * U;
      pon(c, pieza('saturno' + Math.round(r1), S, r1 * 4.6, r1 * 3, (g, w, h) => {
        g.translate(w / 2, h / 2); g.rotate(-0.38);
        const aro = (a, b) => { for (const [k, color, gr] of [[2.05, '#E9C28F', 0.2], [1.7, '#B98552', 0.16]]) { g.strokeStyle = color; g.lineWidth = gr * r1; g.beginPath(); g.ellipse(0, 0, r1 * k, r1 * k * 0.27, 0, a, b); g.stroke(); } };
        aro(Math.PI, TAU);
        disco(g, 0, 0, r1, '#FFE9C4', '#F0B271', '#9C5A34');
        g.save(); g.beginPath(); g.arc(0, 0, r1, 0, TAU); g.clip(); g.fillStyle = 'rgba(150,84,44,.3)'; for (const y of [-0.55, -0.1, 0.42]) { g.beginPath(); g.ellipse(0, y * r1, r1 * 1.1, r1 * 0.1, 0, 0, TAU); g.fill(); } g.restore();
        aro(0, Math.PI);
      }), x1, y1);
      pon(c, pieza('planetita' + Math.round(r2), S, r2 * 2.2, r2 * 2.2, (g, w) => { g.translate(w / 2, w / 2); disco(g, 0, 0, r2, '#B9F3FF', '#3FB4E8', '#14457F'); g.save(); g.beginPath(); g.arc(0, 0, r2, 0, TAU); g.clip(); g.fillStyle = 'rgba(74,214,150,.8)'; for (const [x, y, a, b] of [[-0.4, -0.3, 0.42, 0.26], [0.42, 0.12, 0.36, 0.44], [-0.24, 0.6, 0.34, 0.18]]) { g.beginPath(); g.ellipse(x * r2, y * r2, a * r2, b * r2, 0.4, 0, TAU); g.fill(); } g.restore(); }), x2, y2);
    }
  };

  ef.ciudad = {
    nombre: 'Ciudad de noche', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, q = sale(lim(seg(e) / 1.1)), L = lugar(e), alto = L.libre ? Math.min(46 * U, H * 0.34) : L.banda * 0.86;
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(8,8,42,.72)'], [0.6, 'rgba(70,34,140,.5)'], [1, 'rgba(255,72,150,.62)']); c.fillRect(0, 0, W, H);
      const fila = (n, color, z, minimo, luces) => pieza(`ciudad${n}|${W}|${Math.round(alto)}`, S, W + 8 * U, alto, (g, w, h) => {
        let x = -2 * U;
        for (let k = 0; x < w; k++) {
          const a = (7.5 + azar(k, n, 511) * 8) * U, al = h * z * (minimo + azar(k, n, 512) * (1 - minimo)), y = h - al;
          g.fillStyle = color; g.fillRect(x, y, a, al + 2);
          if (azar(k, n, 513) > 0.66) { g.fillRect(x + a * 0.45, y - 4.5 * U, 0.5 * U, 4.6 * U); g.fillStyle = '#FF4B6B'; g.beginPath(); g.arc(x + a * 0.45 + 0.25 * U, y - 4.6 * U, 0.55 * U, 0, TAU); g.fill(); } else if (azar(k, n, 514) > 0.6) { g.beginPath(); g.moveTo(x + a * 0.2, y + 1); g.lineTo(x + a * 0.5, y - 3 * U); g.lineTo(x + a * 0.8, y + 1); g.fill(); }
          for (let f = 0, vy = y + 1.8 * U; vy < h - 2 * U; vy += 2.7 * U, f++) for (let j = 0, vx = x + 1.2 * U; vx < x + a - 1.8 * U; vx += 2.1 * U, j++) if (azar(k * 40 + f, j, n, 515) > luces) { g.fillStyle = ['#FFD873', '#FFC04D', '#FFE9A8', '#9FD4FF'][Math.floor(azar(k + f, j, 516) * 4)]; g.globalAlpha = n ? 0.95 : 0.55; g.fillRect(vx, vy, 1.05 * U, 1.45 * U); g.globalAlpha = 1; }
          x += a + (n ? 0.4 : 0) * U;
        }
      });
      pon(c, fila(0, '#33256B', 1, 0.62, 0.62), W / 2 + Math.sin(t * 0.13) * 2 * U, H - alto / 2 + (1 - q) * alto * 0.7);
      pon(c, fila(1, '#130C30', 0.72, 0.4, 0.48), W / 2 - Math.sin(t * 0.13) * 3 * U, H - alto / 2 + (1 - q) * alto);
    }
  };

  ef.gotas = {
    nombre: 'Gotas en el vidrio', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, S, t } = e, N = Math.round(17 * z), alto = H + 30 * U;
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(26,50,110,.62)'], [1, 'rgba(16,28,72,.5)']); c.fillRect(0, 0, W, H);
      const p = pieza('gota', S, 5 * U, 7 * U, (g, a, b) => {
        const forma = () => { g.beginPath(); g.moveTo(a / 2, 0.5 * U); g.bezierCurveTo(a * 0.62, b * 0.3, a * 0.96, b * 0.48, a * 0.9, b * 0.68); g.bezierCurveTo(a * 0.84, b * 0.98, a * 0.16, b * 0.98, a * 0.1, b * 0.68); g.bezierCurveTo(a * 0.04, b * 0.48, a * 0.38, b * 0.3, a / 2, 0.5 * U); g.closePath(); };
        forma(); g.fillStyle = degradado(g, 0, 0, 0, b, 'rgba(210,234,255,.35)', 'rgba(150,200,255,.5)', 'rgba(235,247,255,.92)'); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.18 * U; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(a * 0.34, b * 0.6, 0.36 * U, 0.75 * U, 0.35, 0, TAU); g.fill();
      });
      for (let k = 0; k < 46; k++) pon(c, p, azar(k, 521) * W, azar(k, 522) * H, 0, 0.14 + azar(k, 523) * 0.24, 0.75);
      for (let k = 0; k < N; k++) {
        // se frenan y se sueltan, como en una ventana
        const v = 0.05 + azar(k, 524) * 0.07, f = t * v * 2.2 + azar(k, 525) * 3, paso = Math.floor(f * 3), avanza = (paso + suave(lim((f * 3 - paso) * 1.7))) / 3, y = (avanza * 0.5 * alto + azar(k, 526) * alto) % alto - 12 * U, x = azar(k, 527) * W + Math.sin(avanza * 5 + k) * 2.4 * U, r = 0.6 + azar(k, 528) * 0.6;
        c.strokeStyle = degradado(c, 0, y - 26 * U * r, 0, y, 'rgba(200,226,255,0)', 'rgba(214,234,255,.42)'); c.lineWidth = 1.5 * U * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + Math.sin(k) * 1.2 * U, y - 26 * U * r); c.quadraticCurveTo(x - 1 * U, y - 12 * U * r, x, y - 1 * U); c.stroke();
        pon(c, p, x, y, 0, r, 0.96);
      }
    }
  };

  ef.montanas = {
    nombre: 'Montañas', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, q = sale(lim(seg(e) / 1.2)), L = lugar(e), alto = L.libre ? Math.min(58 * U, H * 0.38) : L.banda * 0.9;
      c.fillStyle = degradado(c, 0, 0, 0, H, [0, 'rgba(70,140,232,.6)'], [0.7, 'rgba(180,220,255,.46)'], [1, 'rgba(236,246,255,.5)']); c.fillRect(0, 0, W, H);
      const sierra = (n, color, sombraC, z, ancho) => pieza(`sierra${n}|${W}|${Math.round(alto)}`, S, W + 10 * U, alto, (g, w, h) => {
        const N = Math.max(2, Math.round(w / (ancho * U))), a = w / N;
        for (let k = -1; k <= N; k++) {
          const x = k * a + (azar(k + 9, n, 531) - 0.5) * a * 0.3 + a / 2, al = h * z * (0.72 + azar(k + 9, n, 532) * 0.28), y = h - al, r = a * 0.86;
          g.fillStyle = color; g.beginPath(); g.moveTo(x - r, h); g.lineTo(x, y); g.lineTo(x + r, h); g.fill();
          g.fillStyle = sombraC; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r, h); g.lineTo(x + r * 0.16, h); g.lineTo(x - r * 0.07, y + al * 0.4); g.fill();
          if (n < 2) { const b = al * 0.26, m = r * 0.26; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + m, y + b); g.lineTo(x + m * 0.45, y + b * 0.76); g.lineTo(x + m * 0.08, y + b * 1.16); g.lineTo(x - m * 0.4, y + b * 0.74); g.lineTo(x - m, y + b); g.fill(); }
        }
      });
      [[0, '#93ACDD', '#7A95CC', 1, 40], [1, '#5E7BB8', '#4A65A0', 0.74, 34], [2, '#2C4A7C', '#213A66', 0.42, 24]].forEach((v, j) => {
        pon(c, sierra(...v), W / 2 + Math.sin(t * 0.12 + j) * j * 1.2 * U, H - alto / 2 + (1 - q) * alto * (0.5 + j * 0.3));
        c.fillStyle = degradado(c, 0, H - alto * 0.5, 0, H, 'rgba(255,255,255,0)', `rgba(235,244,255,${j < 2 ? 0.3 : 0})`); c.fillRect(0, H - alto * 0.5, W, alto * 0.5);
      });
    }
  };

  ef.reloj = {
    nombre: 'Reloj', clase: 'detras',
    dibuja(c, e) {
      const { W, H, S, t } = e, s = seg(e), L = lugar(e), R = Math.min(36 * U, W * 0.36, L.libre ? H * 0.4 : L.banda * 0.46), x = W / 2, y = L.libre ? H * 0.47 : L.suelo + L.banda * 0.5;
      c.fillStyle = 'rgba(14,16,44,.44)'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(x, y); const z = Math.max(0.01, rebote(lim(s / 0.6))); c.scale(z, z);
      pon(c, pieza('caratula' + Math.round(R), S, R * 2.16, R * 2.16, (g, a) => {
        g.translate(a / 2, a / 2);
        g.fillStyle = 'rgba(250,247,238,.92)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
        g.strokeStyle = '#D9A441'; g.lineWidth = R * 0.075; g.stroke();
        g.strokeStyle = 'rgba(90,60,10,.35)'; g.lineWidth = R * 0.012; g.beginPath(); g.arc(0, 0, R * 0.955, 0, TAU); g.stroke();
        g.strokeStyle = '#1C1D2B'; g.lineCap = 'round';
        for (let k = 0; k < 60; k++) { const w = k / 60 * TAU, m = k % 5 === 0; g.lineWidth = R * (m ? 0.03 : 0.01); g.beginPath(); g.moveTo(Math.sin(w) * R * 0.87, -Math.cos(w) * R * 0.87); g.lineTo(Math.sin(w) * R * (m ? 0.76 : 0.83), -Math.cos(w) * R * (m ? 0.76 : 0.83)); g.stroke(); }
      }), 0, 0);
      const aguja = (w, largo, ancho, color) => { c.save(); c.rotate(w); c.strokeStyle = color; c.lineWidth = R * ancho; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, R * 0.12); c.lineTo(0, -R * largo); c.stroke(); c.restore(); };
      const vuelta = t * 0.9, tic = Math.floor(t * 2) + suave(lim((t * 2 % 1) * 5));
      aguja(vuelta / 12 + 2, 0.46, 0.05, '#1C1D2B'); aguja(vuelta, 0.68, 0.035, '#1C1D2B'); aguja(tic / 60 * TAU, 0.74, 0.014, '#E0245E');
      c.fillStyle = '#E0245E'; c.beginPath(); c.arc(0, 0, R * 0.045, 0, TAU); c.fill();
      c.restore();
    }
  };

  LT.gruposEfecto.push(['Paisajes', ['amanecer', 'atardecer', 'sol', 'luna', 'nubes', 'arcoiris', 'tormenta', 'viento', 'mar', 'gotas', 'llamas', 'hojas', 'montanas', 'ciudad', 'espacio', 'reloj']]);
  LT.ordenEfectos = LT.gruposEfecto.flatMap(x => x[1]);
})();
