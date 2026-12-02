// Copertina episodio 4/5 di NON RISPONDERE AL BUIO
import * as E from './nrb4.js';
import { cover } from './nrb_cover.js';
export const W = 1080, H = 1920;
export async function init(ctx) { await E.init(ctx); }
export function draw(ctx) { E.draw(ctx, 58.0); cover(ctx, 4, 'LA STANZA', '03:17', 'NON FIDATEVI DI ALEX'); }
