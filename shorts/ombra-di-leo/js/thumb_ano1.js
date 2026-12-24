// Copertina di «L'ANOMALIA» — episodio 1
import * as E from './ano1.js';
import { makeThumb } from './thumb_ano_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 1, t: 75.5, title: 'LA CLASSE CHE NON ESISTE', sys: 'CLASSE: ERRORE', hook: ['IL SISTEMA LO HA SCARTATO...', 'ORA ASSORBE I MOSTRI'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
