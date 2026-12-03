// SIGILLI DI TEMPESTA · PARTE 2A "Il frammento" — VERSIONE VERTICALE 9:16 (1080x1920) in stile "3D morbido".
// Stessa storia, voci e audio di js/sigilli2a.js (audio/sig2a/mix.wav); impaginazione verticale da js/sigv.js.
import * as M from './sigilli2a.js';
import { makeVertical } from './sigv.js';
const V = makeVertical({
  M, timeline: 'data/timeline_sig2a.json', title: 'SIGILLI DI TEMPESTA', tag: 'parte 2 · avete scelto A',
  A: ['SEGUO LA VOCE', 'Scopro il piano della Regina…', 'ma rischio di perdermi'], colA: 'rgb(150,70,255)', darkA: '#5a1a9a',
  B: ['SIGILLO IL BUIO', 'Resto me stesso… ma perdo', 'il Sigillo Vuoto'], colB: 'rgb(255,200,40)', darkB: '#b07a00',
  medal: { veins: 0.5 },
});
export const { W, H, FPS, DUR, meta, init, draw } = V;
