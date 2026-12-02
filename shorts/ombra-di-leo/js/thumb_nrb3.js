// Copertina episodio 3/5 di NON RISPONDERE AL BUIO
import * as E from './nrb3.js';
import { cover } from './nrb_cover.js';
export const W = 1080, H = 1920;
export async function init(ctx) { await E.init(ctx); }
export function draw(ctx) { E.draw(ctx, 81.5); cover(ctx, 3, 'IL BOSCO DEGLI', 'SCOMPARSI', 'QUAL È QUELLO VERO?'); }
