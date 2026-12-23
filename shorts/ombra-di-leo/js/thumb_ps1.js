// Copertina di «IL PLAYER SBAGLIATO» — episodio 1
import * as E from './ps1.js';
import { makeThumb } from './thumb_ps_common.js';
export const W = 1080, H = 1920;
const T = makeThumb(E, { ep: 1, t: 3.5, err: 'GIOCATORE SCONOSCIUTO', hook: ['IL BOSS LO INSEGUE...', 'E LUI FA COLAZIONE'] });
export async function init() { await T.init(); }
export function draw(ctx) { T.draw(ctx); }
