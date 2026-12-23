// Copertina di «IL PLAYER SBAGLIATO» — episodio 3
import * as E from './ps3.js';
import { makeThumb } from './thumb_ps_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 3, t: 79.0, err: 'DUE SESSIONI ATTIVE', hook: ['PLAYER 1: NICO', 'PLAYER 2: NICO?!'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
