'use strict';
/* Letrero: mover, agrandar, girar y cambiar cada tarjeta directo en la pantalla, con el mouse o con los dedos.
   Lo que la persona hace queda en la línea: mano = { x, y, z, g }, con x, y de 0 a 1 del cuadro,
   z cuántas veces su tamaño de siempre y g el giro. */
(() => {
  const LT = Letrero;
  const { U, lim } = LT;

  LT.Manos = class {
    /* `o` trae lo que hace falta de la página: lienzo, escena, marco, guias y las funciones puede, vista, lineas, sonando, pausa, toca, suelta, listo, dibuja y elegida. */
    constructor(o) {
      Object.assign(this, o);
      this.sel = null;
      this.dedos = new Map();
      this.gesto = null;
      const l = this.lienzo;
      l.addEventListener('pointerdown', ev => this.baja(ev));
      l.addEventListener('pointermove', ev => this.mueve(ev));
      for (const e of ['pointerup', 'pointercancel']) l.addEventListener(e, ev => this.sube(ev));
      l.addEventListener('wheel', ev => this.rueda(ev), { passive: false });
      l.addEventListener('dblclick', ev => { const c = this.puede() && this.hayEn(this.punto(ev)); if (c) this.edita(); });
      for (const h of this.marco.querySelectorAll('[data-h]')) {
        h.addEventListener('pointerdown', ev => this.agarra(ev, h.dataset.h));
        h.addEventListener('pointermove', ev => this.estira(ev));
        for (const e of ['pointerup', 'pointercancel']) h.addEventListener(e, ev => this.suelta1(ev));
      }
    }
    /* De la pantalla al cuadro. */
    punto(ev) { const r = this.lienzo.getBoundingClientRect(), v = this.vista(); return { x: (ev.clientX - r.left) / r.width * v.W, y: (ev.clientY - r.top) / r.height * v.H }; }
    linea(c) { return this.lineas()[c.n]; }
    /* La tarjeta que está debajo de un punto: la de más encima. */
    hayEn(q) {
      const l = LT.enPantalla || [];
      for (let k = l.length - 1; k >= 0; k--) {
        const c = l[k], v = this.linea(c);
        if (!v || !v.de) continue;
        const dx = q.x - c.x, dy = q.y - c.y, a = dx * Math.cos(-c.g) - dy * Math.sin(-c.g), b = dx * Math.sin(-c.g) + dy * Math.cos(-c.g);
        if (Math.abs(a) < c.w / 2 + 1.2 * U && Math.abs(b) < c.h / 2 + 1.2 * U) return c;
      }
      return null;
    }
    esLa(v) { return !!this.sel && v && v.de === this.sel.de && v.pz === this.sel.pz; }
    carta() { return this.sel ? (LT.enPantalla || []).find(c => this.esLa(this.linea(c))) : null; }
    /* La ficha del acomodo que se está usando: se cambia en vivo mientras se arrastra. */
    ficha() { const c = this.carta(); return c && LT.enPantalla.r ? LT.enPantalla.r[c.n] : null; }
    elige(c) {
      const v = c && this.linea(c);
      this.sel = v ? { de: v.de, pz: v.pz } : null;
      this.elegida(v || null);
      this.sigue();
    }
    /* El marco va detrás de la tarjeta elegida. Si ya no está en pantalla, se quita la elección. */
    sigue() {
      const m = this.marco;
      if (!this.sel || this.sonando() || !this.puede()) { if (this.sel) { this.sel = null; this.elegida(null); } m.hidden = true; return; }
      const c = this.carta();
      if (!c) { this.sel = null; this.elegida(null); m.hidden = true; return; }
      const l = this.lienzo, k = l.clientWidth / this.vista().W, s = m.style;
      m.hidden = false;
      s.left = l.offsetLeft + c.x * k + 'px';
      s.top = l.offsetTop + c.y * k + 'px';
      s.width = c.w * k + 'px';
      s.height = c.h * k + 'px';
      s.transform = `translate(-50%,-50%) rotate(${c.g}rad)`;
    }
    guia(v, h) { this.guias[0].hidden = !v; this.guias[1].hidden = !h; if (v || h) { const l = this.lienzo; this.guias[0].style.cssText = `left:${l.offsetLeft + l.clientWidth / 2}px;top:${l.offsetTop}px;height:${l.clientHeight}px`; this.guias[1].style.cssText = `top:${l.offsetTop + l.clientHeight / 2}px;left:${l.offsetLeft}px;width:${l.clientWidth}px`; } }

    /* Antes de mover: si la letra iba al centro, cada tarjeta se queda donde está y pasa a ir en cualquier lugar. */
    prepara() {
      if (!this.libre()) { const v = this.vista(); for (const c of LT.enPantalla) { const l = this.linea(c); if (l.de) this.anota(l, { x: c.x / v.W, y: c.y / v.H }); } this.suelta(); }
      const f = this.ficha();
      if (!f) return null;
      const l = this.linea(this.carta()), m = (l.mano && l.mano.z) || 1;
      return { x: f.x, y: f.y, z: f.z, w: f.w, h: f.h, g: f.g, propio: f.z / m };
    }
    anota(l, cosa) { const de = l.de; de.mano = de.mano || []; while (de.mano.length <= l.pz) de.mano.push(null); de.mano[l.pz] = { ...de.mano[l.pz], ...cosa }; }
    /* Deja la ficha en su nuevo puesto sin volver a acomodar todo: así el arrastre va pegado al dedo. */
    pon({ x, y, z, g }) {
      const f = this.ficha(), v = this.vista();
      if (!f) return;
      const a = { x: f.x, y: f.y };
      if (z != null) { const k = z / f.z; f.z = z; f.w *= k; f.h *= k; }
      if (g != null) f.g = g;
      if (x != null) { f.x = x; f.y = y; }
      LT.meteEn(f, v.W, v.H, v.hueco);
      for (const ic of f.ic || []) { ic.x += f.x - a.x; ic.y += f.y - a.y; }
      f.fin = Math.max(f.fin, this.carta().n + 1);
      this.dibuja();
    }
    guarda() {
      const f = this.ficha(), c = this.carta(), v = this.vista(), i = this.inicial;
      if (!f || !i) return;
      this.anota(this.linea(c), { x: f.x / v.W, y: f.y / v.H, z: Math.round(f.z / i.propio * 1000) / 1000, g: Math.round(f.g * 1000) / 1000 });
      this.guia(false, false);
      this.listo();
    }

    /* ---------- Tocar y arrastrar la tarjeta ---------- */
    baja(ev) {
      if (ev.button > 0) return;
      this.dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (this.dedos.size === 2 && this.sel) return this.empiezaPellizco();
      if (this.dedos.size > 1) return;
      const q = this.punto(ev), frase = this.frase && this.frase(q), c = !frase && this.puede() ? this.hayEn(q) : null;
      this.toque = { id: ev.pointerId, px: ev.clientX, py: ev.clientY, c, frase, sonaba: this.sonando(), movio: false };
      if (!c) return;
      this.lienzo.setPointerCapture(ev.pointerId);
      if (!this.toque.sonaba && !this.esLa(this.linea(c))) this.elige(c);
    }
    mueve(ev) {
      const d = this.dedos.get(ev.pointerId), t = this.toque;
      if (d) { d.x = ev.clientX; d.y = ev.clientY; }
      if (this.gesto) return this.pellizca();
      if (!t || t.id !== ev.pointerId || !d) { if (ev.pointerType === 'mouse' && !ev.buttons) this.lienzo.style.cursor = this.puede() && this.hayEn(this.punto(ev)) ? 'grab' : 'pointer'; return; }
      if (!t.c) return;
      if (!t.movio) {
        if (Math.hypot(ev.clientX - t.px, ev.clientY - t.py) < (ev.pointerType === 'mouse' ? 4 : 8)) return;
        t.movio = true;
        if (t.sonaba) { this.pausa(); this.elige(t.c); }
        this.inicial = this.prepara();
        if (!this.inicial) { t.c = null; return; }
        const r = this.lienzo.getBoundingClientRect();
        t.k = this.vista().W / r.width;
        this.lienzo.style.cursor = 'grabbing';
      }
      const i = this.inicial, v = this.vista();
      let x = i.x + (ev.clientX - t.px) * t.k, y = i.y + (ev.clientY - t.py) * t.k;
      // cerca de la mitad se pega y sale la guía
      const gx = Math.abs(x - v.W / 2) < 1.7 * U, gy = Math.abs(y - v.H / 2) < 1.7 * U;
      if (gx) x = v.W / 2;
      if (gy) y = v.H / 2;
      this.pon({ x, y });
      const f = this.ficha();
      this.guia(gx && f && Math.abs(f.x - x) < 1, gy && f && Math.abs(f.y - y) < 1);
    }
    sube(ev) {
      const t = this.toque;
      this.dedos.delete(ev.pointerId);
      if (this.gesto) { if (this.dedos.size < 2) { this.gesto = null; this.toque = null; this.guarda(); } return; }
      if (!t || t.id !== ev.pointerId) return;
      this.toque = null;
      if (t.movio) { this.lienzo.style.cursor = 'grab'; return this.guarda(); }
      if (ev.type === 'pointercancel') return;
      if (t.c) { if (t.sonaba) { this.pausa(); this.elige(t.c); } return; }
      if (t.frase) return this.cambiaFrase(t.frase);
      if (this.sel) return this.elige(null);
      this.toca();
    }

    /* ---------- Dos dedos: agrandar y girar ---------- */
    empiezaPellizco() {
      this.inicial = this.prepara();
      if (!this.inicial) return;
      const [a, b] = [...this.dedos.values()];
      if (this.toque) this.toque.movio = true;
      this.gesto = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, g: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
    pellizca() {
      if (this.dedos.size < 2) return;
      const [a, b] = [...this.dedos.values()], q = this.gesto, i = this.inicial, k = this.vista().W / this.lienzo.getBoundingClientRect().width;
      let g = i.g + Math.atan2(b.y - a.y, b.x - a.x) - q.g;
      g = Math.atan2(Math.sin(g), Math.cos(g));
      this.pon({ z: this.topeZ(i.z * Math.hypot(a.x - b.x, a.y - b.y) / q.d), g: Math.abs(g) < 0.05 ? 0 : g, x: i.x + ((a.x + b.x) / 2 - q.mx) * k, y: i.y + ((a.y + b.y) / 2 - q.my) * k });
    }
    topeZ(z) { const i = this.inicial, v = this.vista(); return lim(z, i.propio * 0.4, Math.min(i.propio * 3.6, i.z * Math.min(v.W * 0.98 / i.w, v.H * 0.94 / i.h))); }

    /* ---------- Las esquinas y la manija de girar ---------- */
    centro() { const r = this.lienzo.getBoundingClientRect(), k = r.width / this.vista().W, i = this.inicial; return { x: r.left + i.x * k, y: r.top + i.y * k }; }
    agarra(ev, que) {
      ev.preventDefault();
      ev.stopPropagation();
      this.inicial = this.prepara();
      if (!this.inicial) return;
      const m = this.centro();
      ev.target.setPointerCapture(ev.pointerId);
      this.manija = { que, d: Math.hypot(ev.clientX - m.x, ev.clientY - m.y) || 1, a: Math.atan2(ev.clientY - m.y, ev.clientX - m.x) };
    }
    estira(ev) {
      const h = this.manija, i = this.inicial;
      if (!h) return;
      const m = this.centro();
      if (h.que === 'gira') {
        let g = i.g + Math.atan2(ev.clientY - m.y, ev.clientX - m.x) - h.a;
        g = Math.atan2(Math.sin(g), Math.cos(g));
        return this.pon({ g: Math.abs(g) < 0.05 ? 0 : g, x: i.x, y: i.y });
      }
      this.pon({ z: this.topeZ(i.z * Math.hypot(ev.clientX - m.x, ev.clientY - m.y) / h.d), x: i.x, y: i.y });
    }
    suelta1() { if (!this.manija) return; this.manija = null; this.guarda(); }

    /* ---------- Rueda, teclas y botones ---------- */
    escala(f) { if (!this.sel) return; this.inicial = this.prepara(); if (!this.inicial) return; this.pon({ z: this.topeZ(this.inicial.z * f), x: this.inicial.x, y: this.inicial.y }); this.guarda(); }
    corre(dx, dy) { if (!this.sel) return; this.inicial = this.prepara(); if (!this.inicial) return; this.pon({ x: this.inicial.x + dx, y: this.inicial.y + dy }); this.guarda(); }
    rueda(ev) {
      if (!this.sel || !this.puede() || ev.ctrlKey) return;
      const c = this.hayEn(this.punto(ev));
      if (!c || !this.esLa(this.linea(c))) return;
      ev.preventDefault();
      if (!this.girando) this.inicial = this.prepara();
      if (!this.inicial) return;
      this.pon({ z: this.topeZ(this.ficha().z * Math.exp(-ev.deltaY * 0.0011)) });
      clearTimeout(this.girando);
      this.girando = setTimeout(() => { this.girando = 0; this.guarda(); }, 350);
    }
    tecla(ev) {
      if (!this.sel) return false;
      const d = (ev.shiftKey ? 5 : 1) * U, m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[ev.key];
      if (m) this.corre(...m); else if (ev.key === '+' || ev.key === '=') this.escala(1.08); else if (ev.key === '-') this.escala(1 / 1.08); else if (ev.key === 'Escape') this.elige(null); else return false;
      return true;
    }
    /* ¿La movió la persona? Para poder devolverla a su puesto automático. */
    tieneMano() { return !!this.sel && !!(this.sel.de.mano && this.sel.de.mano[this.sel.pz]); }
    olvida() { if (!this.tieneMano()) return; const de = this.sel.de; de.mano[this.sel.pz] = null; if (!de.mano.some(Boolean)) delete de.mano; this.listo(); }
  };
})();
