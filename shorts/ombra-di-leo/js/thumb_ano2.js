// Copertina di «L'ANOMALIA» — episodio 2
import * as E from './ano2.js';
import { makeThumb } from './thumb_ano_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 2, t: 59.4, title: 'IL POTERE PROIBITO', sys: 'TAGLIO DELL\u2019ANOMALIA', sysCol: '#5ad8ff', hook: ['DUE ABILITÀ RUBATE...', 'UNA LAMA PROIBITA'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
