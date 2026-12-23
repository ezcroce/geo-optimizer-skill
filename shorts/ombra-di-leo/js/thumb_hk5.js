// Copertina di «IL PAESE HACKERATO» — episodio 5
import * as E from './hk5.js';
import { makeThumb } from './thumb_hk_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 5, t: 0.5, cmd: '/cancella paese', hook: ['LA PASSWORD È...', 'IL PRIMO MESSAGGIO?'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
