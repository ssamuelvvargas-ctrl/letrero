'use strict';
/* Letrero: graba el cuadro de la letra en un video. */
(() => {
  const LT = Letrero;
  const TIPOS = [
    'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=avc1.640028,opus', 'video/mp4',
    'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'
  ];
  LT.puedeGrabar = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
  LT.tipoVideo = () => TIPOS.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }) || '';

  LT.Grabadora = class {
    constructor(lienzo, pistas) {
      this.flujo = lienzo.captureStream(30);
      pistas.forEach(p => this.flujo.addTrack(p));
      const px = lienzo.width * lienzo.height, tipo = LT.tipoVideo();
      this.r = new MediaRecorder(this.flujo, { ...(tipo ? { mimeType: tipo } : {}), videoBitsPerSecond: Math.round(Math.max(5e6, px * 5.2)), audioBitsPerSecond: 192000 });
      this.trozos = [];
      this.r.ondataavailable = ev => { if (ev.data && ev.data.size) this.trozos.push(ev.data); };
      this.fin = new Promise((bien, mal) => {
        this.r.onstop = () => {
          this.flujo.getVideoTracks().forEach(p => p.stop());
          const t = (this.r.mimeType || tipo || 'video/webm').split(';')[0];
          bien({ video: new Blob(this.trozos, { type: t }), ext: t.includes('mp4') ? 'mp4' : 'webm' });
        };
        this.r.onerror = ev => mal(ev.error || new Error('La grabación se cortó.'));
      });
    }
    empezar() { this.r.start(1000); }
    parar() { if (this.r.state !== 'inactive') this.r.stop(); return this.fin; }
  };
})();
