// Copertina di «L'ANOMALIA» — episodio 3
import * as E from './ano3.js';
import { makeThumb } from './thumb_ano_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 3, t: 56.7, title: 'IL LIVELLO NASCOSTO', sys: 'STATO: CANCELLATO', hook: ['IL SUO NOME ERA SUL MURO...', 'DEI CANCELLATI'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
