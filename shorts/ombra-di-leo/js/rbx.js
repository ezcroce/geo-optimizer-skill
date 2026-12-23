// IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ — versione in stile ROBLOX
// Stessa regia, stessi tempi, stesse voci e stesso audio di vx.js; cambia solo l'aspetto:
// plastica liscia e materiali Roblox, avatar R6 con faccia-decal, tetti a cuneo, alberi a palla, colline lisce.
import { setStyle } from './vx_engine.js';
import * as E from './vx.js';
export const W = E.W, H = E.H, meta = E.meta;
export async function init(ctx) { setStyle('rbx'); await E.init(ctx); }
export function draw(ctx, t) { E.draw(ctx, t); }
