// Copertina episodio 1/5 di NON RISPONDERE AL BUIO
import * as E from './nrb1.js';
import { cover } from './nrb_cover.js';
export const W = 1080, H = 1920;
export async function init(ctx) { await E.init(ctx); }
export function draw(ctx) { E.draw(ctx, 81.5); cover(ctx, 1, 'LA VOCE', 'NELLA CASA', 'NON RISPONDERE.'); }
