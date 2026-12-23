// Copertina di «IL PLAYER SBAGLIATO» — episodio 2
import * as E from './ps2.js';
import { makeThumb } from './thumb_ps_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 2, t: 52.5, err: 'IL BOSS STA SCAPPANDO', hook: ['LIVELLO 1 CONTRO', 'BOSS LEGGENDARIO'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
