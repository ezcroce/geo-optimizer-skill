// Copertina episodio 5/5 di NON RISPONDERE AL BUIO
import * as E from './nrb5.js';
import { cover } from './nrb_cover.js';
export const W = 1080, H = 1920;
export async function init(ctx) { await E.init(ctx); }
export function draw(ctx) { E.draw(ctx, 48.2); cover(ctx, 5, 'NON SIAMO MAI', 'STATI SOLI', 'EPISODIO FINALE'); }
