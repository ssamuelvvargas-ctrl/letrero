'use strict';
/* Letrero: efectos que van encima de la letra.
   Hay cuatro clases:
     camara  mueve todo el cuadro antes de dibujarlo
     detras  va entre el fondo y la letra
     encima  dibuja cosas sobre la letra
     final   altera el cuadro ya terminado
   `z` es la fuerza (0.4 a 1.6) y e.golpes trae las líneas que acaban de empezar. */
(() => {
  const LT = Letrero;
  const { U, lim, azar, sale, elige, tipo } = LT;
  const TAU = Math.PI * 2;
  const ef = LT.efectos = {};
  const FIESTA = ['#FF3B5C', '#FFC93C', '#21D19F', '#3D8BFF', '#B45CFF', '#FF8A3D'];

  ef.barras = {
    nombre: 'Barras de sonido', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.max(18, Math.round(W / (3.9 * U))), a = W / N, g = e.compas || e.golpes[0], golpe = g ? Math.exp(-g.s * (e.compas ? 4.5 : 3)) * (e.compas ? e.compas.f * 1.5 : 1) : 0, alto = Math.min(34 * U, H * 0.26) * Math.min(1.5, 0.55 + z * 0.45);
      c.fillStyle = 'rgba(255,255,255,.26)';
      c.beginPath();
      for (let k = 0; k < N; k++) {
        // con tu archivo siguen el sonido de verdad; si no, un movimiento parecido
        const v = e.espectro ? e.espectro[Math.floor(k / N * e.espectro.length)] : lim(0.16 + 0.62 * Math.abs(Math.sin(t * (1.7 + azar(k, 81) * 2.4) + azar(k, 82) * 9) * Math.sin(t * (0.9 + azar(k, 83)) + k)) + 0.3 * golpe * azar(k, 84));
        const h = Math.max(1.4 * U, v * alto);
        c.rect(k * a + 0.32 * U, H - h, a - 0.64 * U, h);
      }
      c.fill();
    }
  };

  ef.polvo = {
    nombre: 'Partículas', clase: 'detras',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(64 * z * Math.sqrt(W * H / (1080 * 1920)));
      c.fillStyle = '#fff';
      for (let k = 0; k < N; k++) {
        const p = azar(k, 91), alto = H + 6 * U, y = H + 3 * U - (azar(k, 92) * alto + t * (0.8 + p * 2.6) * U) % alto, x = (((azar(k, 93) * W + Math.sin(t * (0.25 + p * 0.4) + k) * 5 * U) % W) + W) % W, r = (0.18 + p * p * 0.5) * U;
        c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * (0.5 + p) + k * 1.3));
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
  };

  ef.confeti = {
    nombre: 'Confeti', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H } = e;
      for (const g of e.golpes) {
        if (g.s > 3) continue;
        const N = Math.round(46 * z);
        for (let k = 0; k < N * 2; k++) {
          const lado = k % 2, r1 = azar(g.n, k, 1), r2 = azar(g.n, k, 2), r3 = azar(g.n, k, 3);
          const vx = (lado ? -1 : 1) * (0.1 + r1 * 1.25) * W, vy = -(0.35 + r2 * 1.15) * H, fr = 1 - Math.exp(-g.s * 1.9);
          const x = (lado ? W * 1.02 : -W * 0.02) + vx * fr * 0.8 + Math.sin(g.s * 5 + k) * 1.6 * U, y = H * 0.96 + vy * fr * 0.82 + 0.2 * H * g.s * g.s;
          if (y > H + 4 * U) continue;
          c.save();
          c.translate(x, y);
          c.rotate(r3 * TAU + g.s * (4 + r1 * 8) * (lado ? 1 : -1));
          c.scale(Math.cos(g.s * (7 + r2 * 9) + k), 1);
          c.globalAlpha = lim((3 - g.s) / 0.5);
          c.fillStyle = FIESTA[k % FIESTA.length];
          const t = (2 + r3 * 2.2) * U;
          if (k % 5 === 0) { c.beginPath(); c.arc(0, 0, t * 0.55, 0, TAU); c.fill(); } else c.fillRect(-t / 2, -t * 0.32, t, t * 0.64);
          c.restore();
        }
      }
    }
  };

  ef.nieve = {
    nombre: 'Nieve', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(120 * z * (W * H) / (1080 * 1920));
      for (let k = 0; k < N; k++) {
        const p = azar(k, 11), v = (0.05 + p * 0.1) * 1920, r = (0.35 + p * p * 1.5) * U, alto = H + 8 * U;
        const y = (azar(k, 12) * alto + t * v) % alto - 4 * U, x = (((azar(k, 13) * W + Math.sin(t * (0.4 + p) + k) * 4 * U + t * 2.2 * U * p) % W) + W) % W;
        c.globalAlpha = 0.45 + p * 0.5;
        const g = LT.pieza('copo' + Math.round(p * 3), e.S, r * 2, r * 2, (q, a) => {
          const m = q.createRadialGradient(a / 2, a / 2, 0, a / 2, a / 2, a / 2);
          m.addColorStop(0, '#fff'); m.addColorStop(0.55, 'rgba(255,255,255,.95)'); m.addColorStop(1, 'rgba(255,255,255,0)');
          q.fillStyle = m;
          q.fillRect(0, 0, a, a);
        });
        c.drawImage(g.cv, x - r, y - r, r * 2, r * 2);
      }
      c.globalAlpha = 1;
    }
  };

  ef.lluvia = {
    nombre: 'Lluvia', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(150 * z * (W * H) / (1080 * 1920)), ang = 0.16;
      c.fillStyle = `rgba(10,20,45,${0.16 * z})`;
      c.fillRect(0, 0, W, H);
      c.lineCap = 'round';
      for (let capa = 0; capa < 3; capa++) {
        c.strokeStyle = `rgba(205,226,255,${0.28 + capa * 0.2})`;
        c.lineWidth = (0.16 + capa * 0.12) * U;
        c.beginPath();
        for (let k = capa; k < N; k += 3) {
          const largo = (5 + capa * 5) * U, v = (0.9 + capa * 0.45) * 1920, alto = H + 20 * U;
          const y = (azar(k, 21) * alto + t * v) % alto - 10 * U, x = azar(k, 22) * (W + H * ang) - y * ang;
          c.moveTo(x, y);
          c.lineTo(x - largo * ang, y + largo);
        }
        c.stroke();
      }
      c.strokeStyle = 'rgba(220,235,255,.6)';
      c.lineWidth = 0.22 * U;
      for (let k = 0; k < 16 * z; k++) {
        const per = 0.5 + azar(k, 23) * 0.5, q = (t / per + azar(k, 24)) % 1, vuelta = Math.floor(t / per + azar(k, 24)), x = azar(k, vuelta, 25) * W, y = H - azar(k, vuelta, 26) * 10 * U;
        c.globalAlpha = 1 - q;
        c.beginPath();
        c.ellipse(x, y, q * 3.4 * U, q * 1.1 * U, 0, 0, TAU);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  };

  ef.corazones = {
    nombre: 'Corazones', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(20 * z), colores = ['#FF2E63', '#FF6FA3', '#FF9CC2', '#E3124B'];
      for (let k = 0; k < N; k++) {
        const p = azar(k, 31), alto = H + 24 * U, y = H + 12 * U - (azar(k, 32) * alto + t * (0.1 + p * 0.12) * 1920) % alto;
        const x = azar(k, 33) * W + Math.sin(t * (1 + p) + k) * 5 * U, r = (1.7 + azar(k, 34) * 3.6) * U * (1 + 0.1 * Math.sin(t * 6 + k));
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(t * 1.6 + k * 2) * 0.32);
        c.globalAlpha = lim(y / (H * 0.22)) * 0.95;
        c.fillStyle = colores[k % 4];
        LT.corazon(c, 0, 0, r);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.4)';
        c.beginPath();
        c.ellipse(-r * 0.52, -r * 0.42, r * 0.2, r * 0.12, -0.7, 0, TAU);
        c.fill();
        c.restore();
      }
    }
  };

  ef.brillos = {
    nombre: 'Brillos', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, N = Math.round(34 * z);
      for (let k = 0; k < N; k++) {
        const per = 0.8 + azar(k, 41) * 1.3, f = t / per + azar(k, 42), v = Math.floor(f), q = f - v;
        const x = azar(k, v, 43) * W, y = azar(k, v, 44) * H, r = (1.4 + azar(k, v, 45) * 4.2) * U * Math.sin(q * Math.PI);
        c.fillStyle = elige(['#FFFFFF', '#FFF6C2', '#FFFFFF', '#FFE58A'], k, v);
        c.globalAlpha = 0.35;
        c.beginPath(); c.arc(x, y, r * 0.5, 0, TAU); c.fill();
        c.globalAlpha = 1;
        LT.estrella(c, x, y, r, 4, 0.13, q * 0.8);
        c.fill();
      }
    }
  };

  ef.fuegos = {
    nombre: 'Fuegos artificiales', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, cada = 0.62 / z, vida = 1.6, A = e.alfa == null ? 1 : e.alfa;
      c.save();
      c.lineCap = 'round';
      for (let k = Math.max(0, Math.floor((t - vida) / cada)); k <= Math.floor(t / cada); k++) {
        const s = t - k * cada - azar(k, 50) * 0.25, x = (0.12 + azar(k, 51) * 0.76) * W, y = (0.1 + azar(k, 52) * 0.45) * H, color = FIESTA[Math.floor(azar(k, 53) * 6)];
        if (s < 0) continue;
        if (s < 0.38) {
          const q = sale(s / 0.38), yy = H + (y - H) * q;
          c.strokeStyle = color;
          c.lineWidth = 0.5 * U;
          c.globalAlpha = 0.9 * A;
          c.beginPath(); c.moveTo(x, Math.min(H, yy + 14 * U * (1 - q) + 3 * U)); c.lineTo(x, yy); c.stroke();
          continue;
        }
        const b = s - 0.38, m = 42, R = (30 + azar(k, 54) * 22) * U, f = 1 - Math.exp(-b * 3.4), f2 = 1 - Math.exp(-Math.max(0, b - 0.15) * 3.4);
        c.globalAlpha = lim((1.2 - b) / 0.8) * A;
        for (const [grosor, tono, cola] of [[1.15, color, f2], [0.42, '#fff', (f + f2) / 2]]) {
          c.lineWidth = grosor * U;
          c.strokeStyle = tono;
          c.beginPath();
          for (let j = 0; j < m; j++) {
            const a = j / m * TAU, r = R * (0.72 + azar(k, j, 55) * 0.34), g = 9 * U * b * b;
            c.moveTo(x + Math.cos(a) * r * cola, y + Math.sin(a) * r * cola + g * 0.85);
            c.lineTo(x + Math.cos(a) * r * f, y + Math.sin(a) * r * f + g);
          }
          c.stroke();
        }
        if (b < 0.16) {
          const d = c.createRadialGradient(x, y, 0, x, y, R * 0.9);
          d.addColorStop(0, 'rgba(255,255,255,.75)'); d.addColorStop(1, 'rgba(255,255,255,0)');
          c.globalAlpha = 1 - b / 0.16;
          c.fillStyle = d;
          c.fillRect(x - R, y - R, 2 * R, 2 * R);
        }
      }
      c.restore();
    }
  };

  ef.luces = {
    nombre: 'Luces de fiesta', clase: 'encima',
    dibuja(c, e, z) {
      const { W, H, t } = e, L = Math.hypot(W, H) * 1.05;
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 6; k++) {
        const x = W * (k + 0.5) / 6, a = Math.PI / 2 + Math.sin(t * (0.9 + k * 0.17) + k * 1.8) * 0.62, ancho = 0.075, pulso = 0.6 + 0.4 * Math.sin(t * 3.1 + k * 2.1);
        const g = c.createRadialGradient(x, -4 * U, 0, x, -4 * U, L);
        g.addColorStop(0, FIESTA[k]); g.addColorStop(0.75, 'rgba(0,0,0,0)');
        c.globalAlpha = 0.4 * z * pulso * (1 + e.nivel * 0.5);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x, -4 * U);
        c.lineTo(x + Math.cos(a - ancho) * L, Math.sin(a - ancho) * L);
        c.lineTo(x + Math.cos(a + ancho) * L, Math.sin(a + ancho) * L);
        c.fill();
      }
      c.restore();
    }
  };

  ef.temblor = {
    nombre: 'Temblor', clase: 'camara',
    mueve(e, z) {
      const g = e.golpes[0], f = (g ? Math.exp(-g.s * 5.5) : 0) + e.nivel * (e.compas ? 0.4 : 0.22), a = 3 * U * z * f, k = Math.floor(e.t * 34);
      return { x: (azar(k, 1) - 0.5) * 2 * a, y: (azar(k, 2) - 0.5) * 2 * a, g: (azar(k, 3) - 0.5) * 0.026 * z * f, z: 1 + 0.02 * z };
    }
  };

  ef.latido = {
    nombre: 'Latido', clase: 'camara',
    mueve(e, z) {
      const g = e.golpes[0], linea = g ? Math.exp(-g.s * 6) : 0;
      return { x: 0, y: 0, g: 0, z: 1 + z * (0.045 * linea + 0.05 * e.nivel) };
    }
  };

  ef.destello = {
    nombre: 'Destello', clase: 'final',
    dibuja(c, e, z) {
      const g = e.golpes[0], a = g ? Math.exp(-g.s * 8) * 0.62 * Math.min(1.35, z) : 0;
      if (a < 0.01) return;
      c.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      c.fillRect(0, 0, e.W, e.H);
    }
  };

  ef.glitch = {
    nombre: 'Falla digital', clase: 'final',
    dibuja(c, e, z, cv) {
      const { W, H, S, t } = e, g = e.golpes[0], ciclo = Math.floor(t / 2.3), extra = t - (ciclo * 2.3 + azar(ciclo, 61) * 1.8);
      const f = Math.max(g && g.s < 0.34 ? 1 - g.s / 0.34 : 0, extra > 0 && extra < 0.2 ? 0.75 : 0) * z;
      if (f < 0.05) return;
      const k = Math.floor(t * 22);
      for (let j = 0; j < 11; j++) {
        const y = azar(k, j, 62) * H, h = (1 + azar(k, j, 63) * 8) * U, dx = (azar(k, j, 64) - 0.5) * 26 * U * f, alto = Math.min(h, H - y);
        if (alto <= 1) continue;
        c.drawImage(cv, 0, Math.floor(y * S), W * S, Math.max(1, Math.floor(alto * S)), dx, y, W, alto);
      }
      c.save();
      c.globalCompositeOperation = 'screen';
      for (let j = 0; j < 7; j++) {
        c.fillStyle = elige(['rgba(255,0,80,.55)', 'rgba(0,240,255,.55)', 'rgba(255,255,255,.4)'], k, j);
        c.fillRect(azar(k, j, 65) * W - 10 * U, azar(k, j, 66) * H, (8 + azar(k, j, 67) * 50) * U * Math.min(1, f), (0.4 + azar(k, j, 68) * 2) * U);
      }
      c.restore();
    }
  };

  ef.vhs = {
    nombre: 'Cinta VHS', clase: 'final',
    dibuja(c, e, z, cv) {
      const { W, H, S, t } = e;
      c.save();
      c.globalAlpha = 0.24 * Math.min(1.4, z);
      c.globalCompositeOperation = 'screen';
      c.drawImage(cv, 0, 0, W * S, H * S, 0.9 * U * z, 0, W, H);
      c.restore();
      // banda de ruido que baja
      const alto = 9 * U, y = ((t * 0.21) % 1.25) * H - alto, k = Math.floor(t * 28);
      const y0 = lim(y, 0, H), h = lim(y + alto, 0, H) - y0;
      if (h > 2) c.drawImage(cv, 0, Math.floor(y0 * S), W * S, Math.max(1, Math.floor(h * S)), (1.4 + azar(k, 71)) * U * z, y0, W, h);
      c.fillStyle = 'rgba(255,255,255,.75)';
      for (let j = 0; j < 40 * z; j++) c.fillRect(azar(k, j, 72) * W, y + azar(k, j, 73) * alto, (0.8 + azar(k, j, 74) * 7) * U, 0.22 * U);
      for (let j = 0; j < 9 * z; j++) c.fillRect(azar(k, j, 75) * W, azar(k, j, 76) * H, (0.5 + azar(k, j, 77) * 3) * U, 0.2 * U);
      // renglones
      c.fillStyle = `rgba(0,0,0,${0.13 * Math.min(1.5, z)})`;
      c.beginPath();
      for (let q = 0; q < H; q += 0.74 * U) c.rect(0, q, W, 0.33 * U);
      c.fill();
      // letrero de la cinta
      c.font = tipo(6.4 * U, 'vt');
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      const px = 5 * U, py = 7 * U;
      for (const [d, color] of [[0.35 * U, 'rgba(0,0,0,.6)'], [0, '#fff']]) {
        c.fillStyle = color;
        c.fillText('PLAY', px + d, py + d);
        c.beginPath();
        c.moveTo(px + 13.4 * U + d, py - 2.1 * U + d); c.lineTo(px + 17 * U + d, py + d); c.lineTo(px + 13.4 * U + d, py + 2.1 * U + d);
        c.fill();
        c.fillText('SP ' + LT.reloj(t).padStart(5, '0'), px + d, H - 7 * U + d);
      }
    }
  };

  LT.ordenEfectos = ['barras', 'polvo', 'confeti', 'nieve', 'lluvia', 'corazones', 'brillos', 'fuegos', 'luces', 'temblor', 'latido', 'destello', 'glitch', 'vhs'];
})();
