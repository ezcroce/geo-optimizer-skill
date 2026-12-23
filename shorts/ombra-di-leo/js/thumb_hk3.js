// Copertina di «IL PAESE HACKERATO» — episodio 3
import * as E from './hk3.js';
import { makeThumb } from './thumb_hk_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 3, t: 14.0, cmd: '/clona Leo 50', hook: ['50 LEO IDENTICI', 'TROVA QUELLO VERO!'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
