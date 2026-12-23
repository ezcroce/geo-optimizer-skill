// SIGILLI DI TEMPESTA · PARTE 2B "Insieme" — VERSIONE VERTICALE 9:16 (1080x1920) in stile "3D morbido".
// Stessa storia, voci e audio di js/sigilli2b.js (audio/sig2b/mix.wav); impaginazione verticale da js/sigv.js.
import * as M from './sigilli2b.js';
import { makeVertical } from './sigv.js';
const V = makeVertical({
  M, timeline: 'data/timeline_sig2b.json', title: 'SIGILLI DI TEMPESTA', tag: 'parte 2 · avete scelto B',
  A: ['COMBATTO SUL SERIO', 'Rispetto Selene… ma la Regina', 'ottiene ciò che vuole'], colA: 'rgb(255,200,40)', darkA: '#b07a00',
  B: ['SVELO IL TRUCCO', 'Dico la verità… ma senza prove', 'rischio la squalifica'], colB: 'rgb(150,70,255)', darkB: '#5a1a9a',
});
export const { W, H, FPS, DUR, meta, init, draw } = V;
