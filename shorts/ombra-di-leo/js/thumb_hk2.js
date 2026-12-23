// Copertina di «IL PAESE HACKERATO» — episodio 2
import * as E from './hk2.js';
import { makeThumb } from './thumb_hk_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 2, t: 35.5, cmd: '/il pavimento è lava', hook: ['LEO È NEL VUOTO', "E ORA C'È LA LAVA?!"] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
