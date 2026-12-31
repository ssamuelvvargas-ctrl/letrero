'use strict';
/* Letrero: el director. Un video que hace lo mismo de principio a fin cansa: aquí se decide qué pasa en cada parte de la canción.
   En los versos, calma y una cámara que se acerca despacio. Antes del coro la imagen pierde el color y se va cerrando. En el coro vuelve
   el color de golpe y todo pega más. Y cuando nadie canta, sale la carátula con el sonido alrededor.
   Nunca quita lo que la persona escogió: solo lo sube o lo baja. */
(() => {
  const LT = Letrero;
  const { U, lim, mezcla, suave, sale, rebote, azar } = LT, TAU = Math.PI * 2;
  const PARES = [['#FF2E93', '#2BD9FF'], ['#FFC93C', '#FF4D3D'], ['#8A5CFF', '#21E0A5'], ['#FF7A1A', '#FF2E93']];

  /* El golpe del compás más cercano a `t`. */
  const cercano = (g, t) => { let a = 0, b = g.length - 1; while (a < b) { const m = (a + b) >> 1; if (g[m] < t) a = m + 1; else b = m; } return a > 0 && t - g[a - 1] < g[a] - t ? a - 1 : a; };
  const alCompas = (r, t, tope) => { if (!r || r.golpes.length < 8) return t; const g = r.golpes[cercano(r.golpes, t)]; return Math.abs(g - t) < tope ? g : t; };

  /* Si la letra no tiene un coro que se repita, manda el sonido: las partes largas donde la canción suena más fuerte. */
  const porFuerza = r => {
    const x = r && r.picos;
    if (!x || !r.dura || r.dura < 40) return [];
    const paso = r.dura / x.length, v = Math.max(1, Math.round(1.4 / paso)), e = Float32Array.from(x, (_, k) => { let s = 0, n = 0; for (let j = Math.max(0, k - v); j <= Math.min(x.length - 1, k + v); j++) { s += x[j]; n++; } return s / n; }), orden = [...e].sort((a, b) => a - b), alto = orden[Math.floor(orden.length * 0.62)], bajo = orden[Math.floor(orden.length * 0.25)];
    if (alto < bajo * 1.25) return [];              // todo suena igual de fuerte
    const l = [];
    for (let k = 0, de = -1; k <= e.length; k++) { const si = k < e.length && e[k] > alto; if (si && de < 0) de = k; if (!si && de >= 0) { const u = l[l.length - 1], a = de * paso, b = k * paso; if (u && a - u.t1 < 3) u.t1 = b; else l.push({ t0: a, t1: b }); de = -1; } }
    // cuenta si dura y si de verdad entra subiendo
    return l.filter(q => { const a = Math.floor(q.t0 / paso), n = Math.round(5 / paso); let s = 0, m = 0; for (let k = Math.max(0, a - n); k < a - Math.round(1 / paso); k++) { s += e[k]; m++; } return q.t1 - q.t0 > 7 && (!m || s / m < alto * 0.86); }).slice(0, 5);
  };

  /* Las partes de la canción: { coros, subidas, pausas }, cada una con t0 y t1. */
  LT.partes = (listo, r, total = 0) => {
    const clave = `${r ? r.bpm + '|' + r.golpes.length + '|' + (r.picos ? 1 : 0) : ''}|${total}`;
    if (listo.dir && listo.dir.clave === clave) return listo.dir;
    const d = listo.dir = { clave, coros: [], subidas: [], pausas: [], porLetra: listo.hallados.length > 0 }, con = listo.lineas.filter(l => !l.intro);
    for (const x of d.porLetra ? listo.hallados : porFuerza(r)) { const u = d.coros[d.coros.length - 1], g = alCompas(r, x.t0, 0.3), t0 = g > x.t0 + 0.12 ? x.t0 + 0.05 : g; if (u && t0 - u.t1 < 2.5) u.t1 = Math.max(u.t1, x.t1); else d.coros.push({ t0, t1: x.t1 }); }
    const largo = r && r.bpm ? lim(8 * 60 / r.bpm, 3.2, 5.6) : 4.2;
    // un coro de una sola línea se queda corto: el momento sigue un poco más, sin meterse en la subida del siguiente
    d.coros.forEach((x, k) => { const sig = d.coros[k + 1], tope = Math.min(x.t0 + 8, sig ? sig.t0 - largo : 1e9); if (x.t1 - x.t0 < 7) for (const l of con) if (l.fin > x.t1 && l.fin <= tope + 0.5) x.t1 = l.fin; });
    d.coros.forEach((x, k) => { const a = Math.max(k ? d.coros[k - 1].t1 + 0.4 : 0, x.t0 - largo); if (x.t0 - a > 1.6) d.subidas.push({ t0: a, t1: x.t0 }); });
    // una entrada larga: primero el título y después la carátula, hasta que llegue la voz
    const intro = listo.lineas[0] && listo.lineas[0].intro ? listo.lineas[0] : null;
    if (intro && con.length && intro.fin - intro.t > 7.5) d.pausas.push({ t0: intro.t + 3.6, t1: intro.fin, vuelve: true });
    con.forEach((l, k) => {
      const canta = l.ws ? l.t + l.ws[l.ws.length - 1].f : l.t + l.voz, sig = con[k + 1], b = sig ? sig.t : total;
      if (b - canta > (sig ? 5 : 6)) d.pausas.push({ t0: Math.max(canta + 0.9, l.fin - 0.3), t1: sig ? b : b + 2, vuelve: !!sig });      // al final se queda hasta el último cuadro
    });
    // en qué líneas se despeja la pantalla: al entrar el coro, al salir y cuando vuelve la voz
    listo.lineas.forEach(l => { l.limpia = ''; });
    const pone = (t, que) => { const l = con.find(l => l.t >= t); if (l && !l.limpia) l.limpia = que; };
    d.coros.forEach(x => { const l = con.find(l => l.t >= x.t0 - 0.45); if (l && l.t < x.t0 + 2) l.limpia = 'coro'; });
    d.coros.forEach(x => pone(x.t1 - 0.05, 'verso'));
    d.pausas.forEach(x => { if (x.vuelve) pone(x.t1 - 0.05, 'pausa'); });
    return d;
  };

  /* Qué pasa en el segundo `t`. */
  LT.direccion = (listo, t, r, total) => {
    const P = LT.partes(listo, r, total), en = l => l.find(x => t >= x.t0 && t < x.t1), c = en(P.coros), s = en(P.subidas), q = P.pausas.find(x => t >= x.t0 && t < x.t1 + 0.3);
    const coro = P.coros.reduce((v, x) => Math.max(v, suave((t - x.t0 + 0.04) / 0.16) * suave((x.t1 + 0.4 - t) / 0.7)), 0), u = s ? lim((t - s.t0) / (s.t1 - s.t0)) : 0, sube = u * u * (3 - 2 * u);
    // la cámara: se acerca despacio en el verso, más en la subida, y se suelta cuando entra el coro
    let desde = 0;
    for (const x of P.coros) if (x.t1 <= t) desde = x.t1;
    const verso = v => 0.028 * (1 - Math.exp(-Math.max(0, v - desde) / 15));
    const n = c ? P.coros.indexOf(c) : -1, hace = c ? t - c.t0 : 99;
    const zoom = c ? 1 + 0.055 * Math.exp(-hace * 5) : s ? 1 + mezcla(verso(s.t0), 0.055, sube) : 1 + verso(t);
    return {
      coro, sube, hace, n, zoom, tiembla: sube > 0.35 ? (sube - 0.35) * 0.5 * U : 0,
      fuerza: 1 - 0.2 * (1 - coro) * (P.coros.length ? 1 : 0) + 0.28 * coro + 0.2 * sube, golpe: P.coros.length ? mezcla(0.72, 1.4, coro) + 0.3 * sube : 1,
      pausa: q ? suave((t - q.t0) / 0.6) * suave((q.t1 + 0.12 - t) / 0.45) : 0, falta: q ? q.t1 - t : 99, vaPausa: q ? t - q.t0 : 0, vuelve: q ? q.vuelve : false, color: PARES[Math.max(0, n < 0 ? P.coros.filter(x => x.t1 <= t).length : n) % PARES.length]
    };
  };

  /* ================= Lo que se dibuja ================= */
  /* Encima de todo: la subida y la entrada del coro. */
  LT.pintaDireccion = (c, e, d) => {
    const { W, H } = e, L = Math.max(W, H);
    if (d.sube > 0.01) {
      c.save();
      // se va el color…
      c.globalCompositeOperation = 'saturation';
      c.globalAlpha = 0.82 * d.sube;
      c.fillStyle = '#808080';
      c.fillRect(0, 0, W, H);
      // …y los bordes se cierran
      c.globalCompositeOperation = 'source-over';
      const g = c.createRadialGradient(W / 2, H / 2, L * (0.42 - 0.12 * d.sube), W / 2, H / 2, L * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,.9)');
      c.globalAlpha = 0.85 * d.sube;
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
    const golpe = e.golpe || 0;
    if (d.coro > 0.02) {
      // dos luces de color a los lados, que respiran con el compás
      c.save();
      c.globalCompositeOperation = 'screen';
      const fase = Math.floor((e.compas ? e.compas.n : e.t * 2) / 4) % 2;
      for (const lado of [0, 1]) {
        const x = lado ? W * 1.04 : -W * 0.04, y = H * (lado ? 0.36 : 0.64), g = c.createRadialGradient(x, y, 0, x, y, L * 0.52), tono = d.color[(lado + fase) % 2];
        g.addColorStop(0, tono);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalAlpha = d.coro * lim(0.24 + 0.15 * golpe, 0, 0.45);
        c.fillStyle = g;
        c.fillRect(lado ? W * 0.35 : 0, 0, W * 0.65, H);
      }
      c.restore();
    }
    if (d.hace < 1.1 && !e.p.gGolpe) {
      const s = d.hace;
      c.save();
      c.globalCompositeOperation = 'lighter';
      // rayos que salen del centro y un aro que se abre
      const k = sale(s / 0.75), a = 1 - lim(s / 0.75);
      c.lineCap = 'round';
      for (let j = 0; j < 30; j++) {
        const ang = (j + azar(j, 1501)) / 30 * TAU, r0 = L * mezcla(0.12, 0.5, k) * (0.8 + 0.4 * azar(j, 1502)), r1 = r0 + L * 0.22 * a * (0.5 + azar(j, 1503));
        c.globalAlpha = 0.75 * a; c.strokeStyle = j % 3 ? '#fff' : d.color[j % 2]; c.lineWidth = (0.35 + 0.8 * azar(j, 1504)) * U;
        c.beginPath(); c.moveTo(W / 2 + Math.cos(ang) * r0, H / 2 + Math.sin(ang) * r0); c.lineTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1); c.stroke();
      }
      const b = sale(s / 1.05), v = 1 - lim(s / 1.05);
      c.globalAlpha = 0.8 * v; c.strokeStyle = d.color[0]; c.lineWidth = 5 * U * v + 0.2 * U;
      c.beginPath(); c.arc(W / 2, H / 2, L * 0.62 * b, 0, TAU); c.stroke();
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 0.5 * Math.exp(-s * 8);
      c.fillStyle = '#fff';
      c.fillRect(0, 0, W, H);
      c.restore();
    }
  };

  const banda = (e, k, n) => {
    if (e.espectro) return e.espectro[Math.floor(k / n * e.espectro.length)];
    const g = e.compas, golpe = g ? Math.exp(-g.s * 4.5) * g.f : 0, t = e.t;
    return lim(0.12 + 0.55 * Math.abs(Math.sin(t * (1.5 + azar(k, 1511) * 2.2) + azar(k, 1512) * 9) * Math.sin(t * (0.8 + azar(k, 1513)) + k)) + 0.4 * golpe * azar(k, 1514));
  };
  /* Detrás de las tarjetas, cuando nadie canta. Con un video de fondo o el de YouTube no sale: ahí ya hay algo que ver. */
  LT.pintaPausa = (c, e, d) => {
    const { W, H } = e;
    if (!(d.pausa > 0.01) || e.hueco) return;
    if (!e.video && !e.propia && !e.album) {
      c.save();
      c.globalAlpha *= 0.32 * d.pausa;
      c.fillStyle = '#000';
      c.fillRect(-W, -H, 3 * W, 3 * H);
      c.restore();
      const R = Math.min(W, H) * 0.23, cx = W / 2, cy = H * (H > W * 1.1 ? 0.47 : 0.5), n = 96, g = e.golpe || 0, k = d.pausa * (0.72 + 0.28 * rebote(lim(d.vaPausa / 0.7))) * (1 + 0.045 * g);
      c.save();
      c.translate(cx, cy);
      c.scale(k, k);
      c.globalAlpha *= d.pausa;
      const s = c.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 2.1);
      s.addColorStop(0, 'rgba(0,0,0,.5)');
      s.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = s;
      c.fillRect(-R * 2.2, -R * 2.2, R * 4.4, R * 4.4);
      c.lineCap = 'round';
      c.lineWidth = R * TAU / n * 0.56;
      for (const mitad of [0, 1]) {
        c.strokeStyle = d.color[mitad];
        c.beginPath();
        for (let j = 0; j < n; j++) {
          const a = j / n * TAU - TAU / 4 + d.vaPausa * 0.1, x = Math.abs((j / n * 2) - 1);
          if ((x > 0.5 ? 1 : 0) !== mitad) continue;
          const v = banda(e, Math.floor(x * 37), 40), r0 = R + 2.2 * U, r1 = r0 + 0.6 * U + v * 17 * U;
          c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        }
        c.stroke();
      }
      // la carátula, o una nota si no hay imagen
      c.save();
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.clip();
      const f = e.foto;
      if (f) { c.rotate(d.vaPausa * 0.28); const r = 2 * R / Math.min(f.width, f.height); c.drawImage(f, -f.width * r / 2, -f.height * r / 2, f.width * r, f.height * r); } else {
        // un disco de los de antes, con la etiqueta de los colores de esa parte
        c.fillStyle = '#121016';
        c.fillRect(-R, -R, 2 * R, 2 * R);
        c.strokeStyle = 'rgba(255,255,255,.1)';
        c.lineWidth = 0.22 * U;
        for (let j = 0; j < 9; j++) { c.beginPath(); c.arc(0, 0, R * (0.5 + j * 0.055), 0, TAU); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.09)';
        for (const x of [0.5, 0.5 + Math.PI]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, x, x + 0.5); c.fill(); }
        c.rotate(d.vaPausa * 1.9);
        c.fillStyle = d.color[0];
        c.beginPath(); c.arc(0, 0, R * 0.4, 0, TAU); c.fill();
        c.fillStyle = d.color[1];
        c.beginPath(); c.arc(0, 0, R * 0.4, 0, Math.PI); c.fill();
        c.fillStyle = '#121016';
        c.beginPath(); c.arc(0, 0, R * 0.07, 0, TAU); c.fill();
      }
      c.restore();
      c.strokeStyle = '#fff';
      c.lineWidth = 1.1 * U;
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.stroke();
      c.restore();
    }
  };
  /* Tres puntos que se van llenando: ya vuelve la voz. */
  LT.pintaVuelve = (c, e, d, r) => {
    if (!d.vuelve || !(d.pausa > 0.01) || e.p.gCuenta || e.hueco) return;
    let paso = r && r.bpm ? 60 / r.bpm : 0.8;
    while (paso < 0.55) paso *= 2;
    while (paso > 1.2) paso /= 2;
    if (d.falta > paso * 4) return;
    const { W, H } = e, y = H * (H > W * 1.1 ? 0.47 : 0.5) + Math.min(W, H) * 0.23 + 27 * U, a = suave((paso * 4 - d.falta) / 0.3) * lim(d.falta / 0.12);
    c.save();
    if (e.propia) { c.globalAlpha = a * 0.7; c.fillStyle = '#15101A'; LT.caja(c, W / 2 - 14.5 * U, Math.min(y, H - 9 * U) - 4.6 * U, 29 * U, 9.2 * U, 4.6 * U); c.fill(); }      // en un diseño claro no se verían
    for (let k = 0; k < 3; k++) {
      const s = paso * (3 - k) - d.falta, x = W / 2 + (k - 1) * 8.4 * U, llena = s >= 0, z = llena ? 1 + 0.55 * Math.exp(-s * 7) : 1;
      c.globalAlpha = a;
      c.beginPath();
      c.arc(x, Math.min(y, H - 9 * U), 2.1 * U * z, 0, TAU);
      c.fillStyle = llena ? '#fff' : 'rgba(255,255,255,.28)';
      c.shadowColor = 'rgba(0,0,0,.55)';
      c.shadowBlur = 1.6 * U * e.S;
      c.fill();
    }
    c.restore();
  };
})();
