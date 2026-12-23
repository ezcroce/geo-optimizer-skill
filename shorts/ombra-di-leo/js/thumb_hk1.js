// Copertina di «IL PAESE HACKERATO» — episodio 1
import * as E from './hk1.js';
import { makeThumb } from './thumb_hk_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 1, t: 14.0, cmd: '/gravità 0', hook: ['IL PRIMO COMANDO', 'TUTTI IN ARIA?!'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
