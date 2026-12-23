// Copertina di «IL PAESE HACKERATO» — episodio 4
import * as E from './hk4.js';
import { makeThumb } from './thumb_hk_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 4, t: 17.5, cmd: '/velocità 100', hook: ['CHI SI NASCONDE', 'SOTTO LA MASCHERA?'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
